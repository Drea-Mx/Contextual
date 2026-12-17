import React from 'react'
import styled from 'styled-components'
import { GatsbyImage, getImage } from 'gatsby-plugin-image'
import BlockContent from '@sanity/block-content-to-react'

// Gatsby receives the asset separately from the crop stored on the Sanity image.
// Keep its responsive sources, requesting only the rectangle chosen in Studio.
function framedImage(photo) {
    const image = getImage(photo?.asset)
    const crop = photo?.crop
    if (!image || !crop) return image
    const fallback = image.images.fallback
    const dimensions = fallback.src.match(/-(\d+)x(\d+)\./)
    if (!dimensions) return image
    const width = Number(dimensions[1])
    const height = Number(dimensions[2])
    const x = Math.round(width * crop.left)
    const y = Math.round(height * crop.top)
    const w = width - x - Math.round(width * crop.right)
    const h = height - y - Math.round(height * crop.bottom)
    if (!(w > 0 && h > 0) || (w === width && h === height)) return image
    const resize = src => {
        const url = new URL(src)
        url.searchParams.delete('h')
        url.searchParams.set('fit', 'max')
        url.searchParams.set('rect', [x, y, w, h].join(','))
        return url.toString()
    }
    return {
        ...image, height: image.width * h / w,
        images: {
            ...image.images,
            fallback: {
                ...fallback, src: resize(fallback.src),
                // A Sanity URL can itself contain commas in its rect parameter.
                srcSet: fallback.srcSet.replace(/https?:\/\/\S+/g, resize),
            },
        },
    }
}

const hasText = blocks => blocks?.some(block => block.children?.some(child => child.text?.trim()))

export function Attribution({ caption, credits, legacyAlt }) {
    const narrative = hasText(caption)
    const source = hasText(credits)
    if (!narrative && !source && !legacyAlt?.trim()) return null
    return (
        <Caption>
            {legacyAlt ? <div>{legacyAlt}</div> : narrative && <div><BlockContent blocks={caption} /></div>}
            {source && <div className="source"><BlockContent blocks={credits} /></div>}
        </Caption>
    )
}

export default function ImageFigure({ photo, contain, sizes, ...copy }) {
    const image = framedImage(photo)
    if (!image) return null
    const ratio = image.width / image.height
    return (
        <Photo $ratio={contain && (contain !== 'portrait' || ratio < 1) ? ratio : null}>
            <GatsbyImage image={image} sizes={`auto, ${sizes}`} alt={photo.alt || ''} objectFit="contain" />
            <Attribution {...copy} />
        </Photo>
    )
}

const Photo = styled.figure`
    margin: 0 auto;
    min-width: 0;
    width: 100%;
    ${({ $ratio }) => $ratio && `
        /* Only the photo uses the space between the header and the closed curtain. */
        max-width: calc((100vh - var(--image-header, 60px) - 50px) * ${$ratio});
        max-width: calc((100dvh - var(--image-header, 60px) - 50px) * ${$ratio});
    `}
    .gatsby-image-wrapper { display: block; width: 100%; }
`

const Caption = styled.figcaption`
    margin-top: 12px;
    font: 400 .8rem/1.4 var(--regular);
    color: var(--black);
    text-align: left;
    text-transform: none;
    overflow-wrap: anywhere;
    @media (max-width: 680px) { font-size: .75rem; }
    .source {
        font: 400 var(--meta)/1.4 var(--mono);
        letter-spacing: .05rem;
        text-transform: uppercase;
        color: #666;
    }
    > div + .source { margin-top: 6px; }
    && p, && li, && h1, && h2, && h3, && h4, && h5, && h6 {
        font: inherit !important;
        letter-spacing: inherit;
    }
    p + p { margin-top: .55em; }
    ul, ol { padding-left: 1.25em; }
    a { color: inherit; text-decoration: underline; text-underline-offset: .16em; }
    .source a, .source a:hover {
        color: #374f59;
        text-decoration: none;
    }
    .source a:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
    em { font-family: var(--italic); font-style: italic; }
    .source em { font-family: inherit; }
`

export const ImageSection = styled.section.attrs({ className: 'editorial-image' })`
    --edge: clamp(20px, 5.5vw, 112px);
    --pause: clamp(24px, 3vw, 48px);
    padding-block: var(--pause);
    & + .editorial-image { padding-top: 0; }
    &:has(+ .editorial-image) { padding-bottom: 20px; }
    section:not(.editorial-image) + & { padding-top: 0; }
    &:has(+ section:not(.editorial-image)) { padding-bottom: 0; }
`
