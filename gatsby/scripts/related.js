const { createHash } = require('crypto');

function published(id) {
  return id && !/^(drafts|versions)\./.test(id);
}

function tagsOf(post) {
  return new Set((post.tags || []).map(tag => tag?._id).filter(published));
}

module.exports = function relatedArticles(posts) {
  const recent = posts.filter(post => published(post?._id) && post.slug?.current && post.title)
    .sort((a, b) => (Date.parse(b.fecha) - Date.parse(a.fecha)) || a._id.localeCompare(b._id));
  const byId = new Map(recent.map(post => [post._id, post]));
  const byTag = new Map();
  for (const post of recent) {
    for (const tag of tagsOf(post)) {
      if (!byTag.has(tag)) byTag.set(tag, []);
      byTag.get(tag).push(post._id);
    }
  }

  return post => {
    const selected = new Set();
    const slugs = new Set([post.slug.current]);
    function available(id) {
      const candidate = byId.get(id);
      return candidate && id !== post._id && !slugs.has(candidate.slug.current);
    }
    function add(id) {
      if (!available(id)) return;
      selected.add(id);
      slugs.add(byId.get(id).slug.current);
    }
    for (const ref of post.postRelacionados || []) add(ref?._id);

    if (selected.size < 5) {
      const scores = new Map();
      for (const tag of tagsOf(post)) {
        const matches = byTag.get(tag) || [];
        for (const id of matches) {
          scores.set(id, (scores.get(id) || 0) + 1 / matches.length);
        }
      }
      // Stable sort preserves publication order for equal scores.
      const ranked = recent.filter(item => scores.has(item._id))
        .sort((a, b) => scores.get(b._id) - scores.get(a._id));
      for (const item of ranked) {
        if (selected.size >= 5) break;
        add(item._id);
      }
    }
    if (selected.size < 7) {
      const pool = recent.filter(item => available(item._id)).slice(0, 20);
      const draw = pool.map(({ _id }) => ({
        id: _id,
        rank: createHash('sha256').update(post._id + ':' + _id).digest('hex'),
      })).sort((a, b) => a.rank.localeCompare(b.rank));
      for (const item of draw) {
        if (selected.size >= 7) break;
        add(item.id);
      }
    }
    return [...selected];
  };
};
