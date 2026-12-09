import { useEffect, useRef, useState } from 'react';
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
  const isPoster = work.type === 'poster';
  const Heading = isPoster ? 'h3' : 'h2';

  return (
    <li>
      <Link to={`/workshop/${work.slug}`} className="workshop-card">
        {work.cover && <img className="workshop-cover" src={work.cover} alt="" loading={featured ? 'eager' : 'lazy'} />}
        <div className="workshop-card-copy">
          {!isPoster && <span className="workshop-type">{t(`workshop.${work.type}`)}</span>}
          <Heading lang={title.lang}>{title.text}</Heading>
          {description.text && <p lang={description.lang}>{description.text}</p>}
        </div>
      </Link>
    </li>
  );
}

function PageImage({ work, label }) {
  return <img className="workshop-page-image" src={work.preview} alt={label} width="906" height="1280" />;
}

const inlinePdfQuery = '(min-width: 760px)';

function PdfPreview({ work, title, t }) {
  const [inline, setInline] = useState(() => (
    typeof window !== 'undefined' && Boolean(navigator.pdfViewerEnabled) && window.matchMedia(inlinePdfQuery).matches
  ));

  useEffect(() => {
    if (!navigator.pdfViewerEnabled) return;
    const wide = window.matchMedia(inlinePdfQuery);
    const update = () => setInline(wide.matches);
    update();
    wide.addEventListener('change', update);
    return () => wide.removeEventListener('change', update);
  }, []);

  if (inline) {
    return (
      <div className="workshop-pdf-preview">
        <iframe src={work.pdf} title={`${t('workshop.pdfPreview')} — ${title}`} />
      </div>
    );
  }

  return (
    <>
      <div className="workshop-document-links">
        <a className="workshop-link" href={work.pdf}>{t('workshop.readPdf')}</a>
        <a className="workshop-link" href={work.pdf} download>{t('workshop.downloadPdf')}</a>
      </div>
      {work.preview && (
        <div className="workshop-pdf-preview">
          <PageImage work={work} label={`${t('workshop.firstPage')} — ${title}`} />
        </div>
      )}
    </>
  );
}

function WorkContent({ work, language, t }) {
  switch (work.type) {
    case 'poster': {
      const alt = localized(work.alt, language);
      return <img className="workshop-poster-image" src={work.cover} alt={alt.text} lang={alt.lang} />;
    }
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
      if (!content.text) {
        const title = localized(work.title, language);
        return work.pdf ? <PdfPreview work={work} title={title.text} t={t} /> : null;
      }
      return (
        <>
          <div className="workshop-reader" lang={content.lang} dangerouslySetInnerHTML={{ __html: renderMarkdown(content.text) }} />
          {work.pdf && <a className="workshop-link" href={work.pdf} download>{t('workshop.downloadPdf')}</a>}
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
      <article className="section workshop workshop-detail">
        <div className="container workshop-inner">
          <Link className="workshop-link workshop-back" to="/workshop">{t('workshop.back')}</Link>
          <header className="workshop-heading">
            {work && <p className="workshop-type">{t(`workshop.${work.type}`)}</p>}
            <h1 className="title-1" ref={heading} tabIndex={-1} lang={title.lang}>{title.text || t('workshop.missing')}</h1>
            {description.text && <p className="blog-subtitle" lang={description.lang}>{description.text}</p>}
          </header>
          {work && <div className="workshop-panel"><WorkContent work={work} language={language} t={t} /></div>}
        </div>
      </article>
    );
  }

  const catalog = works.filter((entry) => entry.type !== 'poster');
  const posters = works.filter((entry) => entry.type === 'poster');
  const featured = catalog[0];
  const featuredTitle = localized(featured?.title, language);

  return (
    <section className="section workshop" aria-labelledby="workshop-title">
      <div className="container workshop-inner">
        <header className="workshop-heading">
          <h1 className="title-1" id="workshop-title" ref={heading} tabIndex={-1}>{t('nav.workshop')}</h1>
          <p className="blog-subtitle">{t('workshop.subtitle')}</p>
        </header>
        {works.length ? (
          <div className={`workshop-catalog${featured?.preview ? ' workshop-catalog-with-preview' : ''}`}>
            {catalog.length > 0 && (
              <ul className="workshop-grid">
                {catalog.map((entry, index) => (
                  <WorkCard key={entry.slug} work={entry} featured={index === 0} language={language} t={t} />
                ))}
              </ul>
            )}
            {featured?.preview && (
              <figure className="workshop-panel workshop-featured-preview">
                <figcaption className="workshop-preview-caption" lang={featuredTitle.lang}>{featuredTitle.text}</figcaption>
                <PageImage work={featured} label={t('workshop.firstPage')} />
              </figure>
            )}
            {posters.length > 0 && (
              <section className="workshop-posters" aria-labelledby="workshop-posters-title">
                <h2 id="workshop-posters-title">{t('workshop.projectPreviews')}</h2>
                <ul className="workshop-poster-grid">
                  {posters.map((entry) => <WorkCard key={entry.slug} work={entry} language={language} t={t} />)}
                </ul>
              </section>
            )}
          </div>
        ) : (
          <p className="workshop-empty">{t('workshop.empty')}</p>
        )}
      </div>
    </section>
  );
}
