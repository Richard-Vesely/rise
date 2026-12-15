// Several worlds on one server (WORLDS): the list, choosing a world, isolation (blocks, chat, players), creative
// only in the creative world, players per world, saving and restart, and moving the old single-world data.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { migrateOldLayout, parseWorlds } from '../../server/worlds.js';
import { player, pose, sleep, startServer, stop } from './server-helpers.mjs';

const WORLDS = 'svet:Hlavní svět,kreativ:Kreativní svět:creative';
const tmp = (p) => fs.mkdtempSync(path.join(os.tmpdir(), p));
const getJSON = async (port, url) => (await fetch(`http://127.0.0.1:${port}${url}`)).json();
const has = (p, fn) => p.msgs.some(fn);
const blockOp = (k) => (m) => m[0] === 'ops' && m[1].some((o) => o[2] === k);

test('WORLDS: parsing and defaults', () => {
  assert.deepEqual(parseWorlds(undefined, false), [{ id: 'svet', name: 'Hlavní svět', creative: false, pvp: false, pvpMark: false }]);
  assert.deepEqual(parseWorlds('', true), [{ id: 'svet', name: 'Hlavní svět', creative: true, pvp: false, pvpMark: false }]);
  assert.deepEqual(parseWorlds(`"${WORLDS}"`), parseWorlds(WORLDS), 'quotes around the whole value are fine');
  assert.deepEqual(parseWorlds(WORLDS), [{ id: 'svet', name: 'Hlavní svět', creative: false, pvp: false, pvpMark: false }, { id: 'kreativ', name: 'Kreativní svět', creative: true, pvp: false, pvpMark: false }]);
  assert.deepEqual(parseWorlds(' Les : Velký les , hory'), [{ id: 'les', name: 'Velký les', creative: false, pvp: false, pvpMark: false }, { id: 'hory', name: 'hory', creative: false, pvp: false, pvpMark: false }]);
  assert.throws(() => parseWorlds('a:A,a:B'), /dvakrát/);
  assert.throws(() => parseWorlds('../x:X'), /neplatné id/);
  assert.throws(() => parseWorlds('backups:Zálohy'), /neplatné id/);
  assert.throws(() => parseWorlds('a:A:nevim'), /neznámá volba/);
  assert.deepEqual(parseWorlds('svet:Hlavní svět:pvp-mark'), [{ id: 'svet', name: 'Hlavní svět', creative: false, pvp: false, pvpMark: true }]);
  assert.throws(() => parseWorlds('a:A:pvp:pvp-mark'), /vyber jedno/);
  assert.deepEqual(parseWorlds('arena:Aréna:pvp,k:K:creative:PVP'), [{ id: 'arena', name: 'Aréna', creative: false, pvp: true, pvpMark: false }, { id: 'k', name: 'K', creative: true, pvp: true, pvpMark: false }]);
});

test('old single-world data moves into the first world (only when it has no data yet)', () => {
  const dir = tmp('louka-mig-'), logs = [];
  fs.writeFileSync(path.join(dir, 'world.json'), '{"old":1}');
  fs.mkdirSync(path.join(dir, 'backups'));
  fs.writeFileSync(path.join(dir, 'backups', 'world-2026-10-18.json'), '{}');
  migrateOldLayout(dir, 'svet', (m) => logs.push(m));
  assert.equal(fs.readFileSync(path.join(dir, 'svet', 'world.json'), 'utf8'), '{"old":1}');
  assert.ok(fs.existsSync(path.join(dir, 'svet', 'backups', 'world-2026-10-18.json')));
  assert.ok(!fs.existsSync(path.join(dir, 'world.json')) && !fs.existsSync(path.join(dir, 'backups')));
  assert.match(logs[0], /přesunut/);
  fs.writeFileSync(path.join(dir, 'world.json'), '{"other":1}'); // the first world already has data: leave both alone
  migrateOldLayout(dir, 'svet', (m) => logs.push(m));
  assert.equal(fs.readFileSync(path.join(dir, 'svet', 'world.json'), 'utf8'), '{"old":1}');
  assert.ok(fs.existsSync(path.join(dir, 'world.json')));
  assert.match(logs[1], /zůstává/);
});

