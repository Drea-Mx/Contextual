import React from 'react'
import EditorialIntro from './EditorialIntro'
import styled, { css } from 'styled-components'

function colors(profile, mode) {
    const dark = mode === 'auto' ? profile.dark : mode === 'negro'
    const [top, middle, bottom = 0] = dark ? profile.black : profile.white
    const tint = dark ? '247,247,247' : '13,13,13'
    const shade = strength => `rgba(${tint},${strength.toFixed(2)})`
    return css`
        --ink: ${dark ? 'var(--black)' : 'var(--white)'};
        --paper: ${dark ? 'var(--gray)' : 'var(--black)'};
        --logo-filter: ${dark ? 'none' : 'brightness(0) invert(1)'};
        --veil: linear-gradient(180deg, ${shade(top)} 8%, ${shade(middle)} 31%,
            ${shade(middle)} ${profile.white.length === 2 ? "72%" : "46%"}, ${shade(bottom)} ${profile.white.length === 2 ? "95%" : "60%"});
    `
}

export function coverColors({profiles, mode, titleOnly}) {
    return css`
        ${profileRules(profiles, mode)}
        @media(max-width:680px) { ${profileRules(titleOnly, mode)} }
    `
}

function profileRules(profiles, mode) {
    const rules = profiles.map(profile => colors(profile, mode))
    return css`
        ${rules[0]}
        @media (min-aspect-ratio: 2/3) { ${rules[1]} }
        @media (min-aspect-ratio: 11/10) { ${rules[2]} }
        @media (min-aspect-ratio: 8/5) { ${rules[3]} }
        @media (min-aspect-ratio: 21/10) { ${rules[4]} }
    `
}

// NT Contextual Regular advances in thousandths of an em. Estimate before SSR
// so hydration, resizing and font loading never trigger a JS fitting pass.
const advances = [518,559,505,555,522,321,554,521,178,195,494,188,813,529,535,554,554,317,460,293,510,480,757,469,484,452,
    647,607,666,648,543,528,705,636,183,445,610,514,789,640,747,576,718,599,583,540,611,651,932,591,603,588,240]
function mobileSize(title) {
    const letters = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ '
    const width = text => Array.from(text).reduce((sum, ch) =>
        sum + (advances[letters.indexOf(ch)] || 500), 0) / 1000
    const words = title.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().split(/\s+/)
    const length = width(words.join(' '))
    const scale = Math.max(1, Math.min(1.4, 1.6 - length / 36))
    const fit = length < 8 ? length : Math.max(...words.map(width))
    return `max(var(--base), min(calc(var(--base) * ${scale}), calc((100vw - 2 * var(--edge)) / ${fit * 1.01 || 1})))`
}

export default function FullBleed({ article, paths, photo }) {
    const { width, height, url, x, y } = photo
    const ratio = width / height
    const sizes = [480, 768, 1024, 1280, 1600, 1920, 2560].filter(n => n < width).concat(width)
    return <Cover $mobileSize={mobileSize(article.title)} data-bleed>
        <div className="photo" data-cover-photo>
            <img src={url} srcSet={sizes.map(n => `${url}&w=${n} ${n}w`).join(', ')}
                sizes={`max(100vw, ${100 * ratio}vh)`} loading="eager"
                alt={article.imagenDeCover.alt || ''} width={width} height={height}
                style={{objectPosition: `clamp(100%, 50cqw - ${100*x*ratio}cqh, 0px) clamp(100%, 50cqh - ${100*y/ratio}cqw, 0px)`}} />
        </div>
        <div className="headline"><h1>{article.title}</h1></div>
        <EditorialIntro article={article} paths={paths} />
    </Cover>
}

const Cover = styled.section`
    position: relative;
    isolation: isolate;
    background: var(--paper);
    color: var(--ink);
    min-height: calc(100vh - 50px);
    min-height: calc(100svh - 50px);
    padding: calc(var(--masthead) + 40px) var(--edge) clamp(56px, 8svh, 96px);
    display: grid;
    grid-template-rows: 1.65fr auto 1fr auto;
    grid-template-columns: minmax(0, 1fr);
    .photo, .photo::after { position: absolute; inset: 0; }
    .photo { container-type: size; z-index: -1; }
    .photo::after { content: ''; background: var(--veil); }
    .photo img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .headline { grid-row: 2; }
    h1 {
        font: 400 clamp(56px, 7.45vw, 136px)/1.01 var(--regular);
        overflow-wrap: anywhere;
        text-wrap: wrap;
    }
    @media(max-width: 680px) {
        background: var(--white);
        padding: 0;
        grid-template-rows: auto auto;
        .photo { position: relative; grid-column: 1; grid-row: 1; background: var(--paper); }
        .headline {
            grid-column: 1; grid-row: 1;
            display: grid;
            align-items: center;
            min-height: calc(100vh - 50px);
            min-height: calc(100svh - 50px);
            padding: calc(var(--masthead) + 32px) var(--edge) clamp(40px, 6svh, 56px);
        }
        h1 {
            --base: clamp(32px, 9.65vw, 46px);
            font-size: ${props => props.$mobileSize};
            line-height: 1.04;
        }
        &:has(> :last-child:not(:empty)) + div > div:first-child > [data-rhythm]:first-child { padding-top: 40px; }
    }
`
