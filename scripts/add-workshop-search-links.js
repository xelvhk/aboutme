const fs = require('node:fs/promises');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const root = path.resolve(__dirname, '..');
const escape = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

async function main() {
  const { default: works } = await import(pathToFileURL(path.join(root, 'src/data/workshop.js')).href);
  const file = path.resolve(root, process.env.BUILD_PATH || 'build', 'index.html');
  const html = await fs.readFile(file, 'utf8');
  const list = /(<ul id=(?:"portfolio-workshop-links"|'portfolio-workshop-links'|portfolio-workshop-links)>)(<\/ul>)/;
  if (!list.test(html)) throw new Error('Workshop list is missing from the built homepage');

  const links = works.map(({ slug, title, description }) => {
    const name = title.ru || title.en;
    const lang = title.ru ? 'ru' : 'en';
    const caption = description?.ru || description?.en;
    const alternate = title.ru && title.en && title.ru !== title.en
      ? ' <span lang="en">(' + escape(title.en) + ')</span>'
      : '';
    const summary = caption
      ? ' <span lang="' + (description.ru ? 'ru' : 'en') + '">' + escape(caption) + '</span>'
      : '';
    return '<li><a href="#/workshop/' + encodeURIComponent(slug) + '" lang="' + lang + '">' +
      escape(name) + '</a>' + alternate + summary + '</li>';
  }).join('\n');

  await fs.writeFile(file, html.replace(list, (_, start, end) => start + links + end));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