test('two worlds: list, choice, isolation, creative, limits, save and restart', { timeout: 90000 }, async () => {
  const dataDir = tmp('louka-worlds-');
  const env = { DATA_DIR: dataDir, ROOM_PASSWORD: 'tajne', SAVE_SECONDS: '1', MAX_PLAYERS: '2', WORLDS };
  let srv = await startServer(env);
  try {
    const list = await getJSON(srv.port, '/worlds');
    assert.deepEqual(list, [
      { id: 'svet', name: 'Hlavní svět', creative: false, pvp: false, pvpMark: false, players: 0, max: 2 },
      { id: 'kreativ', name: 'Kreativní svět', creative: true, pvp: false, pvpMark: false, players: 0, max: 2 },
    ]);

    // a new client without a world gets the list (after the password), then says hello again on the same connection
    const bad = player(srv.port, 'Zloděj', 'spatne', { v: 2, world: 'svet' });
    assert.ok(await bad.waitFor((m) => m[0] === 'denied'), 'wrong password is denied in every world');
    const a = player(srv.port, 'Ája', 'tajne', { v: 2 });
    const offer = await a.waitFor((m) => m[0] === 'worlds');
    assert.ok(offer, 'a client without a world gets the list of worlds');
    assert.deepEqual(offer[1].map((w) => w.id), ['svet', 'kreativ']);
    assert.equal(a.welcome, null, 'and does not join yet');
    a.send(['hello', { name: 'Ája', pass: 'tajne', pin: '1234', v: 2, world: 'svet' }]);
    assert.ok(await a.waitFor((m) => m[0] === 'welcome'), 'Ája joins after choosing');
    assert.deepEqual(a.welcome.worldInfo, { id: 'svet', name: 'Hlavní svět', creative: false, pvp: false, pvpMark: false, first: true });
    assert.equal(a.welcome.perm, false, 'no creative in the survival world');

    const lost = player(srv.port, 'Ztracený', 'tajne', { v: 2, world: 'neexistuje' });
    assert.ok(await lost.waitFor((m) => m[0] === 'worlds'), 'an unknown world gets the list');
    const old = player(srv.port, 'Cyril', 'tajne'); // old client: no v, no world
    assert.ok(await old.waitFor((m) => m[0] === 'welcome'), 'an old client joins');
    assert.equal(old.welcome.worldInfo.id, 'svet', '…the first world');

    const b = player(srv.port, 'Bára', 'tajne', { v: 2, world: 'kreativ' });
    assert.ok(await b.waitFor((m) => m[0] === 'welcome'));
    const d = player(srv.port, 'Dan', 'tajne', { v: 2, world: 'KREATIV' }); // až po Báře: jinak Bára nemusí dostat 'join' Dana
    assert.ok(await d.waitFor((m) => m[0] === 'welcome'));
    assert.deepEqual(b.welcome.worldInfo, { id: 'kreativ', name: 'Kreativní svět', creative: true, pvp: false, pvpMark: false, first: false });
    assert.equal(b.welcome.perm, true, 'creative is allowed in the creative world');
    const full = player(srv.port, 'Eva', 'tajne', { v: 2, world: 'svet' });
    assert.ok(await full.waitFor((m) => m[0] === 'full'), 'MAX_PLAYERS counts per world');

    // players and chat stay in their world
    assert.ok(await a.waitFor((m) => m[0] === 'join' && m[1] === 'Cyril'));
    assert.ok(await b.waitFor((m) => m[0] === 'join' && m[1] === 'Dan'));
    for (const [p, x] of [[a, 0], [old, 2], [b, 4], [d, 6]]) p.send(['pose', pose(x, 14)]);
    assert.ok(await b.waitFor((m) => m[0] === 'pl' && m[1].some((q) => q[1] === 'Dan' && q[2])), 'Bára sees Dan');
    a.send(['ops', 0, [['m', 'blocks', '2,1,20', 'bricks']]]);
    b.send(['ops', 1, [['m', 'blocks', '5,1,20', 'glass']]]);
    a.send(['ops', 1, [['m', 'blocks', '3,1,20', 'planks']]]);
    a.send(['chat', 'Ahoj z přežití']);
    b.send(['chat', 'Ahoj z kreativu']);
    assert.ok(await old.waitFor(blockOp('2,1,20')), 'a block reaches the same world');
    assert.ok(await d.waitFor(blockOp('5,1,20')), 'a creative block is accepted in the creative world');
    assert.ok(await a.waitFor((m) => m[0] === 'perm' && m[1] === false), 'a creative edit in the survival world is refused');
    assert.ok(await old.waitFor((m) => m[0] === 'chat' && m[2] === 'Ahoj z přežití'));
    assert.ok(await d.waitFor((m) => m[0] === 'chat' && m[2] === 'Ahoj z kreativu'));
    await sleep(1000);
    assert.ok(!has(b, blockOp('2,1,20')) && !has(d, blockOp('2,1,20')), 'blocks do not leak into the other world');
    assert.ok(!has(a, blockOp('5,1,20')) && !has(old, blockOp('5,1,20')), '…in either direction');
    assert.ok(!has(b, (m) => m[0] === 'chat' && m[2] === 'Ahoj z přežití') && !has(a, (m) => m[0] === 'chat' && m[2] === 'Ahoj z kreativu'), 'chat stays in its world');
    assert.ok(!b.msgs.some((m) => m[0] === 'pl' && m[1].some((q) => q[1] === 'Ája' || q[1] === 'Cyril')), 'players of the other world are not sent');
    assert.ok(!has(b, (m) => m[0] === 'join' && m[1] === 'Cyril'));

    const h = await getJSON(srv.port, '/health');
    assert.equal(h.players, 4);
    assert.equal(h.max, 4);
    assert.deepEqual(h.worlds.map((w) => [w.id, w.players]), [['svet', 2], ['kreativ', 2]]);
    assert.ok(typeof h.tickMs.avg === 'number' && h.tickMs.budget === 50 && h.worlds.every((w) => typeof w.tickMs.avg === 'number'));
    assert.equal((await getJSON(srv.port, '/worlds'))[1].players, 2);
    await sleep(1500); // uložení každou sekundu
    for (const p of [a, b, d, old, lost, full, bad]) await p.close();
  } finally {
    await stop(srv);
  }
  for (const id of ['svet', 'kreativ']) {
    assert.ok(fs.existsSync(path.join(dataDir, id, 'world.json')), `${id}/world.json written`);
    assert.equal(fs.readdirSync(path.join(dataDir, id, 'backups')).length, 1, `${id}/backups written`);
  }

  srv = await startServer(env);
  try {
    const a = player(srv.port, 'Ája', 'tajne', { v: 2, world: 'svet' }), b = player(srv.port, 'Bára', 'tajne', { v: 2, world: 'kreativ' });
    await a.waitFor((m) => m[0] === 'welcome');
    await b.waitFor((m) => m[0] === 'welcome');
    const blocksOf = (p) => new Map(p.welcome.world.blocks);
    assert.equal(blocksOf(a).get('2,1,20'), 'bricks', 'survival block survives a restart');
    assert.ok(!blocksOf(a).has('5,1,20') && !blocksOf(a).has('3,1,20'));
    assert.equal(blocksOf(b).get('5,1,20'), 'glass', 'creative block survives a restart');
    assert.ok(!blocksOf(b).has('2,1,20'));
    await a.close(); await b.close();
  } finally {
    await stop(srv);
  }
});

