const instagramOrigin = 'https://www.instagram.com';
const instagramPostUrl = /^https:\/\/(?:www\.)?instagram\.com\/(p|reel|tv)\/([a-z\d_-]+)\/?(?:[?#].*)?$/i;

function normalizeInstagramPost(url) {
  const match = typeof url === 'string' && instagramPostUrl.exec(url);
  return match && `${instagramOrigin}/${match[1].toLowerCase()}/${match[2]}/`;
}

module.exports = { instagramOrigin, normalizeInstagramPost };
