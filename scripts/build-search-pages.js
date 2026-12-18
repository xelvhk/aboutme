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

function document({ title, description, canonical, body, alternate = '' }) {
  return [
    '<!doctype html>',
    '<html lang="en"><head><meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<title>' + escape(title) + '</title>',
    '<meta name="description" content="' + escape(description) + '">',
    '<link rel="canonical" href="' + escape(canonical) + '">',
    alternate,
    '<style>body{margin:0 auto;max-width:48rem;padding:2rem 1rem;font:1rem/1.6 system-ui,sans-serif;color:#222;background:#faf9f6}a{color:#174a88}img{display:block;max-width:100%;height:auto;max-height:70vh;object-fit:contain;object-position:left}h1{line-height:1.15}</style>',
    '</head><body><main>', body, '</main></body></html>',
  ].join('\n') + '\n';
}

async function writePage(route, html) {
  const directory = path.join(output, route);
  await fs.mkdir(directory, { recursive: true });
  await fs.writeFile(path.join(directory, 'index.html'), html);
}

async function main() {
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
    const media = image ? '<img src="' + escape(new URL(image, home)) + '" alt="' +
      escape(work.alt?.en || title) + '">' : '';
    const pdf = work.pdf ? '<p><a href="' + escape(new URL(work.pdf, home)) + '">Read the PDF</a></p>' : '';
    await writePage(route, document({
      title: title + ' | xelvhk Workshop',
      description,
      canonical,
      body: [
        '<p><a href="' + escape(english) + '">Portfolio and creative projects</a></p>',
        '<article><h1' + (work.title.en ? '' : ' lang="ru"') + '>' + escape(title) + '</h1>',
        original ? '<p lang="ru">' + escape(original) + '</p>' : '',
        '<p' + (!work.description?.en && work.description?.ru ? ' lang="ru"' : '') + '>' + escape(description) + '</p>',
        media,
        pdf,
        '<p><a href="' + escape(new URL('#/workshop/' + work.slug, home)) + '">Open in the Workshop</a></p></article>',
      ].join('\n'),
    }));
    urls.push(canonical);
    list.push('<li><a href="' + escape(canonical) + '">' + escape(title) + '</a></li>');
  }
  await writePage('en/', document({
    title: author + ' (xelvhk) | Portfolio',
    description: 'Portfolio of Aleksei Khvedchenia (xelvhk), a React, Python, and AI developer. Software projects, technical writing, plays, and visual work.',
    canonical: english,
    alternate: '<link rel="alternate" hreflang="ru" href="' + escape(home.href) + '">\n' +
      '<link rel="alternate" hreflang="en" href="' + escape(english) + '">',
    body: [
      '<h1>' + author + '</h1>',
      '<p>I build web applications with React and Python, local-first AI assistants, and workflow automation. I also publish plays and visual work in the Workshop.</p>',
      '<p>I also go by Alex Khvedchenia and <a href="https://github.com/xelvhk">xelvhk on GitHub</a>.</p>',
      '<p><a href="' + escape(new URL('#/projects', home)) + '">Software projects</a> · <a href="' +
        escape(home.href) + '" hreflang="ru" lang="ru">Портфолио на русском</a></p>',
      '<h2>Creative projects</h2><ul>' + list.join('\n') + '</ul>',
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