test('a server from before WORLDS keeps its world as the first world', { timeout: 60000 }, async () => {
  const dataDir = tmp('louka-old-');
  let srv = await startServer({ DATA_DIR: dataDir, SAVE_SECONDS: '1' });
  try {
    const a = player(srv.port, 'Ája', '');
    await a.waitFor((m) => m[0] === 'welcome');
    a.send(['ops', 0, [['m', 'blocks', '7,1,20', 'bricks']]]);
    await sleep(1500);
    await a.close();
  } finally {
    await stop(srv);
  }
  // the old layout: DATA_DIR/world.json + DATA_DIR/backups/
  fs.renameSync(path.join(dataDir, 'svet', 'world.json'), path.join(dataDir, 'world.json'));
  fs.mkdirSync(path.join(dataDir, 'backups'), { recursive: true }); // (already there: the players' backups)
  for (const f of fs.readdirSync(path.join(dataDir, 'svet', 'backups'))) fs.renameSync(path.join(dataDir, 'svet', 'backups', f), path.join(dataDir, 'backups', f));
  fs.rmSync(path.join(dataDir, 'svet'), { recursive: true });
  srv = await startServer({ DATA_DIR: dataDir, WORLDS });
  try {
    assert.match(srv.out(), /přesunut/, 'the move is logged');
    const a = player(srv.port, 'Ája', '', { v: 2, world: 'svet' }), b = player(srv.port, 'Bára', '', { v: 2, world: 'kreativ' });
    await a.waitFor((m) => m[0] === 'welcome');
    await b.waitFor((m) => m[0] === 'welcome');
    assert.ok(a.welcome.world.blocks.some(([k, v]) => k === '7,1,20' && v === 'bricks'), 'the old world is the first world');
    assert.ok(!b.welcome.world.blocks.some(([k]) => k === '7,1,20'), 'the new world starts fresh');
    await a.close(); await b.close();
  } finally {
    await stop(srv);
  }
  assert.ok(!fs.existsSync(path.join(dataDir, 'world.json')));
  assert.ok(fs.existsSync(path.join(dataDir, 'svet', 'world.json')) && fs.readdirSync(path.join(dataDir, 'svet', 'backups')).length === 1);
  assert.deepEqual(fs.readdirSync(path.join(dataDir, 'backups')).map((f) => f.replace(/\d/g, '0')), ['players-0000-00-00.json'], 'player backups stay in DATA_DIR/backups');
});

test('pvp world: players can hit each other there (reach, invulnerability, creative), not in other worlds', { timeout: 60000 }, async () => {
  const srv = await startServer({ DATA_DIR: tmp('louka-pvp-'), WORLDS: 'svet:Hlavní svět,arena:Aréna:pvp' });
  try {
    assert.deepEqual((await getJSON(srv.port, '/worlds')).map((w) => [w.id, w.pvp]), [['svet', false], ['arena', true]]);
    const a = player(srv.port, 'Ája', '', { v: 2, world: 'arena' }), b = player(srv.port, 'Bára', '', { v: 2, world: 'arena' });
    const c = player(srv.port, 'Cyril', '', { v: 2, world: 'svet' }), d = player(srv.port, 'Dan', '', { v: 2, world: 'svet' });
    for (const p of [a, b, c, d]) assert.ok(await p.waitFor((m) => m[0] === 'welcome'));
    assert.equal(a.welcome.worldInfo.pvp, true);
    assert.equal(c.welcome.worldInfo.pvp, false);
    for (const [p, x] of [[a, 0], [b, 2], [c, 0], [d, 2]]) p.send(['pose', pose(x, 14)]);
    await sleep(300);
    const dmgs = (p) => p.msgs.filter((m) => m[0] === 'dmg');
    a.send(['phit', b.welcome.pid, 6, 0, 1, 0]); // železný meč, plně nabitý
    const hit = await b.waitFor((m) => m[0] === 'dmg');
    assert.ok(hit, 'a sword hit reaches the other player');
    assert.equal(hit[1], 15, 'damage ×2.5 (players have 100 hp, weapons are tuned for mobs)');
    assert.ok(hit[3] < 0, 'knockback goes the way the attacker looks (yaw 0 = −z)');
    a.send(['phit', b.welcome.pid, 6, 0, 1, 0]);
    await sleep(200);
    assert.equal(dmgs(b).length, 1, 'a second hit right away is ignored (invulnerability)');
    await sleep(400);
    a.send(['phit', b.welcome.pid, 99, 0, 1, 1]);
    await sleep(300);
    assert.equal(dmgs(b).at(-1)[1], 50, 'damage is capped (20 × 2.5)');
    b.send(['pose', pose(30, 14)]);
    await sleep(600);
    const n = dmgs(b).length;
    a.send(['phit', b.welcome.pid, 6, 0, 1, 0]);
    await sleep(300);
    assert.equal(dmgs(b).length, n, 'a sword cannot reach 30 m');
    a.send(['phit', b.welcome.pid, 6, 0, 1, 1]);
    assert.ok(await b.waitFor(() => dmgs(b).length > n), 'an arrow can');
    await sleep(600);
    b.send(['pose', { ...pose(2, 14), cr: 1 }]);
    await sleep(300);
    const n2 = dmgs(b).length;
    a.send(['phit', b.welcome.pid, 6, 0, 1, 0]);
    await sleep(300);
    assert.equal(dmgs(b).length, n2, 'a player in creative mode cannot be hurt');
    c.send(['phit', d.welcome.pid, 6, 0, 1, 0]);
    await sleep(500);
    assert.equal(dmgs(d).length, 0, 'no fights in a world without pvp');
    for (const p of [a, b, c, d]) await p.close();
  } finally { await stop(srv); }
});

