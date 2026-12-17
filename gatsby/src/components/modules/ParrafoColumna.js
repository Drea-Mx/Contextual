import React from 'react'
import styled from 'styled-components'
import { narrativeLinks } from './narrativeLinks'
import BlockContent from '@sanity/block-content-to-react';

const ParrafoColumna = ({data}) => {
    return(
        <ParrafoColumnaContainer>
            <div className={`columns ${data.capitalizar}`}>
                <BlockContent
                    blocks={data._rawCampoDeTexto}
                />
            </div>
        </ParrafoColumnaContainer>
    )
}

const ParrafoColumnaContainer = styled.section`
.columns {
    column-count: 1;
    column-gap: 20px;
    max-width: 650px;
    margin: 0 auto;
    @media (max-width: 650px) {
        width: 100%;
        padding: 0 20px;
    }
    strong, a { font-weight: normal; }
    strong {
        color: var(--orange);
    }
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
    p {
        padding: 8px 0;
        &:first-child { padding-top: 0; }
        &:last-child { padding-bottom: 0; }
    }
    ${narrativeLinks}
}
.columns.true {
    p {
        &:first-child {
            &:first-letter {
                text-transform: uppercase;
                font-size: 4.768rem;
                color: var(--orange);
                float: left;
                margin-right: 0.8rem;
                line-height: 100%;
            }
        }
    }
        
}
`

export default ParrafoColumna
