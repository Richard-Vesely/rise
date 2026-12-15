// Vánoční event: celý prosinec až do Štědrého dne (24. 12. včetně) padají z nebe dárky kolem každého hráče
// (asi jeden za 20 s, do 12 m od něj). Co padá: XMAS_GIFTS v shared/data/xmas.js (markorit, zlato, perníčky, vzácně
// vánoční zbroj a meče). Běží u toho, kdo drží svět (hra pro jednoho, hostitel, server) jako normální předměty na zemi.
// Ne ve vězení (Richardovo), ne v aréně (pvp svět). Bez vedlejších účinků při načtení.
import { ITEMS, XMAS_GIFTS } from '../data/index.js';
import { NET } from '../net/net.js';
import { inPrison } from '../world/prison.js';
import { inHell } from '../world/hell.js';
import { groundHeight } from '../world/voxels.js';
import { spawnGroundItem } from './ground-items.js';

export const XMAS = { every: 20, radius: 12, height: 26, off: false }; // off: vypnout (play-testy, ať dárky nepletou jiné kontroly)
/** Běží event? (1.–24. prosince podle času toho, kdo drží svět) */
export const xmasActive = (now = new Date()) => now.getMonth() === 11 && now.getDate() <= 24;

const total = XMAS_GIFTS.reduce((s, g) => s + g[3], 0);
/** Náhodný dárek podle vah: [předmět, počet]. */
export function pickGift(rnd = Math.random) {
  let r = rnd() * total;
  for (const [id, a, b, w] of XMAS_GIFTS) { if ((r -= w) <= 0) return [id, a + Math.floor(rnd() * (b - a + 1))]; }
  const [id, a] = XMAS_GIFTS[0];
  return [id, a];
}

const timers = new Map(); // hráč -> s do dalšího dárku
/** Každý krok simulace (z updateMobs). Vrací počet dárků, které právě začaly padat. */
export function updateXmas(dt, TG, now = new Date()) {
  if (XMAS.off || !xmasActive(now) || NET.pvp) return 0;
  let n = 0;
  for (const T of TG) {
    if (!T.alive || inPrison(T.pos.x, T.pos.y, T.pos.z)) continue;
    const key = T.pid ?? 'host';
    const t = (timers.get(key) ?? XMAS.every * (0.3 + Math.random() * 0.7)) - dt;
    if (t > 0) { timers.set(key, t); continue; }
    timers.set(key, XMAS.every * (0.7 + Math.random() * 0.6));
    const a = Math.random() * Math.PI * 2, r = 3 + Math.random() * (XMAS.radius - 3);
    const x = T.pos.x + Math.cos(a) * r, z = T.pos.z + Math.sin(a) * r;
    const floor = Math.max(groundHeight(x, z), T.pos.y - 3);
    const [id, cnt] = pickGift();
    if (!ITEMS[id]) continue;
    const y = inHell(T.pos.x, T.pos.y, T.pos.z) ? T.pos.y + 7 : floor + XMAS.height; // v pekle je strop
    spawnGroundItem(id, cnt, { x, y, z }, { x: 0, y: -2, z: 0 }, 0.5);
    n++;
  }
  return n;
}
