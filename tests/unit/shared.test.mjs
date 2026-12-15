// Unit tests of the rules layer (shared/): it must import in Node (no DOM, no Three.js) and keep Marek's world.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, RECIPES, BLOCKS, KITCHEN, COOKING, FUEL, CROPS, smeltResult } from '../../shared/data/index.js';
import { terrainH, biomeAt, biomeWeights, shrineDist } from '../../shared/world/terrain.js';
import { naturalAt, topY, V } from '../../shared/world/voxels.js';
import { structuresNear } from '../../shared/world/structures.js';

test('data tables are complete (counts from Marek\'s version 2778d1b)', () => {
  // + 5 futuristických bloků (technický a bílý panel, 3 neony; shared/data/tech.js) + luk a šíp (2 předměty, 2 recepty)
  // + 13 vozidel a dílů (kolo, lodě, hydroplán, garáž a vylepšení; shared/data/tech.js) + čarovná hůl
  // + hůl vlastníka (owner_wand) + oko obřího pavouka (vězení serveru kroužku) + obchod za zlato: zlaťák, 4 světelné meče, trojzubec, křídla, plamenomet, lékárnička, stíhačka
  assert.equal(Object.keys(ITEMS).length, 360 + 5 + 2 + 13 + 1 + 1 + 1 + 10 + 6 + 10 + 10 + 1 + 1 + 1 + 5 + 7 + 1 + 1 + 8); // + vánoční event: 4 kusy vánoční zbroje, cukrový a ledový meč, lízátko, perníček // + atomovka z obchodu // + Arcidábel: 4 kusy legendární ohnivé zbroje a Zlobří roh // + raketový systém (7) + lektvar nekonečného létání // + štít (druhá ruka, client/src/player/offhand.js) + trezor (safe) // + lektvar nekonečných XP (xp_potion, jen vlastník) // + 10 vychytávek: zlatý meč, raketový batoh, teleportační koule, mrazicí paprsek, blaster, hromové kladivo, lektvar rychlosti, granát, ohňostroj, hák // + přehrávač filmové hudby a 5 hudebních disků; + peklo: portál, ohnivý drahokam, kbelík lávy, ohnivá koule, ohnivý meč, hororový disk, 4 kusy ohnivého brnění
  assert.equal(RECIPES.length, 262 + 5 + 2 + 13 + 1 + 6 + 1 + 1 + 7); // + štít + trezor // + peklo: portál, ohnivá sada (4), ohnivý meč // + raketový systém (7)
  assert.equal(Object.keys(BLOCKS).length, 112 + 5 + 1 + 3 + 1 + 1 + 6 + 2 + 1 + 6); // + trezor // + peklo: skála, láva, socha, oltář, ohnivá ruda, portál; // + přehrávač filmové hudby; + socha darů: podstavec, zlato, pokladnička; + vězeňský blok; + bludiště vězení: brána, runa // + raketový systém (6)
  // Raketový systém: sedm předmětů/receptů a šest bloků.
  assert.equal(KITCHEN.length, 36);
  assert.equal(Object.keys(CROPS).length, 4);
});

test('every recipe has a grid pattern, a category and known ingredients', () => {
  for (const r of RECIPES) {
    assert.ok(ITEMS[r.out], `recipe output ${r.out} is an item`);
    assert.ok(r.pat && r.w >= 1 && r.h >= 1 && r.cat, `recipe ${r.out} finalized`);
    for (const row of r.pat) for (const id of row) if (id) assert.ok(ITEMS[id], `ingredient ${id} of ${r.out}`);
  }
  assert.equal(RECIPES[0].out, 'planks'); // pořadí v knize receptů
  assert.equal(RECIPES.find((r) => r.out === 'car_battery'), undefined); // autobaterie se vyrábí vybitá
  assert.ok(RECIPES.find((r) => r.out === 'car_battery_empty'));
});

test('kitchen, cooking, fuel and blocks refer to existing items', () => {
  for (const k of KITCHEN) {
    assert.ok(ITEMS[k.out], k.out);
    for (const id of [...Object.keys(k.in), ...k.tools, ...Object.keys(k.returns || {})]) assert.ok(ITEMS[id], `${id} in ${k.out}`);
  }
  for (const [a, b] of Object.entries(COOKING)) assert.ok(ITEMS[a] && ITEMS[b], `${a} -> ${b}`);
  for (const id of Object.keys(FUEL)) assert.ok(ITEMS[id], id);
  for (const [id, b] of Object.entries(BLOCKS)) if (b.drop) assert.ok(ITEMS[b.drop], `drop of ${id}`);
  assert.equal(smeltResult('iron_ore'), 'iron');
  assert.equal(smeltResult('copper_ore'), 'copper_ingot');
});

