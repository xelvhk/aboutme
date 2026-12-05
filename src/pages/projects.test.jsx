import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import Projects from './projects';
import { cms } from '../data/cms';

jest.mock('../data/cms', () => ({ cms: { getProjects: jest.fn() } }));
jest.mock('../data/translations', () => ({
  useTranslation: () => ({ t: (key) => key, language: 'en' }),
}));

let container;
let root;
global.IS_REACT_ACT_ENVIRONMENT = true;

beforeEach(() => {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  cms.getProjects.mockResolvedValue([
    { id: 1, title: 'Pinned React', description: 'Pinned React UI', topics: ['react'], pinned: true, type: 'site' },
    { id: 2, title: 'Pinned Python', description: 'Pinned Python API', topics: ['python'], pinned: true, type: 'site' },
    { id: 3, title: 'Regular React', description: 'Regular React UI', topics: ['react'], type: 'site' },
  ]);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  jest.clearAllMocks();
});

async function renderProjects() {
  await act(async () => {
    root.render(<MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><Projects /></MemoryRouter>);
  });
}

async function clickFilter(label) {
  await act(async () => {
    [...container.querySelectorAll('button')].find((button) => button.textContent === label).click();
  });
}

test('filters pinned and regular projects together and shows an empty state', async () => {
  await renderProjects();
  await clickFilter('react');

  expect(container.textContent).toContain('Pinned React UI');
  expect(container.textContent).toContain('Regular React UI');
  expect(container.textContent).not.toContain('Pinned Python API');

  await clickFilter('projects.categoryTelegram');

  expect(container.textContent).not.toContain('Pinned React UI');
  expect(container.textContent).not.toContain('Regular React UI');
  expect(container.textContent).toContain('projects.noProjects');
});

test('matches explicit AI tags and legacy skills without treating landing or HTML as AI', async () => {
  cms.getProjects.mockResolvedValue([
    { id: 'ai', description: 'Voice assistant', topics: [' AI-Assistant '] },
    { id: 'ml', description: 'Forecast model', skills: 'Python, Machine Learning' },
    { id: 'burger', description: 'Restaurant landing page', topics: ['landing-page'], skills: 'Angular, HTML, CSS' },
    { id: 'store', description: 'Storefront', skills: 'React, HTML, CSS' },
  ]);
  await renderProjects();
  await clickFilter('projects.categoryAi');

  expect(container.textContent).toContain('Voice assistant');
  expect(container.textContent).toContain('Forecast model');
  expect(container.textContent).not.toContain('Restaurant landing page');
  expect(container.textContent).not.toContain('Storefront');
});

test('keeps a failed preview from replacing a different project image after filtering', async () => {
  cms.getProjects.mockResolvedValue([
    { id: 'first', title: 'First preview', topics: ['python'], img: '/first.svg' },
    { id: 'second', title: 'Second preview', topics: ['react'], img: '/second.svg' },
  ]);
  await renderProjects();
  act(() => container.querySelector('img[alt="First preview"]').dispatchEvent(new Event('error')));
  expect(container.textContent).toContain('Preview soon');

  await clickFilter('react');
  expect(container.querySelector('img[alt="Second preview"]')?.getAttribute('src')).toBe('/second.svg');
  expect(container.textContent).not.toContain('Preview soon');
});
