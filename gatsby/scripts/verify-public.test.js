// Run with Node 16+ from gatsby/: node scripts/verify-public.test.js
const assert = require('assert').strict;
const fs = require('fs');
const os = require('os');
const path = require('path');
const { gzipSync, brotliCompressSync } = require('zlib');
const verifyPublic = require('./verify-public');
const { onPostBuild } = require('../gatsby-node');

const source = require('../gatsby-config').plugins.find(p => p.resolve === 'gatsby-source-sanity');
assert.equal(source.options.overlayDrafts, false);
assert.equal(source.options.watchMode, false);
assert.equal('token' in source.options, false);

const cwd = process.cwd();
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'published-only-'));
try {
  process.chdir(temp);
  const verify = () => verifyPublic('public');
  assert.throws(verify, /ENOENT/);
  fs.mkdirSync('public/page-data/index', { recursive: true });
  fs.writeFileSync('public/index.html', '<h1>Published</h1>');
  const data = 'public/page-data/index/page-data.json';
  fs.writeFileSync(data, '');
  assert.throws(verify, /Incomplete output/);
  fs.writeFileSync(data, '{"_id":"published-id"}');
  fs.writeFileSync('public/new-page.html', 'drafts and versions');
  assert.equal(verify(), 3);

  for (const [name, content] of [
    ['page-data/other.json', '{"_ref":"drafts.example"}'],
    ['bundle.js.map', 'versions.release.example'],
    ['extra.xml', 'drafts%2Eexample'],
    ['nested.html', 'versions&#46;release.example'],
    ['bundle.js', 'drafts\\u002eexample'],
    ['versions.release.example', 'clean'],
    ['data.json.gz', gzipSync('drafts.example')],
    ['entry.js.br', brotliCompressSync('versions.release.example')],
  ]) {
    const file = path.join('public', name);
    fs.writeFileSync(file, content);
    assert.throws(verify, /Private Sanity ID/, name);
    fs.unlinkSync(file);
  }

  fs.symlinkSync('index.html', 'public/link');
  assert.throws(verify, /Unsupported output entry/);
  fs.unlinkSync('public/link');

  let logged = false;
  const build = () => onPostBuild({ reporter: { info: () => { logged = true; } } });
  fs.writeFileSync(data, '{"_id":"drafts.example"}');
  assert.throws(build, /Private Sanity ID/);
  assert.equal(logged, false);
  fs.writeFileSync(data, '{"_id":"another-published-id"}');
  build();
  assert.equal(logged, true);
  console.log('Published-only checks passed');
} finally {
  process.chdir(cwd);
  fs.rmSync(temp, { recursive: true, force: true });
}
