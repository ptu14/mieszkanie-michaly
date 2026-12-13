const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');

const docs = path.resolve(__dirname, '../docs');
const source = name => fs.readFileSync(path.join(__dirname, name), 'utf8');
const model = name => fs.readFileSync(path.join(docs, 'model', name));
const output = path.resolve(__dirname, '../output');
fs.mkdirSync(path.join(docs, 'vr'), {recursive: true});
fs.mkdirSync(output, {recursive: true});

function page(mode, scripts, offline = false) {
  const title = mode === 'vr' ? 'Meta Quest 3' : 'Spacer 3D';
  const menu = source(mode + '/menu.html');
  return `<!doctype html>
<html lang="pl">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Mieszkanie 108 · ${title}</title>
<style>${source('shared/menu.css')}</style>
<canvas tabindex="0"></canvas>
<section>
<header>${title}
<svg width="65" height="46" viewBox="0 0 65 46" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
  <rect x="20" y="3" width="25" height="40" rx="3"/>
  <rect x="5" y="7" width="11" height="12" rx="4"/>
  <rect x="5" y="27" width="11" height="12" rx="4"/>
  <rect x="49" y="7" width="11" height="12" rx="4"/>
  <rect x="51" y="28" width="11" height="12" rx="4" fill="currentColor" transform="rotate(24 56 34)"/>
</svg></header>
${offline ? menu.replace(/<a id="quest".*?<\/a>/, '') : menu}
${source('shared/finishes.html')}
${scripts}
</html>\n`;
}

const options = {absWorkingDir: __dirname, bundle: true, minify: true, target: 'es2022'};
esbuild.buildSync({...options, entryPoints: {desktop: 'desktop/main.js', 'vr/main': 'vr/main.js'},
  splitting: true, format: 'esm', chunkNames: 'shared', outdir: docs});
fs.writeFileSync(path.join(docs, 'index.html'), page('desktop', '<script type="module" src="./desktop.js"></script>'));
fs.writeFileSync(path.join(docs, 'vr/index.html'), page('vr', '<script type="module" src="./main.js"></script>'));

// Keep a portable desktop copy for opening directly from disk without a server.
const bundle = esbuild.buildSync({...options, entryPoints: ['desktop/main.js'], write: false})
  .outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const inline = `<script id="navigation" type="application/json">${model('navigation.json')}</script>
<script id="light" type="application/octet-stream">${model('light.bin').toString('base64')}</script>
<script id="salon" type="application/octet-stream">${model('salon-light.png').toString('base64')}</script>
<script id="garden" type="application/octet-stream">${model('garden.hdr').toString('base64')}</script>
<script id="asset" type="application/octet-stream">${model('mieszkanie.glb').toString('base64')}</script>
<script>${bundle}</script>`;
fs.writeFileSync(path.join(output, 'Spacer projektanta 3D.html'), page('desktop', inline, true));
