const path = require('path');
const { selections, destination } = require('../src/bottomNavigation');

function matches(criteria = [], node) {
  if (!node) return false;
  // Local defaults use slugs. Sanity references are rewritten to Gatsby node IDs.
  return criteria.some(value => typeof value === 'string'
    ? value === node.slug?.current
    : value?._ref === node.id || value?._ref === node._id);
}

module.exports = async function createSelections({ graphql, actions }) {
  const { data, errors } = await graphql(`
    query EditorialSelections {
      sanitySettingsPage { bottomNavigation }
      allSanityArticulosPage {
        nodes {
          id
          categoria { id _id slug { current } }
          tags { id _id slug { current } }
        }
      }
    }
  `);
  if (errors) throw new Error(errors.map(error => error.message).join('\n'));
  const routes = new Set();
  for (const { title, route, tags, categories } of selections(data.sanitySettingsPage)) {
    if (!title?.trim() || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(route || '') || routes.has(route)) {
      throw new Error(`Navegación inferior: título o ruta inválida o repetida (${route})`);
    }
    routes.add(route);
    const ids = data.allSanityArticulosPage.nodes
      .filter(post => matches(categories, post.categoria) || post.tags?.some(tag => matches(tags, tag)))
      .map(post => post.id);
    actions.createPage({
      path: destination(route),
      component: path.resolve('./src/templates/Explorar.js'),
      context: { title, ids },
    });
  }
};
