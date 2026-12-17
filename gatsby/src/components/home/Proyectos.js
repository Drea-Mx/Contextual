import { Link } from 'gatsby'
import BottomNavigation from '../BottomNavigation'
import React, { useEffect, useState, useRef } from 'react'
import styled from 'styled-components'
import Proyecto from './Proyecto'
import { XMasonry, XBlock } from "react-xmasonry";

const normalize = text => (text || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

const Proyectos = ({data,query}) => {
    const containerRef = useRef(null);
    const [columnWidth, setColumnWidth] = useState(400);

    useEffect(() => {
      function handleResize() {
        if (!containerRef.current) return;
        const w = containerRef.current.offsetWidth;
        if (w < 640) setColumnWidth(Math.floor(w / 1));
        else if (w < 1280) setColumnWidth(Math.floor(w / 2));
        else setColumnWidth(Math.floor(w / 4));
      }
      handleResize();
      window.addEventListener("resize", handleResize);
      return () => window.removeEventListener("resize", handleResize);
    }, []);

    const term = normalize(query)
    const articles = data.allSanityArticulosPage.nodes
    const filteredArticulos = !term ? articles : articles.filter(node =>
        [node.title, node.headline, node.seo?.description].some(value => normalize(value).includes(term)) ||
        node.moduleArray?.some(module => module?.campoDeTexto?.some(block =>
            normalize(block?.children?.map(span => span?.text).join('')).includes(term)
        ))
    )

    return(
        <Container ref={containerRef}>
          <ResultContainer>
            {query && <div><h2 key={query}>Resultados de "{query}" ({filteredArticulos.length})</h2><Link to="/">Limpiar búsqueda</Link></div>}
            {(filteredArticulos.length===0)&&<NoSearchResults>No hay resultados</NoSearchResults>}
          </ResultContainer>
          <ProyectosContainer targetBlockWidth={columnWidth} responsive={true}>
            {filteredArticulos.map(( node ) => {
                return (
                    <XBlock key={node._id} width={node.destacado ? '2' : '1'}>
                        <Proyecto node={node} />
                    </XBlock>
                )
            })}
          </ProyectosContainer>
          <BottomNavigation />
        </Container>
    )
}

const NoSearchResults=styled.div`padding: 20px;`

const Container = styled.div`
    position: relative;
    padding-top: 59px;
`
const ResultContainer = styled.div`
    border-bottom: solid 1px black;
    text-align: center;
    div { overflow-wrap: anywhere; padding-bottom: 16px; }
    a { font: var(--meta) var(--mono); text-transform: uppercase; }
    h2 { border-top: solid 1px black; padding: 16px; font-size: 1rem; }
`
const ProyectosContainer = styled(XMasonry)`
    width: 100%;
    margin-bottom: 100px;
    article {
        padding: 1.33rem 1.33rem 2.66rem 1.33rem;
        @media screen and (max-width: 650px){ padding: 1.33rem; }
        .icon { display: none; }
        .texto h2 { font-size: var(--headline-4); line-height: var(--lineheight); letter-spacing: 0.01rem; color: var(--orange); }
    }
    .undefined h2 { font-size: var(--headline-4); }
    .destacado {
        padding: 0;
        .texto {
            padding: 0 1.33rem 2.66rem 1.33rem;
            h2 { font-size: var(--headline-2); line-height: var(--lineheight); letter-spacing: 1%; }
            p { max-width: 80%; @media screen and (max-width: 650px){ max-width: 100%; } }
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

export default Proyectos