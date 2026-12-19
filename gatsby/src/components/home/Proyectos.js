import EditorialHeading from '../EditorialHeading'
import BottomNavigation from '../BottomNavigation'
import React, { useEffect, useState, useRef, useMemo, useCallback } from 'react'
import styled from 'styled-components'
import Proyecto from './Proyecto'
import { XMasonry, XBlock } from "react-xmasonry";

const normalize = text => (text || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

// XMasonry rounds containerWidth / targetBlockWidth. Keep the same
// target on mount and resize so Home always uses its initial composition.
const homeTarget = 400

// Use the effective thumbnail ratio, including any existing editorial crop.
function homeScale(node) {
    const image = node.imagenDeCover?.asset?.gatsbyImageData
    const ratio = image?.height ? image.width / image.height : undefined
    const compact = node.cover === 'podcast' || node.thumbnailForma === 'circulo'
        || (node.cover === 'conThumbnail' && ratio < 1)
    return { ratio, scale: node.destacado ? 'large' : compact ? 'small' : 'medium' }
}

// The text always keeps its full width and natural height. Only the image
// responds to the measured copy, so changing it cannot resize the observer target.
function setCopyHeight(element, height) {
    element.parentElement.style.setProperty('--copy', Math.ceil(height) + 'px')
}

function useCopyMeasure(masonry, enabled) {
    const observer = useMemo(() => {
        if (!enabled || typeof ResizeObserver === 'undefined') return null
        return new ResizeObserver(entries => {
            for (const { target, contentRect } of entries) {
                if (target.isConnected) setCopyHeight(target, contentRect.height)
            }
            masonry.current?.update()
        })
    }, [enabled, masonry])
    useEffect(() => () => observer?.disconnect(), [observer])
    return useCallback(element => {
        if (!element) return
        setCopyHeight(element, element.getBoundingClientRect().height)
        observer?.observe(element)
    }, [observer])
}

const Proyectos = ({data,query}) => {
    const masonry = useRef(null)
    const measureCopy = useCopyMeasure(masonry, !query)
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
              data-home={query ? undefined : ""}
              ref={masonry}
              style={!query ? { '--mobile-header': (data.sanitySettingsPage?.navSize ?? 60) + 'px' } : undefined}
              targetBlockWidth={query ? searchWidth : homeTarget}
              responsive={Boolean(query)}
          >
            {query && <XBlock width={2}>
                <EditorialHeading label="Búsqueda" title={query} count={filteredArticulos.length} />
            </XBlock>}
            {filteredArticulos.map(( node ) => {
                return (
                    <XBlock key={node._id} width={node.destacado ? '2' : '1'}>
                        <Proyecto node={node} {...(!query && homeScale(node))} measureCopy={query ? undefined : measureCopy} />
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
// Keep the historical column thresholds on the full listing width.
// XMasonry still measures and places the cards inside the inset area.
class HomeMasonry extends XMasonry {
    getColumnsNumber(width) {
        return super.getColumnsNumber(this.container?.parentElement?.clientWidth || width)
    }
}

const ProyectosContainer = styled(HomeMasonry)`
    width: 100%;
    margin-bottom: 100px;
    > .xblock { max-width: 100%; }
    /* Large cards already provide 12px per side. */
    &[data-home] {
        margin-inline: calc(var(--edge) - 12px);
        width: auto;
    }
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

    article[data-scale] {
        --header: 60px;
        --window: 100vh;
        @supports (height: 100svh) { --window: 100svh; }
        @media (max-width: 680px) { --header: var(--mobile-header); }
        --usable: calc(var(--window) - var(--header) - 46px);
        --budget: 0.5;
        --portrait-budget: 0.68;
        --title: clamp(28px, var(--headline-4), 30px);
        --frame: 0px;
        /* XMasonry rounds block heights to whole pixels. Reserve the gap once. */
        padding: 0 24px 49px;

        &[data-scale='small'] {
            --budget: 0.4;
            --portrait-budget: 0.58;
            --title: clamp(22px, var(--headline-4), 24px);
            max-width: 390px;
            margin-inline: auto;
        }
        &[data-scale='large'] {
            --budget: 0.65;
            --portrait-budget: 0.78;
            --title: clamp(36px, var(--headline-2), 40px);
            padding-inline: 12px;
            .texto { padding: 0; }
        }
        &[data-portrait] { --budget: var(--portrait-budget); --extra: 6rem; }
        &.sinThumbnail { --frame: 60px; }
        .texto h2 { font-size: var(--title); }
        a { display: block; }
        /* Keep the reading measure independent of the measured copy height. */
        &:not(.circulo):not(.redondeado) a {
            max-width: max(20rem, calc(var(--usable) * var(--budget) * var(--photo-ratio) + var(--frame) + var(--extra, 0px)));
            margin-inline: auto;
        }
        .image {
            --room: calc(var(--usable) - var(--frame) - 1.33rem - var(--copy, 0px) - 12px);
            --limit: calc(var(--usable) * var(--budget));
            --photo-height: clamp(var(--usable) * 0.24, var(--room), var(--limit));
            max-width: calc(var(--photo-height) * var(--photo-ratio));
        }
        &[data-portrait] .image {
            --photo-height: clamp(var(--limit) * 0.96, var(--room), var(--limit));
        }
        &.circulo .image, &.redondeado .image { margin-inline: auto; }
        @media (max-width: 650px) {
            padding: 0 12px 33px;
            --title: clamp(24px, var(--headline-4), 26px);
            &[data-scale='small'] { --title: clamp(20px, var(--headline-4), 22px); }
            &[data-scale='large'] {
                --title: clamp(30px, var(--headline-2), 34px);
                padding-inline: 12px;
            }
        }
    }
`

export default Proyectos