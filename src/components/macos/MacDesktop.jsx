import React, { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useTranslation } from "../../data/translations";
import workshopWorks from "../../data/workshop";
import DesktopNote from "./DesktopNote";

const apps = [
  { labelKey: "nav.projects", to: "/projects", emoji: "🧩" },
  { labelKey: "nav.aiStudio", to: "/ai-studio", emoji: "🎬" },
  { labelKey: "nav.workshop", to: "/workshop", emoji: "🛠️" },
  { labelKey: "nav.blog", to: "/blog", emoji: "📝" },
];

const quickApps = [
  { label: "GitHub", href: "https://github.com/xelvhk", emoji: "🐙" },
  { label: "Telegram", href: "https://t.me/xelvhk", emoji: "✈️" },
  { label: "Email", href: "mailto:khlex93@gmail.com", emoji: "✉️" },
];

const postmanKetchup = workshopWorks.find(({ slug }) => slug === "postman-ketchup");

const plans = [
  {
    id: "building",
    ru: ["Сейчас делаю", "Vasya AI и портфолио"],
    en: ["Now building", "Vasya AI and the portfolio"],
  },
  {
    id: "focus",
    ru: ["Фокус недели", "Мобильный интерфейс и кейсы проектов"],
    en: ["Focus this week", "Mobile UX and project case studies"],
  },
  {
    id: "ideas",
    ru: ["Идеи", "AI Studio, автопостинг и мини-демо"],
    en: ["Ideas", "AI Studio, automated posting, and mini demos"],
  },
];

