import React, { useEffect, useRef } from 'react'
import { Link } from 'gatsby'
import styled from 'styled-components'
import { destination } from '../bottomNavigation'
import { useNavigation } from './layout/Navigation'

export default function BottomNavigation() {
    const { items } = useNavigation()
    const bar = useRef(null)
    useEffect(() => {
        const element = bar.current
        const footer = element?.closest('main')?.nextElementSibling
        if (!footer) return
        const observer = new IntersectionObserver(([entry]) => {
            element.classList.toggle('at-footer', entry.isIntersecting)
        })
        observer.observe(footer)
        return () => observer.disconnect()
    }, [items.length])
    if (!items.length) return null
    return (
        <Bar ref={bar} aria-label="Navegación editorial">
            {items.map(({ route, title }) => (
                <Link key={route} to={destination(route)}>{title}</Link>
            ))}
        </Bar>
    )
}

const Bar = styled.nav`
    position: sticky;
    &.at-footer:not(:focus-within) { opacity: 0; visibility: hidden; pointer-events: none; }
    @media (prefers-reduced-motion: no-preference) {
        transition: opacity 150ms ease, visibility 150ms;
    }
    bottom: 0;
    z-index: 1;
    display: flex;
    justify-content: space-around;
    background: #231F20;
    color: #F4F5F0;
    padding-bottom: env(safe-area-inset-bottom);
    font: 400 18px/1.32 var(--regular);
    a {
        flex: 1 1 auto;
        display: grid;
        place-items: center;
        padding: 10px 4px;
        min-height: 50px;
        color: inherit;
        text-decoration: none;
        transition: color 180ms;
        text-align: center;
        overflow-wrap: anywhere;
    }
    a[aria-current="page"], a:active { color: #FA4717; }
    @media (hover: hover) {
        a:hover { color: #FA4717; }
    }
    @media (prefers-reduced-motion: reduce) {
        a { transition: none; }
    }
    a:focus-visible { outline: 2px solid currentColor; outline-offset: -4px; }
    @media (min-width: 841px) { display: none; }
`
