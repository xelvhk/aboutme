import { useTranslation } from "../data/translations";
import instagramProfiles from "../data/aiStudioInstagram.json";
import { instagramOrigin, normalizeInstagramPost } from "../utils/instagramPost";

const InstagramProfile = ({ username, postUrls, t }) => {
  const headingId = `instagram-${username}`;
  const posts = [...new Set((postUrls ?? []).map(normalizeInstagramPost).filter(Boolean))];

  return (
    <section className="ai-studio-profile" aria-labelledby={headingId}>
      <header className="ai-studio-profile-header">
        <h3 id={headingId}>
          <a href={`${instagramOrigin}/${username}/`}>@{username}</a>
        </h3>
        {posts.length === 0 && (
          <p>{t(postUrls === null ? "aiStudio.feedNotConnected" : "aiStudio.noPosts")}</p>
        )}
      </header>

      {posts.length > 0 && (
        <ul className="ai-studio-grid">
          {posts.map((url, index) => (
            <li className="ai-studio-card" key={url}>
              <iframe
                className={url.includes("/reel/") ? "ai-studio-reel" : undefined}
                src={`${url}embed/`}
                title={`${t("aiStudio.embedTitle")} ${index + 1} · @${username}`}
                loading="lazy"
                allowFullScreen
              />
              <a href={url} aria-label={`${t("aiStudio.openPost")} · @${username} (${index + 1})`}>
                {t("aiStudio.openPost")}
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

const AiStudio = () => {
  const { t } = useTranslation();

  return (
    <main className="section">
      <div className="container">
        <h1 className="title-1">{t("aiStudio.title")}</h1>
        <p className="blog-subtitle">{t("aiStudio.subtitle")}</p>

        <section className="ai-studio-socials" aria-labelledby="ai-studio-instagram">
          <h2 className="title-2" id="ai-studio-instagram">Instagram</h2>
          {Object.entries(instagramProfiles).map(([username, postUrls]) => (
            <InstagramProfile key={username} username={username} postUrls={postUrls} t={t} />
          ))}
        </section>
      </div>
    </main>
  );
};

export default AiStudio;
