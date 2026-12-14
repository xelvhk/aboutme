import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

global.IS_REACT_ACT_ENVIRONMENT = true;

test('opens the portfolio immediately with featured work, plans, and the dock', () => {
  const scrollTo = jest.spyOn(window, 'scrollTo').mockImplementation(() => {});
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  localStorage.setItem('portfolio-language', 'ru');

  try {
    act(() => root.render(<App />));

    expect(host.querySelector('.mac-boot-screen')).toBeNull();
    const featured = host.querySelector('.mac-featured');
    expect(Array.from(featured.querySelectorAll('a'), link => link.textContent)).toEqual([
      'Почтальон Кетчуп', 'Vasya AI',
    ]);
    expect(featured.querySelector('a[href="#/workshop/postman-ketchup"]')).not.toBeNull();
    expect(featured.querySelector('a[href="https://xelvhk.github.io/vasya_ai_landing/?lang=ru"]')).not.toBeNull();

    const dock = host.querySelector('nav[aria-label="Док"]');
    expect(dock).not.toBeNull();
    expect(Array.from(dock.querySelectorAll('a'), link => link.getAttribute('href'))).toEqual([
      '#/projects', '#/ai-studio', '#/workshop', '#/blog',
    ]);

    const plans = host.querySelector('section[aria-labelledby="mac-plans-title"]');
    expect(plans.querySelector('h2').textContent).toBe('Планы');
    expect(Array.from(plans.querySelectorAll('dt'), term => term.textContent)).toEqual([
      'Сейчас делаю', 'Фокус недели', 'Идеи',
    ]);

    const handle = plans.querySelector('button[aria-label="Переместить: Сейчас делаю"]');
    expect(handle).not.toBeNull();
    expect(handle.closest('li').querySelector('dt').textContent).toBe('Сейчас делаю');

    act(() => host.querySelector('button[aria-label="Switch to English"]').click());
    expect(featured.querySelector('a[href="#/workshop/postman-ketchup"]').textContent).toBe('Postman Ketchup');
    expect(featured.querySelector('a[href="https://xelvhk.github.io/vasya_ai_landing/?lang=en"]')).not.toBeNull();
    expect(plans.querySelector('h2').textContent).toBe('Plans');
    expect(dock.getAttribute('aria-label')).toBe('Dock');
    expect(dock.querySelector('a[href="#/workshop"]').getAttribute('aria-label')).toBe('Workshop');
  } finally {
    act(() => root.unmount());
    localStorage.removeItem('portfolio-language');
    host.remove();
    scrollTo.mockRestore();
  }
});
