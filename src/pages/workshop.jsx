import { useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { renderMarkdown } from '../components/blog/markdown';
import { useTranslation } from '../data/translations';
import workshopWorks from '../data/workshop';
import '../styles/workshop.css';

function localized(values, language) {
  const lang = values?.[language] ? language : Object.keys(values || {})[0];
  return { text: values?.[lang], lang };
}

function WorkCard({ work, featured, language, t }) {
  const title = localized(work.title, language);
  const description = localized(work.description, language);

  return (
    <li className={featured ? 'workshop-featured' : undefined}>
      <Link to={`/workshop/${work.slug}`} className="workshop-card">
        {work.cover && <img className="workshop-cover" src={work.cover} alt="" loading={featured ? 'eager' : 'lazy'} />}
        <div className="workshop-card-copy">
          <span className="workshop-type">{t(`workshop.${work.type}`)}</span>
          <h2 lang={title.lang}>{title.text}</h2>
          {description.text && <p lang={description.lang}>{description.text}</p>}
        </div>
      </Link>
    </li>
  );
}

function WorkContent({ work, language, t }) {
  switch (work.type) {
    case 'art':
      return (
        <div className="workshop-gallery">
          {work.images.map(({ src, alt, caption, width, height }) => {
            const imageAlt = localized(alt, language);
            const imageCaption = localized(caption, language);
            return (
              <figure key={src}>
                <img src={src} alt={imageAlt.text} lang={imageAlt.lang} width={width} height={height} loading="lazy" />
                {imageCaption.text && <figcaption lang={imageCaption.lang}>{imageCaption.text}</figcaption>}
              </figure>
            );
          })}
        </div>
      );
    case 'video':
      return (
        <div className="workshop-film">
          {work.video && (
            <video src={work.video} poster={work.cover} controls playsInline preload="metadata">
              {work.captions?.map(({ src, language: trackLanguage, label }) => (
                <track key={src} src={src} srcLang={trackLanguage} label={label} kind="captions" />
              ))}
            </video>
          )}
          {(work.videoLink || work.video) && (
            <a className="workshop-link" href={work.videoLink || work.video}>{t('workshop.openVideo')}</a>
          )}
        </div>
      );
    case 'play':
    case 'text': {
      const content = localized(work.content, language);
      return (
        <>
          {content.text && (
            <div className="workshop-reader" lang={content.lang} dangerouslySetInnerHTML={{ __html: renderMarkdown(content.text) }} />
          )}
          {work.pdf && (
            <div className="workshop-document-links">
              {!content.text && <a className="workshop-link" href={work.pdf}>{t('workshop.readPdf')}</a>}
              <a className="workshop-link" href={work.pdf} download>{t('workshop.downloadPdf')}</a>
            </div>
          )}
        </>
      );
    }
    default:
      return null;
  }
}

export default function Workshop({ works = workshopWorks }) {
  const { t, language } = useTranslation();
  const { slug } = useParams();
  const heading = useRef(null);
  const work = slug && works.find((entry) => entry.slug === slug);

  useEffect(() => {
    const windowContent = heading.current.closest('.mac-window-content');
    if (windowContent) windowContent.scrollTop = 0;
    heading.current.focus({ preventScroll: true });
  }, [slug]);

  if (slug) {
    const title = localized(work?.title, language);
    const description = localized(work?.description, language);
    return (
      <article className="workshop workshop-detail">
        <div className="workshop-inner">
          <Link className="workshop-link" to="/workshop">{t('workshop.back')}</Link>
          <header className="workshop-heading">
            {work && <p className="workshop-type">{t(`workshop.${work.type}`)}</p>}
            <h1 ref={heading} tabIndex={-1} lang={title.lang}>{title.text || t('workshop.missing')}</h1>
            {description.text && <p lang={description.lang}>{description.text}</p>}
          </header>
          {work && <WorkContent work={work} language={language} t={t} />}
        </div>
      </article>
    );
  }

  return (
    <section className="workshop" aria-labelledby="workshop-title">
      <div className="workshop-inner">
        <header className="workshop-heading">
          <h1 id="workshop-title" ref={heading} tabIndex={-1}>{t('nav.workshop')}</h1>
          <p>{t('workshop.subtitle')}</p>
        </header>
        {works.length ? (
          <ul className="workshop-grid">
            {works.map((entry, index) => (
              <WorkCard key={entry.slug} work={entry} featured={index === 0} language={language} t={t} />
            ))}
          </ul>
        ) : (
          <p className="workshop-empty">{t('workshop.empty')}</p>
        )}
      </div>
    </section>
  );
}