test('pvp-mark world: hits count only when both players are in Markova dimenze; no arena, no scores', { timeout: 60000 }, async () => {
  const { MARK_X } = await import('../../shared/world/terrain.js');
  const srv = await startServer({ DATA_DIR: tmp('louka-pvpmark-'), WORLDS: 'svet:Hlavní svět:pvp-mark' });
  try {
    assert.deepEqual((await getJSON(srv.port, '/worlds')).map((w) => [w.id, w.pvp, w.pvpMark]), [['svet', false, true]]);
    assert.doesNotMatch(srv.out(), /Postavena aréna/, 'no arena in a pvp-mark world');
    const a = player(srv.port, 'Ája', '', { v: 2, world: 'svet' }), b = player(srv.port, 'Bára', '', { v: 2, world: 'svet' });
    for (const p of [a, b]) assert.ok(await p.waitFor((m) => m[0] === 'welcome'));
    assert.equal(a.welcome.worldInfo.pvpMark, true);
    assert.equal(a.welcome.worldInfo.pvp, false);
    const dmgs = (p) => p.msgs.filter((m) => m[0] === 'dmg');
    const tryHit = async (ax, bx) => {
      a.send(['pose', pose(ax, 14)]); b.send(['pose', pose(bx, 14)]);
      await sleep(600); // i po nezranitelnosti z minulého zásahu
      const n = dmgs(b).length;
      a.send(['phit', b.welcome.pid, 6, 0, 1, 0]);
      await sleep(300);
      return dmgs(b).length > n;
    };
    const M = MARK_X + 50;
    assert.equal(await tryHit(0, 2), false, 'no fights outside Markova dimenze');
    assert.equal(await tryHit(M, M + 2), true, 'a sword hit counts when both are in Markova dimenze');
    assert.equal(dmgs(b).at(-1)[1], 15, 'same damage as in the arena (×2.5)');
    assert.equal(await tryHit(MARK_X - 1, MARK_X + 1), false, 'attacker outside, target inside: ignored');
    assert.equal(await tryHit(MARK_X + 1, MARK_X - 1), false, 'attacker inside, target outside: ignored');
    assert.equal(await tryHit(M, M + 2), true);
    b.send(['pose', { ...pose(M + 2, 14), alive: false, hp: 0 }]);
    assert.ok(await a.waitFor((m) => m[0] === 'kill' && m[1] === 'Ája' && m[2] === 'Bára'), 'the knock-out message stays');
    b.send(['pose', pose(M + 2, 14)]);
    await sleep(300);
    b.send(['pose', { ...pose(M + 2, 14), alive: false, hp: 0 }]); // padla sama
    await sleep(500);
    assert.equal(a.msgs.filter((m) => m[0] === 'kill').length, 1, 'a death without a player hit is not announced');
    assert.ok(!a.msgs.some((m) => m[0] === 'score') && !b.msgs.some((m) => m[0] === 'score'), 'no score table');
    for (const p of [a, b]) await p.close();
  } finally { await stop(srv); }
});

