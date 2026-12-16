import React from 'react'
import styled from 'styled-components'
import BlockContent from '@sanity/block-content-to-react';

function prepareQuote(blocks) {
    const text = blocks.flatMap(block => block.children || []).map(span => span.text || '').join('');
    const match = text.match(/^\s*([«“"])[\s\S]+?([»”"])[.,;:!?…]*\s*$/);
    if (!match || !['«»', '“”', '""'].includes(match[1] + match[2])) return { blocks };

    const [, opening, closing] = match;
    const start = text.indexOf(opening);
    const end = text.lastIndexOf(closing);
    // An earlier matching close means the text contains separate quotations.
    let depth = 1;
    for (let i = start + 1; i < end; i++) {
        if (text[i] === closing) depth--;
        else if (text[i] === opening) depth++;
        if (!depth) return { blocks };
    }
    if (depth !== 1) return { blocks };

    // Remove only the two outer glyphs, retaining marks and trailing punctuation.
    let offset = 0;
    const content = blocks.map(block => !block.children ? block : {
        ...block,
        children: block.children.map(span => {
            if (!span.text) return span;
            const from = offset;
            offset += span.text.length;
            let value = span.text;
            for (const index of [end, start]) {
                if (index >= from && index < offset) {
                    value = value.slice(0, index - from) + value.slice(index - from + 1);
                }
            }
            return { ...span, text: value };
        }),
    });
    return { blocks: content, marks: opening === '«' ? 'spanish' : 'english' };
}

const LargeQuote = ({data}) => {
    const { blocks, marks } = prepareQuote(data._rawTexto || []);
    const english = (data.quotationMarks || marks) === 'english';
    const description = data._rawDescripcion;
    const hasSource = description?.some(block => block.children?.some(span => span.text?.trim()));
    return (
        <Quote data-composition={data.composition || 'extended'} data-marks={english ? 'english' : 'spanish'}>
            <blockquote>
                <span aria-hidden="true" className="opening">{english ? '“' : '«'}</span>
                <div className="quotation">
                    <BlockContent blocks={blocks} />
                </div>
                <span aria-hidden="true" className="closing">{english ? '”' : '»'}</span>
            </blockquote>
            {hasSource && (
                <figcaption><BlockContent blocks={description} /></figcaption>
            )}
        </Quote>
    );
}

export default LargeQuote

const Quote = styled.figure`
    --surface: #F4F9F5;
    --size: 25px;
    --leading: 1.38;
    --face: var(--italic);
    --tracking: .006em;
    --style: italic;
    --mark: 78px;
    &[data-composition='featured'] {
        --size: 35px;
        --leading: 1.16;
        --face: var(--regular);
        --tracking: -.012em;
        --style: normal;
    }
    width: min(1100px, 100% - 96px);
    margin: 0 auto;
    text-align: center;
    color: #0D0D0D;
    overflow-wrap: anywhere;
    blockquote {
        position: relative;
        margin: 0;
        background: var(--surface);
        border-radius: 54px;
        padding: 40px clamp(48px, 7vw, 110px);
    }
    .quotation {
        max-width: 840px;
        margin: auto;
        font: var(--style) 400 var(--size)/var(--leading) var(--face);
        letter-spacing: var(--tracking);
        font-synthesis: none;
        text-wrap: pretty;
    }
    .quotation p, .quotation li {
        font: inherit;
        font-size: var(--size) !important;
        letter-spacing: inherit;
    }
    .quotation p + p { margin-top: .7em; }
    &[data-composition='featured'] .quotation { text-wrap: balance; }
    .quotation em { font-family: var(--italic); font-style: italic; }
    .quotation strong { font: normal 400 var(--size)/var(--leading) var(--regular); }
    &[data-composition='featured'] .quotation strong { font-family: var(--italic); font-style: italic; }
    a { color: inherit; text-decoration: underline; text-underline-offset: .12em; }
    .opening, .closing {
        position: absolute;
        font: 400 var(--mark)/1 var(--regular);
        font-synthesis: none;
        user-select: none;
        pointer-events: none;
    }
    .opening { top: -.06em; left: -.27em; }
    .closing { bottom: .01em; right: -.21em; }
    &[data-marks='english'] {
        --mark: 104px;
        .opening { top: -.08em; left: -.13em; }
        .closing { bottom: -.50em; right: .04em; }
    }
    &:has(figcaption) {
        position: relative;
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        grid-template-rows: auto 2fr 3fr;
    }
    &:has(figcaption)::before {
        content: '';
        grid-area: 1 / 1 / 3 / 2;
        background: var(--surface);
        border-radius: 54px;
    }
    &:has(figcaption) blockquote {
        grid-area: 1 / 1;
        position: static;
        background: transparent;
        padding-bottom: 32px;
    }
    &:has(figcaption) .closing {
        grid-row: 1 / 3;
    }
    figcaption {
        grid-area: 2 / 1 / 4 / 2;
        justify-self: center;
        width: fit-content;
        max-width: calc(100% - 128px);
        background: #F7F7F7;
        padding: 8px 16px;
        text-transform: uppercase;
    }
    figcaption a, figcaption a:hover {
        color: #49625C;
        text-decoration: none;
    }
    figcaption a:focus-visible {
        outline: 2px solid currentColor;
        outline-offset: 2px;
    }
    @media (max-width: 680px) {
        &:has(figcaption)::before { border-radius: 34px; }
        &:has(figcaption) blockquote { padding-bottom: 24px; }
        figcaption {
            max-width: calc(100% - 84px);
            padding: 6px 12px;
        }
    }
    figcaption, figcaption p, figcaption li {
        font: 400 var(--meta)/1.4 var(--mono);
        font-size: var(--meta) !important;
        letter-spacing: 1px;
    }
    @media (max-width: 680px) {
        --size: 20px;
        --mark: 48px;
        &[data-marks='english'] { --mark: 66px; }
        &[data-composition='featured'] { --size: 26px; }
        width: calc(100% - 40px);
        blockquote { padding: 38px 22px; border-radius: 34px; }
    }
`
