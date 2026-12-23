const path = require('path');
const verifyPublic = require('./scripts/verify-public');

async function turnPostsIntoPages({graphql, actions, reporter}) {
  // 1. Get a template for this page
  const articuloTemplate = path.resolve('./src/templates/Articulo.js')
  // 2. Query all artists
  const {data, errors} = await graphql(`
      query {
          articulos:   allSanityArticulosPage {
            nodes {
              _id
              title
              fecha
              cover: articleCover
              fullBleedContrast
              imagenDeCover { crop { left right top bottom } hotspot { x y width height } asset { url } }
              tags { _id }
              postRelacionados { _id }
              autor { _id }
              slug {
                current
              }
            }
          }
          autores: allSanityAutoresPage {
            nodes { _id title slug { current } }
          }
      }
  `);
  if (errors) throw new Error(errors.map(error => error.message).join('\n'));

  const authorTemplate = path.resolve('./src/templates/Autor.js');
  const authors = data.autores.nodes.map(author => ({
    ...author,
    slug: author.slug?.current,
  }));
  const slugCounts = new Map();
  for (const { slug } of authors) {
    if (!slug) continue;
    const key = slug.normalize('NFC').toLowerCase();
    slugCounts.set(key, (slugCounts.get(key) || 0) + 1);
  }

  const authorPaths = new Map();
  for (const author of authors) {
    const { slug } = author;
    const valid = typeof slug === 'string' && /^[\p{L}\p{N}][\p{L}\p{M}\p{N}_-]*$/u.test(slug);
    if (!valid || slugCounts.get(slug.normalize('NFC').toLowerCase()) !== 1) {
      reporter.warn(`[autores] Sin página para ${author.title || author._id}: ${valid ? 'slug ambiguo' : 'slug ausente o no válido'}`);
      continue;
    }

    const authorPath = `/autores/${slug}/`;
    authorPaths.set(author._id, authorPath);
    actions.createPage({
      path: authorPath,
      component: authorTemplate,
      context: { authorId: author._id },
    });
  }

  const recommend = require('./scripts/related')(data.articulos.nodes);
  const { prepare } = require('./scripts/bleed')
  for (const articulo of data.articulos.nodes) {
      const slug = articulo.slug.current
      let bleed
      if (articulo.cover === 'fullBleedEditorial' && articulo.imagenDeCover?.asset?.url) {
          const mode = ['blanco', 'negro'].includes(articulo.fullBleedContrast) ? articulo.fullBleedContrast : 'auto'
          bleed = { ...await prepare(articulo.imagenDeCover), mode }
      }
      actions.createPage({
          path: `/contenido/${slug}`,
          component: articuloTemplate,
          context: {
              ...(bleed && { bleed }),
              language: 'es',
              relatedIds: recommend(articulo),
              slug: articulo.slug.current,
              authorPaths: Object.fromEntries(
                (articulo.autor || [])
                  .filter(author => author && authorPaths.has(author._id))
                  .map(author => [author._id, authorPaths.get(author._id)])
              ),
          }
      })
  }
}



async function turnCategoriesIntoPages({graphql, actions}) {
  // 1. Get a template for this page
  const categoriaTemplate = path.resolve('./src/templates/Categoria.js')
  // 2. Query all artists
  const {data} = await graphql(`
      query {
          categorias:   allSanityCategoriasPage {
            nodes {
              slug {
                current
              }
              title
            }
          }
      }
  `);
  // 3. Loop over each artist and create a page for each artist
  data.categorias.nodes.forEach((categoria) => {
      actions.createPage({
          // url forths new page
          path: `/categorias/${categoria.slug.current}`,
          component: categoriaTemplate,
          context: {
              language: 'es',
              slug: categoria.slug.current,
          }
      })
  });
}

async function turnTagsIntoPages({graphql, actions}) {
  // 1. Get a template for this page
  const tagTemplate = path.resolve('./src/templates/Tag.js')
  // 2. Query all artists
  const {data} = await graphql(`
      query {
          tags:   allSanityTagsPage {
            nodes {
              title
              slug {
                current
              }
            }
          }
      }
  `);
  // 3. Loop over each artist and create a page for each artist
  data.tags.nodes.forEach((tag) => {
      actions.createPage({
          // url forths new page
          path: `/etiquetas/${tag.slug.current}`,
          component: tagTemplate,
          context: {
              language: 'es',
              slug: tag.slug.current,
          }
      })
  });
}


