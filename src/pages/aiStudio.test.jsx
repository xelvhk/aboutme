import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import AiStudio from './aiStudio';
import instagramProfiles from '../data/aiStudioInstagram.json';

jest.mock('../data/aiStudioInstagram.json', () => ({}));

jest.mock('../data/translations', () => ({
  useTranslation: () => ({ t: (key) => key }),
}));

afterEach(() => {
  Object.keys(instagramProfiles).forEach((username) => delete instagramProfiles[username]);
});

test('links to profiles and distinguishes a disconnected feed from an empty feed', () => {
  instagramProfiles.jagnawilga = null;
  instagramProfiles._xelvhk_ = [];
  const markup = renderToStaticMarkup(<AiStudio />);

  expect(markup).toContain('href="https://www.instagram.com/jagnawilga/"');
  expect(markup).toContain('href="https://www.instagram.com/_xelvhk_/"');
  expect(markup).toContain('aiStudio.feedNotConnected');
  expect(markup).toContain('aiStudio.noPosts');
  expect(markup).not.toContain('<iframe');
});

test('embeds configured public posts and reels and links to their originals', () => {
  instagramProfiles.jagnawilga = [
    'https://www.instagram.com/reel/Reel_1/?igsh=example',
    'https://instagram.com/p/Post-2',
    'https://www.instagram.com.example.com/p/Fake/',
    'https://www.instagram.com/_xelvhk_/'
  ];
  instagramProfiles._xelvhk_ = ['https://www.instagram.com/p/StudioPost/'];

  const container = document.createElement('div');
  container.innerHTML = renderToStaticMarkup(<AiStudio />);
  const jagna = container.querySelector('section[aria-labelledby="instagram-jagnawilga"]');
  const studio = container.querySelector('section[aria-labelledby="instagram-_xelvhk_"]');
  const markup = jagna.innerHTML;

  expect(markup.match(/<iframe/g)).toHaveLength(2);
  expect(markup).toContain('src="https://www.instagram.com/reel/Reel_1/embed/"');
  expect(markup).toContain('src="https://www.instagram.com/p/Post-2/embed/"');
  expect(markup).toContain('href="https://www.instagram.com/reel/Reel_1/"');
  expect(markup).not.toContain('igsh=');
  expect(markup).not.toContain('aiStudio.noPosts');
  expect(markup).not.toContain('StudioPost');
  expect(studio.querySelector('iframe').src).toBe('https://www.instagram.com/p/StudioPost/embed/');
});
