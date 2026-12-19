import EditorialHeading from '../EditorialHeading'
import BottomNavigation from '../BottomNavigation'
import React, { useEffect, useState, useRef } from 'react'
import styled from 'styled-components'
import { XMasonry, XBlock } from "react-xmasonry";

import ProyectoCat from './ProyectoCat';

const Categorias = ( {data: { categoria, proyectos } }) => {

    const bySlug = new Map()
    for (const post of proyectos.nodes) {
        for (const tag of post.tags || []) {
            if (tag?.slug?.current) bySlug.set(tag.slug.current, tag)
        }
    }
    const tags = Array.from(bySlug.values()).sort((a, b) => a.title.localeCompare(b.title, 'es'))
    const containerRef = useRef(null);
    const [columnWidth, setColumnWidth] = useState(400);

    useEffect(() => {
      function handleResize() {
        if (!containerRef.current) return;
        const w = containerRef.current.offsetWidth;
        setColumnWidth(w < 640 ? w : Math.floor(w / 4));
      }
      handleResize();
      window.addEventListener("resize", handleResize);
      return () => window.removeEventListener("resize", handleResize);
    }, []);

    return(
        <CategoriasContainer ref={containerRef}>
            <ProyectosContainer targetBlockWidth={columnWidth} responsive={false}>
                <XBlock width={columnWidth <= 170 ? 4 : 2}>
                    <EditorialHeading label="Formato" title={categoria.title} tags={tags} />
                </XBlock>
                {proyectos.nodes.map(( proyecto ) => (
                    <XBlock width={proyecto.destacado ? '2' : '1'}>
                        <ProyectoCat key={proyecto._id} node={proyecto} />
                    </XBlock>
                ))}
            </ProyectosContainer>
            <BottomNavigation />
        </CategoriasContainer>
    )
}

const ProyectosContainer = styled(XMasonry)`
    width: 100%;
    @media (max-width: 639px) {
        > .xblock-static { min-width: 100%; max-width: 100%; }
    }
`

const CategoriasContainer = styled.div`
    width: 100%;
    position: relative;
    padding-top: 60px;
    && .xmasonry {
        > .xblock { max-width: 100%; }
        /* Keep the half-gutter on cards, not twice at the viewport edge. */
        @media (min-width: 640px) { margin-inline: calc(var(--edge) - 1.33rem); }
        @media (max-width: 639px) {
            article:not(.destacado), .sinThumbnail, .destacado .texto { padding-inline: var(--edge); }
        }
        width: auto;
    }
    article {
        padding: 1.33rem 1.33rem 2.66rem 1.33rem;
        .icon { display: none; }
        .texto h2 { font-size: var(--headline-4); line-height: var(--lineheight); letter-spacing: 0.01rem; color: var(--orange); }
    }
    .undefined h2 { font-size: var(--headline-4); }
    .destacado {
        padding: 0;
        .texto {
            padding: 0 1.33rem 2.66rem 1.33rem;
            h2 { font-size: var(--headline-2); line-height: var(--lineheight); letter-spacing: 1%; }
            p { margin-bottom: 1.33rem; font-size: var(--paragraph); letter-spacing: .025rem; line-height: 132%; max-width: 80%; }
        }
    }
    .conThumbnail .texto h2 img { display: none; }
    .sinThumbnail {
        padding: 2.66rem 1.33rem 2.66rem;
        a { display: block; background-color: var(--orange); padding: 30px; border-radius: 40px; }
        .texto { .icon { filter: brightness(0%) invert(1); } h2, p { color: var(--white); } ul li { color: var(--white); } }
    }
    .podcast, .sinThumbnail { .texto h2 { font-size: var(--headline-3); } .icon { float: left; display: block; width: 40px; padding-top: 5px; } }
    .podcast { .texto { .icon { filter: brightness(0%); } h2 { color: var(--black); } } }
    .redondeado .image { border-radius: 24%; overflow: hidden; }
    .circulo .image { border-radius: 100%; overflow: hidden; }
`

export default Categorias