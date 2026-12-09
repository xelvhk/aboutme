// Add only works ready for public release. The first entry is featured on the index.
// Every entry needs a unique URL slug, type, and title: { ru: '…', en: '…' }.
// Description and cover are optional. Localized text fields can use one language.
// For paths under public/, use `${process.env.PUBLIC_URL}/workshop/<file>`.
//
// play / text: content: { ru: '## Действие первое\n\n…' }, optional pdf URL and preview (first page, A4).
// art: images: [{ src, alt: { ru: '…' }, caption: { ru: '…' }, width, height }].
// video: video (direct media URL) or videoLink (watch page), optional captions:
// [{ src: '<WebVTT URL>', language: 'ru', label: 'Русский' }].
const workshopWorks = [
  {
    slug: 'verdict',
    type: 'play',
    title: { ru: 'Вердикт', en: 'Verdict' },
    description: { ru: 'Пьеса в пяти действиях.', en: 'A five-act play in Russian.' },
    pdf: `${process.env.PUBLIC_URL}/workshop/verdict.pdf`,
    preview: `${process.env.PUBLIC_URL}/workshop/verdict-preview.webp`,
  },
  {
    slug: 'the-other-side-of-death',
    type: 'play',
    title: { ru: 'Другая сторона смерти', en: 'The Other Side of Death' },
    description: {
      ru: 'Инсценировка рассказа Габриэля Гарсии Маркеса. Одно действие, шесть сцен.',
      en: 'A stage adaptation of a short story by Gabriel García Márquez. One act, six scenes, in Russian.',
    },
    pdf: `${process.env.PUBLIC_URL}/workshop/the-other-side-of-death.pdf`,
    preview: `${process.env.PUBLIC_URL}/workshop/the-other-side-of-death-preview.webp`,
  },
];

export default workshopWorks;
