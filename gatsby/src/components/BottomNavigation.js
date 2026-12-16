import React from 'react'
import { graphql, Link, useStaticQuery } from 'gatsby'
import styled from 'styled-components'
import { destination, selections } from '../bottomNavigation'

export default function BottomNavigation() {
    const { sanitySettingsPage } = useStaticQuery(graphql`
        query BottomNavigationSettings {
            sanitySettingsPage { bottomNavigation }
        }
    `)
    const items = selections(sanitySettingsPage)
    if (!items.length) return null
    return (
        <Bar aria-label="Navegación editorial">
            {items.map(({ route, title }) => (
                <Link key={route} to={destination(route)}>{title}</Link>
            ))}
        </Bar>
    )
}

const Bar = styled.nav`
    position: sticky;
    bottom: 0;
    z-index: 1;
    display: flex;
    justify-content: space-around;
    background: #231F20;
    color: #F4F5F0;
    border-block: 1px solid #231F20;
    font: 400 var(--paragraph)/1.32 var(--regular);
    a {
        flex: 1 1 auto;
        display: grid;
        place-items: center;
        padding: 10px 4px;
        min-height: 44px;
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
    @media (max-width: 600px) {
        font-size: clamp(13.125px, 4.171875vw, 16.875px);
    }
`
