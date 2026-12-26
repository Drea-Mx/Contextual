import EditorialIntro from '../components/EditorialIntro'
import FullBleed from '../components/FullBleed'
import ArticleInfo from '../components/ArticleInfo'
import Related from '../components/Related';
import { graphql } from 'gatsby'
import Layout from '../components/layout/layout'
import React from 'react'
import { GatsbyImage, getImage } from "gatsby-plugin-image"
import styled from 'styled-components';
import Parser from 'html-react-parser';
import Modules from '../components/modules/Modules';

import Seo from "../components/layout/seo"

// Match the visible photo inside the half-width, height-constrained cover.
function coverSizes(image, navSize) {
    const ratio = image.width / image.height;
    const inset = image.height > image.width ? 50 : 51;
    const desktop = header => `min(50vw, calc((100vh - ${header + inset}px) * ${ratio}))`;
    return `(max-width: 650px) 100vw, (max-width: 680px) ${desktop(navSize ?? 60)}, ${desktop(60)}`;
}

function podcastPlayer(module) {
    if (module?._type !== 'audio' || typeof module.codigo !== 'string') return null;
    const player = Parser(module.codigo.trim());
    if (player?.type !== 'iframe' || !/^https:\/\/open\.spotify\.com\/embed\/episode\/[a-z0-9]+(?:[?#/]|$)/i.test(player.props.src)) {
        return null;
    }
    return player;
}

function PodcastCover({ articulo, publicationDate, player }) {
    const category = articulo.categoria.title;
    const episode = /\bpodcast\b/i.test(category)
        ? articulo.title.replace(/^Podcast\s+/i, '')
        : articulo.title;
    const topic = articulo.headline?.trim();

    return (
        <div className="container podcast">
            <div className="hero">
                <p className="fecha meta">
                    <span>{category}</span>
                    <span>{publicationDate}</span>
                </p>
                <div className={player ? 'episode' : 'episode text-only'}>
                    <div>
                        {topic && <p className="meta">{episode}</p>}
                        <h1>{topic || episode}</h1>
                    </div>
                    {player}
                </div>
            </div>
        </div>
    );
}

export default function SinglePostPage({ data: { articulo, sanitySettingsPage, related }, pageContext: { bleed, slug, authorPaths = {}, relatedIds = [] } = {} }) {


    let dt = new Date(articulo.fecha)


    dt.setTime(dt.getTime()+dt.getTimezoneOffset()*60*1000);
    const offset = +210; //Timezone offset for EST in minutes.
    const estDate = new Date(dt.getTime() + offset*60*1000);

    const year = estDate.getFullYear() // 2019
    const month = estDate.toLocaleString('es-ES', { month: 'short' });
    const dia = estDate.getDate() // 23


    function n(num, len = 2) {
        return `${num}`.padStart(len, '0');
      }


    const podcast = articulo.cover === 'podcast';
    const modules = [...(articulo.moduleArray ?? [])];
    for (const { position, module } of articulo.editorialLists ?? []) {
        modules.splice(position, 0, module);
    }
    const player = podcast && podcastPlayer(modules[0]);
    const coverImage = getImage(articulo.imagenDeCover?.asset);
    const portraitCover = articulo.cover === 'conThumbnail' && coverImage?.height > coverImage?.width;
    const typographicCover = articulo.cover === 'sinThumbnail' || (articulo.cover === 'fullBleedEditorial' && !bleed);
    const coverTitle = (
        <>
            <h1 className='headline-2'>{articulo.title}</h1>
            {(!typographicCover || (articulo.typographicCoverComposition !== 'titleOnly' && articulo.headline?.trim())) && (
                <h2 className='headline-5'>{articulo.headline}</h2>
            )}
        </>
    );
    const publicationDate = `${n(dia)}.${n(month)}.${n(year)}`;



    return (
        <Layout bleed={bleed}>
            <Seo title={articulo.seo.title} description={articulo.seo.description} image={articulo.seo.image.asset.url} />
            <ProjectContainer $navSize={sanitySettingsPage?.navSize}>
                {bleed ? <FullBleed article={articulo} paths={authorPaths} photo={bleed} /> : podcast ? (
                    <PodcastCover articulo={articulo} publicationDate={publicationDate} player={player} />
                ) : (
                <div
                    className={`container ${articulo.cover === 'fullBleedEditorial' ? 'sinThumbnail' : articulo.cover}`}
                    data-palette={typographicCover ? articulo.typographicCoverPalette : undefined}
                    data-height={typographicCover ? articulo.typographicCoverHeight : undefined}
                >
                    <div className={portraitCover ? 'hero portrait-cover' : 'hero'}>
                        <div className='image'>
                            <GatsbyImage
                                    style={{ height: "100%", width: "100%" }}
                                    objectFit={articulo.cover === 'conThumbnail' ? 'contain' : undefined}
                                    image={coverImage}
                                    {...(articulo.cover === 'conThumbnail' && coverImage && {
                                        loading: 'eager',
                                        fetchpriority: 'high',
                                        sizes: coverSizes(coverImage, sanitySettingsPage?.navSize),
                                    })}
                                    alt={articulo.imagenDeCover ? articulo.imagenDeCover.alt : ''}
                                />
                        </div>
                        <div className='text'>
                            <div className='data'>
                                <p className='fecha meta'>
                                    <span>{articulo.categoria?.title}</span>
                                    <span>{publicationDate}</span>
                                </p>
                                {typographicCover ? <div className='cover-title'>{coverTitle}</div> : coverTitle}
                                <p className='lectura meta'>
                                    POR 
                                        {articulo.autor?.map(( autor ) => {
                                            return (
                                                <span key={autor._id} className='autorDesc'> {autor.title} <span className='slash'>/</span> </span>
                                            )
                                        })}
                                    <span>{`Lectura de ${articulo.lecturaDeXMinutos} min.`}</span>
                                </p>
                            </div>
                        </div>

                    </div>
                    {articulo.cover === 'conThumbnail' ? (
                        <div className="thumbnail-intro">
                            <EditorialIntro
                                article={articulo}
                                paths={authorPaths}
                                publicationDate={articulo.fecha && Number.isFinite(dt.getTime()) ? publicationDate : undefined}
                            />
                        </div>
                    ) : (
                        <div className='coverMov'>
                            <h2 className='headline-4'>{articulo.headline}</h2>
                            <p className='lectura'>{`Lectura de ${articulo.lecturaDeXMinutos} min.`}</p>
                        </div>
                    )}
                </div>

                )}
                <ArticleBody>
                    <Modules editorialModule={player ? modules.slice(1) : modules} />

                    {articulo.linksDeReferencia.length === 0 ?
                        ''
                        :
                        <LinksReferencia>
                            <div className='linksCont'>
                                <p>Links de Referencia<img src='/flecha.svg' alt='Flecha abajo' /></p>
                                <ul>
                                    {articulo.linksDeReferencia.map(( link ) => {
                                        return (
                                            <li key={link._key}>
                                                <a rel="noreferrer" target='_blank' href={link.url}>{link.texto}</a>
                                            </li>
                                        )
                                    })}
                                </ul>
                            </div>
                        </LinksReferencia>
                    }

                </ArticleBody>
                <ArticleInfo key={slug} article={articulo} slug={slug} date={publicationDate} paths={authorPaths} />
                <Related key={relatedIds.join(",")} posts={related.nodes} ids={relatedIds} />
            </ProjectContainer>

        </Layout>
    )
}

const ProjectContainer = styled.section`
    --image-header: 60px;
    @media (max-width: 680px) {
        --image-header: ${({ $navSize }) => $navSize ?? 60}px;
    }
    position: relative;
    .container {
        .text {
            img {
                display: none;
            }
        }
    }

    .lectura.meta {
        padding-right: 2.66rem;
        padding-left: 2.66rem;
        line-height: 140%;
        @media screen and (min-width: 1500px) {
            padding-right: 5rem;
            padding-left: 5rem;
        }
    }

    .container.conThumbnail {
        --cover-header-height: 60px;
        padding-top: var(--cover-header-height);
        @media (max-width: 680px) {
            --cover-header-height: ${({ $navSize }) => $navSize ?? 60}px;
        }
        .hero {
            display: flex;
            align-items: center;
            @media (min-width: 651px) {
                --cover-available-height: calc(100vh - var(--cover-header-height) - 50px);
                &:not(.portrait-cover) {
                    box-sizing: border-box;
                    // The bottom rule and the closed curtain share the same pixel.
                    min-height: calc(var(--cover-available-height) + 1px);
                    border-block: 1px solid black;
                }
                &.portrait-cover {
                    position: relative;
                    // Paint the rules without changing the original cover geometry.
                    &::before, &::after {
                        content: '';
                        position: absolute;
                        inset-inline: 0;
                        height: 1px;
                        background: black;
                        pointer-events: none;
                        z-index: 1;
                    }
                    &::before { top: 0; }
                    &::after { top: 100%; }
                    .image {
                        align-self: flex-start;
                        .gatsby-image-wrapper {
                            max-height: var(--cover-available-height);
                        }
                    }
                }
            }
            @media (max-width: 650px) {
                flex-direction: column-reverse;
            }
            .image {
                width: 50%;
                @media (min-width: 651px) {
                    .gatsby-image-wrapper {
                        max-height: max(0px, calc(var(--cover-available-height) - 1px));
                        img {
                            object-fit: contain;
                        }
                    }
                }
                @media (max-width: 650px) {
                    width: 100%;
                }
            }
            .text {
                padding: 70px 50px ;
                box-sizing: border-box;
                display: block;
                width: 50%;
                @media (max-width: 650px) {
                    width: 100%;
                    padding: 0 var(--edge) 1.33rem;
                }
                p {
                    letter-spacing: 2px;
                    font-family: var(--mono);
                }
                .fecha {
                    @media (min-width: 651px) { margin-right: calc(var(--edge) - 50px); }
                    padding-top: 2.66rem;
                    padding-bottom: 2.66rem;
                    display: flex;
                    justify-content: space-between;
                    span {
                        p {
                            display: inline;
                        }
                    }
                    @media (max-width: 650px) {
                        padding-bottom: 1.33rem;
                        padding-top: 1.66rem;
                    }
                }
                h1 {
                    color: black;
                    font-size: var(--headline-2);
                    line-height: 108%;
                    box-sizing: border-box;
                    display: block;
                    text-align: center;
                    width: 100%;
                    letter-spacing: .01em;
                    @media (max-width: 850px) {
                        font-size: 1.953rem;
                    }
                }
                h2 {
                    margin-top: 1.33rem;
                    font-size: var(--headline-5);
                    line-height: 132%;
                    letter-spacing: 0.03rem;
                    text-align: center;
                    @media (max-width: 850px) {
                        font-size: 1rem !important;
                    }
                    @media (max-width: 650px) {
                        display: none;
                    }
                }
                .lectura {
                    text-transform: uppercase;
                    padding-top: 2.66rem;
                    font-size: var(--meta);
                    letter-spacing: 1px;
                    text-align: center;
                    strong {
                        display: block;
                        margin-bottom: 5px;
                    }
                    span.autorDesc {
                        &:last-child {
                            span {
                                display: none;
                            }
                        }
                    }
                    @media (max-width: 650px) {
                        display: none;
                    }
                }
            }
        }
        .thumbnail-intro { display: none; }
        @media (max-width: 650px) {
            .hero .text .fecha { display: none; }
            .hero .text { padding-top: 28px; }
            .thumbnail-intro { display: block; }
            /* The incoming module owns the entire gap below the rule. */
            &:has(.thumbnail-intro > :not(:empty)) + div > div:first-child > [data-rhythm]:first-child {
                padding-top: 40px;
            }
        }
        .coverMov {
            padding: 1.33rem var(--edge);
            h2 {
                margin-bottom: 1.33rem;
                line-height: 108%;
                font-size: 1rem;
                line-height: 140%;
                letter-spacing: 0.02rem;
            }
            @media (min-width: 650px) {
                display: none;
            }
        }
    }

    .container.sinThumbnail {
        --typographic-background: #000;
        --typographic-foreground: var(--white);
        --typographic-header: 60px;
        --typographic-inset: 50px;
        --typographic-intro-gap: 2.66rem;
        --typographic-available: max(0px, calc(100vh - var(--typographic-header) - 50px));
        --typographic-min-height: calc(var(--typographic-available) * 0.7);
        padding-top: var(--typographic-header);

        &[data-palette='white'] {
            --typographic-background: var(--white);
            --typographic-foreground: var(--black);
        }
        &[data-palette='orange'] {
            --typographic-background: #FA4717;
            --typographic-foreground: var(--black);
        }
        &[data-palette='softOrange'] {
            --typographic-background: #FDBFAE;
            --typographic-foreground: var(--black);
        }
        &[data-height='full'] {
            // Share the last pixel with the border of the closed curtain.
            --typographic-min-height: calc(var(--typographic-available) + 1px);
        }
        @media (max-width: 680px) {
            --typographic-header: ${({ $navSize }) => $navSize ?? 60}px;
        }
        @media (max-width: 650px) {
            --typographic-inset: var(--edge);
            --typographic-intro-gap: 2rem;
        }

        .hero {
            display: grid;
            min-height: var(--typographic-min-height);
            box-sizing: border-box;
            border-block: 1px solid black;
            background: var(--typographic-background);
            color: var(--typographic-foreground);
            text-align: center;
        }
        .image, .coverMov {
            display: none;
        }
        .text {
            display: grid;
            padding: clamp(1.33rem, 5vh, 3.5rem) var(--typographic-inset);
        }
        .data {
            display: grid;
            grid-template-rows: minmax(auto, 1fr) auto minmax(auto, 1fr);
            row-gap: clamp(1.33rem, 4vh, 2.66rem);
            min-width: 0;
        }
        .fecha {
            @media (min-width: 651px) { margin-inline: calc(var(--edge) - 50px); }
            align-self: start;
            display: flex;
            justify-content: space-between;
            flex-wrap: wrap;
            gap: 0.5rem 1rem;
            letter-spacing: 2px;
            text-align: left;
        }
        .cover-title {
            display: grid;
            justify-items: center;
            gap: var(--typographic-intro-gap);
            min-width: 0;
            overflow-wrap: anywhere;
        }
        h1, h2 {
            font-family: var(--regular);
            color: inherit;
        }
        h1 {
            max-width: 22ch;
            font-size: clamp(2.2rem, 7.5vmin, 6rem);
            line-height: 108%;
            letter-spacing: 0.01em;
            text-transform: none;
        }
        h2 {
            max-width: 60ch;
            font-size: clamp(1rem, var(--headline-5), 1.75rem);
            line-height: 132%;
            letter-spacing: 0.03rem;
        }
        .lectura.meta {
            align-self: end;
            padding-inline: 0;
            overflow-wrap: anywhere;
        }
    }
    .container.podcast {
        --podcast-header: 60px;
        --podcast-inset: 50px;
        padding-top: var(--podcast-header);
        @media (max-width: 680px) {
            --podcast-header: ${({ $navSize }) => $navSize ?? 60}px;
        }
        @media (max-width: 650px) {
            --podcast-inset: var(--edge);
        }

        .hero {
            display: grid;
            grid-template-rows: minmax(auto, 1fr) auto minmax(0, 1fr);
            min-height: calc(100vh - var(--podcast-header) - 49px);
            min-height: calc(100svh - var(--podcast-header) - 49px);
            padding: clamp(1.33rem, 5vh, 3.5rem) var(--podcast-inset);
            border-block: 1px solid black;
            background: var(--gray);
        }
        .fecha {
            @media (min-width: 651px) { margin-inline: calc(var(--edge) - 50px); }
            align-self: start;
            display: flex;
            justify-content: space-between;
            flex-wrap: wrap;
            gap: 0.5rem 1rem;
            letter-spacing: 2px;
            padding-bottom: 2rem;
        }
        .episode {
            display: grid;
            grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
            align-items: center;
            gap: 5vw;
            text-align: center;
            overflow-wrap: anywhere;
        }
        .meta + h1 {
            margin-top: 1.33rem;
        }
        h1 {
            margin-inline: auto;
            max-width: 22ch;
            font-family: var(--regular);
            font-size: clamp(1.85rem, min(3.5vw, var(--headline-2)), 4rem);
            line-height: 108%;
            letter-spacing: 0.01em;
            text-wrap: balance;
        }
        iframe {
            display: block;
            width: 100%;
        }
        .text-only {
            grid-template-columns: 1fr;
        }
        @media (max-width: 860px) {
            .episode {
                grid-template-columns: minmax(0, 1fr);
                gap: 2rem;
            }
            h1 {
                font-size: clamp(1.85rem, 8.5vw, 2.66rem);
            }
        }
    }

`

const ArticleBody = styled.div`
    padding-bottom: 56px;
    @media (max-width: 680px) { padding-bottom: 40px; }
`

const LinksReferencia = styled.section`
    border-top: solid 1px var(--gray);
    margin-top: 32px;
    padding: 20px 20px 0;
    .linksCont {
        max-width: 350px;
        margin: 0 auto;
        ul {
            li {
                display: block;
            }
        }
    }
    p {
        margin-bottom: 10px;
        img {
            margin-left: 10px;
            width: 10px;
        }
    }
    a:hover {
        text-decoration: underline;
    }
`

export const query = graphql`
    query($slug: String!, $relatedIds: [String!]!){
        related: allSanityArticulosPage(filter: {_id: {in: $relatedIds}}) {
            nodes {
                _id
                title
                cover
                headline
                categoria { title }
                slug { current }
                imagenDeCover {
                    alt
                    asset {
                        gatsbyImageData(layout: FULL_WIDTH, breakpoints: [400, 800, 1200], placeholder: DOMINANT_COLOR)
                    }
                }
            }
        }
        sanitySettingsPage {
            navSize
        }
        articulo: sanityArticulosPage(slug: {
		current: {eq: $slug} }){
            title
            cover: articleCover
            typographicCoverPalette
            typographicCoverHeight
            typographicCoverComposition
            fecha
            imagenDeCover {
                alt
                asset {
                    url
                    gatsbyImageData(
                        layout: FULL_WIDTH
                        outputPixelDensities: 1.5
                        placeholder: DOMINANT_COLOR
                    )
                }
            }
            linksDeReferencia {
                _key
                texto
                url
            }
            headline
            lecturaDeXMinutos
            autor {
                title
                _id
                descripcionAutor
                editorialBio
            }
            seo {
                title
                description
                image {
                    asset {
                    url
                    }
                }
            }
            categoria {
                _id
                title
                slug {
                current
                }
            }
            tags {
                _id
                title
                slug {
                current
                }
            }
            editorialLists
            moduleArray {
                ... on SanityAudio {
                    _key
                    _type
                    codigo
                }
                ... on SanityBlockquote {
                    editorialTreatment
                    typographicStyle
                    _key
                    _type
                    _rawAutor
                    frase
                }
                ... on SanityLargeQuote {
                    composition
                    quotationMarks
                    _key
                    _type
                    _rawTexto
                    _rawDescripcion
                }
                ... on SanityHeadline {
                    _key
                    _type
                    headlineText
                }
                ... on SanityImagenFullscreen {
                    _key
                    _type
                    composition
                    heightMode
                    containPortrait
                    credits
                    _rawCaption
                    imageSize
                    image {
                    alt
                    crop { top bottom left right }
                    asset {
                        gatsbyImageData(
                        layout: FULL_WIDTH
                        outputPixelDensities: 1.5
                        placeholder: DOMINANT_COLOR
                        )
                    }
                    }
                }
                ... on SanityImagenesDosColumnas {
                    _key
                    _type
                    composition
                    surface
                    dominantImage
                    captionLayout
                    credits1
                    credits2
                    sharedCaption
                    sharedCredits
                    _rawCaption1
                    imagen1 {
                    alt
                    crop { top bottom left right }
                    asset {
                        gatsbyImageData(
                        layout: FULL_WIDTH
                        outputPixelDensities: 1.5
                        placeholder: DOMINANT_COLOR
                        )
                    }
                    }
                    _rawCaption2
                    imagen2 {
                    alt
                    crop { top bottom left right }
                    asset {
                        gatsbyImageData(
                        layout: FULL_WIDTH
                        outputPixelDensities: 1.5
                        placeholder: DOMINANT_COLOR
                        )
                    }
                    }
                }
                ... on SanityParrafoColumna {
                    _key
                    _type
                    _rawCampoDeTexto
                    capitalizar
                }
                ... on SanityParrafosColumnas {
                    _key
                    _type
                    _rawCampoDeTexto
                    capitalizar
                }
                ... on SanityTextoImagen {
                    _key
                    _type
                    imagePosition
                    imageRatio
                    captionMode
                    photoCaption
                    credits
                    _rawTexto
                    capitalizar
                    imagen {
                    alt
                    crop { top bottom left right }
                    asset {
                        gatsbyImageData(
                        layout: FULL_WIDTH
                        outputPixelDensities: 1.5
                        placeholder: DOMINANT_COLOR
                        )
                    }
                    }
                }
                ... on SanityVideo {
                    _key
                    _type
                    _rawCaption
                    embedUrl
                    videoSize
                }
            }
            tags {
                _id
                title
                slug {
                    current
                }
            }
            categoria {
                title
                slug {
                    current
                }
            }
        }
    }
`