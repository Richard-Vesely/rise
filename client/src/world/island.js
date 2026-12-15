// Ostrov v prohlížeči (místo: shared/world/islands.js, povolení: shared/net/islands-room.js).
// Na ostrov: batoh, brnění a druhá ruka se schovají (při ukládání se ukládají ty schované a místo, odkud jsi přišel),
// zapne se kreativní režim. /doma (nebo odlet z ostrova, nebo smrt): batoh se vrátí, kreativ se vypne a jsi zpátky.
// Z ostrova se tak nedá nic pronést. Bez vedlejších účinků při načtení.
import { NET } from '../../../shared/net/net.js';
import { ensureIsland, inIslands, islandOf, islandSpot } from '../../../shared/world/islands.js';
import { inv } from '../player/inventory.js';
import { creative, keys, player, setCreative } from '../player/player.js';
import { rebuildForest } from '../render/forest.js';
import { sparks } from '../render/particles.js';
import { updateEnvironment } from '../render/sky.js';
import { toast } from '../ui/hud.js';
import { armor, refreshUI } from '../ui/inventory-ui.js';

let isle = null; // { owner, home: [x, y, z], yaw, slots, armor, off, creative }
const copy = (s) => (s ? { ...s } : null);

function moveTo([x, y, z], yaw) {
  player.pos.set(x, y, z);
  player.vel.set(0, 0, 0);
  player.yaw = yaw;
  keys.clear();
  rebuildForest(x, z, true);
  updateEnvironment();
  sparks.emit(x, y + 1, z, [1, 0.85, 0.3], 30, 3, 2);
}

/** Přenese hráče na ostrov majitele (zpráva ['ostrov', x, y, z, majitel] nebo hra pro jednoho). */
export function enterIsland(owner) {
  if (!player.alive) return;
  if (!isle) {
    isle = { owner, home: player.pos.toArray(), yaw: player.yaw, slots: inv.slots.map(copy), armor: armor.map(copy), off: inv.off.map(copy), creative };
    inv.slots.fill(null); armor.fill(null); inv.off.fill(null);
  } else isle.owner = owner;
  moveTo(islandSpot(owner), Math.PI);
  setCreative(true, true);
  refreshUI();
  toast(`🏝 Ostrov hráče ${owner}: kreativní režim, zlatý palác. Domů: /doma (věci z ostrova zůstanou tady)`);
}

/** Zpátky domů: batoh, brnění a režim jako předtím. */
export function leaveIsland(silent = false) {
  if (!isle) { if (!silent) toast('Nejsi na ostrově'); return false; }
  const I = isle;
  isle = null;
  I.slots.forEach((s, i) => { inv.slots[i] = s; });
  I.armor.forEach((s, i) => { armor[i] = s; });
  I.off.forEach((s, i) => { inv.off[i] = s; });
  setCreative(I.creative, true);
  moveTo(I.home, I.yaw);
  refreshUI();
  if (!silent) toast('Jsi doma');
  return true;
}

/** Ukládání (client/src/game/save.js): na ostrově se ukládá schovaný batoh a místo, odkud jsi přišel. */
export function islandSave() {
  return isle ? { inv: isle.slots, armor: isle.armor, off: isle.off[0], pos: isle.home, creative: isle.creative, flying: false } : null;
}
export const onIsland = () => !!isle;

/** Příkazy v chatu u hráče (client/src/net/mp-ui.js). Vrací true, když to vyřídil sám (neposílat dál). */
export function islandCommand(text) {
  const cmd = text.trim().split(/\s+/)[0].toLowerCase();
  if (cmd === '/doma') { leaveIsland(); return true; }
  if (cmd === '/ostrov' && NET.mode === 'sp') { // hra pro jednoho: jen vlastní ostrov
    const arg = text.trim().split(/\s+/).slice(1).join(' ');
    if (arg && arg.toLowerCase() !== String(NET.name).toLowerCase()) { toast('Ve hře pro jednoho máš jen svůj ostrov'); return true; }
    ensureIsland(NET.name);
    enterIsland(NET.name);
    return true;
  }
  return false;
}

/** Každý snímek: kdo z ostrova odletí (nebo umře), je doma. */
export function updateIsland() {
  if (!isle) return;
  const p = player.pos, c = islandOf(isle.owner);
  if (!player.alive || !inIslands(p.x, p.y, p.z) || Math.hypot(p.x - c.x, p.z - c.z) > 80) leaveIsland(true);
}
