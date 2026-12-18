const fs = require('node:fs/promises');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { homepage } = require('../package.json');

const root = path.resolve(__dirname, '..');
const output = path.resolve(root, process.env.BUILD_PATH || 'build');
const home = new URL(homepage.replace(/\/?$/, '/'));
const english = new URL('en/', home).href;
const author = 'Aleksei Khvedchenia';
const escape = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

function document({ title, description, canonical, body, stylesheet, windowTitle, back, alternate = '' }) {
  return [
    '<!doctype html>',
    '<html lang="en"><head><meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<title>' + escape(title) + '</title>',
    '<meta name="description" content="' + escape(description) + '">',
    '<link rel="canonical" href="' + escape(canonical) + '">',
    alternate,
    '<link rel="icon" href="' + escape(new URL('favicon.ico', home)) + '">',
    '<link rel="stylesheet" href="' + escape(stylesheet) + '">',
    '</head><body class="macos-body"><div class="mac-shell mac-search">',
    '<header class="mac-topbar"><a class="mac-topbar-left" href="' + escape(home.pathname) + '">xelvhk OS</a>',
    '<span class="mac-topbar-center">' + escape(windowTitle) + '</span>',
    '<a class="mac-topbar-right" href="' + escape(home.pathname) + '" hreflang="ru" lang="ru">Русский</a></header>',
    '<main class="mac-window-stage"><section class="mac-window" aria-labelledby="page-title">',
    '<header class="mac-window-header"><div class="mac-traffic-lights">',
    '<a class="mac-dot mac-dot-red" href="' + escape(back) + '" aria-label="Back to portfolio"></a>',
    '<span class="mac-dot mac-dot-yellow" aria-hidden="true"></span><span class="mac-dot mac-dot-green" aria-hidden="true"></span>',
    '</div><span class="mac-window-title">' + escape(windowTitle) + '</span></header>',
    '<div class="mac-window-content"><div class="mac-search-inner">', body,
    '</div></div></section></main></div></body></html>',
  ].join('\n') + '\n';
}

async function writePage(route, html) {
  const directory = path.join(output, route);
  await fs.mkdir(directory, { recursive: true });
  await fs.writeFile(path.join(directory, 'index.html'), html);
}

async function main() {
  const { files } = JSON.parse(await fs.readFile(path.join(output, 'asset-manifest.json'), 'utf8'));
  const stylesheet = files['main.css'];
  if (!stylesheet) throw new Error('Production stylesheet missing from the asset manifest');
  // Match Create React App's public asset prefix for the existing Workshop catalog.
  process.env.PUBLIC_URL = home.pathname.replace(/\/$/, '');
  const { default: works } = await import(pathToFileURL(path.join(root, 'src/data/workshop.js')).href);
  const urls = [home.href, english];
  const list = [];
  for (const work of works) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(work.slug)) throw new Error('Invalid Workshop slug');
    const route = 'works/' + work.slug + '/';
    const canonical = new URL(route, home).href;
    if (urls.includes(canonical)) throw new Error('Duplicate Workshop slug: ' + work.slug);
    const title = work.title.en || work.title.ru;
    const description = work.description?.en || work.description?.ru || title;
    const original = work.title.en && work.title.ru !== work.title.en ? work.title.ru : '';
    const image = work.cover || work.preview;
    const media = image ? '<img class="mac-search-cover" src="' + escape(new URL(image, home).pathname) + '" alt="' +
      escape(work.alt?.en || title) + '">' : '';
    const pdf = work.pdf ? '<p><a href="' + escape(new URL(work.pdf, home)) + '">Read the PDF</a></p>' : '';
    await writePage(route, document({
      title: title + ' | xelvhk Workshop',
      description,
      canonical,
      stylesheet,
      windowTitle: 'Workshop',
      back: new URL(english).pathname,
      body: [
        '<p><a href="' + escape(new URL(english).pathname) + '">← Creative projects</a></p>',
        '<article class="mac-search-work"><div><h1 id="page-title"' + (work.title.en ? '' : ' lang="ru"') + '>' + escape(title) + '</h1>',
        original ? '<p lang="ru">' + escape(original) + '</p>' : '',
        '<p' + (!work.description?.en && work.description?.ru ? ' lang="ru"' : '') + '>' + escape(description) + '</p>',
        pdf,
        '<p><a href="' + escape(home.pathname + '#/workshop/' + work.slug) + '">Open in the Workshop</a></p></div>',
        media,
        '</article>',
      ].join('\n'),
    }));
    urls.push(canonical);
    const thumbnail = image ? '<img src="' + escape(new URL(image, home).pathname) + '" alt="" loading="lazy">' : '';
    list.push('<li><a class="mac-search-card" href="' + escape(new URL(canonical).pathname) + '">' +
      thumbnail + '<span>' + escape(title) + '</span></a></li>');
  }
  await writePage('en/', document({
    title: author + ' (xelvhk) | Portfolio',
    description: 'Portfolio of Aleksei Khvedchenia (xelvhk), a React, Python, and AI developer. Software projects, technical writing, plays, and visual work.',
    canonical: english,
    stylesheet,
    windowTitle: 'Portfolio',
    back: home.pathname,
    alternate: '<link rel="alternate" hreflang="ru" href="' + escape(home.href) + '">\n' +
      '<link rel="alternate" hreflang="en" href="' + escape(english) + '">',
    body: [
      '<h1 id="page-title">' + author + '</h1>',
      '<p>I build web applications with React and Python, local-first AI assistants, and workflow automation. I also publish plays and visual work in the Workshop.</p>',
      '<p>I also go by Alex Khvedchenia and <a href="https://github.com/xelvhk">xelvhk on GitHub</a>.</p>',
      '<p><a href="' + escape(home.pathname + '#/projects') + '">Software projects</a></p>',
      '<h2>Creative projects</h2><ul class="mac-search-grid">' + list.join('\n') + '</ul>',
    ].join('\n'),
  }));
  const sitemap = ['<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((url) => '  <url><loc>' + escape(url) + '</loc></url>'), '</urlset>'].join('\n') + '\n';
  await fs.writeFile(path.join(output, 'sitemap.xml'), sitemap);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
