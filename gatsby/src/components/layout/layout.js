import { coverColors } from '../FullBleed'
import React from 'react'
import styled from 'styled-components'
import { Normalizer } from '../styles/Normalizer'
import { Typography } from '../styles/Typography'
import Header from './header'
import Footer from './footer'

export default function Layout({ children, bleed }) {
    return <Site $bleed={bleed}>
        <Normalizer />
        <Typography />
        <Header overlay={!!bleed} />
        <main>{children}</main>
        <Footer />
    </Site>
}

const Site = styled.div`
    --masthead: 68px;
    @media (max-width: 840px) { --masthead: 64px; }
    /* Existing templates already reserve 60px. */
    > main { padding-top: ${({ $bleed }) => $bleed ? '0' : 'calc(var(--masthead) - 60px)'}; }
    ${({ $bleed }) => $bleed && coverColors($bleed)}
    > main #article-info { --image-header: var(--masthead); }
    > header, > dialog {
        a, a:hover, button { text-decoration: none; }
        a.dark:hover { color: var(--identity-color, #231F20); }
    }
    > header, > footer, > dialog {
        a:focus-visible, button:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }
        @media (hover:hover) { a:hover, button:hover { color: #FA4717; } }
    }
`
