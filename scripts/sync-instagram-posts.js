const { readFile, rename, writeFile } = require('node:fs/promises');
const { resolve } = require('node:path');
const { normalizeInstagramPost } = require('../src/utils/instagramPost');

const feedPath = resolve(__dirname, '../src/data/aiStudioInstagram.json');
const api = 'https://graph.facebook.com/v27.0/';
const postLimit = 6;

const transportCodes = new Set([
  'ENOTFOUND', 'EAI_AGAIN', 'ECONNRESET', 'ECONNREFUSED', 'ETIMEDOUT', 'UND_ERR_CONNECT_TIMEOUT',
]);

function requestError(stage, details) {
  return new Error(`Instagram API request failed (stage=${stage}, ${details.join(', ')}).`);
}

async function request(stage, path, params, token, fetchGraph) {
  const url = new URL(path, api);
  url.search = new URLSearchParams({ ...params, access_token: token });
  const signal = AbortSignal.timeout(15_000);
  let response;
  try {
    response = await fetchGraph(url, { redirect: 'error', signal });
  } catch (error) {
    const details = [signal.aborted ? 'kind=timeout' : 'kind=transport'];
    const code = error?.cause?.code;
    if (transportCodes.has(code)) details.push(`network_code=${code}`);
    throw requestError(stage, details);
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    const details = [`http=${response.status}`];
    if (signal.aborted) details.push('kind=timeout');
    else if (response.ok) details.push('kind=invalid_json');
    throw requestError(stage, details);
  }

  if (!response.ok || payload?.error) {
    const details = [`http=${response.status}`];
    // Log only numeric fields. The response message can contain the request URL.
    const { code, error_subcode: subcode } = payload?.error ?? {};
    if (Number.isSafeInteger(code)) details.push(`meta_code=${code}`);
    if (Number.isSafeInteger(subcode)) details.push(`meta_subcode=${subcode}`);
    throw requestError(stage, details);
  }

  return payload;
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
      const accounts = await request('accounts', 'me/assigned_instagram_accounts', { fields: 'id,username' }, token, fetchGraph);
      if (!Array.isArray(accounts?.data)) throw new Error('Meta returned an invalid list of assigned Instagram accounts.');
      const profile = accounts.data.find((account) => account?.username?.toLowerCase() === username);
      if (!profile || !/^\d+$/.test(profile.id)) throw new Error('Token has no access to this profile.');

      const media = await request('media', `${profile.id}/media`, {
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