test('arena (pvp world): built once, kill credit to the last hitter, scores for everyone', { timeout: 60000 }, async () => {
  const { ARENA, arenaFloor } = await import('../../shared/world/arena.js');
  const srv = await startServer({ DATA_DIR: tmp('louka-arena-'), WORLDS: 'arena:Aréna:pvp' });
  try {
    assert.match(srv.out(), /Postavena aréna/);
    const a = player(srv.port, 'Ája', '', { v: 2, world: 'arena' }), b = player(srv.port, 'Bára', '', { v: 2, world: 'arena' });
    for (const p of [a, b]) assert.ok(await p.waitFor((m) => m[0] === 'welcome'));
    const blocks = new Map(a.welcome.world.blocks);
    const F = arenaFloor();
    assert.equal(blocks.get(`${ARENA.x},${F},${ARENA.z}`), 'bricks', 'the arena floor is in the world');
    assert.equal(blocks.get(`${ARENA.x + ARENA.r + 1},${F + 2},${ARENA.z}`), 'bricks', 'and its wall');
    assert.ok(await b.waitFor((m) => m[0] === 'score'), 'a new player gets the score table');
    for (const [p, x] of [[a, ARENA.x], [b, ARENA.x + 2]]) p.send(['pose', pose(x, ARENA.z)]);
    await sleep(300);
    a.send(['phit', b.welcome.pid, 6, 0, 1, 0]);
    assert.ok(await b.waitFor((m) => m[0] === 'dmg'));
    b.send(['pose', { ...pose(ARENA.x + 2, ARENA.z), alive: false, hp: 0 }]);
    assert.ok(await a.waitFor((m) => m[0] === 'kill' && m[1] === 'Ája' && m[2] === 'Bára'), 'everyone hears who knocked out whom');
    const sc = await a.waitFor((m) => m[0] === 'score' && m[1].length === 2);
    assert.deepEqual(sc[1], [['Ája', 1, 0], ['Bára', 0, 1]], 'one point for Ája, one fall for Bára');
    b.send(['pose', pose(ARENA.x + 2, ARENA.z)]); // oživená
    await sleep(300);
    b.send(['pose', { ...pose(ARENA.x + 2, ARENA.z), alive: false, hp: 0 }]); // spadla sama, nikdo ji nezasáhl
    assert.ok(await a.waitFor((m) => m[0] === 'kill' && m[1] === null && m[2] === 'Bára'), 'a fall without a hit gives nobody a point');
    assert.ok(await a.waitFor((m) => m[0] === 'score' && m[1][1]?.[2] === 2), 'but counts as a fall');
    for (const p of [a, b]) await p.close();
  } finally { await stop(srv); }
  // po restartu se aréna nestaví znovu
  const dir = tmp('louka-arena2-');
  let s2 = await startServer({ DATA_DIR: dir, WORLDS: 'arena:Aréna:pvp', SAVE_SECONDS: '1' });
  await sleep(1500);
  await stop(s2);
  s2 = await startServer({ DATA_DIR: dir, WORLDS: 'arena:Aréna:pvp' });
  try { assert.doesNotMatch(s2.out(), /Postavena aréna/, 'the arena is built only once per world'); } finally { await stop(s2); }
});

test('fights by choice (key N): only between two players who both switched them on; after a hit 20 s locked on', { timeout: 60000 }, async () => {
  const srv = await startServer({ DATA_DIR: tmp('louka-pvph-'), WORLDS: 'svet:Hlavní svět' });
  try {
    const a = player(srv.port, 'Ája', '', { v: 2, world: 'svet' }), b = player(srv.port, 'Bára', '', { v: 2, world: 'svet' });
    for (const p of [a, b]) assert.ok(await p.waitFor((m) => m[0] === 'welcome'));
    const dmgs = (p) => p.msgs.filter((m) => m[0] === 'dmg').length;
    a.send(['pose', { ...pose(0, 14), pv: 1 }]); b.send(['pose', pose(2, 14)]);
    await sleep(300);
    a.send(['phit', b.welcome.pid, 6, 0, 1, 0]);
    await sleep(400);
    assert.equal(dmgs(b), 0, 'Bára has fights off: no hit');
    b.send(['pose', { ...pose(2, 14), pv: 1 }]);
    await sleep(300);
    a.send(['phit', b.welcome.pid, 6, 0, 1, 0]);
    assert.ok(await b.waitFor((m) => m[0] === 'dmg' && m[1] === 15), 'both have fights on: the hit counts');
    assert.ok(await a.waitFor((m) => m[0] === 'pvlock' && m[1] === 20), 'the attacker gets the 20 s lock');
    assert.ok(await b.waitFor((m) => m[0] === 'pvlock' && m[1] === 20), '…and so does the one who was hit');
    b.send(['pose', pose(2, 14)]); // Bára se pokusí souboje vypnout
    await sleep(800);
    a.send(['phit', b.welcome.pid, 6, 0, 1, 0]);
    await sleep(400);
    assert.equal(dmgs(b), 2, 'switching off during the lock does not help: the host keeps her in the fight');
    for (const p of [a, b]) await p.close();
  } finally { await stop(srv); }
});

