import React, { useEffect, useState } from 'react'
import { graphql, navigate } from 'gatsby'
import Layout from '../components/layout/layout'
import Proyectos from '../components/home/Proyectos'
import Seo from '../components/layout/seo'

// Only this route downloads the searchable text, including archived articles.
export const data = graphql`
  query SearchArticles {
    allSanityArticulosPage(sort: {fields: fecha, order: DESC}) {
      nodes {
        ...ListingCard
        moduleArray {
          ... on SanityParrafoColumna {
            campoDeTexto {
              children {
                text
              }
            }
          }
        }
        seo {
          description
        }
      }
    }
  }
`

export default function Results({ data, location }) {
  const [query, setQuery] = useState('')
  useEffect(() => {
    const term = new URLSearchParams(location.search).get('q')?.trim()
    if (term) setQuery(term)
    else navigate('/', { replace: true })
  }, [location.search])

  return (
    <Layout query={query}>
      <Seo title="Buscar · Contextual" pathname="/buscar/" meta={[{ name: 'robots', content: 'noindex' }]} />
      {query && <Proyectos key={query} query={query} data={data} />}
    </Layout>
  )
}
