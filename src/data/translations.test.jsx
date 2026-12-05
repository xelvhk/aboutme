import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { LanguageProvider, useTranslation } from './translations';

global.IS_REACT_ACT_ENVIRONMENT = true;

function LanguageControls() {
  const { switchLanguage } = useTranslation();
  return (
    <>
      <button onClick={() => switchLanguage('ru')}>RU</button>
      <button onClick={() => switchLanguage('en')}>EN</button>
    </>
  );
}

test('sets the document language on startup and follows the language controls', () => {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = createRoot(host);
  const html = document.documentElement;
  const originalLanguage = html.lang;
  html.lang = 'en';
  localStorage.setItem('portfolio-language', 'ru');

  try {
    act(() => root.render(<LanguageProvider><LanguageControls /></LanguageProvider>));
    expect(html.lang).toBe('ru');

    act(() => host.querySelectorAll('button')[1].click());
    expect(html.lang).toBe('en');
    expect(localStorage.getItem('portfolio-language')).toBe('en');
  } finally {
    act(() => root.unmount());
    host.remove();
    localStorage.removeItem('portfolio-language');
    html.lang = originalLanguage;
  }
});