const MacDesktop = () => {
  const { t, language, switchLanguage } = useTranslation();
  const experience = t("about.experienceItems");
  const skills = t("about.skillsList");
  const [now, setNow] = useState(() => new Date());
  const [astraMode, setAstraMode] = useState(false);
  const [astraToastVisible, setAstraToastVisible] = useState(false);
  const [astraToastMessage, setAstraToastMessage] = useState("");
  const [brandClicks, setBrandClicks] = useState(0);
  const isRussian = language === "ru";

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (brandClicks === 0) return undefined;
    const resetTimer = setTimeout(() => setBrandClicks(0), 2200);
    return () => clearTimeout(resetTimer);
  }, [brandClicks]);

  const locale = language === "ru" ? "ru-RU" : "en-US";
  const dateLabel = now.toLocaleString(locale, {
    weekday: "short",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
  const compactDateLabel = now.toLocaleString(locale, {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
  const astraToastEnabledText = language === "ru" ? "Astra Linux mode enabled" : "Astra Linux mode enabled";
  const astraToastDisabledText = language === "ru" ? "Astra Linux mode disabled" : "Astra Linux mode disabled";

  const handleBrandClick = () => {
    const next = brandClicks + 1;
    setBrandClicks(next);
    if (next >= 5) {
      setAstraMode((prev) => {
        const nextMode = !prev;
        setAstraToastMessage(nextMode ? astraToastEnabledText : astraToastDisabledText);
        return nextMode;
      });
      setAstraToastVisible(true);
      setBrandClicks(0);
      setTimeout(() => setAstraToastVisible(false), 1800);
    }
  };

  return (
    <div className={`mac-shell ${astraMode ? "astra-mode" : ""}`}>
      <div className="mac-topbar">
        <button type="button" className="mac-topbar-left mac-brand-btn" onClick={handleBrandClick}>xelvhk OS</button>
        <div className="mac-topbar-center">
          <span>{language === "ru" ? "Рабочий стол" : "Desktop"}</span>
          <span className="mac-topbar-mobile-date">{compactDateLabel}</span>
        </div>
        <div className="mac-topbar-right">
          <button
            type="button"
            className={`mac-lang-btn ${language === "ru" ? "is-active" : ""}`}
            onClick={() => switchLanguage("ru")}
            aria-label="Switch to Russian"
          >
            RU
          </button>
          <button
            type="button"
            className={`mac-lang-btn ${language === "en" ? "is-active" : ""}`}
            onClick={() => switchLanguage("en")}
            aria-label="Switch to English"
          >
            EN
          </button>
          <span className="mac-date-label mac-date-label-full">{dateLabel}</span>
          <span className="mac-date-label mac-date-label-compact">{compactDateLabel}</span>
        </div>
      </div>
      {astraToastVisible && (
        <div className="mac-astra-toast" role="status" aria-live="polite">
          {astraToastMessage}
        </div>
      )}

      <main className="mac-desktop">
        <header className="mac-portfolio-header">
          <h1 className="mac-portfolio-title">{isRussian ? "Алексей Хведченя" : "Aleksei Khvedchenia"}</h1>
          <a href={`${process.env.PUBLIC_URL}/en/`} hrefLang="en" lang="en">English portfolio</a>
        </header>
        <section className="mac-desktop-layout">
          <section className="mac-left-column">
            <section className="mac-widget mac-featured" aria-labelledby="mac-featured-title">
              <h2 className="mac-widget-title" id="mac-featured-title">{isRussian ? "Избранные работы" : "Selected work"}</h2>
              <ul className="mac-board-items">
                {postmanKetchup && (
                  <DesktopNote id="postman-ketchup" label={postmanKetchup.title[language]} isRussian={isRussian}>
                    <Link to={`/workshop/${postmanKetchup.slug}`}>{postmanKetchup.title[language]}</Link>
                    <p className="mac-widget-text">{isRussian ? "Постер к анимационному фильму" : "Animated film poster"}</p>
                  </DesktopNote>
                )}
                <DesktopNote id="vasya" label="Vasya AI" isRussian={isRussian}>
                  <a href={`https://xelvhk.github.io/vasya_ai_landing/?lang=${language}`}>Vasya AI</a>
                  <p className="mac-widget-text">{isRussian ? "Локальный голосовой помощник" : "Local voice assistant"}</p>
                </DesktopNote>
              </ul>
            </section>

            <nav className="mac-desktop-icons" aria-label={isRussian ? "Разделы и контакты" : "Sections and contact"}>
              {apps.map((app) => (
                <NavLink
                  key={app.to}
                  to={app.to}
                  className="mac-app-icon"
                >
                  <span className="mac-app-emoji" aria-hidden="true">{app.emoji}</span>
                  <span className="mac-app-label">{t(app.labelKey)}</span>
                </NavLink>
              ))}

              {quickApps.map((app) => (
                <a
                  key={app.href}
                  href={app.href}
                  target="_blank"
                  rel="noreferrer"
                  className="mac-app-icon mac-app-icon-external"
                >
                  <span className="mac-app-emoji" aria-hidden="true">{app.emoji}</span>
                  <span className="mac-app-label">{app.label}</span>
                </a>
              ))}
            </nav>

            <section className="mac-widget mac-plans" aria-labelledby="mac-plans-title">
              <h2 className="mac-widget-title" id="mac-plans-title">{isRussian ? "Планы" : "Plans"}</h2>
              <ul className="mac-board-items">
                {plans.map((plan) => {
                  const [label, description] = plan[language];
                  return (
                    <DesktopNote key={plan.id} id={plan.id} label={label} isRussian={isRussian}>
                      <dl>
                        <dt>{label}</dt>
                        <dd className="mac-widget-text">{description}</dd>
                      </dl>
                    </DesktopNote>
                  );
                })}
              </ul>
            </section>
          </section>

          <section className="mac-widgets" aria-label="About widgets">
            <article className="mac-widget">
              <h3 className="mac-widget-title">{t("about.title")}</h3>
              <p className="mac-widget-text">{t("about.description")}</p>
            </article>

            <article className="mac-widget">
              <h3 className="mac-widget-title">{t("about.experience")}</h3>
              <ul className="mac-widget-list">
                {Array.isArray(experience) && experience.slice(0, 3).map((item) => (
                  <li key={`${item.date}-${item.title}`}>
                    <strong>{item.title}</strong>
                    <span>{item.date}</span>
                    <span>{item.place}</span>
                  </li>
                ))}
              </ul>
            </article>

            <article className="mac-widget">
              <h3 className="mac-widget-title">{t("about.skills")}</h3>
              <p className="mac-widget-tags">
                {Array.isArray(skills) ? skills.join(" · ") : ""}
              </p>
            </article>
          </section>
        </section>

        <nav className="mac-dock" aria-label={isRussian ? "Док" : "Dock"}>
          {apps.map((app) => {
            const label = t(app.labelKey);
            return (
              <NavLink key={app.to} to={app.to} className="mac-dock-item" aria-label={label}>
                <span className="mac-dock-tooltip" aria-hidden="true">{label}</span>
                <span aria-hidden="true">{app.emoji}</span>
              </NavLink>
            );
          })}
        </nav>
      </main>
    </div>
  );
};

export default MacDesktop;
