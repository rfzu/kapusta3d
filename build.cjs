'use strict';
const fs = require('node:fs');
const path = require('node:path');
const mime = {'.webp':'image/webp', '.jpg':'image/jpeg', '.png':'image/png', '.mp3':'audio/mpeg'};
const output = 'Kapusta3D.html';
const read = file => fs.readFileSync(path.join(__dirname, file), 'utf8').replaceAll('\r\n', '\n');

function inline(file) {
  const data = fs.readFileSync(path.join(__dirname, file));
  if (!data.length) throw Error('Empty asset: ' + file);
  return 'data:' + mime[path.extname(file)] + ';base64,' + data.toString('base64');
}

function bundle() {
  const html = read('index.html');
  const scripts = /<script\s+src=["']((?:[\w-]+\/)*[\w-]+\.js)["']\s*><\/script>/g;
  const styles = /<link\s+rel=["']stylesheet["']\s+href=["']((?:[\w-]+\/)*[\w-]+\.css)["']\s*\/?>/g;
  const names = Array.from(html.matchAll(scripts), m => m[1]);
  if (new Set(names).size !== names.length) throw Error('Duplicate script in index.html');
  if (names.at(-1) !== 'assets.js' || !names.includes('course.js') ||
      names.indexOf('course.js') >= names.indexOf('tree.js')) {
    throw Error('Script order: course.js before tree.js, assets.js last');
  }
  const styled = html.replace(styles, (_, file) => '<style>' + read(file) + '</style>');
  const markup = styled.replace(scripts, '');
  const externalUrl = /url\(\s*["']?(?!data:|%23|#)[\w./]/i;
  if (/<link\b|<[^>]+\ssrc\s*=|@import\b/i.test(markup) || externalUrl.test(markup)) {
    throw Error('Unbundled HTML or CSS dependency in index.html');
  }

  // The campaign selects JPGs dynamically by name.
  const photos = fs.readdirSync(path.join(__dirname, 'art')).filter(f => f.endsWith('.jpg')).sort();
  const art = Object.fromEntries(photos.map(f => [f.slice(0, -4), inline('art/' + f)]));
  const photoLookup = /(['"])art\/\1\s*\+\s*name\s*\+\s*(['"])\.jpg\2/;
  return styled.replace(scripts, (_, file) => {
    const source = read(file);
    if (file === 'assets.js' && !photoLookup.test(source)) throw Error('Missing dynamic JPG lookup');
    const js = source
      .replace(/(['"])((?:[\w-]+\/)*[\w-]+\.(?:webp|jpg|png|mp3))\1/g, (_, quote, url) => JSON.stringify(inline(url)))
      .replace(photoLookup, () => '(' + JSON.stringify(art) + ')[name]');
    return '<script>' + js + '</script>';
  });
}

if (process.argv.length > 3 || (process.argv[2] && process.argv[2] !== '--check')) {
  throw Error('Usage: node build.cjs [--check]');
}
const page = bundle();
if (process.argv[2] === '--check') {
  if (!fs.existsSync(path.join(__dirname, output)) || read(output) !== page) {
    throw Error('Stale ' + output + ' — run node build.cjs');
  }
} else {
  fs.writeFileSync(path.join(__dirname, output), page);
}
