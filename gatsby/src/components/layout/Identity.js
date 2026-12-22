import React, { useEffect, useState } from 'react'
import { Link } from 'gatsby'
import styled from 'styled-components'

export default function Identity({ fallback, light = false }) {
    const [ready, setReady] = useState(false)
    useEffect(() => {
        let mounted = true
        document.fonts?.load('400 26px "NT Contextual"', '«contextual»')
            .then(faces => { if (mounted && faces.length) setReady(true) })
            .catch(() => {}) // Keep the original mark if the font is unavailable.
        return () => { mounted = false }
    }, [])
    return <Mark to="/" aria-label="Contextual · Inicio" className={light ? 'light' : 'dark'}>
        {ready ? <span aria-hidden="true"><span>«</span><span className="word">contextual</span><span>»</span></span>
            : <img src={fallback} alt="" />}
    </Mark>
}

const Mark = styled(Link)`
    display: flex;
    align-items: center;
    justify-content: center;
    width: 6em;
    height: 1.37em;
    min-height: 44px;
    white-space: nowrap;
    font: 400 25.6px/1 var(--regular);
    font-feature-settings: "ss01" 1;
    letter-spacing: normal;
    &&.dark { color: var(--identity-color, #231F20); }
    &&.light { color: #F4F5F0; font-size: min(82px, 6.66vw); margin-left: auto; }
    .word { letter-spacing: -.0205em; margin: 0 .14em 0 .10em; }
    img { width: 100%; height: auto; }
    @media (max-width: 840px) {
        font-size: 20.5px;
        &&.light { margin-left: 0; font-size: min(80px, calc((100vw - 2 * var(--edge)) / 6)); }
    }
`