test('Marek\'s army: chat commands only from the player Marek, secret from the others; attack, mine, palace', { timeout: 90000 }, async () => {
  const srv = await startServer({ DATA_DIR: tmp('louka-army-'), WORLDS: 'svet:Hlavní svět,kreativ:Kreativní svět:creative' });
  try {
    const mk = player(srv.port, 'Marek', '', { v: 2, world: 'svet' }), b = player(srv.port, 'Bára', '', { v: 2, world: 'svet' });
    for (const p of [mk, b]) assert.ok(await p.waitFor((m) => m[0] === 'welcome'));
    const { terrainH } = await import('../../shared/world/terrain.js');
    const at = (x, z) => ({ ...pose(x, z), y: terrainH(x, z) }); // na zemi (tvorové útočí jen ve stejné výšce)
    mk.send(['pose', at(60, 60)]); b.send(['pose', at(75, 60)]);
    await sleep(400);
    const army = (p) => { const m = p.msgs.filter((x) => x[0] === 'mobs').at(-1); return m ? m[3].filter((q) => q[1] === 'markoman' || q[1] === 'golem') : []; };
    b.send(['chat', '/armada 8']);
    await sleep(800);
    assert.equal(army(b).length, 0, 'someone else cannot call the army');
    assert.ok(await mk.waitFor((m) => m[0] === 'chat' && m[2] === '/armada 8'), '…their message is just normal chat');
    mk.send(['chat', '/armada']);
    assert.ok(await mk.waitFor((m) => m[0] === 'chat' && m[1] === '⚔ Armáda' && /svolána/.test(m[2])), 'Marek gets the answer');
    assert.ok(await mk.waitFor(() => army(mk).length >= 90), `90 units appear (${army(mk).length})`);
    assert.ok(army(mk).filter((q) => q[1] === 'golem').length >= 18, 'every fifth is a golem');
    mk.send(['chat', '/armada 5']);
    assert.ok(await mk.waitFor((m) => m[0] === 'chat' && /nejvýš 90/.test(m[2])), 'never more than 90');
    await sleep(3000);
    const h = await getJSON(srv.port, '/health');
    console.log('army of 90: world step', JSON.stringify(h.worlds.map((w) => [w.id, w.tickMs])));
    assert.ok(h.worlds[0].tickMs.avg < 25, `the server keeps up with 90 soldiers (avg ${h.worlds[0].tickMs.avg} ms of 50)`);
    mk.send(['chat', '/markorit']);
    assert.ok(await mk.waitFor((m) => m[0] === 'give' && m[1] === 'markorite' && m[2] === 64), '/markorit gives 64 markorite');
    mk.send(['chat', '/gold']);
    assert.ok(await mk.waitFor((m) => m[0] === 'give' && m[1] === 'gold_ingot' && m[2] === 64), '/gold gives Marek 64 gold ingots');
    b.send(['chat', '/gold']);
    await sleep(500);
    assert.ok(!b.msgs.some((m) => m[0] === 'give' && m[1] === 'gold_ingot'), '…nobody else gets gold from /gold');
    mk.send(['chat', '/svet kreativ']);
    assert.ok(await mk.waitFor((m) => m[0] === 'goto' && m[1] === 'kreativ'), '/svet tells the browser of Marek to switch worlds');
    await sleep(500);
    assert.ok(!b.msgs.some((m) => m[0] === 'chat' && (m[1] === 'Marek' && m[2].startsWith('/') || m[1] === '⚔ Armáda')), 'the others never see the commands or answers');
    mk.send(['chat', '/útok bára']);
    assert.ok(await mk.waitFor((m) => m[0] === 'chat' && /Útok na Bára/.test(m[2])));
    assert.ok(await b.waitFor((m) => m[0] === 'dmg', 20000), 'the army reaches Bára and attacks her');
    mk.send(['chat', '/stop']);
    assert.ok(await mk.waitFor((m) => m[0] === 'chat' && /jde k tobě/.test(m[2])));
    const bPid = b.msgs.find((m) => m[0] === 'welcome')[1].pid;
    mk.send(['pose', { ...at(70, 60), pv: 1 }]); b.send(['pose', { ...at(72, 60), pv: 1 }]);
    await sleep(300);
    mk.send(['phit', bPid, 2, 0, 1, 0]); // Marek Báru praští (oba mají souboje zapnuté)
    assert.ok(await mk.waitFor((m) => m[0] === 'chat' && m[1] === '⚔ Armáda' && /Útok na Bára/.test(m[2]) && m !== mk.msgs.find((x) => x[0] === 'chat' && /Útok na Bára/.test(x[2]))), 'a hit by Marek sends the army after the one he hit');
    mk.send(['chat', '/stop']);
    mk.send(['chat', '/tezit']);
    assert.ok(await mk.waitFor((m) => m[0] === 'give', 10000), 'mining sends Marek what the army digs out');
    mk.send(['chat', '/palac']);
    assert.ok(await mk.waitFor((m) => m[0] === 'ops' && m[1].some((o) => o[0] === 'm' && o[1] === 'blocks' && ['quartz_block', 'obsidian', 'bricks'].includes(o[3])), 10000), 'the palace grows block by block');
    mk.send(['chat', '/rozpustit']);
    assert.ok(await mk.waitFor((m) => m[0] === 'chat' && /rozpuštěna/.test(m[2])));
    for (const p of [mk, b]) await p.close();
  } finally { await stop(srv); }
});

test('fishing rod: pulls a hooked player right in front of the one pulling, never anywhere else', { timeout: 60000 }, async () => {
  const srv = await startServer({ DATA_DIR: tmp('louka-rod-'), WORLDS: 'svet:Hlavní svět' });
  try {
    const a = player(srv.port, 'Adam', '', { v: 2, world: 'svet' }), b = player(srv.port, 'Bára', '', { v: 2, world: 'svet' });
    for (const p of [a, b]) assert.ok(await p.waitFor((m) => m[0] === 'welcome'));
    const bPid = b.msgs.find((m) => m[0] === 'welcome')[1].pid;
    a.send(['pose', pose(5000, 10)]); b.send(['pose', pose(20, 10)]); // Adam daleko (třeba v jiné dimenzi)
    await sleep(400);
    const c = player(srv.port, 'Cyril', '', { v: 2, world: 'svet' }); // ještě neposlal polohu
    assert.ok(await c.waitFor((m) => m[0] === 'welcome'));
    c.send(['pull', 'p', bPid, 300, 0.5, 10]);
    await sleep(400);
    assert.ok(!b.msgs.some((m) => m[0] === 'tp'), 'a player without a position pulls nobody');
    await c.close();
    a.send(['pull', 'p', bPid, 300, 0.5, 10]); // ne před sebou: nic
    await sleep(500);
    assert.ok(!b.msgs.some((m) => m[0] === 'tp'), 'a pull far from the one pulling does nothing');
    a.send(['pull', 'p', bPid, 5001.5, 0.5, 10]);
    const tp = await b.waitFor((m) => m[0] === 'tp');
    assert.ok(tp && tp[1] === 5001.5 && tp[4] === 'Adam', 'Bára is pulled in front of Adam, across any distance');
    for (const p of [a, b]) await p.close();
  } finally { await stop(srv); }
});

