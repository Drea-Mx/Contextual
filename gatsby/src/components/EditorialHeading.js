import React, { useState } from 'react'
import { Link } from 'gatsby'
import styled, { css } from 'styled-components'

export const navigationSurface = css`
    background: #F7F7F7;
    color: #231F20;
    font: 400 1rem/1.32 var(--regular);
    overflow-wrap: anywhere;
    .meta { font-weight: 400; }
    a {
        color: inherit;
        text-decoration: none;
        &:hover, &:active { color: #FA4717; }
    }
    a:focus-visible, button:focus-visible {
        outline: 2px solid #231F20;
        outline-offset: 2px;
    }
`

function FormatTags({ tags }) {
    const [open, setOpen] = useState(false)
    const compact = tags.length > 8
    return (
        <section className={compact ? 'collapsible' : ''}>
            <h2 className="meta">
                <span>Etiquetas</span>
                {compact && <button aria-expanded={open} aria-controls="format-tags" onClick={() => setOpen(!open)}>
                    Etiquetas
                    <svg width="16" height="10" aria-hidden="true"><path d="M1 1L8 8L15 1" /></svg>
                </button>}
            </h2>
            <ul id="format-tags" className={open ? 'expanded' : ''}>
                {tags.map(tag => <li key={tag.slug.current}>
                    <Link to={'/etiquetas/' + tag.slug.current}>{tag.title}</Link>
                </li>)}
            </ul>
        </section>
    )
}

export default function EditorialHeading({ label, title, tags, count }) {
    return (
        <Surface>
            <p className="meta">{label}</p>
            <h1>{title}</h1>
            {!!tags?.length && <FormatTags tags={tags} />}
            {count != null && <div className="results">
                <p className="meta">{count} {count === 1 ? 'resultado' : 'resultados'}</p>
                <Link to="/">Limpiar búsqueda</Link>
            </div>}
        </Surface>
    )
}

const Surface = styled.div`
    ${navigationSurface}
    padding: 32px 1.33rem;
    margin: 0 24px 24px 0;
    @media (max-width: 639px) { padding-inline: var(--edge); }
    h1 {
        font: 400 clamp(34px, 4vw, 64px)/1.06 var(--regular);
        margin: 20px 0 0;
    }
    section, .results { margin-top: 32px; }
    .results { display: flex; gap: 16px; align-items: center; flex-wrap: wrap; justify-content: space-between; }
    button { display: none; }
    ul {
        list-style: none;
        margin-top: 14px;
        columns: 155px 3;
        column-gap: 20px;
    }
    li { break-inside: avoid; }
    a { display: inline-block; padding: 5px 0; font-size: 17px; }
    @media (max-width: 680px) {
        margin-right: 0;
        padding-block: 26px;
        ul { columns: 2; }
        a { display: flex; align-items: center; min-height: 44px; }
        .collapsible {
            margin-top: 20px;
            span, ul:not(.expanded) { display: none; }
            button {
                display: flex;
                width: 100%;
                align-items: center;
                justify-content: space-between;
                min-height: 44px;
                font: inherit;
                letter-spacing: inherit;
                text-transform: inherit;
                color: inherit;
                svg { fill: none; stroke: currentColor; stroke-width: 1.5; }
                &[aria-expanded=true] svg { transform: rotate(180deg); }
            }
        }
    }
`
