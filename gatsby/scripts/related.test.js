const assert = require('assert').strict;
const related = require('./related');

const ref = _id => ({ _id });
function article(id, tags = [], year = 2020) {
  return { _id: id, slug: { current: id }, title: id, tags: tags.map(ref), fecha: String(year) };
}

const recent = Array.from({ length: 25 }, (_, i) => article('recent-' + i, ['common'], 2025 - i));
const current = article('self', ['common', 'rare']);
const rare = article('specific', ['rare'], 1990);
const posts = [current, rare, article('drafts.hidden'), article('versions.x.hidden'), ...recent];
const recommend = related(posts);
const manual = ['recent-8', 'recent-9', 'recent-7'];
current.postRelacionados = [...manual, 'self', 'missing', 'recent-9', 'drafts.hidden', 'versions.x.hidden'].map(ref);
const result = recommend(current);
assert.deepEqual(result.slice(0, 5), [...manual, 'specific', 'recent-0']);
assert.equal(result.length, 7);
assert.equal(new Set(result).size, 7);
assert(!result.includes('self'));
assert.deepEqual(result, related([...posts].reverse())(current));
current.postRelacionados = recent.slice(0, 9).map(item => ref(item._id));
assert.deepEqual(recommend(current), recent.slice(0, 9).map(item => item._id));
const untagged = article('untagged');
const discovery = related([...posts, untagged])(untagged);
assert.equal(new Set(discovery).size, 7);
assert(discovery.every(id => recent.slice(0, 19).some(post => post._id === id) || id === 'self'));
