// Vánoční event v prohlížeči (pravidla: shared/sim/xmas.js): při začátku hry hláška a za dárky padajícími z nebe
// třpytivá zlato-červená stopa. Bez vedlejších účinků při načtení (volá se každý snímek z player/interaction.js).
import { groundItems } from '../../../shared/sim/ground-items.js';
import { xmasActive } from '../../../shared/sim/xmas.js';
import { sparks } from '../render/particles.js';
import { toast } from '../ui/hud.js';

let told = false, checkT = 0, on = false;
export function updateXmasFx(dt) {
  if ((checkT -= dt) <= 0) { checkT = 30; on = xmasActive(); }
  if (!on) return;
  if (!told) { told = true; toast('🎄 Vánoční event: do Štědrého dne padají z nebe dárky! Markorit, zlato, perníčky a vzácně vánoční zbroj a meče.'); }
  for (const it of groundItems) if (it.vel.y < -4 && Math.random() < 0.5) sparks.emit(it.pos.x, it.pos.y + 0.3, it.pos.z, Math.random() < 0.5 ? [1, 0.85, 0.3] : [1, 0.3, 0.3], 1, 0.4, 0.2);
}
