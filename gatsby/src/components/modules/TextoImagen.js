import ImageFigure, { ImageSection } from './ImageFigure'
import React from 'react'
import { GatsbyImage, getImage } from "gatsby-plugin-image"
import styled from 'styled-components'
import BlockContent from '@sanity/block-content-to-react';

const TextoImagen = ({data}) => {
    if (data.imagePosition || data.imageRatio || data.captionMode || data.photoCaption || data.credits) {
        const ratio = Number(data.imageRatio) || 50
        const right = data.imagePosition === 'right'
        const legacy = data.captionMode === 'legacy' || (!data.captionMode && !data.photoCaption)
        return (
            <Spread $right={right} $ratio={ratio}>
                <ImageFigure contain photo={data.imagen}
                    sizes={`(max-width: 760px) 100vw, ${ratio}vw`} caption={legacy ? null : data.photoCaption}
                    legacyAlt={legacy ? data.imagen.alt : null} credits={data.credits} />
                <div className={data.capitalizar ? 'dropcap' : ''}>
                    <BlockContent blocks={data._rawTexto} />
                </div>
            </Spread>
        )
    }
    const imageOneGatsby = getImage(data.imagen.asset);
    return(
        <TextoImagenContainer>
            <div className='iz'>
                <div className='image'>
                    <GatsbyImage
                        image={imageOneGatsby}
                        sizes="(max-width: 650px) calc(100vw - 48px), calc(50vw - 24px)"
                        alt={data.imagen.alt}
                    />
                </div>
                <p className='meta'>{data.imagen.alt}</p>
            </div>
            <div className='de'>
                <div className={`texto ${data.capitalizar}`}>
                    <BlockContent
                        blocks={data._rawTexto}
                    />
                </div>
            </div>
        </TextoImagenContainer>
    )
}

const TextoImagenContainer = styled.section`
    display: flex;
    padding-inline: 24px;
    @media (max-width: 650px) {
        flex-direction: column;
    }
    .meta {
        text-transform: none;
    }
    .iz, .de {
        width: 50%;
        @media (max-width: 650px) {
            width: 100%;
        }
    }
    .iz {
        p {
            padding-top: 5px;
            @media (min-width: 651px) {
                &:empty { padding-top: 0; }
            }
        }
        a {
            color: #666666;
            text-decoration: underline;
        }
    }
    .de {
        .texto {
            margin-left: 20px;
            width: 80%;
            @media (max-width: 650px) {
                margin-left: 0;
                margin-top: 20px;
                width: 100%;
            }
             a {
                text-decoration: underline;
            }
            strong {
                font-weight: normal;
                color: var(--orange);
            }
            p {
                margin-bottom: 10px;
                &:last-child { margin-bottom: 0; }
            }
        }
        .texto.true {
        p {
            &:first-child {
                &:first-letter {
                    text-transform: uppercase;
                    font-size: 3rem;
                    color: var(--orange);
                    float: left;
                    margin-right: 5px;
                    line-height: 1.009;
                }
            }
        }
            
    }
    }
`

export default TextoImagen
const Spread = styled(ImageSection)`
    padding-inline: var(--edge);
    display: grid;
    align-items: start;
    gap: clamp(28px, 4vw, 80px);
    grid-template-columns: ${({$right, $ratio}) => $right
        ? `${100 - $ratio}fr ${$ratio}fr` : `${$ratio}fr ${100 - $ratio}fr`};
    > figure { grid-area: 1 / ${p => p.$right ? 2 : 1}; }
    > div {
        min-width: 0;
        max-width: 650px;
        justify-self: ${p => p.$right ? 'end' : 'start'};
        overflow-wrap: anywhere;
        p, li { font-size: 1.125rem; line-height: 138%; letter-spacing: .02rem; }
        p + p { margin-top: 16px; }
        strong { font-weight: normal; color: var(--orange); }
        a { text-decoration: underline; }
        em { font-family: var(--italic); }
    }
    .dropcap p:first-child:first-letter {
        text-transform: uppercase;
        font-size: 3rem;
        color: var(--orange);
        float: left;
        margin-right: 5px;
        line-height: 1.009;
    }
    @media (max-width: 760px) {
        grid-template-columns: 100%;
        gap: 24px;
        > figure { grid-area: auto; max-width: none; }
        > div { justify-self: center; }
        > div p, > div li { font-size: 1rem; line-height: 140%; }
    }
`
