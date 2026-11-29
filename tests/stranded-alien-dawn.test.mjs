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
const game=config.games['stranded-alien-dawn'];
const source=read('script.js');

test('Stranded: Alien Dawn uses one identity for all six assets, SEO, download and community registries',()=>{
  const html=read('stranded-alien-dawn.html');
  assert.match(html,/<body data-game="stranded-alien-dawn">/);
  assert.ok(html.includes('https://github.com/Niobko/NioCZ-Cestiny/releases/download/Stranded_Alien_Dawn_NioCZ/Stranded.Alien.Dawn_NioCZ.zip'));
  assert.equal(game.appId,'1324130');
  assert.equal(game.supportedVersion,'V 1.23.250612');
  assert.equal(game.verifiedBuildId,'18840735');
  const gallery=html.match(/aria-label="Galerie screenshotů[^>]*>([\s\S]*?)<\/div>/)[1];
  const paths=[...gallery.matchAll(/<img src="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(paths).size,5);
  const cover='assets/Stranded%20Alien%20Dawn/Rim_hl.jpg';
  assert.ok(html.includes('src="'+cover+'"'));
  assert.ok(existsSync(new URL(cover,root)));
  assert.equal([...html.matchAll(/<img src="assets\/Stranded/g)].length,6);
  for(const file of paths) assert.ok(existsSync(new URL(file,root)),file);
  const structured=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
  assert.equal(structured.url,'https://nioczloc.com/stranded-alien-dawn.html');
  assert.equal(structured.about.sameAs,'https://store.steampowered.com/app/1324130/Stranded_Alien_Dawn/');
  assert.equal(structured.datePublished,'2026-11-28');
  assert.ok(read('user-system.js').includes("'stranded-alien-dawn': { name: 'Stranded: Alien Dawn', page: 'stranded-alien-dawn.html', image: 'assets/Stranded%20Alien%20Dawn/Rim_hl.jpg' }"));
  const context=vm.createContext({});
  vm.runInContext(source.slice(source.indexOf('const fallbackGameStatuses ='),source.indexOf('const isBuildAwaitingVerification ='))+'\nthis.games=fallbackGameStatuses;',context);
  const {displayStatus,...entry}=game;
  assert.deepEqual(JSON.parse(JSON.stringify(context.games['stranded-alien-dawn'])),entry);
});

test('Stranded: Alien Dawn Steam refresh targets the correct app and a newer build suspends compatibility',async()=>{
  // Synthetic future build only in this test, never in production configuration.
  const next='99999999';
  const snapshot={schemaVersion:1,lastCheckedAt:new Date().toISOString(),games:{'stranded-alien-dawn':{appId:'1324130',currentBuildId:next,lastSteamUpdate:'2026-11-29T10:00:00Z'}}};
  const handler=createGameStatusHandler({loadConfig:async()=>config,openStore:()=>({get:async()=>null,setJSON:async()=>{}}),fetchManualSnapshot:async games=>{assert.deepEqual(Object.keys(games),['stranded-alien-dawn']);assert.equal(games['stranded-alien-dawn'].appId,'1324130');return snapshot;}});
  const result=await handler({httpMethod:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({gameSlug:'stranded-alien-dawn'})});
  assert.equal(result.statusCode,200);
  const body=JSON.parse(result.body);
  assert.equal(body.refresh.fresh,true);
  assert.equal(body.games['stranded-alien-dawn'].verifiedBuildId,'18840735');
  assert.equal(body.games['stranded-alien-dawn'].displayStatus.key,'pending');
  const applied=applySteamSnapshot(config,snapshot);
  for(const slug of Object.keys(config.games).filter(s=>s!=='stranded-alien-dawn'))assert.deepEqual(applied.games[slug],config.games[slug]);
  const verified=applyAdminGameConfig(config,[{game_slug:'stranded-alien-dawn',steam_app_id:'1324130',verified_build_id:next}]);
  assert.equal(resolveDisplayStatus(applySteamSnapshot(verified,snapshot).games['stranded-alien-dawn']).key,'functional');
});

test('Stranded: Alien Dawn download is enabled only after status loads and only while functional',()=>{
  const attrs=new Map([['href','https://example.test/stranded-alien-dawn.zip']]);
  const button={dataset:{game:'stranded-alien-dawn'},innerHTML:'Stáhnout překlad',textContent:'Stáhnout překlad',classList:{toggle(){}},getAttribute:k=>attrs.get(k)??null,setAttribute:(k,v)=>attrs.set(k,String(v)),removeAttribute:k=>attrs.delete(k),hasAttribute:k=>attrs.has(k)};
  const context=vm.createContext({document:{body:{dataset:{game:'stranded-alien-dawn'}},querySelectorAll:s=>s==='[data-download]'?[button]:[]}});
  vm.runInContext(source.slice(source.indexOf('const gameStatusDefinitions ='),source.indexOf('const loadGameStatuses ='))+'\nthis.api={applyGameStatuses,ready(){gameStatusesReady=true;}};',context);
  context.api.applyGameStatuses({'stranded-alien-dawn':game});
  assert.equal(attrs.has('href'),false);
  context.api.ready();
  for(const status of ['functional','pending','broken','functional']){
    context.api.applyGameStatuses({'stranded-alien-dawn':{...game,statusOverride:{status,verifiedBuildId:game.currentBuildId}}});
    assert.equal(attrs.has('href'),status==='functional');
    assert.equal(button.dataset.downloadState,status);
  }
  context.api.applyGameStatuses({'stranded-alien-dawn':{...game,currentBuildId:'99999999'}});
  assert.equal(attrs.has('href'),false);
  assert.equal(button.dataset.downloadState,'pending');
});
