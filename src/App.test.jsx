import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

global.IS_REACT_ACT_ENVIRONMENT = true;

test('opens the portfolio immediately with featured work and one set of section links', () => {
  const scrollTo = jest.spyOn(window, 'scrollTo').mockImplementation(() => {});
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  localStorage.setItem('portfolio-language', 'ru');

  try {
    act(() => root.render(<App />));

    expect(host.querySelector('.mac-boot-screen')).toBeNull();
    expect(host.querySelector('a[href="#/case-studies/onboardica"]').textContent).toContain('Onboardica');
    expect(host.querySelector('a[href="#/workshop/verdict"]').textContent).toContain('Вердикт');

    for (const route of ['projects', 'ai-studio', 'workshop', 'blog']) {
      expect(host.querySelectorAll(`a[href="#/${route}"]`)).toHaveLength(1);
    }

    act(() => host.querySelector('button[aria-label="Switch to English"]').click());
    expect(host.querySelector('a[href="#/workshop/verdict"]').textContent).toContain('Verdict');
  } finally {
    act(() => root.unmount());
    localStorage.removeItem('portfolio-language');
    host.remove();
    scrollTo.mockRestore();
  }
});
