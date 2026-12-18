import React from 'react'
import styled from 'styled-components'
import BlockContent from '@sanity/block-content-to-react'
import { narrativeLinks } from './narrativeLinks'

const hasText = blocks => blocks?.some(block => block.children?.some(span => span.text?.trim()))

function Entry({ entry, number, compact }) {
    const detail = entry.detail?.trim() && <span className="meta detail-text">{entry.detail}</span>
    const label = <div className="entry-title"><BlockContent blocks={entry.main} /></div>
    const comment = hasText(entry.comment)
    const link = entry.label?.trim() && /^https?:\/\//i.test(entry.url || '')
    const body = (comment || link) && (
        <div className="entry-body">
            {comment && <div><BlockContent blocks={entry.comment} /></div>}
            {link && <a href={entry.url}>{entry.label}</a>}
        </div>
    )
    const index = number && <span className="meta number" aria-hidden="true">{number}.</span>
    return compact ? (
        <li>
            {index}
            <div className="primary">{label}{body}</div>
            {detail}
        </li>
    ) : (
        <li>
            <div className="identity">{index}{label}{detail}</div>
            {body}
        </li>
    )
}

export default function EditorialList({ data }) {
    const entries = data.entries?.filter(entry => hasText(entry?.main))
    if (!entries?.length) return null
    const compact = data.treatment === 'compact'
    const gray = data.surface ? data.surface === 'gray' : !compact
    const List = data.numbered ? 'ol' : 'ul'
    return (
        <Catalog data-layout={compact ? 'compact' : 'commented'} data-gray={gray}>
            <div className="measure">
                {data.marker?.trim() && <div className="meta marker">{data.marker}</div>}
                {data.title?.trim() && <h2>{data.title}</h2>}
                {hasText(data.intro) && <div className="list-intro"><BlockContent blocks={data.intro} /></div>}
                <List style={!compact && data.numbered ? { '--number-chars': String(entries.length).length + 1 } : undefined}
                    role="list" className="entries" aria-label={data.title || data.marker || undefined}>
                    {entries.map((entry, i) => <Entry key={entry._key} entry={entry}
                        compact={compact} number={data.numbered ? i + 1 : null} />)}
                </List>
            </div>
        </Catalog>
    )
}

const Catalog = styled.section`
    max-width: 1100px;
    margin-inline: auto;
    background: #fff;
    color: #231F20;
    font: 400 18px/1.32 var(--regular);
    overflow-wrap: anywhere;
    padding-inline: 20px;
    &[data-gray="true"] { background: #F7F7F7; padding: 40px; }
    .measure { max-width: 960px; margin-inline: auto; }
    .meta { line-height: 116%; font-weight: 400; }
    .marker + h2 { margin-top: 12px; }
    h2 { font: 400 31px/1.16 var(--regular); }
    * + .entries { margin-top: 24px; }
    * + .list-intro { margin-top: 16px; }
    .list-intro {
        max-width: 65ch;
        text-align: left;
        &, p { font: 400 18px/145% var(--regular); }
        p + p { margin-top: 16px; }
    }
    .list-intro + .entries { margin-top: 32px; }
    .entries { list-style: none; }
    .entries > li {
        display: grid;
        align-items: start;
        border-top: 1px solid #E6E6E6;
    }
    .entry-title, .entry-title p { white-space: pre-wrap; }
    .entry-title p { font: inherit; font-size: inherit !important; letter-spacing: inherit; }
    .entry-title p + p { margin-top: .4em; }
    .number { white-space: nowrap; }
    .entry-body {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 16px;
        > a { justify-self: start; }
        p + p { margin-top: 16px; }
        ul, ol { margin-left: 20px; }
        ul { list-style: disc; }
        &, p, li, a {
            font-size: 1.125rem;
            line-height: 138%;
            letter-spacing: .02rem;
        }
    }
    .entry-body strong { font-weight: normal; }
    em { font-family: var(--italic); font-style: italic; }
    ${narrativeLinks}

    &[data-layout="commented"] {
        .entries { border-block: 1px solid #231F20; }
        .entries > li {
            grid-template-columns: minmax(0, 32fr) minmax(0, 68fr);
            gap: 48px;
            padding-block: 32px;
            &:first-child { border-top: none; }
        }
        .identity {
            display: grid;
            grid-template-columns: minmax(0, 1fr);
            row-gap: 12px;
            min-width: 0;
            align-self: center;
            text-align: left;
        }
        ol .identity {
            grid-template-columns: auto minmax(0, 1fr);
            column-gap: 16px;
            .number {
                align-self: center;
                width: calc(var(--number-chars) * (1ch + .05rem));
                text-align: right;
            }
            .detail-text { grid-column: 2; }
        }
        .entry-title { font-size: 26px; line-height: 116%; }
    }
    &[data-layout="compact"] {
        .entries > li {
            grid-template-columns: minmax(0, 1fr) fit-content(35%);
            column-gap: 24px;
            padding-block: 12px;
            align-items: baseline;
            &:first-child { border-top: none; }
        }
        ol.entries { display: grid; grid-template-columns: max-content minmax(0, 1fr) fit-content(35%); }
        ol.entries > li {
            grid-column: 1 / -1;
            grid-template-columns: 3.5ch minmax(0, 1fr) fit-content(35%);
            @supports (grid-template-columns: subgrid) { grid-template-columns: subgrid; }
        }
        .detail-text { text-align: right; }
        .entry-body { margin-top: 8px; }
    }
    @media (max-width: 680px) {
        &[data-gray="true"] { padding: 24px; }
        * + .list-intro { margin-top: 12px; }
        .list-intro + .entries { margin-top: 24px; }
        h2, &[data-layout="commented"] .entry-title { font-size: 24px; }
        .entry-body { &, p, li, a { font-size: 1rem; line-height: 140%; } }
        &[data-layout="commented"] .entries > li {
            grid-template-columns: minmax(0, 1fr);
            gap: 16px;
            padding-block: 24px;
        }
        &[data-layout="compact"] {
            .entries > li { grid-template-columns: minmax(0, 1fr); gap: 6px 16px; }
            ol.entries { grid-template-columns: max-content minmax(0, 1fr); }
            ol.entries > li {
                grid-template-columns: 3.5ch minmax(0, 1fr);
                @supports (grid-template-columns: subgrid) { grid-template-columns: subgrid; }
            }
            .detail-text { grid-column: -2; text-align: left; }
        }
    }
`
