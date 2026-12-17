import React from 'react'
import styled from 'styled-components'
import CardImage from '../CardImage'
import { Link } from 'gatsby'
import ArticleCardMetadata from '../ArticleCardMetadata'

const Proyecto = ({node, measureCopy, scale, ratio}) => {

    return(
        <ProyectoContainer data-scale={scale} data-portrait={ratio < 1 || undefined}
            style={ratio ? { '--photo-ratio': ratio } : undefined}
            className={`${node.destacado === true ? 'destacado' : 'undefined'} ${node.cover && node.cover} ${node.thumbnailForma && node.thumbnailForma}` }>
            <Link to={`/contenido/${node.slug.current}`}>
                <div className='image'>
                    {node.imagenDeCover && 
                        <CardImage node={node} />
                    }
                </div>
                <div className='texto' ref={measureCopy}>
                    <h2>{node.title}</h2>
                    <p className={`${node.showHideHeadline === true ? 'showHeadline' : 'hideHeadeline'}`}>{node.headline}</p>
                    <ArticleCardMetadata node={node} />
                </div>
                </Link>
        </ProyectoContainer>
    )
}

const ProyectoContainer = styled.article`
    .image {
        filter: grayscale(100%);
        transition: filter 300ms ease-in;
        margin-bottom: 1.33rem;
        @media (max-width: 650px) {
            filter: grayscale(0);
        }
    }
    .texto {
        h2 {
            margin-bottom: 1.33rem;
        }
        p {
            margin-bottom: 1.33rem;
            font-size: var(--paragraph);
            letter-spacing: .025rem;
	        line-height: 132%;
        }
    }
    &:hover {
        .image {
            filter: grayscale(0);
        }
    }
`

export default Proyecto