import React from 'react'
import { Link } from 'gatsby'
import styled from 'styled-components'

function Byline({ article, paths = {}, publicationDate }) {
    const authors = (article.autor || []).filter(a => a?.title?.trim())
    const minutes = Number(article.lecturaDeXMinutos)
    const timed = Number.isFinite(minutes) && minutes > 0
    if (!authors.length && !timed && !publicationDate) return null
    return <p className="meta byline">
                {authors.length > 0 && <>Por {authors.map((a,i) => <React.Fragment key={a._id}>
                    {i > 0 && ', '}{paths[a._id] ? <Link to={paths[a._id]}>{a.title}</Link> : a.title}
                </React.Fragment>)}</>}
                {authors.length > 0 && timed && ' / '}
                {timed && <>Lectura de {minutes} min.</>}
                {publicationDate && <span className="publication-date">{publicationDate}</span>}
            </p>
}

function topic(item, group) {
    return item.slug?.current ? <Link to={`/${group}/${item.slug.current}`}>{item.title}</Link> : item.title
}

export default function EditorialIntro({ article, paths, publicationDate }) {
    const tags = (article.tags || []).filter(t => t?.title?.trim())
    const format = article.categoria
    return <Intro>
        {article.headline?.trim() && <p className="intro">{article.headline}</p>}
        <Byline article={article} paths={paths} publicationDate={publicationDate} />
        {(!!format?.title?.trim() || tags.length > 0) && <div className="meta topics">
            {format?.title?.trim() && <div className="format">{topic(format,'categorias')}</div>}
            {tags.map(tag => <div key={tag._id}>{topic(tag,'etiquetas')}</div>)}
        </div>}
    </Intro>
}

const Intro = styled.div`
    a { color: inherit; text-decoration: none; }
    @media (hover:hover) { a:hover { color: #FA4717; text-decoration: none; } }
    a:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
    @media(min-width:681px) {
        grid-row: 4;
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        max-width: min(66vw, 840px);
        padding-top: clamp(48px, 7svh, 90px);
        gap: 12px;
        .topics { display: none; }
        .intro { order: 1; font: 400 clamp(20px, 1.8vw, 26px)/1.3 var(--regular); letter-spacing: normal; }
        .byline.meta { font: 400 13px/1.4 var(--mono); font-size: 13px !important; letter-spacing: .04em; }
    }
    @media(max-width:680px) {
        &:not(:empty) {
            display: block;
            margin-inline: var(--edge);
            padding-top: 28px;
            &::after {
                content: '';
                display: block;
                margin-top: 12px;
                height: 1px;
                background: var(--black);
                transform: scaleY(.75);
                transform-origin: top;
            }
            color: var(--black);
            background: var(--white);
            overflow-wrap: anywhere;
        }
        .intro { font: 400 22px/1.3 var(--regular); }
        .publication-date { display: block; }
        .byline + .topics { margin-top: 16px; }
        .intro + * { margin-top: 24px; }
        .topics { display: grid; gap: 2px; }
        .format { font-family: 'Info Mono', var(--mono); font-weight: 600; font-synthesis: none; }
    }
`
