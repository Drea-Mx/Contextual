import EditorialHeading from '../EditorialHeading'
import BottomNavigation from '../BottomNavigation'
import React from 'react'
import styled from 'styled-components'
import { XBlock } from 'react-xmasonry'
import ListingMasonry from '../ListingMasonry'

import ProyectoCat from './ProyectoCat';

const Categorias = ( {data: { categoria, proyectos } }) => {

    const bySlug = new Map()
    for (const post of proyectos.nodes) {
        for (const tag of post.tags || []) {
            if (tag?.slug?.current) bySlug.set(tag.slug.current, tag)
        }
    }
    const tags = Array.from(bySlug.values()).sort((a, b) => a.title.localeCompare(b.title, 'es'))
    return(
        <CategoriasContainer>
            <ProyectosContainer>
                <XBlock width={2}>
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

const ProyectosContainer = styled(ListingMasonry)`
    width: 100%;
`

const CategoriasContainer = styled.div`
    width: 100%;
    position: relative;
    padding-top: 60px;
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