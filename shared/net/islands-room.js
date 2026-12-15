// Ostrovy u toho, kdo drží svět (hostitel v prohlížeči nebo server; místo: shared/world/islands.js).
// Příkazy v chatu (nerozesílají se): /ostrov = na svůj ostrov, /ostrov <jméno> = požádat majitele o povolení,
// /povolit <jméno> = majitel pustí žadatele (povolení platí do restartu). Hráč dostane ['ostrov', x, y, z, majitel]
// a prohlížeč ho tam přenese (client/src/world/island.js; /doma řeší prohlížeč sám).
// Kreativní změny světa od hráče bez povolení kreativního režimu projdou jen na ostrově, kam smí (islandOpsOk).
import { ensureIsland, islandOf, onIslandOf } from '../world/islands.js';

const plain = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase();
const guests = new Map(); // majitel (plain) -> Set hostů (plain), kteří smí na jeho ostrov
const asks = new Map(); // majitel (plain) -> Set žadatelů (plain)
const allowed = (owner, who) => plain(owner) === plain(who) || !!guests.get(plain(owner))?.has(plain(who));

/**
 * Příkaz ostrova v chatu. Vrací true, když to byl příkaz (nerozesílat).
 * @param {string} pid kdo píše ('host' = hostitel v prohlížeči)
 * @param {string} name jeho jméno
 * @param {string} text
 * @param {{ players: { pid: string, name: string }[], reply: (pid: string, text: string) => void, send: (pid: string, msg: unknown[]) => void }} ctx
 */
export function islandChat(pid, name, text, ctx) {
  const [cmd, ...rest] = text.trim().split(/\s+/), arg = rest.join(' ');
  const c = plain(cmd);
  if (c !== '/ostrov' && c !== '/povolit') return false;
  const go = (owner) => { ensureIsland(owner); const p = islandOf(owner); ctx.send(pid, ['ostrov', p.x, p.y, p.z, owner]); };
  if (c === '/ostrov') {
    if (!arg || plain(arg) === plain(name)) { go(name); return true; }
    const owner = ctx.players.find((P) => plain(P.name) === plain(arg));
    if (!owner) { ctx.reply(pid, `Hráč „${arg}“ tu teď není. Na cizí ostrov je potřeba povolení majitele.`); return true; }
    if (allowed(owner.name, name)) { go(owner.name); return true; }
    const set = asks.get(plain(owner.name)) ?? new Set();
    set.add(plain(name));
    asks.set(plain(owner.name), set);
    ctx.reply(owner.pid, `${name} chce na tvůj ostrov. Pustíš ho? Napiš /povolit ${name}`);
    ctx.reply(pid, `Čekáš na povolení od ${owner.name}.`);
    return true;
  }
  // /povolit <jméno>
  const who = ctx.players.find((P) => plain(P.name) === plain(arg));
  if (!arg) { ctx.reply(pid, 'Napiš /povolit a jméno hráče, který chce na tvůj ostrov.'); return true; }
  const g = guests.get(plain(name)) ?? new Set();
  g.add(plain(arg));
  guests.set(plain(name), g);
  asks.get(plain(name))?.delete(plain(arg));
  ctx.reply(pid, `${arg} smí na tvůj ostrov.`);
  if (who) { ctx.reply(who.pid, `${name} tě pustil(a) na svůj ostrov.`); ensureIsland(name); const p = islandOf(name); ctx.send(who.pid, ['ostrov', p.x, p.y, p.z, name]); }
  return true;
}

/** Smí hráč name dělat kreativní změny na místě (x, y, z)? (jen na svém ostrově nebo tam, kam ho pustili) */
function okAt(name, x, y, z) {
  if (onIslandOf(name, x, y, z)) return true;
  for (const [owner, set] of guests) if (set.has(plain(name)) && onIslandOf(owner, x, y, z)) return true;
  return false;
}
/** Jsou všechny kreativní změny na ostrově, kam hráč name smí? */
export function islandOpsOk(name, ops) {
  for (const o of ops) {
    if (!Array.isArray(o)) continue;
    if (o[0] === 'm' && (o[1] === 'blocks' || o[1] === 'blockMeta')) { const [x, y, z] = String(o[2]).split(',').map(Number); if (!okAt(name, x, y, z)) return false; }
    else if (o[0] === 'v') { if (!okAt(name, +o[1], +o[2], +o[3])) return false; }
    else if (o[0] === 'g') { const p = o[4]; if (!Array.isArray(p) && !(p && typeof p === 'object')) return false; const [x, y, z] = Array.isArray(p) ? p : [p.x, p.y, p.z]; if (!okAt(name, +x, +y, +z)) return false; }
    else if (o[0] !== 'gx') return false; // jiné kreativní změny mimo běžnou hru ne
  }
  return true;
}
/** Pro testy: zapomenout povolení. */
export const resetIslands = () => { guests.clear(); asks.clear(); };
