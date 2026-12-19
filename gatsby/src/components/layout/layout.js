import React from 'react'
import styled from 'styled-components'
import { Normalizer } from '../styles/Normalizer'
import { Typography } from '../styles/Typography'
import Header from './header'
import Footer from './footer'

export default function Layout({ children }) {
    return <Site>
        <Normalizer />
        <Typography />
        <Header />
        <main>{children}</main>
        <Footer />
    </Site>
}

const Site = styled.div`
    --masthead: 68px;
    --edge: 5.5vw;
    @media (max-width: 840px) { --masthead: 64px; }
    /* Existing templates already reserve 60px. */
    > main { padding-top: calc(var(--masthead) - 60px); }
    > main #article-info { --image-header: var(--masthead); }
    > header, > footer, > dialog {
        a:focus-visible, button:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }
        @media (hover:hover) { a:hover, button:hover { color: #FA4717; } }
    }
`
