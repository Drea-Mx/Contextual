import React from 'react'
import styled from 'styled-components'
import Identity from './Identity'
import Navigation, { useNavigation } from './Navigation'

function footerCopy(blocks = []) {
    const lines = blocks.flatMap(block =>
        (block.children || []).map(span => span.text || '').join('').split('\n')
    ).map(line => line.trim()).filter(Boolean)
    // The historical block starts with the location and includes old navigation prompts.
    const legacy = /^DESDE\s*→/i.test(lines[0] || '')
    const credit = lines.find(line => /^NT CONTEXTUAL\b/i.test(line))
        ?.replace(' ← NUESTRA TYPE', '') || 'NT CONTEXTUAL by Nodo™'
    const nodo = blocks.flatMap(block => block.markDefs || [])
        .find(mark => /^https?:\/\/(www\.)?nodotypefoundry\.com(\/|$)/i.test(mark.href))?.href
    return {
        description: (!legacy && lines[0]) || 'Espacio de reflexión, análisis, cuestionamiento y confrontación. Proyecto editorial independiente, libre de publicidad y trackers que recopilan tus datos.',
        location: lines.find(line => /^DESDE\s*→/i.test(line)) || 'DESDE → MTY.NL.MX',
        email: lines.find(line => /CONTEXTUAL\.MX\s*←/i.test(line)) || 'HOLA[@]CONTEXTUAL.MX ← CORREO',
        credit,
        nodo: nodo || 'https://nodotypefoundry.com',
    }
}

export default function Footer() {
    const nav = useNavigation()
    const copy = footerCopy(nav.footerText || [])
    return <Base>
        <Navigation navigation={nav} />
        <div className="identity">
            <Identity light fallback={nav.settings.logoBlanco.asset.url} />
            <p>{copy.description}</p>
            <p>{copy.location}<br />{copy.email}</p>
            <p>{copy.credit.endsWith('Nodo™')
                ? <>{copy.credit.slice(0, -5)}<a href={copy.nodo}>Nodo™</a></>
                : copy.credit}</p>
        </div>
    </Base>
}

const Base = styled.footer`
    display: grid;
    grid-template-columns: 1fr min(40vw, 534px);
    align-items: center;
    background: #231F20;
    color: white;
    padding: clamp(88px, 7.5vw, 120px) var(--edge) clamp(112px, 10vw, 160px);
    .identity {
        font: 400 clamp(18px, 1.55vw, 20px)/1.3 var(--regular);
        overflow-wrap: anywhere;

        p { font: inherit; margin: 30px 0 0; letter-spacing: normal; }
        p + p { margin-top: 56px; }
        p:last-child { margin-top: 28px; }
    }
    @media(max-width: 840px) {
        grid-template-columns: 100%;
        padding: 64px var(--edge) calc(88px + env(safe-area-inset-bottom));
        gap: 64px;
        .identity {
            max-width: 480px;
            font-size: 17px;
            p { margin: 20px 0 0; }
            p + p { margin-top: 32px; }
        }
    }
`
