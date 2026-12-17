import EditorialHeading from '../EditorialHeading'
import BottomNavigation from '../BottomNavigation'
import React, { useEffect, useState, useRef } from 'react'
import styled from 'styled-components'
import Proyecto from './Proyecto'
import { XMasonry, XBlock } from "react-xmasonry";

const normalize = text => (text || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

// XMasonry rounds containerWidth / targetBlockWidth. Keep the same
// target on mount and resize so Home always uses its initial composition.
const homeTarget = 400

const Proyectos = ({data,query}) => {
    const masonry = useRef(null)
    const containerRef = useRef(null);
    const [searchWidth, setSearchWidth] = useState(400);

    useEffect(() => {
      if (!query) {
        // XMasonry 3.0.6's built-in resize handler checks width only.
        // update() also measures cards when vmin changes with height.
        const update = () => masonry.current?.update()
        window.addEventListener('resize', update)
        return () => window.removeEventListener('resize', update)
      }

      // Search results retain their existing resize policy.
      function handleResize() {
        if (!containerRef.current) return;
        const w = containerRef.current.offsetWidth;
        if (w < 640) setSearchWidth(Math.floor(w / 1));
        else if (w < 1280) setSearchWidth(Math.floor(w / 2));
        else setSearchWidth(Math.floor(w / 4));
      }
      handleResize();
      window.addEventListener("resize", handleResize);
      return () => window.removeEventListener("resize", handleResize);
    }, [query]);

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

          </ResultContainer>
          <ProyectosContainer
              ref={masonry}
              targetBlockWidth={query ? searchWidth : homeTarget}
              responsive={Boolean(query)}
          >
            {query && <XBlock width={2}>
                <EditorialHeading label="Búsqueda" title={query} count={filteredArticulos.length} />
            </XBlock>}
            {filteredArticulos.map(( node ) => {
                return (
                    <XBlock key={node._id} width={node.destacado ? '2' : '1'}>
                        <Proyecto node={node} />
                    </XBlock>
                )
            })}
          </ProyectosContainer>
          {!filteredArticulos.length && <NoSearchResults>No hay resultados</NoSearchResults>}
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
`
const ProyectosContainer = styled(XMasonry)`
    width: 100%;
    margin-bottom: 100px;
    /* Below 1.5 target widths XMasonry fits exactly one column. Bound
       its server-rendered 400/800px blocks before the first measurement.
       Search has no server-rendered cards. */
    @media (max-width: ${homeTarget * 1.5 - 1}px) {
        > .xblock-static { min-width: 100%; max-width: 100%; }
    }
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