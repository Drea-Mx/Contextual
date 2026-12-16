import React from 'react'
import styled from 'styled-components'
import BlockContent from '@sanity/block-content-to-react';

const Blockquote = ({data}) => {
    if (data.editorialTreatment === 'quote') {
        const hasAuthor = data._rawAutor?.some(block =>
            block.children?.some(span => span.text?.trim())
        );
        return (
            <TypographicQuote data-style={data.typographicStyle === 'italic' ? 'italic' : 'regular'}>
                <blockquote>{data.frase}</blockquote>
                {hasAuthor && (
                    <figcaption><BlockContent blocks={data._rawAutor} /></figcaption>
                )}
            </TypographicQuote>
        );
    }

    return(
        <BlockquoteContainer>
            <div className='frase'>
                <div className='ri'>
                    <h2 className='headline-3'>{data.frase}</h2>
                    <p className='meta'>
                        <BlockContent
                            blocks={data._rawAutor}
                        />
                    </p>
                </div>
                
            </div>
        </BlockquoteContainer>
    )
}

const TypographicQuote = styled.figure`
    max-width: 650px;
    margin: 0 auto;
    padding: 48px 0;
    background: #fff;
    color: var(--black);
    text-align: left;
    overflow-wrap: anywhere;

    blockquote {
        margin: 0;
        font: 400 31px/1.24 var(--regular);
        letter-spacing: .002em;
        font-synthesis: none;
        text-wrap: pretty;
    }
    &[data-style='italic'] blockquote {
        font-family: var(--italic);
        font-style: italic;
    }
    figcaption {
        margin-top: 1rem;
        text-transform: uppercase;
    }
    figcaption, figcaption p, figcaption li {
        font: 400 var(--meta)/1.4 var(--mono);
        font-size: var(--meta) !important;
        letter-spacing: 1px;
    }
    a, a:hover {
        color: #49625C;
        text-decoration: none;
    }
    a:focus-visible {
        outline: 2px solid currentColor;
        outline-offset: 2px;
    }
    @media (max-width: 680px) {
        padding: 40px 20px;
        blockquote { font-size: 24px; }
    }
`

const BlockquoteContainer = styled.section`
    width: 650px;
    margin: 0 auto;
    padding: 48px 0;
    @media (max-width: 650px) {
        width: 100%;
        padding: 50px 20px 0;
        border-top: solid 1px #E6E6E6;
        margin-top: 20px;
        margin-bottom: 0px;
        @media (max-width: 650px) {
            border: none;
        }
    }
    .frase {
        display: flex;
        h2.quote {
            font-size: 4.768rem;
            margin-right: 10px;
            padding-top: 0px;
            line-height: 100%;
        }
        .ri {
            h2 {
                line-height: 120%;
                @media (max-width: 850px) {
                    font-size: 2rem;
                }
            }
            p {
                margin-top: 1rem;
            }
            a {
                color: #666666;
                text-decoration: underline;

            }
        }
    }
    p {
        color: var(--orange);
    }
`

export default Blockquote