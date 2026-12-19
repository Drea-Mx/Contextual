import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'gatsby'
import styled from 'styled-components'
import EditorialClose from './EditorialClose'
import semibold from '../assets/fonts/RobotoMono-Semibold.ttf'

function name(item, url) {
    return url ? <Link to={url}>{item.title}</Link> : item.title
}

export default function ArticleInfo({ article, paths, slug, date }) {
    const end = useRef(null)
    const tray = useRef(null)
    const trigger = useRef(null)
    const [open, setOpen] = useState(false)
    const authors = (article.autor || []).filter(a => a?.title?.trim())
    const tags = (article.tags || []).filter(t => t?.title?.trim())
    const format = article.categoria
    const minutes = Number(article.lecturaDeXMinutos)
    const timed = Number.isFinite(minutes) && minutes > 0
    const author = a => name(a, paths[a._id])
    function taxonomy(item, group) {
        return name(item, item.slug?.current && '/' + group + '/' + item.slug.current)
    }

    useEffect(() => {
        const bar = tray.current
        const marker = end.current
        function update() {
            const remaining = marker.getBoundingClientRect().top - window.innerHeight
            const y = Math.max(window.scrollY, 0)
            const progress = remaining <= 0 ? 1 : y / (y + remaining)
            bar.style.setProperty('--progress', progress)
            bar.hidden = remaining <= 0
            if (bar.hidden) setOpen(false)
        }
        update()
        const observer = new ResizeObserver(update)
        observer.observe(marker.previousElementSibling)
        observer.observe(marker.parentElement)
        window.addEventListener('scroll', update, { passive: true })
        window.addEventListener('resize', update)
        return () => {
            observer.disconnect()
            window.removeEventListener('scroll', update)
            window.removeEventListener('resize', update)
        }
    }, [])

    return <>
        <EditorialClose ref={end} authors={authors} paths={paths} slug={slug} title={article.title} date={date} />
        <Tray ref={tray} className="cortinilla" onKeyDown={e => {
            if (open && e.key === 'Escape') {
                trigger.current.focus({ preventScroll: true })
                setOpen(false)
            }
        }}>
            <button ref={trigger} type="button" aria-label="+ Información del artículo"
                aria-expanded={open} aria-controls="article-info" onClick={() => setOpen(!open)}>
                + Info<img src="/arrowDown.svg" alt="" />
            </button>
            <div id="article-info" hidden={!open} tabIndex={0} role="region" aria-label="Ficha del artículo">
                <div className="columns">
                    <div>
                        {article.title?.trim() && <p className="title">{article.title}</p>}
                        {(!!authors.length || timed) && <p className="signature">
                            {!!authors.length && <>Por {authors.map((a,i) => <React.Fragment key={a._id}>{i > 0 && ', '}{author(a)}</React.Fragment>)}</>}
                            {!!authors.length && timed && ' / '}
                            {timed && <>Lectura de {minutes} min.</>}
                        </p>}
                        {(format?.title || !!tags.length) && <div className="topics">
                            {format?.title && <div className="format">{taxonomy(format,'categorias')}</div>}
                            {!!tags.length && <ul>{tags.map(t => <li key={t._id}>{taxonomy(t,'etiquetas')}</li>)}</ul>}
                        </div>}
                    </div>
                    {article.headline?.trim() && <div>Intro<p className="intro">{article.headline}</p></div>}
                </div>
            </div>
        </Tray>
    </>
}

const Tray = styled.aside`
    @font-face { font-family: 'Info Mono'; font-weight: 600; src: url(${semibold}) format('truetype'); font-display: swap; }
    position: fixed;
    inset: auto 0 0;
    z-index: 999;
    background: white;
    color: #231F20;
    padding-bottom: env(safe-area-inset-bottom);
    &:has(button[aria-expanded=true]) { background: #F7F7F7; }
    &::before {
        content: '';
        position: absolute;
        inset: 0 0 auto;
        height: 2px;
        background: black;
        transform: scaleX(var(--progress,0));
        transform-origin: left;
        pointer-events: none;
    }
    button {
        width: 100%;
        height: 50px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 calc(var(--edge) - 1px) 0 var(--edge);
        font: 400 1rem/1.4 var(--regular);
        background: white;
        color: inherit;
        border-top: 1px solid black;
    }
    img { width: 15px; height: auto; flex-shrink: 0; }
    button[aria-expanded=false] img { transform: rotate(180deg); }
    @media (prefers-reduced-motion:no-preference) { img { transition: transform 180ms; } }
    a { color: inherit; text-decoration: none; }
    @media (hover:hover) { button:hover, a:hover { color: #FA4717; } }
    :focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }
    button:focus-visible, #article-info:focus-visible { outline-offset: -4px; }
    #article-info {
        background: #F7F7F7;
        border-top: 1px solid #D1D1D1;
        max-height: calc(100vh - var(--masthead) - 52px);
        max-height: calc(100dvh - var(--masthead) - 52px - env(safe-area-inset-bottom));
        overflow-y: auto;
        overscroll-behavior: contain;
    }
    .columns, .signature {
        font: 400 13px/1.4 var(--mono);
        letter-spacing: .04em;
        text-transform: uppercase;
        overflow-wrap: anywhere;
    }
    .columns { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); align-items: start; gap: 48px; padding: 28px var(--edge); }
    p, ul { margin: 0; padding: 0; }
    .title, .intro { font: 400 26px/1.13 var(--regular); letter-spacing: normal; text-transform: none; }
    .intro { font-size: 17px; line-height: 1.32; }
    .title + .signature, .intro { margin-top: 8px; }
    * + .topics { margin-top: 20px; }
    .format { font-family: 'Info Mono', var(--mono); font-weight: 600; font-synthesis: none; }
    .format + ul { margin-top: 2px; }
    ul { display: flex; flex-direction: column; gap: 2px 16px; list-style: none; }
    li, a { font: inherit; letter-spacing: inherit; }
    @media(max-width:680px) {
        .columns { grid-template-columns: minmax(0,1fr); gap: 24px; padding: 22px var(--edge); }
        .columns, .signature { font-size: 12px; }
        .title { font-size: 24px; }
        .intro { font-size: 16px; }

        * + .topics { margin-top: 16px; }
        .format + ul { margin-top: 0; }
        .topics a { display: inline-flex; align-items: center; min-height: 24px; vertical-align: top; }
        .signature a { padding-block: 3px; }
        ul { row-gap: 5px; flex-direction: row; flex-wrap: wrap; }
    }
`
