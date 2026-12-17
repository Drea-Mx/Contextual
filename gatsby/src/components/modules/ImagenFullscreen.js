import ImageFigure, { ImageSection } from './ImageFigure'
import React from 'react'
import styled from 'styled-components'
import { GatsbyImage, getImage } from "gatsby-plugin-image"
import BlockContent from '@sanity/block-content-to-react';

const ImagenFullscreen = ({data}) => {
    if (data.composition || data.containPortrait || data.credits) {
        const size = data.composition === 'custom' ? Math.min(95, data.imageSize || 95) : data.imageSize
        const contain = data.composition === 'bleed'
            ? data.heightMode !== 'free'
            : data.containPortrait && 'portrait'
        return (
            <Fullscreen $mode={data.composition} $size={size}>
                <ImageFigure photo={data.image} contain={contain}
                    sizes={imageSizes(data.composition, size)}
                    caption={data._rawCaption} credits={data.credits} />
            </Fullscreen>
        )
    }
    return <Historical data={data} />
}

function imageSizes(mode, size) {
    if (mode === 'reading') return 'min(650px, calc(100vw - 40px))'
    if (mode === 'wide') return 'calc(100vw - 2 * clamp(20px, 5.5vw, 112px))'
    if (mode === 'custom') return `(max-width: 680px) 95vw, ${size}vw`
    return mode === 'bleed' || !size ? '100vw' : `${size}vw`
}

const Fullscreen = styled(ImageSection)`
    margin-inline: auto;
    width: ${({ $mode, $size }) => {
        if ($mode === 'reading') return 'min(650px, calc(100% - 40px))'
        if ($mode === 'wide') return 'calc(100% - 2 * var(--edge))'
        if ($mode === 'bleed') return '100%'
        return `${$size || 100}%`
    }};
    ${({ $mode }) => $mode === 'reading' && '--pause: 12px;'}
    ${({ $mode }) => $mode === 'custom' && '@media (max-width: 680px) { min-width: min(95%, calc(100% - 40px)); }'}
    figcaption { padding-inline: ${({ $mode, $size }) => $mode === 'bleed' || (!$mode && !$size) ? '20px' : '0'}; }
`

const Historical = ({data}) => {
    const imageOneGatsby = getImage(data.image.asset);



const ImagenFullscreenContainer = styled.section`
width: ${data.imageSize}%;
margin: 0 auto;
padding: 48px 0;
    .caption {
        padding: 12px 16px;
    }
    .meta {
        text-transform: none;
    }
        a {
            color: #666666;
            text-decoration: underline;
        }
`


    return(
        <ImagenFullscreenContainer>
            <div className='imagen'>
                <GatsbyImage
                    image={imageOneGatsby}
                    sizes={imageSizes(null, data.imageSize)}
                    alt={data.image.alt}
                />
            </div>
            <div className='caption meta'>
                    <BlockContent
                        blocks={data._rawCaption}
                    />
            </div>
        </ImagenFullscreenContainer>
    )
}



export default ImagenFullscreen