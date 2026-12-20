import React from 'react'
import Layout from "../components/layout/layout";
import { graphql } from "gatsby";
import Seo from "../components/layout/seo"
import styled from 'styled-components';
import BlockContent from '@sanity/block-content-to-react';

import Helmet from 'react-helmet'
import icon from '../assets/images/icon.png'
import { narrativeLinks } from '../components/modules/narrativeLinks'

export const data = graphql`
  query {
    site { siteMetadata { siteUrl } }
    sanityManifestoPage {
      _rawTitleFormat
      _rawTextoPrincipal
      seo {
        title
        description
        image {
          asset {
            url
          }
        }
      }
    }
  }
`;

const titleSerializers = { types: { block: ({ children }) => <span>{children}</span> } }

// Only a standalone arrow separates the preface. Keep the original Portable Text blocks.
function sections(blocks) {
  const separator = blocks.findIndex(block =>
    block._type === 'block' && block.children.map(span => span.text).join('').trim() === '→'
  )
  const note = separator < 0 ? [] : blocks.slice(0, separator)
  const [opening, ...rest] = blocks.slice(separator + 1)
  const warning = rest.length > 1 ? rest.pop() : null
  return { note, opening, body: rest, warning }
}

export default function Manifiesto({ data }) {
  const { seo, _rawTitleFormat, _rawTextoPrincipal } = data.sanityManifestoPage
  const { note, opening, body, warning } = sections(_rawTextoPrincipal || [])
  const pathname = '/manifiesto/'

  return (
    <Layout>
      <Seo lang="es" title={seo.title} description={seo.description}
        image={seo.image?.asset?.url} pathname={pathname} />
      <Helmet>
        <link rel="canonical" href={new URL(pathname, data.site.siteMetadata.siteUrl).href} />
      </Helmet>
      <Document>
        <h1><BlockContent blocks={_rawTitleFormat} serializers={titleSerializers} /></h1>
        {note.length > 0 && (
          <aside>
            <div>
              <h2 className="meta">Nota previa</h2>
              <BlockContent blocks={[note[0]]} />
            </div>
            {note.length > 1 && <div><BlockContent blocks={note.slice(1)} /></div>}
          </aside>
        )}
        {opening && (
          <div className="opening">
            {note.length > 0 && <div className="separator"><img src={icon} alt="" /></div>}
            <BlockContent blocks={[opening]} />
          </div>
        )}
        <div className="reading">
          {body.length > 0 && <BlockContent blocks={body} />}
          {warning && <div className="warning"><BlockContent blocks={[warning]} /></div>}
        </div>
      </Document>
    </Layout>
  )
}

const Document = styled.article`
  padding: calc(60px + clamp(36px, 4.7vw, 68px)) var(--edge) clamp(64px, 7vw, 104px);
  ${narrativeLinks}

  h1, h2 { font-weight: 400; }
  h1 {
    font-size: clamp(38px, 4.5vw, 60px);
    line-height: 1.06;
    margin-bottom: clamp(26px, 3vw, 44px);
  }
  aside {
    display: grid;
    grid-template-columns: 46fr 48fr;
    gap: 5%;
    background: var(--gray);
    color: #231f20;
    padding: clamp(24px, 2.5vw, 36px);
  }
  h2 { margin-bottom: 16px; }
  aside p { font-size: 18px; line-height: 1.4; letter-spacing: normal; }
  aside > div:first-child p {
    font-size: clamp(29px, 3.25vw, 46px);
    line-height: 1.13;
    max-width: 22ch;
  }
  p + p { margin-top: 16px; }
  .opening {
    max-width: 960px;
    margin: clamp(40px, 4vw, 58px) auto;
  }
  .separator {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-bottom: 28px;
  }
  .separator img { width: 32px; height: 32px; border-radius: 50%; }
  .separator::after { content: ''; flex: 1; height: 1px; background: black; }
  .opening p {
    font-size: clamp(30px, 3.6vw, 42px);
    line-height: 1.17;
    letter-spacing: normal;
  }
  .reading { max-width: 650px; margin: auto; }
  .reading p, .reading li {
    font-size: 1.125rem;
    line-height: 138%;
    letter-spacing: .02rem;
  }
  .warning { margin-top: clamp(40px, 4vw, 56px); }
  .warning p { font-size: clamp(23px, 2.3vw, 27px); line-height: 1.24; letter-spacing: normal; }

  @media (max-width: 840px) {
    aside { grid-template-columns: minmax(0, 1fr); gap: 24px; padding: 22px 18px; }
    aside p { font-size: 17px; }
    h2 { margin-bottom: 12px; }
    .separator { gap: 12px; margin-bottom: 22px; }
    .separator img { width: 28px; height: 28px; }
  }
  @media (max-width: 680px) {
    .reading > :not(.warning) p, .reading > p, .reading li { font-size: 18px; line-height: 140%; }
  }
`
