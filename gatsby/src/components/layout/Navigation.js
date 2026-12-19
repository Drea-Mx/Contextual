import React from 'react'
import { graphql, Link, useStaticQuery } from 'gatsby'
import styled from 'styled-components'
import { destination, selections } from '../../bottomNavigation'

export function useNavigation() {
    const { sanitySettingsPage: settings, sanityFooterPage: footer } = useStaticQuery(graphql`
        query NavigationSettings {
            sanitySettingsPage {
                bottomNavigation
                navSize
                donaLink
                logoNegro { asset { url } }
                logoBlanco { asset { url } }
                otrosLinks { texto url }
            }
            sanityFooterPage {
                urlDona
                urlSubstack
                redesSociales { url }
                _rawTextoDescriptivo
            }
        }
    `)
    const available = selections(settings)
    const items = ['ciudad', 'sonoro', 'desvarios'].map(route =>
        available.find(item => item.route === route)).filter(Boolean)
    const instagram = footer.redesSociales?.find(({url}) => /instagram\.com\//i.test(url))?.url
    const substack = footer.urlSubstack || settings.otrosLinks?.find(l => l.texto === 'Substack')?.url
    return { settings, items, instagram, substack, footerText: footer._rawTextoDescriptivo, donate: settings.donaLink || footer.urlDona }
}

export function Explore({ items }) {
    return items.map(item => <Link key={item.route} to={destination(item.route)}>{item.title}</Link>)
}

export default function Navigation({ navigation }) {
    const { items, instagram, substack, donate } = navigation
    return <Groups aria-label="Índice editorial">
        <section>
            <h2>Explorar</h2>
            <Explore items={items} />
        </section>
        <section>
            <h2>Contextual</h2>
            <Link to="/archivo/">Archivo</Link>
            <Link to="/manifesto/">Manifiesto</Link>
            {donate && <a href={donate}>Donaciones</a>}
        </section>
        <div>
            {instagram && <a href={instagram}>Instagram</a>}
            {substack && <a href={substack}>Substack</a>}
        </div>
    </Groups>
}

const Groups = styled.nav`
    font: 400 clamp(40px, 3vw, 44px)/1.31 var(--regular);
    display: grid;
    gap: clamp(64px, 8vh, 80px);
    h2 {
        font: 400 13px/1.16 var(--mono);
        text-transform: uppercase;
        letter-spacing: .05rem;
        margin: 0 0 14px 2px;
    }
    a { display: block; width: fit-content; }
    div { font-size: 24px; }
    @media (max-width: 840px) {
        font-size: clamp(29px, 8.2vw, 32px);
        gap: 44px;
        h2 { font-size: 11px; margin-bottom: 10px; }
        div { font-size: 19px; }
        a { display: flex; align-items: center; min-height: 38px; }
        div a { min-height: 29px; }
    }
`
