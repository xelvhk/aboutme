import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { Route, Routes } from 'react-router-dom';
import { LanguageProvider } from '../data/translations';
import workshopWorks from '../data/workshop';
import Workshop from './workshop';

const works = [
  { slug: 'play', type: 'play', title: { ru: 'Пьеса' }, content: { ru: '## Сцена первая\nРеплика' }, pdf: '/play.pdf' },
  { slug: 'art', type: 'art', title: { en: 'Gallery' }, images: [{ src: '/art.webp', alt: { en: 'A blue canvas' } }] },
  { slug: 'film', type: 'video', title: { en: 'Film' }, video: '/film.mp4', captions: [{ src: '/en.vtt', language: 'en', label: 'English' }] },
  { slug: 'essay', type: 'text', title: { en: 'Essay' }, content: { en: 'Essay body' } },
  { slug: 'pdf-play', type: 'play', title: { ru: 'Пьеса в PDF' }, pdf: '/pdf-play.pdf', preview: '/pdf-play.webp' },
];

function render(path, entries = works) {
  const container = document.createElement('div');
  container.innerHTML = renderToStaticMarkup(
    <LanguageProvider>
      <StaticRouter location={path}>
        <Routes>
          <Route path="/workshop/:slug?" element={<Workshop works={entries} />} />
        </Routes>
      </StaticRouter>
    </LanguageProvider>
  );
  return container;
}

afterEach(() => localStorage.removeItem('portfolio-language'));

test('lists published works with individual links and shows the localized empty state', () => {
  const catalog = render('/workshop');
  expect([...catalog.querySelectorAll('a')].map((link) => link.getAttribute('href'))).toEqual([
    '/workshop/play', '/workshop/art', '/workshop/film', '/workshop/essay', '/workshop/pdf-play',
  ]);
  expect(catalog.querySelector('h2[lang="ru"]').textContent).toBe('Пьеса');
  localStorage.setItem('portfolio-language', 'ru');
  const empty = render('/workshop', []);
  expect(empty.querySelector('h1').textContent).toBe('Мастерская');
  expect(empty.textContent).toContain('Публикаций пока нет');
});

test('opens a play at a direct URL with the original language and a PDF', () => {
  const play = render('/workshop/play');
  expect(play.querySelector('.workshop-reader').lang).toBe('ru');
  expect(play.querySelector('h2').textContent).toBe('Сцена первая');
  expect(play.querySelector('a[download]').getAttribute('href')).toBe('/play.pdf');
  expect(play.querySelector('.workshop-pdf-preview')).toBeNull();
});

test('offers both PDF links alongside the first-page fallback', () => {
  const play = render('/workshop/pdf-play');
  const preview = play.querySelector('.workshop-pdf-preview img');
  expect(preview.getAttribute('src')).toBe('/pdf-play.webp');
  expect(preview.alt).toContain('Пьеса в PDF');
  const links = [...play.querySelectorAll('a[href="/pdf-play.pdf"]')];
  expect(links.map((link) => [link.textContent, link.hasAttribute('download')])).toEqual([
    ['Read PDF', false],
    ['Download PDF', true],
  ]);
});

test('shows the first page of the featured play on the Workshop landing page', () => {
  const catalog = render('/workshop', [works[4], ...works.slice(0, 4)]);
  expect(catalog.querySelector('.workshop-featured-preview img').getAttribute('src')).toBe('/pdf-play.webp');
  expect(catalog.querySelectorAll('iframe')).toHaveLength(0);
});

test('shows project posters on the landing page and opens each poster in its own window', () => {
  localStorage.setItem('portfolio-language', 'ru');
  const catalog = render('/workshop', workshopWorks);
  const posters = catalog.querySelector('.workshop-posters');
  expect(posters.querySelector('h2').textContent).toBe('Превью проектов');
  for (const [slug, title] of [['postman-ketchup', 'Почтальон Кетчуп'], ['masha-come-out', 'Маша, выходи!']]) {
    const card = posters.querySelector(`a[href="/workshop/${slug}"]`);
    expect(card.querySelector('h3').textContent).toBe(title);
    const detail = render(`/workshop/${slug}`, workshopWorks);
    const poster = detail.querySelector('.workshop-poster-image');
    expect(poster.getAttribute('src')).toBe(card.querySelector('img').getAttribute('src'));
    expect(poster.alt).not.toBe('');
  }
});

test('opens a gallery, a captioned film, and a text with the appropriate templates', () => {
  expect(render('/workshop/art').querySelector('figure img').alt).toBe('A blue canvas');
  const video = render('/workshop/film').querySelector('video');
  expect(video.controls).toBe(true);
  expect(video.querySelector('track').srclang).toBe('en');
  expect(render('/workshop/essay').querySelector('.workshop-reader').textContent).toBe('Essay body');
});

test('provides a way back when a work is missing', () => {
  const missing = render('/workshop/missing');
  expect(missing.querySelector('h1').textContent).toBe('Work unavailable');
  expect(missing.querySelector('a').getAttribute('href')).toBe('/workshop');
});