test('archdevil lives in hell on the server (not where a player died); the ogre horn summons the ogre of the player', { timeout: 60000 }, async () => {
  const srv = await startServer({ DATA_DIR: tmp('louka-boss-'), WORLDS: 'svet:Hlavní svět' });
  try {
    const a = player(srv.port, 'Adam', '', { v: 2, world: 'svet' });
    assert.ok(await a.waitFor((m) => m[0] === 'welcome'));
    const { terrainH } = await import('../../shared/world/terrain.js');
    const { HELL_SPOT, inHell } = await import('../../shared/world/hell.js');
    const at = { ...pose(60, 60), y: terrainH(60, 60) };
    a.send(['pose', at]); await sleep(300);
    a.send(['pose', { ...at, alive: false }]); // Adam zemřel ve světě
    await sleep(3000);
    assert.ok(!a.msgs.some((m) => m[0] === 'mobs' && m[3].some((q) => q[1] === 'archdevil')), 'no boss where he died');
    a.send(['pose', { ...pose(HELL_SPOT[0], HELL_SPOT[2]), y: HELL_SPOT[1] }]); // Adam vešel do pekla
    const boss = await a.waitFor((m) => m[0] === 'mobs' && m[3].some((q) => q[1] === 'archdevil'), 8000);
    assert.ok(boss, 'the archdevil appears in hell');
    const q = boss[3].find((x) => x[1] === 'archdevil');
    assert.ok(inHell(q[2], q[3], q[4]) && q[6] === 17000, 'in hell with 17 000 HP');
    a.send(['pose', { ...pose(200, 200), y: terrainH(200, 200) }]); await sleep(300);
    a.send(['ogre']);
    assert.ok(await a.waitFor((m) => m[0] === 'mobs' && m[3].some((x) => x[1] === 'ogre'), 5000), 'the ogre comes');
    await a.close();
  } finally { await stop(srv); }
});

test('pvp-all world (option for the lektor): fights count in every dimension, no arena', { timeout: 60000 }, async () => {
  const { MARK_X } = await import('../../shared/world/terrain.js');
  assert.deepEqual(parseWorlds('svet:Hlavní svět:pvp-all'), [{ id: 'svet', name: 'Hlavní svět', creative: false, pvp: false, pvpMark: true, pvpAll: true }]);
  assert.throws(() => parseWorlds('svet:Svět:pvp:pvp-all'), /vyber jedno/);
  const srv = await startServer({ DATA_DIR: tmp('louka-pvpall-'), WORLDS: 'svet:Hlavní svět:pvp-all' });
  try {
    assert.deepEqual((await getJSON(srv.port, '/worlds')).map((w) => [w.id, w.pvp, w.pvpAll]), [['svet', false, true]]);
    assert.doesNotMatch(srv.out(), /Postavena aréna/, 'no arena');
    const a = player(srv.port, 'Ája', '', { v: 2, world: 'svet' }), b = player(srv.port, 'Bára', '', { v: 2, world: 'svet' });
    for (const p of [a, b]) assert.ok(await p.waitFor((m) => m[0] === 'welcome'));
    assert.equal(a.welcome.worldInfo.pvpAll, true);
    const dmgs = () => b.msgs.filter((m) => m[0] === 'dmg').length;
    const tryHit = async (ax, bx) => {
      a.send(['pose', pose(ax, 14)]); b.send(['pose', pose(bx, 14)]);
      await sleep(600);
      const n = dmgs();
      a.send(['phit', b.welcome.pid, 6, 0, 1, 0]);
      await sleep(300);
      return dmgs() > n;
    };
    assert.equal(await tryHit(0, 2), true, 'in the normal world');
    assert.equal(await tryHit(MARK_X + 50, MARK_X + 52), true, 'in Markova dimenze');
    for (const p of [a, b]) await p.close();
  } finally { await stop(srv); }
});

