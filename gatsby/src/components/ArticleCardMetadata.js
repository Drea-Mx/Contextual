import React from 'react'
import styled from 'styled-components'
import bold from '../assets/fonts/RobotoMono-Bold.woff2'

// Sanity supplies calendar dates without a time zone.
function formatDate(value) {
    if (!value) return null
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return null
    const day = String(date.getUTCDate()).padStart(2, '0')
    const month = date.toLocaleString('es-ES', { month: 'short', timeZone: 'UTC' })
    return `${day}.${month}.${date.getUTCFullYear()}`
}

export default function ArticleCardMetadata({ node }) {
    const date = formatDate(node.fecha)
    const category = node.categoria?.title?.trim()
    const minutes = node.lecturaDeXMinutos
    const hasTime = minutes > 0
    if (!date && !category && !hasTime) return null

    return (
        <Metadata className="meta">
            {date && <li><time dateTime={node.fecha}>{date}</time></li>}
            {category && <li><span>{category}</span></li>}
            {hasTime && <li>{minutes} min</li>}
        </Metadata>
    )
}

const Metadata = styled.ul`
    @font-face {
        font-family: 'Roboto Mono Card';
        src: url('${bold}') format('woff2');
        font-weight: 700;
        font-style: normal;
        font-display: swap;
    }
    display: flex;
    flex-wrap: wrap;
    gap: 5px 6px;
    text-align: left;
    font-weight: 400;
    font-synthesis: none;

    li {
        display: flex;
        align-items: baseline;
        min-width: 0;
        white-space: nowrap;
    }
    li + li::before {
        content: '•';
        margin-right: 6px;
    }
    span {
        font-family: 'Roboto Mono Card', var(--mono);
        font-weight: 700;
        white-space: normal;
        overflow-wrap: anywhere;
    }
`
