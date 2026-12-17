import React, { useEffect, useRef, useState } from 'react'
import styled from 'styled-components'
import { useStaticQuery, graphql, Link } from 'gatsby'
import { selections, destination } from '../../bottomNavigation'
import Search from './Search'

export default function Header({ query }) {
    const data = useStaticQuery(graphql`
        query EditorialMenu {
            sanitySettingsPage {
                bottomNavigation
                donaLink
                logoSize
                navSize
                logoNegro {
                    alt
                    asset {
                        url
                        metadata { dimensions { width height } }
                    }
                }
                otrosLinks { _key texto url }
            }
            allSanityCategoriasPage(sort: {fields: order, order: ASC}) {
                nodes { title slug { current } }
            }
            allSanityTagsPage { nodes { title slug { current } } }
            allSanityArticulosPage { distinct(field: tags___slug___current) }
        }
    `)
    const settings = data.sanitySettingsPage
    const used = new Set(data.allSanityArticulosPage.distinct)
    const tags = data.allSanityTagsPage.nodes.filter(tag => used.has(tag.slug.current))
        .sort((a, b) => a.title.localeCompare(b.title, 'es'))
    const items = selections(settings)
    const dialog = useRef(null)
    const trigger = useRef(null)
    const [open, setOpen] = useState(false)
    const [expanded, setExpanded] = useState(false)

    useEffect(() => {
        if (!open) return
        const root = document.documentElement
        const previous = root.style.overflow
        root.style.overflow = 'hidden'
        // React 17 does not forward autoFocus on dialog. Set it before
        // showModal so WebKit skips the logo during initial focus.
        const menu = dialog.current
        menu.setAttribute('autofocus', '')
        menu.showModal()
        if (document.activeElement !== menu) menu.focus({ preventScroll: true })
        return () => { root.style.overflow = previous }
    }, [open])

    function close() {
        dialog.current.close()
        setOpen(false)
        setExpanded(false)
        trigger.current.focus({ preventScroll: true })
    }

    const { url, metadata } = settings.logoNegro.asset
    const logo = (
        <Link className="logo" to="/" aria-label="Contextual · Inicio">
            <img src={url} width={metadata.dimensions.width} height={metadata.dimensions.height} alt={settings.logoNegro.alt || 'Contextual'} />
        </Link>
    )
    return (
        <HeaderContainer $height={settings.navSize} $width={settings.logoSize}>
            {logo}
            <button className="toggle" ref={trigger} aria-label="Abrir menú" aria-haspopup="dialog"
                aria-expanded={open} onClick={() => setOpen(true)}>
                <svg width="30" height="20" aria-hidden="true"><path d="M0 1H30 M0 8H30 M0 15H30" /></svg>
            </button>
            <dialog ref={dialog} aria-label="Menú de navegación"
                onCancel={event => { event.preventDefault(); close() }}
                onClick={event => {
                    if (event.target === dialog.current || event.target.closest('a')) close()
                }}>
                {open && <div className="panel">
                    <div className="masthead">
                        {logo}
                        <button className="toggle" aria-label="Cerrar menú" onClick={close}>
                            <svg width="24" height="24" aria-hidden="true"><path d="M1 1L23 23 M23 1L1 23" /></svg>
                        </button>
                    </div>
                    <Search query={query} closeHeader={close} />
                    <nav aria-label="Índice editorial">
                        <div>
                            {!!items.length && <section className="explore">
                                <h2 className="meta">Explorar</h2>
                                {items.map(item => <Link key={item.route} to={destination(item.route)}>{item.title}</Link>)}
                            </section>}
                            <section className="formats">
                                <h2 className="meta">Formatos</h2>
                                {data.allSanityCategoriasPage.nodes.map(({ slug, title }) =>
                                    <Link key={slug.current} to={'/categorias/' + slug.current}>{title}</Link>)}
                            </section>
                        </div>
                        <section className="tags">
                            <h2 className="meta">
                                <span>Índice de etiquetas</span>
                                <button aria-expanded={expanded} aria-controls="tag-index" onClick={() => setExpanded(!expanded)}>
                                    Índice de etiquetas
                                    <svg width="16" height="10" aria-hidden="true"><path d="M1 1L8 8L15 1" /></svg>
                                </button>
                            </h2>
                            <div id="tag-index" className={expanded ? "expanded" : ""}>
                                {tags.map(({ slug, title }) =>
                                    <Link key={slug.current} to={'/etiquetas/' + slug.current}>{title}</Link>)}
                            </div>
                        </section>
                        <section className="about">
                            <h2 className="meta">Contextual</h2>
                            <Link to="/archivo">Archivo</Link>
                            <Link to="/manifesto">Manifiesto</Link>
                            {settings.otrosLinks?.map(link =>
                                <a key={link._key} href={link.url} rel="noreferrer" target="_blank">{link.texto}</a>)}
                            {settings.donaLink && <a href={settings.donaLink} rel="noreferrer" target="_blank">Donaciones</a>}
                        </section>
                    </nav>
                </div>}
            </dialog>
        </HeaderContainer>
    )
}

