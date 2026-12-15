// Ostrovy: každý hráč má svůj létající ostrov se zlatým palácem, daleko od všeho (z ≥ ISLAND.z0, vysoko na nebi).
// Na ostrově je kreativní režim (client/src/world/island.js schová batoh a při odchodu ho vrátí, z ostrova se nic
// nepronese). Na cizí ostrov se smí jen s povolením majitele (/ostrov <jméno> → majitel napíše /povolit <jméno>,
// shared/net/room.js islandChat). Ven: /doma. Ostrov postaví ten, kdo drží svět, když na něj poprvé někdo jde.
// Bez vedlejších účinků při načtení.
import { bkey, blocks, ruinsBuilt } from './state.js';

/** Kde ostrovy jsou: od z0 dál, každý v buňce cell × cell, ve výšce y; poloměr ostrova. */
export const ISLAND = { z0: 60000, cell: 160, cols: 64, y: 200, r: 18 };
const plainName = (name) => String(name || '').normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase();
function hashName(name) {
  let h = 2166136261;
  for (const ch of plainName(name)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; }
  return h;
}
/** Střed ostrova hráče: { x, y, z } (podlaha je v y). */
export function islandOf(name) {
  const h = hashName(name), i = h % 65536;
  return { x: ((i % ISLAND.cols) - ISLAND.cols / 2) * ISLAND.cell, y: ISLAND.y, z: ISLAND.z0 + Math.floor(i / ISLAND.cols) * ISLAND.cell };
}
/** Je bod v oblasti ostrovů (kdekoli daleko na severu vysoko na nebi)? */
export const inIslands = (x, y, z) => z >= ISLAND.z0 - ISLAND.cell / 2 && y >= ISLAND.y - 40;
/** Je bod na ostrově hráče name (do kraje ostrova + rezerva, i nad ním)? */
export function onIslandOf(name, x, y, z) {
  const c = islandOf(name);
  return Math.hypot(x - c.x, z - c.z) <= ISLAND.r + 12 && y >= c.y - 12 && y <= c.y + 60;
}
/** Kam se hráč na ostrově postaví: před bránu paláce. */
export function islandSpot(name) { const c = islandOf(name); return [c.x + 0.5, c.y + 1, c.z + 12.5]; }

/** Postaví ostrov hráče name, pokud ještě nestojí. Vrací true, když ho právě postavil. */
export function ensureIsland(name) {
  const key = `ostrov:${plainName(name)}`;
  if (ruinsBuilt.has(key)) return false;
  ruinsBuilt.add(key);
  const { x: X, y: Y, z: Z } = islandOf(name), R = ISLAND.r;
  const put = (x, y, z, t) => blocks.set(bkey(x, y, z), t);
  // ostrov: písečný kraj, travnatá (hliněná) plocha, pod ní skála do špičky
  for (let dx = -R; dx <= R; dx++) for (let dz = -R; dz <= R; dz++) {
    const d = Math.hypot(dx, dz);
    if (d > R) continue;
    put(X + dx, Y, Z + dz, d > R - 2.5 ? 'sand' : 'dirt');
    const depth = Math.floor((R - d) / 2.5);
    for (let k = 1; k <= depth; k++) put(X + dx, Y - k, Z + dz, k < 2 ? 'dirt' : 'cobble');
  }
  // zlatý palác uprostřed: podlaha z křemene, zlaté zdi s okny, brána na jih, střecha, čtyři věže, lucerny
  const H = 6;
  for (let dx = -H; dx <= H; dx++) for (let dz = -H; dz <= H; dz++) {
    put(X + dx, Y, Z + dz, (dx + dz) % 2 ? 'quartz_block' : 'polished_marble');
    const edge = Math.abs(dx) === H || Math.abs(dz) === H;
    for (let y = 1; y <= 5; y++) {
      if (!edge) continue;
      if (dz === H && Math.abs(dx) <= 1 && y <= 3) continue; // brána
      put(X + dx, Y + y, Z + dz, (y === 2 || y === 3) && (dx + dz) % 3 === 0 && !(Math.abs(dx) === H && Math.abs(dz) === H) ? 'glass' : 'gold_block');
    }
    put(X + dx, Y + 6, Z + dz, Math.abs(dx) === H || Math.abs(dz) === H ? 'gold_block' : 'quartz_block'); // střecha
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let y = 6; y <= 10; y++) put(X + sx * H, Y + y, Z + sz * H, y === 10 ? 'gold_block' : 'quartz_pillar'); // věže
  for (let y = 7; y <= 9; y++) put(X, Y + y, Z, y === 9 ? 'gold_block' : 'quartz_pillar'); // věžička uprostřed
  for (const [dx, dz] of [[-2, H + 1], [2, H + 1], [-H + 1, -H + 1], [H - 1, -H + 1], [-H + 1, H - 1], [H - 1, H - 1]]) put(X + dx, Y + 1, Z + dz, 'lantern');
  return true;
}
