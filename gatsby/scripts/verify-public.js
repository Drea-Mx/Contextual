const fs = require('fs');
const path = require('path');
const { gunzipSync, brotliDecompressSync } = require('zlib');

// Sanity reserves drafts.<id> and versions.<release>.<id>. Check raw text
// as well as escapes used in URLs, HTML, JS and nested JSON strings.
function hasPrivateId(text) {
  const prefix = /(?:drafts|versions)\.[a-z0-9_-]/i;
  if (prefix.test(text)) return true;

  const decoded = text
    .replace(/%(?:25)*([a-f0-9]{2})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/\\+(?:u00|x)([a-f0-9]{2})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&(?:amp;)*(?:period|#0*46|#x0*2e);/gi, '.');
  return prefix.test(decoded);
}

function verifyPublic(root) {
  let count = 0;

  function visit(name) {
    if (hasPrivateId(name)) throw new Error('[published-only] Private Sanity ID in output path');
    const file = path.join(root, name);
    const stat = fs.lstatSync(file);
    if (stat.isDirectory()) {
      for (const entry of fs.readdirSync(file)) visit(path.join(name, entry));
      return;
    }
    // Do not follow links or silently skip anything we cannot inspect.
    if (!stat.isFile()) throw new Error('[published-only] Unsupported output entry: ' + name);

    let bytes = fs.readFileSync(file);
    if (/\.gz$/i.test(name)) bytes = gunzipSync(bytes);
    if (/\.br$/i.test(name)) bytes = brotliDecompressSync(bytes);
    if (hasPrivateId(bytes.toString('utf8'))) {
      throw new Error('[published-only] Private Sanity ID in ' + name);
    }
    count++;
  }

  visit('');
  for (const name of ['index.html', 'page-data/index/page-data.json']) {
    const stat = fs.lstatSync(path.join(root, name));
    if (!stat.isFile() || !stat.size) throw new Error('[published-only] Incomplete output: ' + name);
  }
  return count;
}

module.exports = verifyPublic;
