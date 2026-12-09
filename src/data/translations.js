// Language context and hook
import { createContext, useContext, useState, useEffect } from 'react';

// Translation system for the portfolio site
export const translations = {
  en: {
    // Header
    header: {
      greeting: "Hello, I'm Lex",
      role: 'React | Python | AI Engineer',
    },
    // Navigation
    nav: {
      home: 'Home',
      projects: 'Projects',
      aiStudio: 'AI Studio',
      workshop: 'Workshop',
      blog: 'Blog',
      admin: 'Admin'
    },
    workshop: {
      subtitle: 'Plays, art and film',
      empty: 'No works published yet.',
      missing: 'Work unavailable',
      back: 'All works',
      play: 'Play',
      art: 'Art',
      poster: 'Poster',
      projectPreviews: 'Project previews',
      video: 'Video',
      text: 'Text',
      readPdf: 'Read PDF',
      pdfPreview: 'PDF preview',
      firstPage: 'First page',
      downloadPdf: 'Download PDF',
      openVideo: 'Open video',
    },
    
    // Home page
    home: {
      title: 'Portfolio',
      subtitle: 'Frontend Developer',
      description: 'I am a frontend developer with experience in creating modern and responsive web applications using React, JavaScript, and other modern technologies.'
    },
    
    // About Me page
    about: {
      title: 'About me',
      description: 'I am a React, Python, and AI engineer from Saint Petersburg. I build local-first assistants, automate workflows, and develop Telegram bots with Aiogram. My focus is practical products: clean UX, stable backend logic, and fast delivery.',
      skills: 'Skills',
      experience: 'Experience',
      experienceItems: [
        { date: '2024-09 — present', title: 'Information Security Engineer', place: 'NPP Radar MMS' },
        { date: '2023-08 — present', title: 'Computer science teacher', place: 'Hexlet College' },
        { date: '2021-09 — 2023-07', title: 'Deputy director for educational work', place: 'GBOU SOSH 20 SPB' },
        { date: '2019-09 — 2023-07', title: 'Computer science teacher', place: 'GBOU SOSH 20 SPB' },
      ],
      education: 'Education',
      currentWork: "Now focusing on local AI assistants, automation workflows, FastAPI services, and React interfaces.",
      skillsList: [
        'Python',
        'FastAPI',
        'Aiogram',
        'Telegram bots',
        'React',
        'JavaScript',
        'GitHub API',
        'Markdown/Obsidian',
        'PostgreSQL',
        'Redis',
        'Celery',
        'Git',
      ]
    },
    
    // Projects page
    projects: {
      title: 'Projects',
      subtitle: 'My recent work',
      viewProject: 'View Project',
      projectLink: 'Project link',
      githubLink: 'GitHub link',
      caseStudyLink: 'Case study',
      filterLabel: 'Filter by topic',
      filterAll: 'All',
      pinnedTitle: 'Pinned projects',
      categoryLabel: 'Quick categories',
      categoryAi: 'AI',
      categoryBackend: 'Backend',
      categoryFrontend: 'Frontend',
      categoryAutomation: 'Automation',
      categoryTelegram: 'Telegram',
      caseProblem: 'Problem',
      caseSolution: 'Solution',
      caseResult: 'Result',
      sites: 'Sites',
      design: 'Design',
      loading: 'Loading projects...',
      noProjects: 'No projects found'
    },
    
    // Blog page
    blog: {
      title: 'Blog',
      subtitle: 'Thoughts on web development, technology, and more',
      backToBlog: '← Back to Blog',
      readMore: 'Read More',
      loading: 'Loading blog posts...',
      noPosts: 'No blog posts found',
      publishedOn: 'Published on',
      byAuthor: 'By',
      checkBackSoon: 'Check back soon for new content!'
    },

    aiStudio: {
      title: 'AI Studio',
      subtitle: 'AI videos and creative experiments',
      noPosts: 'No posts yet.',
      feedNotConnected: 'Feed not connected yet.',
      embedTitle: 'Instagram post',
      openPost: 'Open on Instagram'
    },
    
    // Contacts
    contacts: {
      title: 'Contacts',
      subtitle: 'Feel free to reach out via social networks or email.'
    },
    
    // Admin panel
    admin: {
      title: 'Admin Panel',
      projects: 'Projects',
      blogPosts: 'Blog Posts',
      addNew: 'Add New',
      edit: 'Edit',
      delete: 'Delete',
      save: 'Save',
      cancel: 'Cancel',
      projectForm: {
        title: 'Project Title',
        description: 'Project Description',
        imageUrl: 'Image URL',
        projectUrl: 'Project URL',
        githubUrl: 'GitHub URL',
        technologies: 'Technologies (comma-separated)'
      },
      blogForm: {
        title: 'Post Title',
        excerpt: 'Post Excerpt',
        content: 'Post Content (Markdown)',
        tags: 'Tags (comma-separated)'
      }
    },
    
    // Common
    common: {
      loading: 'Loading...',
      error: 'Error',
      success: 'Success',
      close: 'Close'
    }
  },
  
  ru: {
    // Header
    header: {
      greeting: 'Привет, я Lex',
      role: 'React | Python | AI Engineer',
    },
    // Navigation
    nav: {
      home: 'Главная',
      projects: 'Проекты',
      aiStudio: 'AI Studio',
      workshop: 'Мастерская',
      blog: 'Блог',
      admin: 'Админ'
    },
    workshop: {
      subtitle: 'Пьесы, арт и кино',
      empty: 'Публикаций пока нет.',
      missing: 'Работа недоступна',
      back: 'Все работы',
      play: 'Пьеса',
      art: 'Арт',
      poster: 'Постер',
      projectPreviews: 'Превью проектов',
      video: 'Видео',
      text: 'Текст',
      readPdf: 'Открыть PDF',
      pdfPreview: 'Предпросмотр PDF',
      firstPage: 'Первая страница',
      downloadPdf: 'Скачать PDF',
      openVideo: 'Открыть видео',
    },
    
    // Home page
    home: {
      title: 'Портфолио',
      subtitle: 'Frontend Разработчик',
      description: 'Я frontend разработчик с опытом создания современных и адаптивных веб-приложений с использованием React, JavaScript и других современных технологий.'
    },
    
    // About Me page
    about: {
      title: 'Обо мне',
      description: 'Я React/Python/AI разработчик из Санкт‑Петербурга. Создаю local-first ассистентов, автоматизирую процессы и делаю Telegram-ботов на Aiogram. Фокус на практичных продуктах: понятный UX, стабильная backend-логика и быстрый результат.',
      skills: 'Навыки',
      experience: 'Опыт работы',
      experienceItems: [
        { date: '09.2024 — н.в.', title: 'Инженер отдела защиты информации / Специалист сектора системного развития', place: 'АО «НПП «Радар ммс»' },
        { date: '08.2023 — н.в.', title: 'Преподаватель информатики', place: 'Колледж Хекслет' },
        { date: '09.2021 — 07.2023', title: 'Заместитель директора по учебно-воспитательной работе (ШИС)', place: 'ГБОУ СОШ №20 Санкт‑Петербург' },
        { date: '09.2019 — 07.2023', title: 'Учитель информатики', place: 'ГБОУ СОШ №20 Санкт‑Петербург' },
      ],
      education: 'Образование',
      currentWork: 'Сейчас фокус: local AI ассистенты, автоматизация рабочих процессов, сервисы на FastAPI и интерфейсы на React.',
      skillsList: [
        'Python',
        'FastAPI',
        'Aiogram',
        'Telegram-боты',
        'React',
        'JavaScript',
        'GitHub API',
        'Markdown/Obsidian',
        'PostgreSQL',
        'Redis',
        'Celery',
        'Git',
      ]
    },
    
    // Projects page
    projects: {
      title: 'Проекты',
      subtitle: 'Мои последние работы',
      viewProject: 'Посмотреть проект',
      projectLink: 'Ссылка на проект',
      githubLink: 'Ссылка на GitHub',
      caseStudyLink: 'Кейс',
      filterLabel: 'Фильтр по тегам',
      filterAll: 'Все',
      pinnedTitle: 'Закрепленные проекты',
      categoryLabel: 'Быстрые категории',
      categoryAi: 'AI',
      categoryBackend: 'Backend',
      categoryFrontend: 'Frontend',
      categoryAutomation: 'Automation',
      categoryTelegram: 'Telegram',
      caseProblem: 'Проблема',
      caseSolution: 'Решение',
      caseResult: 'Результат',
      sites: 'Сайты',
      design: 'Дизайн',
      loading: 'Загрузка проектов...',
      noProjects: 'Проекты не найдены'
    },
    
    // Blog page
    blog: {
      title: 'Блог',
      subtitle: 'Размышления о веб-разработке, технологиях и многом другом',
      backToBlog: '← Назад к блогу',
      readMore: 'Читать далее',
      loading: 'Загрузка постов...',
      noPosts: 'Посты не найдены',
      publishedOn: 'Опубликовано',
      byAuthor: 'Автор',
      checkBackSoon: 'Скоро здесь появятся новые материалы!'
    },

    aiStudio: {
      title: 'AI Studio',
      subtitle: 'ИИ-видео и креативные эксперименты',
      noPosts: 'Публикаций пока нет.',
      feedNotConnected: 'Лента ещё не подключена.',
      embedTitle: 'Публикация Instagram',
      openPost: 'Открыть в Instagram'
    },
    
    // Contacts
    contacts: {
      title: 'Контакты',
      subtitle: 'Свяжитесь со мной в соцсетях или по электронной почте.'
    },
    
    // Admin panel
    admin: {
      title: 'Панель администратора',
      projects: 'Проекты',
      blogPosts: 'Посты блога',
      addNew: 'Добавить новый',
      edit: 'Редактировать',
      delete: 'Удалить',
      save: 'Сохранить',
      cancel: 'Отмена',
      projectForm: {
        title: 'Название проекта',
        description: 'Описание проекта',
        imageUrl: 'URL изображения',
        projectUrl: 'URL проекта',
        githubUrl: 'URL GitHub',
        technologies: 'Технологии (через запятую)'
      },
      blogForm: {
        title: 'Заголовок поста',
        excerpt: 'Краткое описание поста',
        content: 'Содержание поста (Markdown)',
        tags: 'Теги (через запятую)'
      }
    },
    
    // Common
    common: {
      loading: 'Загрузка...',
      error: 'Ошибка',
      success: 'Успешно',
      close: 'Закрыть'
    }
  }
};


const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('portfolio-language') || 'en';
  });

  useEffect(() => {
    document.documentElement.lang = language;
    localStorage.setItem('portfolio-language', language);
  }, [language]);

  const t = (key) => {
    const keys = key.split('.');
    let value = translations[language];
    
    for (const k of keys) {
      value = value?.[k];
    }
    
    return value || key;
  };

  const switchLanguage = (newLanguage) => {
    setLanguage(newLanguage);
  };

  return (
    <LanguageContext.Provider value={{ language, t, switchLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useTranslation = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useTranslation must be used within a LanguageProvider');
  }
  return context;
};