test('terrain and biomes: expanded deserts preserve the starting area and Mark dimension', () => {
  const pts = [[0, 0, 0, 'meadow'], [14, 14, 0.085344, 'meadow'], [100, -50, 1.498240, 'desert'], [523, 911, -1.892520, 'cherry'],
    [-1200, 300, -3.797062, 'mushroom'], [3000, -2500, -3.141269, 'meadow'], [20500, 40, 7.087566, 'meadow']];
  for (const [x, z, h, b] of pts) {
    assert.ok(Math.abs(terrainH(x, z) - h) < 1e-5, `terrainH(${x}, ${z}) = ${terrainH(x, z)}`);
    assert.equal(biomeAt(x, z), b);
  }
  assert.equal(shrineDist(40003, 4), 5);
});

test('spawn stays meadow with distinct desert, jungle and cherry areas within 90 metres', () => {
  for (let x = -25; x <= 25; x += 5) for (let z = -25; z <= 25; z += 5) {
    if (Math.hypot(x, z) <= 35) assert.equal(biomeAt(x, z), 'meadow');
  }
  const counts = new Map();
  for (let x = -90; x <= 90; x += 5) for (let z = -90; z <= 90; z += 5) {
    if (Math.hypot(x, z) > 90) continue;
    const b = biomeAt(x, z);
    counts.set(b, (counts.get(b) || 0) + 1);
  }
  for (const b of ['desert', 'jungle', 'cherry']) assert.ok(counts.get(b) >= 10, `${b} has a nearby area, not just one point`);
});

test('biomes retain diversity and valid blends with more desert coverage', () => {
  const counts = new Map();
  let total = 0;
  for (let x = -6000; x <= 6000; x += 80) for (let z = -6000; z <= 6000; z += 80) {
    const w = biomeWeights(x, z);
    assert.ok(w.every(v => Number.isFinite(v) && v >= -1e-12 && v <= 1 + 1e-12));
    assert.ok(Math.abs(w.reduce((a, b) => a + b, 0) - 1) < 1e-12);
    const biome = biomeAt(x, z);
    counts.set(biome, (counts.get(biome) || 0) + 1);
    total++;
  }
  assert.equal(counts.size, 8);
  const desertShare = counts.get('desert') / total;
  assert.ok(desertShare > 0.17 && desertShare < 0.24, `desert coverage: ${desertShare}`);
});

test('underground voxels and structures are deterministic', () => {
  assert.deepEqual([[5, -3, 7], [40, -20, -13], [-100, -30, 250]].map(([x, y, z]) => naturalAt(x, y, z, topY(x, z))), [V.DIRT, V.STONE, V.STONE]);
  assert.equal(naturalAt(0, -48, 0, topY(0, 0)), V.BEDROCK);
  const near = structuresNear(0, 0, 700);
  const count = (t) => near.filter((s) => s.type === t).length;
  // jezero u (-422, -521) vzalo místo 1 tábora, 1 kobky a 2 houbových domků (stavby v jezeře nejsou)
  assert.deepEqual([count('camp'), count('dungeon'), count('tower'), count('temple'), count('hut'), count('mushhouse')], [41, 37, 18, 2, 2, 5]);
});

test('every module in shared/ imports in Node (no DOM, no Three.js)', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const { pathToFileURL } = await import('node:url');
  const root = path.resolve('shared');
  const files = [];
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (e.name.endsWith('.js')) files.push(p); } };
  walk(root);
  assert.ok(files.length >= 20);
  for (const f of files) await import(pathToFileURL(f).href);
  assert.equal(typeof globalThis.document, 'undefined');
});

