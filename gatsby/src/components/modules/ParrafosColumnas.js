import React from 'react'
import BlockContent from '@sanity/block-content-to-react';
import styled from 'styled-components';
import { narrativeLinks } from './narrativeLinks';

const ParrafosColumnas = ({data}) => {
    return(
        <ParrafosContainer>
            <div className={`columns ${data.capitalizar}`} >
                <BlockContent
                blocks={data._rawCampoDeTexto}
                />
            </div>
        </ParrafosContainer>
    )
}

const ParrafosContainer = styled.section`
padding-inline: var(--edge);
.columns {
    column-count: 2;
    column-gap: 20px;
    max-width: 960px;
    margin: 0 auto;
    @media (max-width: 650px) {
        column-count: 1;
        width: 100%;
    }
    /* Keep the gap between paragraphs, never below a balanced column. */
    p + p { margin-top: 16px; }
    ul {
        list-style: disc;
    }
    ul, ol {
        margin-left: 20px;
    }
    p, li {
        line-height: 138%;
        font-size: 1.125rem;
        letter-spacing: .02rem;
        @media (max-width: 680px) {
            line-height: 140%;
        }
    }
    strong, a { font-weight: normal; }
    strong {
        color: var(--orange);
    }
    ${narrativeLinks}
}
.columns.true {
    p {
        &:first-child {
            &:first-letter {
                text-transform: uppercase;
                font-size: var(--jumbo);
                color: var(--orange);
                float: left;
                margin-right: 0.8rem;
                line-height: 100%;
            }
        }
    }
        
}
`

export default ParrafosColumnas
