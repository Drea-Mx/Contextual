import Search from '../components/layout/Search'
import BottomNavigation from '../components/BottomNavigation'
import React from 'react'
import Layout from "../components/layout/layout";
import { graphql, Link } from "gatsby";
import Seo from "../components/layout/seo"
import styled from 'styled-components';

export const data = graphql`
  query {
    allSanityArticulosPage(
    filter: {archivo: {eq: true}}
    sort: {fields: fecha, order: ASC}
  ) {
    nodes {
      title
      fecha
      _id
      slug {
        current
      }
      autor {
        title
      }
      categoria {
        title
      }
    }
  }

  allSanityTagsPage { nodes { title slug { current } } }
  used: allSanityArticulosPage { distinct(field: tags___slug___current) }
  sanitySettingsPage {
    title
    descriptionSite
    siteImage {
      asset {
        url
      }
    }
    
  }


  }

  
`;

const ArchivoPage = ({data}) => {
  const used = new Set(data.used.distinct)
  const tags = data.allSanityTagsPage.nodes.filter(tag => used.has(tag.slug.current))
    .sort((a,b) => a.title.localeCompare(b.title, 'es'))
  return(
    <Layout>
        <Seo title={data.sanitySettingsPage.title} description={data.sanitySettingsPage.descriptionSite} image={data.sanitySettingsPage.siteImage.asset.url} />
        <Container>
          <div className='hero'>
            <h1 className='headline-1'>Archivo</h1>
            <Search />
            <details>
              <summary className="meta">Índice de etiquetas</summary>
              <nav aria-label="Índice de etiquetas">
                {tags.map(({slug,title}) => <Link key={slug.current} to={'/etiquetas/'+slug.current}>{title}</Link>)}
              </nav>
            </details>
          </div>
          <ArchivoContainr>
            {data.allSanityArticulosPage.nodes.map(( node ) => {

let dt = new Date(node.fecha)


dt.setTime(dt.getTime()+dt.getTimezoneOffset()*60*1000);
const offset = +210; //Timezone offset for EST in minutes.
const estDate = new Date(dt.getTime() + offset*60*1000);

const year = estDate.getFullYear() // 2019
const month = estDate.toLocaleString('es-ES', { month: 'short' });
const dia = estDate.getDate() // 23


function n(num, len = 2) {
    return `${num}`.padStart(len, '0');
  }



                return (
                  <Link to={`/contenido/${node.slug.current}`} className='pro'>
                    <div className='texto'>
                      <div className='top'>
                        <p className='meta'>{`${n(dia)}.${n(month)}.${n(year)}`}</p>
                        <p className='meta'>{node.categoria ?  node.categoria.title : ''}</p>
                      </div>
                      <h2>{node.title}</h2>
                      <div className='autores'>
                        {node.autor.map(( aut ) => {
                          return (
                            <p className='meta'>{aut.title}</p>

                          )
                        })}
                      </div>
                      
                    </div>
                  </Link>
                )
            })}
          </ArchivoContainr>

          <BottomNavigation />
        </Container>
    </Layout>
  )
}

const Container = styled.div`
    position: relative;
    .hero {
      background-color: var(--gray);
      form, details { margin-inline: var(--edge); }
      summary { cursor: pointer; padding-block: 22px; }
      summary:focus-visible, a:focus-visible { outline: 2px solid currentColor; }
      nav { columns: 220px; column-gap: 32px; padding-bottom: 32px; }
      nav a {
        display: block; width: fit-content; max-width: 100%; overflow-wrap: anywhere;
        break-inside: avoid; padding-block: 6px;
        &:hover { color: #FA4717; }
        @media (max-width: 680px) { padding-block: 12px; }
      }
      h1 {
        padding-top: 150px;
        padding-inline: var(--edge);
        padding-bottom: 1.33rem;
        @media (max-width: 680px) {
          padding-top: 80px;
          padding-bottom: 50px;
          font-size: var(--headline-5) !important;
        }
      }
    }
`

const ArchivoContainr = styled.section`
  display: grid;
  grid-template-columns: 1fr 1fr;
  @media (max-width: 680px) {
    grid-template-columns: 1fr;
  }
  .pro {
    padding: 1.33rem;
    &:nth-child(odd) { padding-left: var(--edge); }
    &:nth-child(even) { padding-right: var(--edge); }
    @media (max-width: 680px) { padding-inline: var(--edge); }
    border-bottom: solid 1px var(--black);
    &:nth-child(2n -1) {
      border-right: solid 1px var(--black);
      @media (max-width: 680px) {
        border-right: none;
      }
    }
    .top {
      display: flex;
      justify-content: space-between;
    }
    h2 {
      margin-top: 1.33rem;
      margin-bottom: 1.33rem;
      font-size: var(--headline-5);
    }
  }
`

export default ArchivoPage