const assert = require('node:assert/strict');
const { test } = require('node:test');
const { syncProfiles } = require('./sync-instagram-posts');

const response = (data) => ({ ok: true, json: async () => data });

test('syncs each account independently and keeps the six latest valid post links', async () => {
  const profiles = { jagnawilga: null, _xelvhk_: null, manual: [] };
  const env = { INSTAGRAM_TOKEN_JAGNAWILGA: 'token-one', INSTAGRAM_TOKEN__XELVHK_: 'token-two' };
  const fetchGraph = async (url) => {
    assert.equal(url.origin, 'https://graph.facebook.com');
    const isJagna = url.searchParams.get('access_token') === env.INSTAGRAM_TOKEN_JAGNAWILGA;
    const user = isJagna ? { username: 'jagnawilga', id: '123' } : { username: '_xelvhk_', id: '456' };
    if (url.pathname === '/v27.0/me/assigned_instagram_accounts') {
      assert.equal(url.searchParams.get('fields'), 'id,username');
      return response({ data: [{ username: 'unrelated', id: '789' }, user] });
    }
    assert.equal(url.pathname, `/v27.0/${user.id}/media`);

    if (!isJagna) return response({ data: [] });
    const data = Array.from({ length: 7 }, (_, index) => ({
      permalink: `https://instagram.com/reel/Video${index}/?tracking=example`,
      timestamp: `2026-11-0${index + 1}T00:00:00Z`,
    }));
    data.push({ permalink: 'https://example.com/p/Other/', timestamp: '2026-12-01T00:00:00Z' });
    return response({ data });
  };

  const synced = await syncProfiles(profiles, env, fetchGraph);
  assert.deepEqual(synced, {
    jagnawilga: [6, 5, 4, 3, 2, 1].map((index) => `https://www.instagram.com/reel/Video${index}/`),
    _xelvhk_: [],
    manual: [],
  });
  assert.equal(profiles.jagnawilga, null);
});

test('rejects a token for the wrong profile before fetching posts', async () => {
  let requests = 0;
  const fetchGraph = async () => {
    requests += 1;
    return response({ data: [{ username: 'different', id: '123' }] });
  };
  await assert.rejects(syncProfiles({ jagnawilga: null }, { INSTAGRAM_TOKEN_JAGNAWILGA: 'example' }, fetchGraph), /no access to this profile/);
  assert.equal(requests, 1);
});

test('fails closed without leaking token values from transport errors', async () => {
  const token = 'sensitive-example';
  const fetchGraph = async (url) => { throw new Error(url.href); };
  await assert.rejects(syncProfiles({ jagnawilga: null }, { INSTAGRAM_TOKEN_JAGNAWILGA: token }, fetchGraph), ({ message }) => (
    message.includes('Instagram API request failed') && !message.includes(token)
  ));
});

test('requires a separate secret for each automatic profile before making any requests', async () => {
  const profiles = { jagnawilga: null, studio: null, manual: [] };
  const env = { INSTAGRAM_TOKEN_JAGNAWILGA: 'only-one-token' };
  const fetchGraph = async () => assert.fail('Unexpected request');

  await assert.rejects(syncProfiles(profiles, env, fetchGraph), /Missing Instagram secret INSTAGRAM_TOKEN_STUDIO/);
});
