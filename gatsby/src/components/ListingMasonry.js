import React, { useEffect, useLayoutEffect, useState } from 'react'
import styled from 'styled-components'
import { XMasonry } from 'react-xmasonry'

const tablet = 640
const desktop = 1280
const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

// All listings span the page. Supply the correct target on mount: XMasonry
// only recalculates its column count when the container width changes.
function columnWidth() {
    if (typeof document === 'undefined') return 400
    const width = document.documentElement.clientWidth
    const columns = width < tablet ? 1 : width < desktop ? 2 : 4
    return Math.max(1, width / columns)
}

export default function ListingMasonry(props) {
    const [target, setTarget] = useState(columnWidth)
    useBrowserLayoutEffect(() => {
        const resize = () => setTarget(columnWidth())
        window.addEventListener('resize', resize)
        return () => window.removeEventListener('resize', resize)
    }, [])

    return <Grid {...props} targetBlockWidth={target} responsive />
}

// XMasonry 3 renders fixed inline widths on the server. Use the available
// tracks until the client replaces the static blocks with measured ones.
const Grid = styled(XMasonry)`
    width: 100%;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    @media (min-width: ${tablet}px) {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    @media (min-width: ${desktop}px) {
        grid-template-columns: repeat(4, minmax(0, 1fr));
    }
    > .xblock-static {
        width: auto !important;
        min-width: 0;
        align-self: start;
        @media (min-width: ${tablet}px) {
            &[data-width="2"] { grid-column: span 2; }
        }
    }
`
