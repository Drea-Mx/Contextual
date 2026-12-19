import React, { useRef, useState } from 'react'
import { navigate } from 'gatsby'
import styled from 'styled-components'

export default function Search({ query, closeHeader }) {
    const input = useRef(null)
    const [value, setValue] = useState(query || '')

    function clear() {
        setValue('')
        input.current.focus({ preventScroll: true })
    }

    function submit(event) {
        event.preventDefault()
        const term = value.trim()
        closeHeader?.()
        navigate(term ? '/buscar/?q=' + encodeURIComponent(term) : '/')
    }

    return (
        <Form role="search" autoComplete="off" action="/buscar/" onSubmit={submit}>
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="10" cy="10" r="7" />
                <path d="M15 15L22 22" />
            </svg>
            <input
                ref={input}
                name="q"
                type="text"
                role="searchbox"
                enterKeyHint="search"
                autoComplete="off"
                placeholder="Buscar"
                aria-label="Buscar en todo Contextual"
                value={value}
                onChange={event => setValue(event.target.value)}
            />
            {value && (
                <button type="button" aria-label="Limpiar búsqueda" onClick={clear}>
                    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                        <path d="M2 2L14 14M14 2L2 14" />
                    </svg>
                </button>
            )}
            <button type="submit" aria-label="Enviar búsqueda">
                <svg width="28" height="24" viewBox="0 0 28 24" aria-hidden="true">
                    <path d="M1 12H26M16 2L26 12 16 22" />
                </svg>
            </button>
        </Form>
    )
}

const Form = styled.form`
    display: flex;
    align-items: center;
    gap: clamp(4px, 1vw, 12px);
    padding-inline: 4px;
    border-bottom: 1px solid #D1D1D1;
    &:focus-within {
        border-color: #FA4717;
        background: linear-gradient(#FA4717, #FA4717) bottom / 100% 1px no-repeat;
    }
    svg { flex: none; fill: none; stroke: currentColor; stroke-width: 1.5; }
    input {
        min-width: 0;
        flex: 1;
        padding: 0 6px;
        &:focus, &:focus-visible { outline: none; }
        font: 400 0.8rem/1.4 var(--mono);
        background: transparent;
        border: 0;
        color: inherit;
        height: 48px;
        &::placeholder { color: #595657; opacity: 1; }
        @media (max-width: 680px) { font-size: 16px; }
    }
    button {
        flex: 0 0 44px;
        height: 44px;
        color: inherit;
        padding: 0;
        &:focus-visible { outline: 2px solid currentColor; outline-offset: -4px; }
    }
`
