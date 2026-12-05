import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { createGameStatusHandler } from '../netlify/functions/game-status.mjs';
import { applyAdminGameConfig } from '../netlify/functions/_lib/game-config.mjs';
import { resolveDisplayStatus } from '../netlify/functions/_lib/game-status.mjs';
import { applySteamSnapshot } from '../netlify/functions/_lib/steam-builds.mjs';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const slug = 'soulstone-survivors';
const appId = '2066020';
const verifiedBuildId = '23712095';
const detail = `${slug}.html`;
const cover = 'assets/Soulstone%20Survivors/Soul_hl.webp';
const config = JSON.parse(read('data/game-status.json'));
const game = config.games[slug];

test('Soulstone Survivors uses the shared catalog, status and community hooks', () => {
  for (const path of ['index.html', 'preklady.html']) {
    const listing = read(path);
    assert.ok(listing.includes(`href="${detail}"`));
    assert.ok(listing.includes(`src="${cover}"`));
    assert.ok(listing.includes(`data-game-status="${slug}"`));
  }
  const html = read(detail);
  assert.ok(html.includes(`<body data-game="${slug}">`));
  assert.ok(html.includes(`data-download data-game="${slug}"`));
  assert.match(html, /data-comment-form/);
  assert.match(html, /data-download-count/);
  assert.ok(html.includes('<title>Soulstone Survivors – čeština, český překlad | Nio Localization</title>'));
  assert.ok(html.includes('<h1>Soulstone Survivors – Čeština</h1>'));
  assert.ok(html.includes('name="description" content="Čeština a český překlad pro hru Soulstone Survivors ke stažení. Návod na instalaci a novinky o překladu."'));
  const images = [...html.matchAll(/<img src="([^"]+)"/g)].map(([, path]) => path);
  assert.deepEqual(images, [cover, ...[1, 2, 3, 4, 5].map(i => `assets/Soulstone%20Survivors/Soul_${i}.webp`)]);
  for (const path of images) {
    const image = readFileSync(new URL(path, root));
    assert.equal(image.toString('ascii', 8, 12), 'WEBP', path);
    assert.ok(html.includes(`href="${path}"`));
  }
  const canonical = `https://nioczloc.com/${detail}`;
  assert.ok(html.includes(`rel="canonical" href="${canonical}"`));
  assert.ok(html.includes(`property="og:url" content="${canonical}"`));
  assert.ok(read('sitemap.xml').includes(`<loc>${canonical}</loc>`));
  assert.ok(read('user-system.js').includes(`'${slug}': { name: 'Soulstone Survivors', page: '${detail}', image: '${cover}' }`));

  const script = read('script.js');
  const fallback = script.slice(script.indexOf('const fallbackGameStatuses ='), script.indexOf('const isBuildAwaitingVerification ='));
  const fallbackGame = JSON.parse(vm.runInNewContext(`${fallback}\nJSON.stringify(fallbackGameStatuses['${slug}']);`));
  const { displayStatus, ...serverGame } = game;
  assert.deepEqual(fallbackGame, serverGame);
  assert.equal(displayStatus.key, 'functional');
});

test('Soulstone Survivors refresh checks its Steam app and requires verification of a newer build', async () => {
  assert.equal(game.appId, appId);
  assert.equal(game.supportedVersion, 'V 1.5.d2');
  assert.equal(game.verifiedBuildId, verifiedBuildId);
  assert.equal(resolveDisplayStatus(game).key, 'functional');

  const newerBuild = '99999999';
  const snapshot = {
    schemaVersion: 1,
    lastCheckedAt: new Date().toISOString(),
    games: { [slug]: { appId, currentBuildId: newerBuild, lastSteamUpdate: '2026-12-06T10:00:00Z' } }
  };
  const handler = createGameStatusHandler({
    loadConfig: async () => config,
    openStore: () => ({ get: async () => null, setJSON: async () => {} }),
    fetchManualSnapshot: async games => {
      assert.deepEqual(Object.keys(games), [slug]);
      assert.equal(games[slug].appId, appId);
      return snapshot;
    }
  });
  const response = await handler({
    httpMethod: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ gameSlug: slug })
  });
  assert.equal(response.statusCode, 200);
  const result = JSON.parse(response.body);
  assert.equal(result.refresh.fresh, true);
  assert.equal(result.games[slug].verifiedBuildId, verifiedBuildId);
  assert.equal(result.games[slug].displayStatus.key, 'pending');

  const confirmed = applyAdminGameConfig(config, [{ game_slug: slug, steam_app_id: appId, verified_build_id: newerBuild }]);
  assert.equal(resolveDisplayStatus(applySteamSnapshot(confirmed, snapshot).games[slug]).key, 'functional');
});
