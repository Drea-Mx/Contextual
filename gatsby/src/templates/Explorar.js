import React from 'react'
import { graphql } from 'gatsby'
import Layout from '../components/layout/layout'
import Tags from '../components/tag/Tags'

export default function ExplorePage({ data, pageContext }) {
    return (
        <Layout>
            <Tags data={{ tag: { title: pageContext.title }, proyectos: data.proyectos }}
                label="Explorar" responsiveListing />
        </Layout>
    )
}

export const query = graphql`
    query EditorialListing($ids: [String!]!) {
        proyectos: allSanityArticulosPage(
            filter: { id: { in: $ids } }
            sort: { fields: [fecha, slug___current], order: [DESC, ASC] }
        ) {
            nodes {
                _id
                title
                headline
                imagenDeCover {
                    alt
                    asset {
                        gatsbyImageData(
                            layout: FULL_WIDTH
                            outputPixelDensities: 1.5
                            placeholder: DOMINANT_COLOR
                        )
                    }
                }
                fecha
                autor {
                    title
                }
                categoria {
                    title
                }
                lecturaDeXMinutos
                cover
                destacado
                slug {
                    current
                }
                thumbnailForma
            }
        }
    }
`