test('shop nuke: thrown where you aim, crater of about 22 000 blocks, keeps fixed blocks, not near the spawn, hurts only players who fight', { timeout: 60000 }, async () => {
  const srv = await startServer({ DATA_DIR: tmp('louka-nuke-'), WORLDS: 'svet:Hlavní svět' });
  try {
    const a = player(srv.port, 'Adam', '', { v: 2, world: 'svet' }), b = player(srv.port, 'Bára', '', { v: 2, world: 'svet' });
    for (const p of [a, b]) assert.ok(await p.waitFor((m) => m[0] === 'welcome'));
    const { terrainH } = await import('../../shared/world/terrain.js');
    const at = (x, z, extra = {}) => ({ ...pose(x, z), y: terrainH(x, z), ...extra });
    a.send(['pose', at(10, 10)]); b.send(['pose', at(12, 12)]); await sleep(300);
    a.send(['nuke', 12, terrainH(12, 12), 12]); // u spawnu: nic
    await sleep(800);
    assert.ok(!a.msgs.some((m) => m[0] === 'fx'), 'not near the spawn');
    a.send(['pose', at(300, 300)]); b.send(['pose', at(305, 305)]); await sleep(300); // Bára má souboje vypnuté
    a.send(['nuke', 305, terrainH(305, 305), 305]);
    assert.ok(await b.waitFor((m) => m[0] === 'fx' && m[1] === 'nuke'), 'everyone sees it fall');
    await b.waitFor((m) => m[0] === 'ops' && m[1].some((o) => o[0] === 'v' && Math.hypot(o[1] - 305, o[3] - 305) < 23), 8000);
    await sleep(400);
    const holes = b.msgs.filter((m) => m[0] === 'ops').flatMap((m) => m[1]).filter((o) => o[0] === 'v' && Math.hypot(o[1] - 305, o[3] - 305) < 23);
    assert.ok(holes.length > 17000 && holes.length < 30000, `crater of over 20 000 blocks (${holes.length})`);
    assert.ok(!b.msgs.some((m) => m[0] === 'dmg'), 'Bára does not fight (N off): the bomb does not hurt her');
    a.send(['pose', at(600, 600, { pv: 1 })]); b.send(['pose', at(604, 604, { pv: 1 })]); await sleep(300);
    a.send(['nuke', 604, terrainH(604, 604), 604]);
    assert.ok(await b.waitFor((m) => m[0] === 'dmg' && m[1] >= 999, 6000), 'with fights on (N) it does');
    for (const p of [a, b]) await p.close();
  } finally { await stop(srv); }
});

test('islands: /ostrov to your own island with a golden palace; a foreign one only after /povolit; creative edits only on islands you may use', { timeout: 60000 }, async () => {
  const { islandOf, onIslandOf } = await import('../../shared/world/islands.js');
  const srv = await startServer({ DATA_DIR: tmp('louka-ostrov-'), WORLDS: 'svet:Hlavní svět' });
  try {
    const a = player(srv.port, 'Adam', '', { v: 2, world: 'svet' }), b = player(srv.port, 'Bára', '', { v: 2, world: 'svet' });
    for (const p of [a, b]) assert.ok(await p.waitFor((m) => m[0] === 'welcome'));
    assert.equal(a.welcome.perm, false, 'no creative in the survival world');
    a.send(['pose', pose(5, 14)]); b.send(['pose', pose(7, 14)]); await sleep(300);
    const A = islandOf('Adam');
    a.send(['chat', '/ostrov']);
    const go = await a.waitFor((m) => m[0] === 'ostrov');
    assert.ok(go && go[1] === A.x && go[3] === A.z && go[4] === 'Adam', 'Adam goes to his own island');
    assert.ok(await b.waitFor((m) => m[0] === 'ops' && m[1].some((o) => o[0] === 'm' && o[1] === 'blocks' && o[3] === 'gold_block')), 'the island with a golden palace is built');
    assert.ok(!b.msgs.some((m) => m[0] === 'chat' && m[2] === '/ostrov'), 'the command is not sent to the others');
    // kreativ: na svém ostrově ano, jinde ne
    const k = `${A.x + 10},${A.y + 1},${A.z - 10}`;
    a.send(['ops', 1, [['m', 'blocks', k, 'bricks']]]);
    assert.ok(await b.waitFor((m) => m[0] === 'ops' && m[1].some((o) => o[2] === k && o[3] === 'bricks')), 'creative building on his own island passes');
    a.send(['ops', 1, [['m', 'blocks', '3,1,20', 'bricks']]]);
    assert.ok(await a.waitFor((m) => m[0] === 'perm' && m[1] === false), 'creative building elsewhere is refused');
    // cizí ostrov: jen s povolením
    b.send(['chat', '/ostrov adam']);
    assert.ok(await a.waitFor((m) => m[0] === 'chat' && m[1] === '🏝 Ostrov' && /Bára chce na tvůj ostrov/.test(m[2])), 'Adam is asked');
    await sleep(300);
    assert.ok(!b.msgs.some((m) => m[0] === 'ostrov'), 'Bára waits');
    const kb = `${A.x - 8},${A.y + 1},${A.z + 4}`;
    b.send(['ops', 1, [['m', 'blocks', kb, 'glass']]]);
    assert.ok(await b.waitFor((m) => m[0] === 'perm' && m[1] === false), 'no building on a foreign island without permission');
    a.send(['chat', '/povolit Bára']);
    const gb = await b.waitFor((m) => m[0] === 'ostrov');
    assert.ok(gb && gb[4] === 'Adam' && onIslandOf('Adam', gb[1], gb[2] + 1, gb[3]), 'after /povolit Bára goes to Adam\'s island');
    b.send(['ops', 1, [['m', 'blocks', kb, 'glass']]]);
    assert.ok(await a.waitFor((m) => m[0] === 'ops' && m[1].some((o) => o[2] === kb && o[3] === 'glass')), 'now she may build there');
    for (const p of [a, b]) await p.close();
  } finally { await stop(srv); }
});
