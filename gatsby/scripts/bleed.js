const sharp = require('sharp')
const { execFileSync } = require('child_process')

// Sample the visible crop, separating the brand, navigation, title and byline.
function analyze(pixels, width, height, ratio, x, y, aspect, external = false) {
  const w = Math.min(1, aspect / ratio)
  const h = Math.min(1, ratio / aspect)
  const left = Math.max(0, Math.min(1 - w, x - w / 2))
  const top = Math.max(0, Math.min(1 - h, y - h / 2))
  const regions = [[], [], []]
  for (let j = 0; j < 80; j++) {
    for (let i = 4; i < 96; i++) {
      const col = Math.floor((left + w * i / 100) * width)
      const row = Math.floor((top + h * j / 80) * height)
      const index = (row * width + col) * 3
      const value = .213 * pixels[index] + .715 * pixels[index + 1] + .072 * pixels[index + 2]
      if (j < 13 && (aspect < 1 || i < 25 || i > 62)) regions[0].push(value)
      if (j >= (external ? 19 : 13) && j < (external ? 62 : 53)) regions[1].push(value)
      if (!external && j >= 48 && (aspect < 1 || i < 68)) regions[2].push(value)
    }
  }
  const white = [], black = []
  for (const [index, values] of regions.entries()) {
    if (!values.length) continue
    values.sort((a,b) => a-b)
    // Protect the small byline even where an isolated detail crosses it.
    const tail = index === 2 ? .005 : .03
    const high = values[Math.floor(values.length * (1 - tail))]
    const low = values[Math.floor(values.length * tail)]
    white.push(Math.max(.08, (high - 110) / Math.max(1, high - 13)))
    black.push(Math.max(0, (133 - low) / Math.max(1, 247 - low)))
  }
  // Prefer white on busy images. Dark text needs a consistently bright field.
  const dark = black.reduce((a,b)=>a+b) + .24 < white.reduce((a,b)=>a+b)
  if (aspect < 1 && black[2] > .1) black[2] = Math.max(.45, black[2])
  return { white, black, dark }
}

exports.prepare = async function prepare(photo) {
  const { asset, crop, hotspot } = photo
  const [, width, height] = asset.url.match(/-(\d+)x(\d+)\./).map(Number)
  const left = Math.round((crop?.left || 0) * width)
  const top = Math.round((crop?.top || 0) * height)
  const w = width - left - Math.round((crop?.right || 0) * width)
  const h = height - top - Math.round((crop?.bottom || 0) * height)
  const x = hotspot ? (width * hotspot.x - left) / w : .5
  const y = hotspot ? (height * hotspot.y - top) / h : .5
  const url = new URL(asset.url)
  if (crop) url.searchParams.set('rect', [left, top, w, h].join(','))
  url.searchParams.set('w', '240')
  const buffer = execFileSync('curl', ['-fsSL','--retry','2','--max-time','20',url.href])
  const {data,info} = await sharp(buffer).removeAlpha().toColourspace('srgb').raw().toBuffer({resolveWithObject:true})
  url.searchParams.delete('w')
  url.searchParams.set('auto','format')
  const profiles = [.48, .85, 1.35, 1.8, 2.5].map(aspect =>
    analyze(data, info.width, info.height, w/h, x, y, aspect))
  const titleOnly = [.48, .85, 1.35, 1.8, 2.5].map(aspect =>
    analyze(data, info.width, info.height, w/h, x, y, aspect, true))
  return { titleOnly, url: url.href, width:w, height:h, x, y, profiles }
}
