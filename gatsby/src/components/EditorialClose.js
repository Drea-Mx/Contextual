import React, { forwardRef, useEffect, useRef, useState } from 'react'
import { Link, graphql, useStaticQuery } from 'gatsby'
import styled from 'styled-components'
import BlockContent from '@sanity/block-content-to-react'
import icon from '../assets/images/icon.png'

const serializers = {
    marks: {
        link: ({ mark, children }) => /^(https?:\/\/|mailto:)/i.test(mark.href)
            ? <a href={mark.href}>{children}</a> : <>{children}</>
    }
}

function blocks(author) {
    return Array.isArray(author.editorialBio) ? author.editorialBio.filter(block =>
        block?._type === 'block' && block.children?.some(span => span.text?.trim())
    ) : []
}

function Sharing({ title, url, date }) {
    const [native, setNative] = useState(false)
    const [status, setStatus] = useState('')
    const timer = useRef()
    useEffect(() => {
        setNative(typeof navigator.share === 'function' &&
            (!navigator.canShare || navigator.canShare({ title, url })))
        return () => clearTimeout(timer.current)
    }, [title, url])

    async function copy() {
        clearTimeout(timer.current)
        try {
            await navigator.clipboard.writeText(url)
            setStatus('copied')
            timer.current = setTimeout(() => setStatus(''), 2300)
        } catch {
            setStatus('manual')
        }
    }

    return <>
        <div className="share">
            <span>Compartir vía ↗</span>
            <div className="actions">
            <a href={'https://wa.me/?text=' + encodeURIComponent(title + ' ' + url)}
                target="_blank" rel="noopener noreferrer">WhatsApp</a>
            <button type="button" aria-live="polite" onClick={copy}>
                {status === 'copied' ? 'Enlace copiado' : 'Copiar enlace'}
            </button>
            {native && <button type="button" onClick={async () => {
                try { await navigator.share({ title, url }) }
                catch (err) { if (err.name !== 'AbortError') setStatus('manual') }
            }}>Más opciones</button>}
            </div>
            <span className="date">{date}</span>
        </div>
        {status === 'manual' && <input aria-label="Enlace para copiar" readOnly value={url} onFocus={e => e.target.select()} />}
    </>
}

export default forwardRef(function EditorialClose({ authors, paths, title, slug, date }, ref) {
    const { site } = useStaticQuery(graphql`query ClosingSite { site { siteMetadata { siteUrl } } }`)
    const url = new URL('/contenido/' + slug + '/', site.siteMetadata.siteUrl).href
    const bios = authors.filter(a => blocks(a).length || a.descripcionAutor?.trim())
    return <End ref={ref} id="cierre" className={bios.length ? 'with-bio' : ''}>
        <img alt="" width="32" height="32" src={icon} />
        <div className="rule" />
        <Sharing title={title} url={url} date={date} />
        {bios.map(a => <div className="bio" key={a._id}>
            <div>Acerca del autor / {paths[a._id] ? <Link to={paths[a._id]}>{a.title}</Link> : a.title}</div>
            <div className="copy">
                {blocks(a).length ? <BlockContent blocks={blocks(a)} serializers={serializers} />
                    : <p>{a.descripcionAutor}</p>}
            </div>
        </div>)}
    </End>
})

const End = styled.footer`
    display: grid;
    grid-template-columns: 32px minmax(0,1fr);
    column-gap: 16px;
    padding: 0 var(--edge) 56px;
    &.with-bio { padding-bottom: 48px; }
    scroll-margin-top: 25vh;
    color: #231F20;
    font: 400 12.5px/1.4 var(--mono);
    text-transform: uppercase;
    letter-spacing: .04em;
    overflow-wrap: anywhere;
    > * { grid-column: 2; }
    img { grid-area: 1 / 1 / 3 / 2; width: 32px; height: 32px; border-radius: 50%; }
    .rule { margin-top: 16px; height: 1px; background: currentColor; }
    .share, .actions { display: flex; align-items: center; gap: 4px clamp(12px, 1.7vw, 20px); }
    .share { margin-top: 8px; }
    .share span, .actions > * { white-space: nowrap; }
    .actions { flex-wrap: wrap; }
    .date { margin-left: auto; }
    a, button { font: inherit; color: inherit; letter-spacing: inherit; text-transform: inherit; text-decoration: none; }
    .share a, button { display: inline-flex; align-items: center; min-height: 32px; padding: 0; }
    .copy a { text-decoration: underline; text-underline-offset: 3px; }
    @media (hover: hover) { a:hover, button:hover { color: #FA4717; } }
    a:focus-visible, button:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }
    input { width: 100%; }
    .bio { margin-top: 40px; max-width: 420px; }
    .bio + .bio { margin-top: 28px; }
    .copy, .copy p { font: 400 16px/1.4 var(--regular); text-transform: none; letter-spacing: normal; }
    .copy { margin-top: 8px; }
    .copy p + p { margin-top: .75em; }
    .copy em { font-family: var(--italic); }
    @media(max-width: 680px) {
        grid-template-columns: 28px minmax(0,1fr) auto;
        column-gap: 12px;
        padding-bottom: 48px;
        &.with-bio { padding-bottom: 44px; }
        font-size: 12px;
        img { grid-row: 1; width: 28px; height: 28px; }
        .rule { grid-area: 1 / 2; align-self: center; margin: 0; }
        .share { display: contents; }
        .date { grid-area: 1 / 3; align-self: center; }
        .share > span:first-child, .actions, input, .bio { grid-column: 1 / -1; }
        .share > span:first-child { margin-top: 24px; }
        .actions { flex-direction: column; align-items: flex-start; gap: 0; margin-top: 8px; }
        .share .actions > * { min-height: 24px; height: 24px; margin-block: 0; }
        .bio { margin-top: 32px; max-width: 100%; }
    }
`