test('oceans: only in worlds created with them; seas with beaches far from home, water to swim in', async () => {
  const { WORLD_GEN, oceanK, beachK, lakeOf, volcanoOf, SEA, OCEAN_START } = await import('../../shared/world/terrain.js');
  const { waterAt } = await import('../../shared/world/nature.js');
  const { loadWorld, worldState } = await import('../../shared/world/save.js');
  const before = terrainH(3000, -2500), home = terrainH(100, -50);
  try {
    WORLD_GEN.oceans = true;
    assert.equal(oceanK(0, 0), 0, 'no sea near the home shrine');
    assert.ok(terrainH(0, 0) === 0 && terrainH(100, -50) === home, 'home area unchanged');
    assert.ok(oceanK(740, 0) > 0.9 && terrainH(740, 0) < SEA - 5, 'open sea 740 m east of home');
    assert.equal(waterAt(740, SEA - 1, 0), SEA, 'you can swim in it');
    assert.equal(waterAt(740, SEA + 1, 0), null, '…but not above the surface');
    assert.ok(beachK(740, 0, terrainH(740, 0)) > 0.9, 'the sea floor is sand');
    let lo = 0, hi = 0;
    for (let x = -4000; x <= 4000; x += 100) for (let z = -4000; z <= 4000; z += 100) { if (Math.hypot(x, z) < OCEAN_START) continue; if (terrainH(x, z) < SEA) lo++; else hi++; }
    assert.ok(lo > 0.2 * (lo + hi) && hi > 0.4 * (lo + hi), `big seas and still mostly land (${lo} sea, ${hi} land)`);
    assert.equal(lakeOf(740, 0), null, 'no lake out in the sea');
    for (let cx = -4; cx < 4; cx++) for (let cz = -4; cz < 4; cz++) { const v = volcanoOf(cx * 1100 + 550, cz * 1100 + 550); if (v) assert.equal(oceanK(v.x, v.z), 0, 'no volcano in the sea'); }
    loadWorld(null);
    assert.equal(WORLD_GEN.oceans, true, 'a new world gets oceans');
    assert.equal(worldState().oceans, true, 'and saves it');
    loadWorld({});
    assert.equal(WORLD_GEN.oceans, false, 'an old save without the flag keeps its old terrain');
    assert.equal(terrainH(3000, -2500), before);
  } finally { WORLD_GEN.oceans = false; }
});

test('hell: built once high up, closed (floor, walls, roof), lava on the floor, statue and altar; devils only spawn there', async () => {
  const { ensureHell, hellBuilt, inHell, devilSpot, HELL, HELL_SPOT, ALTAR } = await import('../../shared/world/hell.js');
  const { blocks, bkey } = await import('../../shared/world/state.js');
  const { BLOCKS, HELL_PRICE } = await import('../../shared/data/index.js');
  assert.equal(ensureHell(), true);
  assert.equal(ensureHell(), false, 'only once');
  assert.ok(hellBuilt());
  const { x, y, z, half, roof } = HELL;
  assert.equal(blocks.get(bkey(x + 3, y + roof + 1, z - 2)), 'hell_rock', 'there is a roof');
  assert.equal(blocks.get(bkey(x + half + 1, y + 5, z)), 'hell_rock', 'there are walls');
  assert.ok([...blocks.values()].filter((t) => t === 'hell_lava').length > 30, 'lava pools');
  assert.ok([...blocks.values()].filter((t) => t === 'fire_gem_ore').length >= 10, 'fire gem ore pillars');
  assert.equal(blocks.get(bkey(...ALTAR)), 'hell_altar');
  for (const t of ['hell_rock', 'hell_lava', 'hell_statue', 'hell_altar']) assert.ok(BLOCKS[t].fixed, `${t} cannot be mined or changed`);
  assert.ok(inHell(...HELL_SPOT) && !inHell(0, 20, 0));
  const p = devilSpot(HELL_SPOT[0], HELL_SPOT[2]);
  assert.ok(p && inHell(...p) && !blocks.has(bkey(Math.floor(p[0]), p[1], Math.floor(p[2]))), 'devils spawn on a free spot of the floor');
  assert.deepEqual(HELL_PRICE, { discs: 3, fire_gem: 24, lava_bucket: 1 });
});