const HeaderContainer = styled.header`
    position: fixed;
    z-index: 3;
    width: 100%;
    background: white;
    &, .masthead {
        height: 60px;
        @media (max-width: 680px) { height: ${p => p.$height}px; }
    }
    .logo {
        display: block;
        position: relative;
        width: 150px;
        img { display: block; width: 100%; height: auto; }
        margin: auto;
        top: 15px;
        @media (max-width: 680px) { width: ${p => p.$width}px; }
    }
    button {
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 44px;
        min-width: 44px;
        color: inherit;
    }
    .toggle {
        position: absolute;
        top: 8px;
        right: 13px;
        svg { fill: none; stroke: currentColor; stroke-width: 2; }
    }
    :focus-visible { outline: 2px solid #231F20; outline-offset: 2px; }
    dialog {
        position: fixed;
        inset: 0 0 auto;
        margin: 0;
        padding: 0;
        border: none;
        max-width: none;
        width: 100%;
        max-height: 100vh;
        max-height: 100dvh;
        overflow: auto;
        overscroll-behavior: contain;
        background: #F7F7F7;
        color: #231F20;
        &::backdrop { background: rgba(0,0,0,.25); }
        .panel { padding: 0 clamp(20px, 3.5vw, 72px) 48px; }
        a {
            color: inherit;
            text-decoration: none;
            overflow-wrap: anywhere;
        }
        @media (hover: hover) {
            a:hover, button:hover { color: #FA4717; }
        }
        a:active, button:active { color: #FA4717; }
    }
    nav {
        display: grid;
        grid-template-columns: 1fr 3fr 0.85fr;
        gap: 5vw;
        padding-top: 32px;
        font: 400 18px/1.2 var(--regular);
        h2 { margin: 0 0 18px; font-weight: 400; }
        a { display: block; width: fit-content; max-width: 100%; padding: 5px 0; }
    }
    .explore { font-size: clamp(28px, 2.4vw, 32px); margin-bottom: 32px; }
    .formats { font-size: 19px; }
    .tags {
        font-size: 17px;
        button { display: none; }
        #tag-index { columns: 3; column-gap: 2vw; }
        a { break-inside: avoid; }
    }
    @media (max-width: 1050px) {
        nav { grid-template-columns: 1fr 2fr 0.9fr; gap: 3vw; }
        .tags #tag-index { columns: 2; }
    }
    @media (max-width: 760px) {
        dialog .panel { padding-bottom: calc(24px + env(safe-area-inset-bottom)); }
        nav {
            display: block;
            padding-top: 24px;
            h2 { margin-bottom: 8px; }
            a { display: flex; align-items: center; min-height: 44px; }
        }
        .explore { font-size: 30px; margin-bottom: 24px; }
        .formats, .about {
            display: grid;
            grid-template-columns: repeat(2,minmax(0,1fr));
            column-gap: 16px;
            h2 { grid-column: 1 / -1; }
        }
        .tags {
            border-block: 1px solid #D1D1D1;
            margin: 18px 0 24px;
            h2 { margin: 0; }
            span { display: none; }
            button {
                display: flex;
                justify-content: space-between;
                width: 100%;
                min-height: 52px;
                font: inherit;
                letter-spacing: inherit;
                text-transform: inherit;
                svg { stroke: currentColor; fill: none; stroke-width: 1.5; }
                &[aria-expanded=true] svg { transform: rotate(180deg); }
            }
            #tag-index:not(.expanded) { display: none; }
            #tag-index { column-gap: 16px; padding-bottom: 16px; }
        }
    }
`
