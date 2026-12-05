const STORAGE_KEYS = {
  projects: 'cms.projects.v4',
};

describe('cms.getProjects integration', () => {
  beforeEach(() => {
    jest.resetModules();
    localStorage.clear();
    global.fetch = jest.fn();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('merges GitHub projects with manual local projects and drops stale gh-* entries', async () => {
    localStorage.setItem(
      STORAGE_KEYS.projects,
      JSON.stringify([
        { id: 'gh-legacy', title: 'Old GH item', type: 'site' },
        { id: 'project-manual-1', title: 'Manual item', type: 'site' },
      ])
    );

    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => [
        {
          id: 101,
          name: 'vasya_ai',
          description: 'Local AI assistant',
          language: 'Python',
          topics: ['ai', 'fastapi'],
          html_url: 'https://github.com/xelvhk/vasya_ai',
          homepage: '',
          fork: false,
          pushed_at: '2026-04-24T08:00:00Z',
        },
        {
          id: 102,
          name: 'aboutme',
          description: 'Portfolio site',
          language: 'JavaScript',
          topics: ['react'],
          html_url: 'https://github.com/xelvhk/aboutme',
          homepage: '',
          fork: false,
          pushed_at: '2026-04-23T08:00:00Z',
        },
        {
          id: 103,
          name: 'forked-project',
          description: 'Should be filtered out',
          language: 'TypeScript',
          topics: ['tools'],
          html_url: 'https://github.com/xelvhk/forked-project',
          homepage: '',
          fork: true,
          pushed_at: '2026-04-22T08:00:00Z',
        },
      ],
    });

    const { cms } = require('./cms');
    const result = await cms.getProjects();

    expect(global.fetch).toHaveBeenCalledTimes(1);
    expect(result).toHaveLength(3);

    expect(result[0]).toMatchObject({
      id: 'gh-101',
      title: 'vasya_ai',
      type: 'site',
      topics: ['ai', 'fastapi'],
      pinned: true,
    });
    expect(result[1]).toMatchObject({
      id: 'gh-102',
      title: 'aboutme',
      type: 'site',
      topics: ['react'],
      pinned: true,
    });
    expect(result[2]).toMatchObject({
      id: 'project-manual-1',
      title: 'Manual item',
      type: 'site',
    });

    const savedProjects = JSON.parse(localStorage.getItem(STORAGE_KEYS.projects));
    expect(savedProjects.map((item) => item.id)).toEqual(['gh-101', 'gh-102', 'project-manual-1']);
  });

  test('pins only selected flagship repositories', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => [
        {
          id: 101,
          name: 'vasya_ai',
          description: 'Local AI assistant',
          language: 'Python',
          topics: ['ai'],
          html_url: 'https://github.com/xelvhk/vasya_ai',
          fork: false,
          pushed_at: '2026-04-24T08:00:00Z',
        },
        {
          id: 102,
          name: 'college_auto_schedule',
          description: 'College schedule automation',
          language: 'Python',
          topics: [],
          html_url: 'https://github.com/xelvhk/college_auto_schedule',
          fork: false,
          pushed_at: '2026-04-23T08:00:00Z',
        },
        {
          id: 103,
          name: 'career-radar',
          description: 'Career intelligence tool',
          language: 'Python',
          topics: [],
          html_url: 'https://github.com/xelvhk/career-radar',
          fork: false,
          pushed_at: '2026-04-22T08:00:00Z',
        },
        {
          id: 104,
          name: 'aboutme',
          description: 'Portfolio',
          language: 'JavaScript',
          topics: ['react'],
          html_url: 'https://github.com/xelvhk/aboutme',
          fork: false,
          pushed_at: '2026-04-21T08:00:00Z',
        },
        {
          id: 105,
          name: 'tajnyj_ded_bot',
          description: 'Secret Santa bot',
          language: 'Python',
          topics: ['telegram'],
          html_url: 'https://github.com/xelvhk/tajnyj_ded_bot',
          fork: false,
          pushed_at: '2026-04-20T08:00:00Z',
        },
      ],
    });

    const { cms } = require('./cms');
    const result = await cms.getProjects();

    expect(result.filter((item) => item.pinned).map((item) => item.title)).toEqual([
      'vasya_ai',
      'college_auto_schedule',
      'career-radar',
      'aboutme',
    ]);
  });

  test('keeps flagships in curated order ahead of twelve newer regular projects', async () => {
    const recent = Array.from({ length: 14 }, (_, index) => ({
      id: index + 1,
      name: `recent-${index}`,
      pushed_at: new Date(Date.UTC(2026, 10, 20 - index)).toISOString(),
    }));
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => [
        ...recent,
        { id: 101, name: 'aboutme', pushed_at: '2026-04-02' },
        { id: 102, name: 'vasya_ai', pushed_at: '2026-04-01' },
      ],
    });

    const { cms } = require('./cms');
    const result = await cms.getProjects();
    const github = result.filter(({ id }) => id.startsWith('gh-'));

    expect(github.map(({ title }) => title)).toEqual([
      'vasya_ai', 'aboutme', ...recent.slice(0, 12).map(({ name }) => name),
    ]);
    expect(github.filter(({ pinned }) => pinned)).toHaveLength(2);
  });

  test('loads flagships missing from a full first page by repository name', async () => {
    const firstPage = [
      { id: 101, name: 'vasya_ai' },
      { id: 102, name: 'college_auto_schedule' },
      ...Array.from({ length: 98 }, (_, index) => ({ id: index + 1, name: `recent-${index}` })),
    ];
    global.fetch
      .mockResolvedValueOnce({ ok: true, json: async () => firstPage })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ id: 103, name: 'career-radar' }) })
      .mockResolvedValueOnce({ ok: false, status: 404 });

    const { cms } = require('./cms');
    const result = await cms.getProjects();

    expect(global.fetch).toHaveBeenNthCalledWith(2, 'https://api.github.com/repos/xelvhk/career-radar', expect.anything());
    expect(result.filter(({ pinned }) => pinned).map(({ title }) => title)).toEqual([
      'vasya_ai', 'college_auto_schedule', 'career-radar',
    ]);
  });

  test('keeps authored cases and drops synthetic case fields from GitHub records', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => [{ id: 90, name: 'some-repo', language: 'JavaScript' }],
    });
    const { cms } = require('./cms');
    const result = await cms.getProjects();

    expect(result.find(({ id }) => id === 'gh-90')).not.toHaveProperty('problem_en');
    expect(result.find(({ title }) => title === 'Onboardica')).toHaveProperty('problem_en');
  });

  test('keeps manual case text but drops old synthetic case text from the offline snapshot', async () => {
    localStorage.setItem(STORAGE_KEYS.projects, JSON.stringify([
      { id: 'gh-90', title: 'some-repo', problem_en: 'Template', result_ru: 'Шаблон' },
      { id: 'project-local', title: 'Manual case', problem_en: 'Written by hand' },
    ]));
    global.fetch.mockRejectedValueOnce(new Error('offline'));
    const { cms } = require('./cms');

    expect(await cms.getProjects()).toEqual([
      { id: 'gh-90', title: 'some-repo' },
      { id: 'project-local', title: 'Manual case', problem_en: 'Written by hand' },
    ]);
  });

  test('adds meaningful fallback topics when GitHub repo has no topics', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => [
        {
          id: 201,
          name: 'js-marvel',
          description: 'Marvel character browser',
          language: 'JavaScript',
          topics: [],
          html_url: 'https://github.com/xelvhk/js-marvel',
          fork: false,
          pushed_at: '2026-04-24T08:00:00Z',
        },
      ],
    });

    const { cms } = require('./cms');
    const result = await cms.getProjects();

    expect(result[0]).toMatchObject({
      title: 'js-marvel',
      topics: ['javascript', 'api', 'frontend'],
      skills: 'JavaScript, javascript, api, frontend',
    });
  });

  test('formats ai_predictor with product description, fallback topics, and preview', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => [
        {
          id: 202,
          name: 'ai_predictor',
          description: 'Streamlit app for lottery archive ingestion, statistics, and experimental predictions.',
          language: 'Python',
          topics: [],
          html_url: 'https://github.com/xelvhk/ai_predictor',
          fork: false,
          pushed_at: '2026-04-24T08:00:00Z',
        },
      ],
    });

    const { cms } = require('./cms');
    const result = await cms.getProjects();

    expect(result[0]).toMatchObject({
      title: 'ai_predictor',
      description_ru: 'Streamlit-приложение для анализа архивов лотерей, проверки качества данных и экспериментальных ML-рекомендаций.',
      topics: ['python', 'streamlit', 'ml'],
      img: '/project-previews/ai_predictor.svg',
    });
  });

  test('formats vasya_ai_landing with landing description, fallback topics, and preview', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => [
        {
          id: 203,
          name: 'vasya_ai_landing',
          description: 'Landing page for the Vasya AI assistant.',
          language: 'HTML',
          topics: [],
          html_url: 'https://github.com/xelvhk/vasya_ai_landing',
          fork: false,
          pushed_at: '2026-06-24T08:00:00Z',
        },
      ],
    });

    const { cms } = require('./cms');
    const result = await cms.getProjects();

    expect(result[0]).toMatchObject({
      title: 'vasya_ai_landing',
      description_ru: 'Статическая landing page для презентации vasya_ai: фокус на продуктовой подаче, сценариях использования и понятном frontend-оформлении.',
      topics: ['html', 'css', 'landing'],
      img: '/project-previews/vasya_ai_landing.svg',
    });
  });


  test('formats new pinned projects with card-ready Russian descriptions, topics, and previews', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => [
        {
          id: 204,
          name: 'college_auto_schedule',
          description: 'Local college schedule automation system.',
          language: 'Python',
          topics: [],
          html_url: 'https://github.com/xelvhk/college_auto_schedule',
          fork: false,
          pushed_at: '2026-08-22T08:00:00Z',
        },
        {
          id: 205,
          name: 'career-radar',
          description: 'Evidence-first career intelligence tool.',
          language: 'Python',
          topics: [],
          html_url: 'https://github.com/xelvhk/career-radar',
          fork: false,
          pushed_at: '2026-08-21T08:00:00Z',
        },
      ],
    });

    const { cms } = require('./cms');
    const result = await cms.getProjects();

    expect(result.slice(0, 2).map((item) => item.title)).toEqual(['college_auto_schedule', 'career-radar']);
    expect(result[0]).toMatchObject({
      pinned: true,
      description_ru: 'Локальная система автоматического составления расписания колледжа с учетом групп, преподавателей, аудиторий и ограничений.',
      topics: ['python', 'automation', 'scheduling'],
      img: '/project-previews/college_auto_schedule.svg',
    });
    expect(result[1]).toMatchObject({
      pinned: true,
      description_ru: 'Локальный career intelligence-инструмент для анализа вакансий, объяснимого matching и evidence-first планирования развития.',
      topics: ['python', 'local-first', 'career-intelligence'],
      img: '/project-previews/career-radar.svg',
    });
  });

  test('deduplicates manual projects that point to the same GitHub repository', async () => {
    localStorage.setItem(
      STORAGE_KEYS.projects,
      JSON.stringify([
        {
          id: 'project-vasya-legacy',
          title: 'vasya_ai',
          gitHubLink: 'https://github.com/xelvhk/vasya_ai',
          pinned: true,
          type: 'site',
        },
        { id: 'project-manual-2', title: 'Manual item', type: 'site' },
      ])
    );

    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => [
        {
          id: 101,
          name: 'vasya_ai',
          description: 'Local AI assistant',
          language: 'Python',
          topics: ['ai', 'fastapi'],
          html_url: 'https://github.com/xelvhk/vasya_ai',
          homepage: '',
          fork: false,
          pushed_at: '2026-04-24T08:00:00Z',
        },
      ],
    });

    const { cms } = require('./cms');
    const result = await cms.getProjects();

    expect(result.map((item) => item.id)).toEqual(['gh-101', 'project-manual-2']);
    expect(result.filter((item) => item.title === 'vasya_ai')).toHaveLength(1);
    expect(result[0].img).toBe('/project-previews/vasya_ai.svg');
  });

  test('deduplicates manual projects by title when GitHub URL is absent', async () => {
    localStorage.setItem(
      STORAGE_KEYS.projects,
      JSON.stringify([
        { id: 'project-title-duplicate', title: 'vasya_ai', pinned: true, type: 'site' },
      ])
    );

    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => [
        {
          id: 101,
          name: 'vasya_ai',
          description: 'Local AI assistant',
          language: 'Python',
          topics: ['ai', 'fastapi'],
          html_url: 'https://github.com/xelvhk/vasya_ai',
          homepage: '',
          fork: false,
          pushed_at: '2026-04-24T08:00:00Z',
        },
      ],
    });

    const { cms } = require('./cms');
    const result = await cms.getProjects();

    expect(result.map((item) => item.id)).toEqual(['gh-101']);
  });

  test('returns local fallback projects when GitHub request fails', async () => {
    localStorage.setItem(
      STORAGE_KEYS.projects,
      JSON.stringify([{ id: 'project-manual-2', title: 'Local fallback', type: 'site' }])
    );

    global.fetch.mockResolvedValueOnce({
      ok: false,
      status: 500,
      json: async () => ({}),
    });

    const { cms } = require('./cms');
    const result = await cms.getProjects();

    expect(result).toEqual([{ id: 'project-manual-2', title: 'Local fallback', type: 'site' }]);
  });
});