test('archdevil boss: lives only in hell (one at a time, 10 min after a kill), only swords hurt it, super attacks; ogre follows its owner and attacks what the owner hits', async () => {
  const { hellBoss, bossKilled, resetBossCooldown, updateArchdevil, BOSS, BOSS_SPOT } = await import('../../shared/sim/archdevil.js');
  const { summonOgre, petHit, petPlan } = await import('../../shared/sim/pets.js');
  const { mobs, spawnMob, MOBS } = await import('../../shared/sim/mobs.js');
  const { ensureHell, inHell } = await import('../../shared/world/hell.js');
  const { terrainH } = await import('../../shared/world/terrain.js');
  assert.equal(MOBS.archdevil.hp, 17000);
  assert.ok(MOBS.archdevil.swordsOnly, 'only swords hurt it (client/src/mobs/mobs.js hitMob)');
  ensureHell();
  mobs.length = 0; resetBossCooldown();
  assert.equal(hellBoss(mobs, spawnMob, false, 1000), null, 'nobody in hell: no boss');
  const b = hellBoss(mobs, spawnMob, true, 1000);
  assert.ok(b && b.type === 'archdevil' && inHell(b.pos.x, b.pos.y, b.pos.z) && b.under, 'appears in hell when a player is there');
  assert.deepEqual([b.pos.x, b.pos.y, b.pos.z], BOSS_SPOT);
  assert.equal(hellBoss(mobs, spawnMob, true, 2000), null, 'only one at a time');
  b.dead = true; bossKilled(2000);
  assert.equal(hellBoss(mobs, spawnMob, true, 3000), null, 'not again before the cooldown');
  assert.ok(hellBoss(mobs, spawnMob, true, 2000 + BOSS.cooldown + 1), 'again 10 minutes after the kill');
  mobs.length = 0;
  const y = terrainH(500, 500);
  spawnMob('archdevil', 500, 500, y); // stará verze: boss ve světě
  hellBoss(mobs, spawnMob, false, 5);
  assert.ok(!mobs.some((m) => m.type === 'archdevil'), 'a boss outside hell disappears');
  resetBossCooldown();
  // super útok: vyvolání ďáblů
  const boss = spawnMob('archdevil', 500, 500, y);
  boss.bossCd = 0;
  const T = { pos: { x: 540, y, z: 500 }, alive: true }; // daleko: vyvolává
  updateArchdevil(boss, T, 0.05, mobs, spawnMob);
  assert.equal(boss.bossAtk?.kind, 'summon');
  for (let i = 0; i < 40; i++) updateArchdevil(boss, T, 0.05, mobs, spawnMob);
  assert.ok(mobs.filter((m) => m.type === 'devil').length >= 3, 'devils appear');
  // zlobr
  const ogre = summonOgre('p1', { x: 520, y, z: 520, yaw: 0 }, mobs, spawnMob);
  assert.ok(ogre.pet && ogre.owner === 'p1');
  const TG = [{ pos: { x: 520, y, z: 524 }, alive: true, pid: 'p1' }, { pos: { x: 530, y, z: 530 }, alive: true, pid: 'p2' }];
  assert.equal(petPlan(ogre, TG).attack, false, 'follows its owner');
  const devil = mobs.find((m) => m.type === 'devil');
  petHit('p1', { mob: devil }, mobs);
  assert.equal(petPlan(ogre, TG).T.mob, devil, 'attacks the mob its owner hit');
  petHit('p1', { pid: 'p2' }, mobs);
  assert.equal(petPlan(ogre, TG).T.pid, 'p2', 'and a player its owner hit (only valid hits reach petHit)');
  petHit('p2', { mob: devil }, mobs);
  assert.equal(petPlan(ogre, TG).T.pid, 'p2', 'another player cannot command it');
  assert.equal(petPlan(ogre, [TG[1]]), null, 'gone when its owner leaves');
  assert.ok(ogre.dead);
  mobs.length = 0;
});

test('christmas event: gifts fall from the sky around players from 1 to 24 December, not after, not in a pvp world', async () => {
  const { updateXmas, xmasActive, pickGift } = await import('../../shared/sim/xmas.js');
  const { groundItems } = await import('../../shared/sim/ground-items.js');
  const { ITEMS, XMAS_GIFTS } = await import('../../shared/data/index.js');
  const { NET } = await import('../../shared/net/net.js');
  assert.ok(xmasActive(new Date(2026, 11, 15)) && xmasActive(new Date(2026, 11, 24, 23)));
  assert.ok(!xmasActive(new Date(2026, 11, 25)) && !xmasActive(new Date(2027, 0, 5)) && !xmasActive(new Date(2026, 10, 30)));
  for (const [id] of XMAS_GIFTS) assert.ok(ITEMS[id], id);
  for (let i = 0; i < 200; i++) { const [id, n] = pickGift(); assert.ok(ITEMS[id] && n >= 1); }
  const TG = [{ pos: { x: 100, y: 10, z: 100 }, alive: true, pid: 'p1' }];
  groundItems.length = 0;
  let n = 0;
  for (let t = 0; t < 120; t++) n += updateXmas(1, TG, new Date(2027, 0, 3));
  assert.equal(n, 0, 'nothing after Christmas Eve');
  NET.pvp = true;
  for (let t = 0; t < 120; t++) n += updateXmas(1, TG, new Date(2026, 11, 20));
  NET.pvp = false;
  assert.equal(n, 0, 'nothing in the arena');
  for (let t = 0; t < 120; t++) n += updateXmas(1, TG, new Date(2026, 11, 20));
  assert.ok(n >= 4 && n <= 9, `about one gift every 20 s (${n} in 2 min)`);
  const g = groundItems.at(-1);
  assert.ok(g.pos.y > 20 && Math.hypot(g.pos.x - 100, g.pos.z - 100) <= 12, 'falling from high up near the player');
  groundItems.length = 0;
});
