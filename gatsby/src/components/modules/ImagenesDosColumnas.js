import ImageFigure, { Attribution, ImageSection } from './ImageFigure'
import React from 'react'
import { GatsbyImage, getImage } from "gatsby-plugin-image"
import styled from 'styled-components'
import BlockContent from '@sanity/block-content-to-react';

const surfaces = { gray: '#F7F7F7', orange: '#FEE3DC', green: '#F4F9F5' }

const ImagenesDosColumnas = ({data}) => {
    if (data.composition || data.captionLayout || data.credits1 || data.credits2 || data.sharedCredits || data.sharedCaption) {
        const shared = data.captionLayout === 'shared'
        const framed = data.composition && data.composition !== 'continuous'
        const surface = data.composition === 'framed' && surfaces[data.surface]
        const first = data.composition === 'asymmetric'
            ? (data.dominantImage === 'second' ? 40 : 60) : 50
        return (
            <Diptych $surface={surface} $framed={framed} $ratio={`${first}fr ${100 - first}fr`}>
                <figure>
                    <div className="pair">
                        {[1, 2].map(i => <ImageFigure key={i} photo={data[`imagen${i}`]}
                            sizes={`(max-width: 680px) 100vw, ${i === 1 ? first : 100 - first}vw`}
                            caption={shared ? null : data[`_rawCaption${i}`]}
                            credits={shared ? null : data[`credits${i}`]} />)}
                    </div>
                    {shared && <Attribution caption={data.sharedCaption} credits={data.sharedCredits} />}
                </figure>
            </Diptych>
        )
    }
    const imageOneGatsby = getImage(data.imagen1.asset);
    const imageTwoGatsby = getImage(data.imagen2.asset);
    return(
        <ImagenesDosColumnasContainer>
            <div className='image1 element'>
                <div className='image'>
                    <GatsbyImage
                        sizes="(max-width: 650px) 110vw, 55vw"
                        image={imageOneGatsby}
                        alt={data.imagen1.alt}
                    />
                </div>
                <div className='meta'>
                    <BlockContent
                        blocks={data._rawCaption1}
                    />
                </div>
            </div>
            <div className='image2 element'>
                <div className='image'>
                    <GatsbyImage
                        sizes="(max-width: 650px) 110vw, 55vw"
                        image={imageTwoGatsby}
                        alt={data.imagen2.alt}
                    />
                </div>
                <div className='meta'>
                    <BlockContent
                        blocks={data._rawCaption2}
                    />
                </div>
            </div>

        </ImagenesDosColumnasContainer>
    )
}

const ImagenesDosColumnasContainer = styled.section`
    display: flex;
    @media (max-width: 650px) {
        padding-inline: 20px;
        flex-direction: column;
    }
    .element:last-child .meta p:last-child { padding-bottom: 0 !important; }
    @media (min-width: 651px) {
        .element .meta p:last-child { padding-bottom: 0; }
    }
    .meta {
        text-transform: none;
    }
    .element {
        width: 50%;
        @media (max-width: 650px) {
            width: 100%;
            &:first-child { margin-bottom: 20px; }
            p {
                padding: 5px 0 !important;
            }
        }
        p {
            padding: 5px 20px;
            font-family: var(--mono);
        }
        a {
            color: #666666;
            text-decoration: underline;
        }
        .image {
            position: relative;
            overflow: hidden;
            img {
                transform: scale(1.1);
            }
        }
        &:first-child {
            margin-right: 1px;
        }
    }
`

export default ImagenesDosColumnas
const Diptych = styled(ImageSection)`
    padding-block: ${p => p.$surface ? 'clamp(24px, 3vw, 48px)' : '0'};
    background-color: ${p => p.$surface || 'transparent'};
    > figure { margin: 0; min-width: 0; }
    padding-inline: ${p => p.$framed ? 'var(--edge)' : '0'};
    .pair {
        display: grid;
        grid-template-columns: ${p => p.$ratio};
        align-items: start;
        gap: ${p => p.$framed ? 'clamp(20px, 3vw, 64px)' : '1px'};
    }
    figcaption { padding-inline: ${p => p.$framed ? '0' : '20px'}; }
    figcaption, figcaption p { margin-inline: 0; text-indent: 0; }
    @media (max-width: 680px) {
        .pair { grid-template-columns: 100%; gap: ${p => p.$framed ? '24px' : '1px'}; }
        .pair figure:first-child figcaption { margin-bottom: 18px; }
    }
`
