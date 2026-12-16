import BottomNavigation from '../BottomNavigation'
import React, { useEffect, useState, useRef } from 'react'
import styled from 'styled-components'
import { XMasonry, XBlock } from "react-xmasonry";
import ProyectoTag from './ProyectoTag';

const Tags = ( {data: { tag, proyectos }, label = 'Categoría', responsiveListing = false }) => {

    const containerRef = useRef(null);
    const [{ columnWidth, singleColumn }, setGrid] = useState({ columnWidth: 400, singleColumn: false });

    useEffect(() => {
      function handleResize() {
        if (!containerRef.current) return;
        const w = containerRef.current.offsetWidth;
        const compact = responsiveListing && w < 640;
        setGrid({ columnWidth: Math.max(1, Math.floor(w / (compact ? 1 : 4))), singleColumn: compact });
      }
      handleResize();
      window.addEventListener("resize", handleResize);
      return () => window.removeEventListener("resize", handleResize);
    }, [responsiveListing]);

    return(
        <CategoriasContainer ref={containerRef}>
            <ProyectosContainer targetBlockWidth={columnWidth} responsive={false}>
                <XBlock width={singleColumn ? 1 : 2}>
                    <div className='hero'>
                        <h3 className='meta'>{label}</h3>
                        <div className='title'>
                            <h1 className='headline-2'>{tag.title}</h1>
                        </div>
                    </div>
                </XBlock>
                {proyectos.nodes.map(( proyecto ) => (
                    <XBlock key={proyecto._id} width={proyecto.destacado && !singleColumn ? '2' : '1'}>
                        <ProyectoTag node={proyecto} />
                    </XBlock>
                ))}
            </ProyectosContainer>
            <BottomNavigation />
        </CategoriasContainer>
    )
}

const ProyectosContainer = styled(XMasonry)`
    width: 100%;
`

const CategoriasContainer = styled.div`
    width: 100%;
    position: relative;
    padding-top: 60px;
    .hero {
        background-color: var(--orange);
        padding: 50px 20px 20px 20px;
        border-radius: 0 0 24px 0;
        h3 { margin-bottom: 28px; color: var(--white); }
        .title { display: flex; h1 { color: var(--white); } img { width: 50px; filter: brightness(0%) invert(1); } }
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

export default Tags