exports.createPages = async (params) => {
// Create Pages dynamically
    await Promise.all([
        // 1. Posts
        turnPostsIntoPages(params),
        turnCategoriesIntoPages(params),
        turnTagsIntoPages(params),
        require('./scripts/explore')(params),

    ])
}
exports.onCreateWebpackConfig = ({ actions, loaders }) => {
  actions.setWebpackConfig({
    resolve: {
      // The locked legacy peer layout nests react-is under prop-types.
      fallback: {
        'react-is$': require.resolve('react-is', {
          paths: [path.dirname(require.resolve('prop-types'))],
        }),
      },
    },
    module: {
      rules: [
        {
          test: /\.m?js$/,
          include: [
            path.resolve(__dirname, 'node_modules/@sanity'),
            path.resolve(__dirname, 'node_modules/react-resize-aware'),
            path.resolve(__dirname, 'node_modules/email-validator'),
          ],
          use: [loaders.js()],
        },
      ],
    },
  });
};

// Run for both direct Gatsby builds and npm run build.
exports.onPostBuild = ({ reporter }) => {
  const count = verifyPublic(path.resolve('public'));
  reporter.info(`[published-only] Verified ${count} files in public/`);
};

// Keep the optional cover fields queryable before they appear in Sanity's remote SDL.
// gatsby-source-sanity retains these scalar values on the sourced article nodes.
exports.createSchemaCustomization = ({ actions }) => {
  actions.createTypes(`
    type SanityAutoresPage implements Node {
      editorialBio: JSON
    }
    type SanitySettingsPage implements Node {
      bottomNavigation: JSON
    }
    type SanityImagenFullscreen {
      composition: String
      heightMode: String
      containPortrait: Boolean
      credits: JSON
    }
    type SanityImagenesDosColumnas {
      composition: String
      surface: String
      dominantImage: String
      captionLayout: String
      credits1: JSON
      credits2: JSON
      sharedCaption: JSON
      sharedCredits: JSON
    }
    type SanityTextoImagen {
      imagePosition: String
      imageRatio: String
      captionMode: String
      photoCaption: JSON
      credits: JSON
    }
    type SanityBlockquote {
      editorialTreatment: String
      typographicStyle: String
    }
    type SanityLargeQuote {
      composition: String
      quotationMarks: String
    }
    type SanityArticulosPage implements Node {
      articleCover: String
      fullBleedContrast: String
      typographicCoverPalette: String
      typographicCoverHeight: String
      typographicCoverComposition: String
    }
  `);
};

// Keep new lists out of Sanity's legacy GraphQL union until the remote schema
// includes them. Only article pages request their Portable Text and positions.
exports.createResolvers = ({ createResolvers }) => {
  createResolvers({
    SanityAutoresPage: {
      editorialBio: {
        type: 'JSON',
        resolve: source => source._rawDataBiografia || source.biografia || null,
      },
    },
    SanityArticulosPage: {
      // Listings use cover as a thumbnail class and for masonry sizing.
      cover: {
        resolve: source => source.cover === 'fullBleedEditorial' ? 'conThumbnail' : source.cover,
      },
      articleCover: {
        resolve: source => source.cover,
      },
      moduleArray: {
        resolve(source, args, context, info) {
          const modules = source.moduleArray || []
          if (!modules.some(m => m?._type === 'editorialList')) {
            return info.originalResolver(source, args, context, info)
          }
          const moduleArray = modules.filter(m => m?._type !== 'editorialList')
          return info.originalResolver({ ...source, moduleArray }, args, context, info)
        },
      },
      editorialLists: {
        type: 'JSON',
        resolve(source) {
          const modules = source._rawDataModuleArray || source.moduleArray || []
          return modules.flatMap((module, position) =>
            module?._type === 'editorialList' ? [{ position, module }] : [])
        },
      },
    },
  })
}
