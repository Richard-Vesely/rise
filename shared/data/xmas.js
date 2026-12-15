// Vánoční event (shared/sim/xmas.js): předměty, které padají z nebe do Štědrého dne. Jen data (nic se nespouští při načtení).
//   Vánoční zbroj (celá sada: pomalu se léčíš), Cukrový a Ledový meč (svítí v ruce jako světelné meče), lízátko a perník.
import { ARMOR_SETS, ARMOR_SLOTS, ITEMS } from './items.js';

ARMOR_SETS.xmas = { name: 'Vánoční', pts: [5, 10, 8, 5], bonus: 'pomalu se léčíš' };
const NAMES = ['Vánoční helma', 'Vánoční brnění', 'Vánoční kalhoty', 'Vánoční boty'], DUR = [1200, 1800, 1600, 1300];
ARMOR_SLOTS.forEach((sl, i) => { ITEMS[`xmas_${sl}`] = { name: NAMES[i], armor: { slot: i, pts: ARMOR_SETS.xmas.pts[i], set: 'xmas' }, tier: 'xmas', stack: 1, dur: DUR[i] }; });
ITEMS.candy_sword = { name: 'Cukrový meč', tool: 'sword', tier: 5, dmg: 15, dur: 3000, stack: 1, saber: 0xff3a4a };
ITEMS.ice_sword = { name: 'Ledový meč', tool: 'sword', tier: 5, dmg: 16, dur: 3000, stack: 1, saber: 0x9ae8ff };
ITEMS.candy_cane = { name: 'Lízátko hůlka', food: 10, stack: 64 };
ITEMS.gingerbread = { name: 'Perníček', food: 16, stack: 64 };

/** Co padá z nebe: [předmět, min, max, váha]. Zbroj a meče jsou vzácné. */
export const XMAS_GIFTS = [
  ['markorite', 2, 4, 18], ['gold_ingot', 3, 6, 18], ['candy_cane', 2, 4, 20], ['gingerbread', 1, 3, 20],
  ['fire_gem', 1, 2, 6], ['markapple', 1, 1, 5], ['shard', 2, 3, 3],
  ['xmas_helmet', 1, 1, 1.5], ['xmas_chestplate', 1, 1, 1.5], ['xmas_leggings', 1, 1, 1.5], ['xmas_boots', 1, 1, 1.5],
  ['candy_sword', 1, 1, 2], ['ice_sword', 1, 1, 2],
];
