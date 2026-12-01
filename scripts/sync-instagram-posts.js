const { readFile, rename, writeFile } = require('node:fs/promises');
const { resolve } = require('node:path');
const { normalizeInstagramPost } = require('../src/utils/instagramPost');

const feedPath = resolve(__dirname, '../src/data/aiStudioInstagram.json');
const api = 'https://graph.facebook.com/v27.0/';
const postLimit = 6;

async function request(path, params, token, fetchGraph) {
  const url = new URL(path, api);
  url.search = new URLSearchParams({ ...params, access_token: token });
  try {
    const response = await fetchGraph(url, {
      redirect: 'error',
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) throw new Error();
    return await response.json();
  } catch {
    throw new Error('Instagram API request failed. Check the token and try again.');
  }
}

function readProfileTokens(profiles, env) {
  const tokenKeys = new Set();
  return Object.fromEntries(Object.entries(profiles).filter(([, posts]) => posts === null).map(([username]) => {
    const key = `INSTAGRAM_TOKEN_${username.toUpperCase().replaceAll('.', '_')}`;
    if (tokenKeys.has(key)) throw new Error(`Duplicate Instagram secret name: ${key}.`);
    tokenKeys.add(key);
    const token = env[key]?.trim();
    if (!token) throw new Error(`Missing Instagram secret ${key} for @${username}.`);
    return [username, token];
  }));
}

async function syncProfiles(profiles, env, fetchGraph = fetch) {
  const tokens = readProfileTokens(profiles, env);
  const synced = await Promise.all(Object.entries(profiles).map(async ([username, currentPosts]) => {
    if (currentPosts !== null) return [username, currentPosts];
    const token = tokens[username];

    try {
      const accounts = await request('me/assigned_instagram_accounts', { fields: 'id,username' }, token, fetchGraph);
      if (!Array.isArray(accounts?.data)) throw new Error('Meta returned an invalid list of assigned Instagram accounts.');
      const profile = accounts.data.find((account) => account?.username?.toLowerCase() === username);
      if (!profile || !/^\d+$/.test(profile.id)) throw new Error('Token has no access to this profile.');

      const media = await request(`${profile.id}/media`, {
        fields: 'permalink,timestamp',
        limit: '25',
      }, token, fetchGraph);
      if (!Array.isArray(media?.data)) throw new Error('Instagram returned an invalid list of posts.');

      const chronological = media.data.flatMap(({ permalink, timestamp } = {}) => {
        const url = normalizeInstagramPost(permalink);
        const publishedAt = Date.parse(timestamp);
        return url && Number.isFinite(publishedAt) ? [{ url, publishedAt }] : [];
      }).sort((a, b) => b.publishedAt - a.publishedAt);
      if (media.data.length && !chronological.length) throw new Error('Instagram returned no usable post URLs.');

      return [username, [...new Set(chronological.map(({ url }) => url))].slice(0, postLimit)];
    } catch (error) {
      throw new Error(`Could not sync @${username}. ${error.message}`);
    }
  }));

  return Object.fromEntries(synced);
}

async function main() {
  const profiles = JSON.parse(await readFile(feedPath, 'utf8'));
  const synced = await syncProfiles(profiles, process.env);
  const temporary = `${feedPath}.${process.pid}.tmp`;
  await writeFile(temporary, `${JSON.stringify(synced, null, 2)}\n`);
  await rename(temporary, feedPath);
  process.stdout.write('Synced Instagram feeds.\n');
}

if (require.main === module) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}

module.exports = { syncProfiles };
