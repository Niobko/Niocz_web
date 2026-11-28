import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import vm from 'node:vm';
import {createGameStatusHandler} from '../netlify/functions/game-status.mjs';
import {applySteamSnapshot} from '../netlify/functions/_lib/steam-builds.mjs';
import {applyAdminGameConfig} from '../netlify/functions/_lib/game-config.mjs';
import {resolveDisplayStatus} from '../netlify/functions/_lib/game-status.mjs';
const root=new URL('../',import.meta.url);
const read=f=>readFileSync(new URL(f,root),'utf8');
const config=JSON.parse(read('data/game-status.json'));
const game=config.games.reshine;
const source=read('script.js');

test('Reshine uses one identity for all six assets, SEO, download and community registries',()=>{
  const html=read('reshine.html');
  assert.match(html,/<body data-game="reshine">/);
  assert.match(html,/data-download data-game="reshine" href="https:\/\/github.com\/Niobko\/NioCZ-Cestiny\/releases\/download\/Reshine_nioCZ\/Reshine_NioCZ.zip"/);
  assert.equal(game.appId,'4253570');
  assert.equal(game.supportedVersion,'B 26976401');
  assert.equal(game.verifiedBuildId,'26976401');
  const gallery=html.match(/aria-label="Galerie screenshotů[^>]*>([\s\S]*?)<\/div>/)[1];
  const paths=[...gallery.matchAll(/<img src="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(paths).size,6);
  for(const file of paths) assert.ok(existsSync(new URL(file,root)),file);
  const structured=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
  assert.equal(structured.url,'https://nioczloc.com/reshine.html');
  assert.equal(structured.about.sameAs,'https://store.steampowered.com/app/4253570/Reshine/');
  assert.equal(structured.datePublished,'2026-11-28');
  assert.match(read('user-system.js'),/reshine: \{ name: 'Reshine', page: 'reshine.html', image: 'assets\/Reshine\/Reshine_hl.jpg' \}/);
  const context=vm.createContext({});
  vm.runInContext(source.slice(source.indexOf('const fallbackGameStatuses ='),source.indexOf('const isBuildAwaitingVerification ='))+'\nthis.games=fallbackGameStatuses;',context);
  const {displayStatus,...entry}=game;
  assert.deepEqual(JSON.parse(JSON.stringify(context.games.reshine)),entry);
});

test('Reshine Steam refresh targets the correct app and a newer build suspends compatibility',async()=>{
  // Synthetic future build only in this test, never in production configuration.
  const next='99999999';
  const snapshot={schemaVersion:1,lastCheckedAt:new Date().toISOString(),games:{reshine:{appId:'4253570',currentBuildId:next,lastSteamUpdate:'2026-11-29T10:00:00Z'}}};
  const handler=createGameStatusHandler({loadConfig:async()=>config,openStore:()=>({get:async()=>null,setJSON:async()=>{}}),fetchManualSnapshot:async games=>{assert.deepEqual(Object.keys(games),['reshine']);assert.equal(games.reshine.appId,'4253570');return snapshot;}});
  const result=await handler({httpMethod:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({gameSlug:'reshine'})});
  assert.equal(result.statusCode,200);
  const body=JSON.parse(result.body);
  assert.equal(body.refresh.fresh,true);
  assert.equal(body.games.reshine.verifiedBuildId,'26976401');
  assert.equal(body.games.reshine.displayStatus.key,'pending');
  const applied=applySteamSnapshot(config,snapshot);
  for(const slug of Object.keys(config.games).filter(s=>s!=='reshine'))assert.deepEqual(applied.games[slug],config.games[slug]);
  const verified=applyAdminGameConfig(config,[{game_slug:'reshine',steam_app_id:'4253570',verified_build_id:next}]);
  assert.equal(resolveDisplayStatus(applySteamSnapshot(verified,snapshot).games.reshine).key,'functional');
});

test('Reshine download is enabled only after status loads and only while functional',()=>{
  const attrs=new Map([['href','https://example.test/reshine.zip']]);
  const button={dataset:{game:'reshine'},innerHTML:'Stáhnout překlad',textContent:'Stáhnout překlad',classList:{toggle(){}},getAttribute:k=>attrs.get(k)??null,setAttribute:(k,v)=>attrs.set(k,String(v)),removeAttribute:k=>attrs.delete(k),hasAttribute:k=>attrs.has(k)};
  const context=vm.createContext({document:{body:{dataset:{game:'reshine'}},querySelectorAll:s=>s==='[data-download]'?[button]:[]}});
  vm.runInContext(source.slice(source.indexOf('const gameStatusDefinitions ='),source.indexOf('const loadGameStatuses ='))+'\nthis.api={applyGameStatuses,ready(){gameStatusesReady=true;}};',context);
  context.api.applyGameStatuses({reshine:game});
  assert.equal(attrs.has('href'),false);
  context.api.ready();
  for(const status of ['functional','pending','broken','functional']){
    context.api.applyGameStatuses({reshine:{...game,statusOverride:{status,verifiedBuildId:game.currentBuildId}}});
    assert.equal(attrs.has('href'),status==='functional');
    assert.equal(button.dataset.downloadState,status);
  }
  context.api.applyGameStatuses({reshine:{...game,currentBuildId:'99999999'}});
  assert.equal(attrs.has('href'),false);
  assert.equal(button.dataset.downloadState,'pending');
});
