import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'gatsby';
import { GatsbyImage, getImage } from 'gatsby-plugin-image';
import styled from 'styled-components';

export default function Related({ posts, ids }) {
    const rail = useRef(null);
    const [back, setBack] = useState(false);
    const [forward, setForward] = useState(false);
    const cards = ids.map(id => posts.find(post => post._id === id)).filter(Boolean);

    useEffect(() => {
        const list = rail.current;
        if (!list) return;
        function update() {
            setBack(list.scrollLeft > 1);
            setForward(list.scrollLeft < list.scrollWidth - list.clientWidth - 1);
        }
        update();
        list.addEventListener('scroll', update);
        const observer = new ResizeObserver(update);
        observer.observe(list);
        return () => {
            list.removeEventListener('scroll', update);
            observer.disconnect();
        };
    }, []);

    function move(direction) {
        const list = rail.current;
        const [first, second] = list.children;
        if (second) list.scrollBy({ left: direction * (second.offsetLeft - first.offsetLeft) });
    }

    function navigate(event) {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key === 'ArrowLeft') move(-1);
        else if (event.key === 'ArrowRight') move(1);
        else if (event.key === 'Home') rail.current.scrollLeft = 0;
        else if (event.key === 'End') rail.current.scrollLeft = rail.current.scrollWidth;
        else return;
        event.preventDefault();
    }

    if (!cards.length) return null;
    return (
        <Section id="sigue-leyendo" aria-labelledby="related-heading">
            <div className="heading">
                <h2 id="related-heading" className="headline-6">Sigue leyendo</h2>
                <button type="button" aria-label="Anterior" disabled={!back} onClick={() => move(-1)}>←</button>
                <button type="button" aria-label="Siguiente" disabled={!forward} onClick={() => move(1)}>→</button>
            </div>
            <ul ref={rail} tabIndex={0} onKeyDown={navigate} aria-labelledby="related-heading">
                {cards.map(post => {
                    const image = getImage(post.imagenDeCover?.asset);
                    const topic = post.cover === 'podcast' && post.headline?.trim();
                    return (
                        <li key={post._id}>
                            <Link to={`/contenido/${post.slug.current}/`}>
                                {image && <GatsbyImage image={image} objectFit="contain"
                                    sizes="auto, (max-width: 650px) 85vw, (max-width: 1024px) 44vw, 31vw"
                                    loading="lazy" alt={post.imagenDeCover.alt || ''} />}
                                <p className="meta">{post.categoria?.title}</p>
                                <h3>{post.title}{topic && ` — ${topic}`}</h3>
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </Section>
    );
}

const Section = styled.section`
    --gap: 20px;
    background-color: var(--gray);
    border-top: 1px solid var(--black);
    padding-bottom: 4rem;
    scroll-margin-top: 60px;
    .heading {
        display: flex;
        align-items: center;
        margin: .66rem var(--edge);
    }
    h2 { margin-right: auto; }
    button {
        background: transparent;
        border: 0;
        color: inherit;
        font: 1.8rem/1 var(--regular);
        width: 44px;
        height: 44px;
        cursor: pointer;
    }
    button:last-child { margin-right: -8px; }
    button:disabled { visibility: hidden; }
    ul {
        display: flex;
        align-items: flex-start;
        gap: var(--gap);
        padding: 0 var(--edge);
        margin: 0;
        list-style: none;
        overflow-x: auto;
        scroll-snap-type: x mandatory;
        scroll-padding-inline: var(--edge);
        @media (prefers-reduced-motion: no-preference) { scroll-behavior: smooth; }
    }
    li {
        flex: 0 0 calc((100% - 3 * var(--gap)) / 3.3);
        min-width: 0;
        scroll-snap-align: start;
        @media (max-width: 1024px) { flex-basis: calc((100% - 2 * var(--gap)) / 2.3); }
        @media (max-width: 650px) { flex-basis: calc((100% - var(--gap)) / 1.18); }
    }
    a { display: block; }
    a:focus-visible, ul:focus-visible { outline: 2px solid currentColor; outline-offset: -2px; }
    .meta { margin: 1rem 0 .5rem; letter-spacing: 2px; }
    h3 {
        font: normal clamp(1.15rem, 1.85vw, 1.65rem)/1.14 var(--regular);
        overflow-wrap: anywhere;
    }
`;
