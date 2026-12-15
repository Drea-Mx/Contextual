import React from 'react'
import { graphql } from 'gatsby'
import Layout from '../components/layout/layout'
import Tags from '../components/tag/Tags'

export default function SingleAuthorPage({ data }) {
    return (
        <Layout>
            <Tags data={data} label="Autoría" authorListing />
        </Layout>
    )
}


export const query = graphql`
    query($authorId: String!){
        tag: sanityAutoresPage(_id: { eq: $authorId }){
            title
        }
        proyectos: allSanityArticulosPage(
            filter: { autor: { elemMatch: { _id: { eq: $authorId } } } }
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
        categorias:
            allSanityCategoriasPage(sort: {fields: order, order: ASC}) {
            nodes {
                _id
                title
                slug {
                    current
                }
            }
        }
    }
`