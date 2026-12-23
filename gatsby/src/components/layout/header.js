import React, { useEffect, useRef, useState } from 'react'
import styled from 'styled-components'
import Identity from './Identity'
import Navigation, { Explore, useNavigation } from './Navigation'

export default function Header({ overlay }) {
    const navigation = useNavigation()
    const header = useRef(null)
    const trigger = useRef(null)
    const dialog = useRef(null)
    const [open, setOpen] = useState(false)

    const [inputMode, setInputMode] = useState(null)

    useEffect(() => {
        const keyboard = () => setInputMode('keyboard')
        const pointer = event => setInputMode(event.pointerType)
        window.addEventListener('keydown', keyboard, true)
        window.addEventListener('pointerdown', pointer, true)
        return () => {
            window.removeEventListener('keydown', keyboard, true)
            window.removeEventListener('pointerdown', pointer, true)
        }
    }, [])

    useEffect(() => {
        const bar = header.current
        const cover = overlay && document.querySelector('[data-cover-photo]')
        function syncSurface() {
            if (cover) bar.classList.toggle('solid', cover.getBoundingClientRect().bottom < bar.offsetHeight)
        }
        syncSurface()
        const observer = cover && new ResizeObserver(syncSurface)
        if (cover) observer.observe(cover)
        let last = window.scrollY
        function scroll() {
            syncSurface()
            const top = Math.max(0, Math.min(window.scrollY, document.documentElement.scrollHeight - window.innerHeight))
            if (top > 0 && Math.abs(top - last) < 5) return
            bar.classList.toggle('away', top > bar.offsetHeight && top > last && !dialog.current.open)
            last = top
        }
        window.addEventListener('scroll', scroll, { passive: true })
        return () => {
            observer?.disconnect()
            window.removeEventListener('scroll', scroll)
        }
    }, [overlay])

    useEffect(() => {
        if (!open) return
        const root = document.documentElement
        const previous = root.style.overflow
        root.style.overflow = 'hidden'
        const menu = dialog.current
        menu.showModal()
        return () => { root.style.overflow = previous }
    }, [open])

    function close() {
        dialog.current.close()
        setOpen(false)
        trigger.current.focus({ preventScroll: true })
    }

    return <>
        <Bar data-overlay={overlay || undefined} ref={header} onFocus={() => header.current.classList.remove('away')}>
            <Identity fallback={navigation.settings.logoNegro.asset.url} />
            <nav aria-label="Principal">
                <Explore items={navigation.items} />
            </nav>
            <Toggle data-input={inputMode} ref={trigger} aria-label="Abrir menú" aria-haspopup="dialog"
                aria-expanded={open} aria-controls="menu" onClick={() => setOpen(true)}>[+]</Toggle>
        </Bar>
        <Panel id="menu" ref={dialog} aria-label="Menú de navegación"
            onCancel={event => { event.preventDefault(); close() }}
            onClick={event => { if (event.target.closest('a')) close() }}>
            {open && <>
                <Toggle data-input={inputMode} aria-label="Cerrar menú" onClick={close}>[-]</Toggle>
                <Navigation navigation={navigation} />
            </>}
        </Panel>
    </>
}

const Toggle = styled.button`
    position: absolute;
    top: calc(var(--masthead) / 2 - 22px);
    right: calc(var(--edge) - 10px);
    width: 44px;
    height: 44px;
    font: 400 22px/1 var(--regular);
    color: inherit;
    &[data-input='keyboard']:focus { outline: 2px solid currentColor; outline-offset: 3px; }
    &[data-input='touch']:focus { outline: none; }
    @media(max-width: 840px) { font-size: 21px; }
`

const Bar = styled.header`
    position: fixed;
    z-index: 5;
    inset: 0 0 auto;
    height: var(--masthead);
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: white;
    color: #231F20;
    padding: 0 calc(var(--edge) + 57px) 0 var(--edge);
    font: 400 20px/1.16 var(--regular);
    nav { display: flex; align-items: center; gap: 24px; }
    a { display: flex; align-items: center; min-height: 44px; }

    &[data-overlay]:not(.solid) {
        background: transparent;
        color: var(--ink);
        --identity-color: var(--ink);
        img { filter: var(--logo-filter); }
    }
    &.away { transform: translateY(-100%); }
    @media (prefers-reduced-motion: no-preference) { transition: transform 250ms ease; }
    @media (max-width: 840px) {
        padding: 0;
        justify-content: center;
        nav { display: none; }

    }
`

const Panel = styled.dialog`
    position: fixed;
    inset: 0;
    width: 100%;
    max-width: none;
    height: 100%;
    height: 100dvh;
    max-height: none;
    margin: 0;
    border: 0;
    background: #231F20;
    color: white;
    padding: max(var(--masthead), 11.8vh) var(--edge) 64px;
    overflow-y: auto;
    overscroll-behavior: contain;
    &::backdrop { background: #231F20; }
    @media (max-width: 840px) {
        padding: clamp(84px, 14vh, 112px) var(--edge) calc(44px + env(safe-area-inset-bottom));
    }
`
