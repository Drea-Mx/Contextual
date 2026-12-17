import React from 'react'
import { GatsbyImage, getImage } from 'gatsby-plugin-image'

// Native lazy images can use their measured width. The fallback covers both
// XMasonry's initial 400px target and the responsive one/two/four-column layout.
const regular = 'auto, (min-width: 1400px) calc(25vw - 2.66rem), (min-width: 1280px) calc(33.34vw - 2.66rem), (min-width: 640px) calc(50vw - 2.66rem), calc(100vw - 2.66rem)'
const featured = 'auto, (min-width: 1400px) 50vw, (min-width: 1280px) 66.67vw, 100vw'

export default function CardImage({ node }) {
    return (
        <GatsbyImage
            style={{ height: '100%', width: '100%' }}
            image={getImage(node.imagenDeCover.asset)}
            alt={node.imagenDeCover.alt}
            sizes={node.destacado ? featured : regular}
            loading="lazy"
        />
    )
}
