# Říše: what the game can do (feature list)

The full list of features in *Říše* (repo *rise*, formerly *louka*), as of Marek's version `2778d1b` (17.10.2026), plus the v2 server.
Each section ends with *Kód:* = where it lives in the code (rules in `shared/`, the browser in `client/src/`).
It is for AI helpers and kids: read it to know what already exists before adding something, and use it as the
checklist that nothing got lost when the code moves around. Czech names are what players see in the game.

When you add or change a feature, update this file in the same pull request.

---

## 1. Start and menu
- **Main menu "ŘÍŠE"**, made simple for kids, top to bottom: the login line (not logged in: *Tvoje jméno* field;
  logged in on the club server: *Hraješ jako **Ája** · Změnit hráče*), the **world buttons** of the club server, then
  **Hrát sám**, then small links **Nastavení · Další možnosti**. No technical words on the main page. Big buttons, works
  on a phone in portrait and landscape.
- **World buttons** (e.g. *Hlavní svět*, *Kreativní svět*): the list comes from the club server (`GET /worlds`), so a new
  world appears by itself. Each button: the big name, players n/max (full worlds are disabled; counts refresh every 15 s)
  and one line about the world: survival *Přežij a stav spolu s ostatními z kroužku*, creative *Stav bez omezení, všechno
  máš hned*. While loading: *Načítám světy…*; when the server can't be reached: *Svět teď není dostupný, zkus to za chvíli
  nebo hraj sám.* (everything else still works). The club server is the page's own server (game served by `npm start`),
  a `?server=<address>` link, or the build's `VITE_SERVER_URL`; without one there are no world buttons.
- **Hrát sám** (*Jen ty, svět se uloží v tomhle prohlížeči*): single player, world saved in the browser.
- **Heslo kroužku (řekne ti ho Richard)**: the first click on a world asks for the club password once (only if the
  server has one) and remembers it per server address (`rise-heslo`). A wrong password: *Špatné heslo. Zkus to znovu.*,
  the stored one is forgotten and the menu asks again. The last chosen world is highlighted; a `?world=<id>` link
  highlights and focuses one (Enter joins).
- **Player login on the club server** (*Kdo hraje?*): the first time on a device, the name (prefilled) and a **PIN
  (4 číslice)** the kid makes up: *Zapamatuj si ho, s ním se dostaneš ke svému batohu i na jiném počítači.* A new name
  creates the player, a known name needs its PIN. Then the browser remembers the login and never asks again;
  *Změnit hráče* forgets it. Messages: wrong PIN or name taken (*Špatný PIN, nebo jméno „Ája“ už má někdo jiný…*, with
  the tries left), too many tries (*Moc špatných pokusů. Počkej 1 min…*), a bad name (2–16 characters, not *Hráč*).
  The **backpack, armor, position and health are kept on the server** per player and world, so they come back on any
  computer. Logging in somewhere else closes the older game with *Přihlásil ses jinde.* An old backpack saved in this
  browser before profiles is taken over once.
- **Další možnosti**: **Vytvořit hru na svém počítači** (*Kamarádi se připojí kódem, který uvidíš. Nech hru
  otevřenou.*; the host in the browser): option *Povolit kamarádům kreativní režim*; you get a code like `LOUKA-7K2F`
  (the same code next time). Max 6 players. **Připojit se ke kamarádovi kódem**: type the friend's code (just the 4
  characters is enough).
- After leaving a multiplayer game the menu shows why (e.g. *Spojení se přerušilo. Zkus se připojit znovu.*).
- **Club server update while playing:** the server warns in the chat (*Server se aktualizuje na novou verzi hry. Za chvíli
  tě připojím zpátky.*), saves the backpack, and the game shows *Nová verze hry · server se restartuje…*; as soon as the
  new server runs, the page reloads in the new version and joins the same world again by itself.
- **Nastavení**: graphics quality (auto by graphics card/low/medium/high), controls (auto/touch/mouse), touch button size, mouse sensitivity,
  and the sound sliders **Hlasitost** (80 %), **Zvuky** (100 %) and **Hudba** (60 %); they apply at once (a short click plays at the new volume).
- **Můj oblek** (link in the main menu, **O** or the *Oblek* button under the armor slots in the backpack): pick a futuristic suit
  with a live 3D preview on a holographic stand (drag to turn it; the model walks and swings to show off). Suits:
  *Průzkumník* (backpack with a blinking antenna), *Inženýr* (headlamp, glowing power cell, tool belt), *Pilot* (big
  visor, jet pack), *Strážce* (heavy shoulder plates, a cape that flutters), *Vědec* (lab coat whose flaps swing,
  a hologram next to the head), *Stínový* (dark hood, torn cape) and *Nebeský* (white and gold, halo, small jets).
  Then **Barva obleku** (12), **Světla** (only the game's glow colours: azurová, jantarová, zelená, purpurová),
  **Hledí** (5 tinted visors) and **Znak na hrudi** (8 emblems, glowing in the light colour). *Náhodně*, *Zrušit*,
  *Hotovo* (Enter / Esc work too). Every new name starts in its own colour. The suit is saved in the browser per
  player name (`rise-obleky`) and, on the club server, in the player's profile, so it comes back on any computer.
  In the game a toast says *Nový oblek je na tobě!*
- **Heroes in the Hytale style** (graphic update): three more choices in *Můj oblek* without a helmet: *Mág* (long robe with gold
  ornaments, a glowing gem, wild hair), *Rytíř* (mail shirt, tabard, metal pauldrons, short cape) and *Hraničář* (leather vest,
  hood on the back, quiver, scarf). They have a pixel face with blinking eyes, ears and a haircut; the picker then offers *Vlasy*
  (5 colours), *Pleť* (8 tones) and *Oči a drahokam* (the 4 light colours). The same costume slots are reused (visor = hair,
  emblem = skin), so saves and the pose text `lk` stay the same. A helmet hides the hair. Code: `heroHead`, `HAIR` and
  `SUIT_EXTRAS` in `client/src/render/character.js`.
- **Intro screen** on the very first start; **Návod** (H) is a long in-game help text that explains every system.
- **Tips** (*Rada*, 14 steps) guide a new player: chop a tree, craft, build, find shards, wake the shrine…

*Kód:* `index.html` (menu, Návod text), `client/src/menu/menu.js`, `client/src/menu/settings.js`, costume picker `client/src/menu/costume.js` (data and checks `shared/data/costumes.js`), tips in `client/src/ui/hud.js`.

## 2. World
- **Oceans** (only in worlds created with this version; the save keeps `oceans: true`, old worlds keep their terrain): more than
  520 m from the home shrine there are big seas (slow waves about 1.5 km long) with sandy beaches, a sea floor about 9 m deep and
  islands. The sea surface uses the pond water (ripples, sky reflection, colour by depth, foam at the shore); you can swim and dive
  in it. No grass, trees, boulders or animals in the sea or on the beach. Code: `oceanK`, `beachK`, `WORLD_GEN` in
  `shared/world/terrain.js` and their GLSL twins (uniform `uOceans`) in `client/src/render/glsl.js`, the surface `client/src/render/ocean.js`.
- **Endless terrain** with smooth hills and a **voxel underground** (1 m blocks down to bedrock at y = −48).
  The world is the same for everyone (no seed): it is computed from coordinates.
- **Biomes** (name shown next to the clock): meadow and forest, cherry grove, jungle, savanna, desert, tundra,
  mushroom forest, volcano (lava in the crater hurts).
  Biome borders meander into bays and peninsulas. Warm, dry regions are more common, with broader deserts and
  rolling dunes of varying height. Climate regions are compressed 12×, with a 35 m starting meadow and a smooth
  45 m transition: desert, jungle and cherry forest start roughly 60 m from spawn, tundra about 85 m away.
  The Mark dimension stays unchanged.
  This changes generated terrain in existing worlds too; player-built blocks keep their saved positions.
- **Trees** per biome (oak, spruce, cherry with rose-pink blossom, jungle, snowy spruce, acacia, dead tree/bush, cactus, giant mushroom)
  and **boulders** (16 % with iron).
- **Grass** you can cut (fiber, seeds, berries, potatoes, rice near water, flowers); it grows back in ~2 minutes.
- **Ponds** with water (fishing, slows vehicles), fireflies at night.
- **Lakes** (*jezera*): rare big lakes, 100–240 m across and 6–8 m deep, in about 4 of 10 squares of 1 × 1 km, never closer
  than 500 m to the home shrine (where the club builds), never in the Mark dimension or by a volcano. The land around a
  lake levels out to a flat shore with reeds and stones; the bottom is flat from 0.7 of the radius. No trees, boulders,
  structures, grass or animals spawn in a lake. Fishing, the wet shore, frogs and water sounds work like at ponds.
  The lake nearest to the shrine is at about (−420, −520). Console: `game.toLake()` (shore of the nearest lake), `game.nearestLake(x, z)`.
- **Swimming**: in deep water (chest under the surface) you float up until your head is above water; Space swims up,
  Shift dives, you move a bit slower, and Space at the shore climbs out.
- **Wind** (*vítr*): one wind for everyone, from the day number and the time of day (`windAt` in `shared/sim/weather.js`):
  each quarter of the day it blows from its own side with its own strength, turns smoothly between them, gusts, and
  blows harder in rain and storms. Grass, tree crowns, reeds and smoke bend with it, and sailboats sail by it.
- **Underground**: caves (tunnels and domes), rock layers (stone, granite, marble, basalt, sandstone, obsidian),
  ores in nests: coal, iron, copper, gold, quartz, crystal, markorite (Mark dimension only).
  No digging within 10.5 m of a shrine.
  - **Look**: 128 px textures made by code (64 px on *nízká*), one layer per block type in a texture array (no colour
    bleeding at a distance): natural rock with chipped ledges and thin cracks in a cool grey, dirt with pebbles, every
    ore on the same stone as plain stone, with big, dense grains so an ore block reads from afar. Each pixel also has relief (normal map, softer with distance, *střední* and
    *vysoká*), roughness, metal and glow: gold, copper and iron nuggets shine like metal and glint; **crystal and
    markorite glow only in their shards**, pulse gently and sparkle, and **light the cave walls around them** (cyan or
    violet, up to ~3 blocks). Block edges are slightly darker so every block reads, also in caves.
- **Day and night**: a day is 8 minutes, nights run twice as fast. Sun, moon, stars, fog.
- **Light shards** (*Úlomky světla*): glowing crystals with a light beam, scattered far apart. Walk into one to collect it.
- **Shrine** (*Svatyně*) at the start. Bring **3 shards** and right-click the portal to wake it (*Svatyně se probudila!*).
  The portal leads to the **Mark dimension** (*Markova dimenze*): purple sky, markwood, markorite, markomen, golems.
- **Země draka**: a second, always-open amber portal 16 m east of the home shrine. It leads to a rocky western
  dimension (x < −20000, return portal at −40000, 0), with warm fog and a torch-marked path to a large basalt cave
  72 m north of the return portal. Walk through the return portal to go home; dying here revives you by that portal.
  The original Mark portal still works independently. The cave uses ordinary saved blocks; no new save format.
  Code: `shared/world/dragon-land.js`, `dragon-den.js`, terrain + GLSL twin, `client/src/world/dragon-portal.js`, `shrine.js`.
- **Structures** with chests and loot: ruins, Markoman fortress, watchtower, abandoned camp, dungeon (underground,
  with a spawner), desert pyramid, jungle temple, igloo, cherry pavilion, savanna hut, mushroom house, obsidian altar.
  The compass shows the nearest unexplored one.

- **Graphics look „Jasná budoucnost“** (`client/src/render/look.js`): realistic light on clean, softly stylised shapes;
  lush nature; only technology glows in saturated colours. Fixed light colours: cyan = electricity and tech, warm
  white/amber = fire, magenta/violet = Mark dimension, green = OK status lights. Nothing in the playable area is pure
  black (nights and caves are dark but readable). All look numbers can be tuned live in the console (`game.LK`).
  - **Grafika Automaticky** picks the tier from the graphics card (`client/src/game/gpu.js`): separate card → *vysoká*,
    integrated (Intel, AMD Radeon Graphics, Apple) → *střední*, software WebGL (CI) or touch device → *nízká*.
    The Settings window shows what Automaticky chose. On a **weak integrated GPU** (plain Intel UHD/HD Graphics, not
    Iris Xe or Arc; `gpuWeak`) *střední* is trimmed so it stays smooth: about 45 % fewer grass blades with 3 segments,
    leaf clusters only up to 25 m and detailed crowns up to 30 m, fewer rain drops and particles, and dynamic
    resolution may go down to 55 %.
  - **Day and night**: golden hour with long warm shadows, a **sunset** with an orange-to-pink horizon and violet sky
    (about 17:00–19:30), stars only after dusk, a moon that lights the land in cool blue and casts shadows, fireflies
    that pulse gently. Sky light fills shadows (about a third of the sun) so shadows are never black.
  - **Weather** (`shared/sim/weather.js` decides it from the day number and time, so every player sees the same sky;
    nothing is sent or saved): rain with streaks and splashes, wet darker ground and **puddles** that reflect a muted sky
    (wet grey, not white patches) and ripple, grey overcast sky and thicker air, **thunderstorms** with lightning bolts, a flash and thunder delayed by
    distance, and **foggy mornings** in valleys. Day 1 of a new world is always clear. Messages: *Začíná pršet*,
    *Blíží se bouřka – schovej se!*, *Přestalo pršet*. Rain noise and drops are synthesised (`render/weather.js`).
    Console: `game.setWeather({ rain: 1, storm: 1 })` (this browser only), `game.setWeather(null)` back to the rules.
  - **Fire light** (torches, campfires, lanterns) is warm white (~3000 K) and flickers 2–3× a second; green grass stays
    green under it. Campfires and torches give off **embers and thin smoke** that the wind carries. Electric lamps light
    cool white. Glowing mushrooms light cyan, spawners violet.
  - **Wind**: one shared wind (`U.wind`) bends grass, sways tree crowns and reeds, slants rain and carries smoke; gusts
    roll across the land as waves and get stronger in rain and storms.
  - **Trees**: smooth crowns, **leaf clusters** around crowns near the player (střední/vysoká), light through the crown
    edge against the sun, pines and spruces in drooping branch tiers, bark relief and darker trunk feet.
    **Grass** has yellow-green patches and ~5 % small yellow, white and violet flowers.
  - **Ponds**: turquoise at the shore, deep teal in the middle, reflect more sky at grazing angles, small sun
    **sparkles** instead of one glare spot, broken foam only where ripples meet the shore, an uneven edge, **reeds,
    cattails and stones** along the real shoreline and a band of dark wet soil. Rain ripples the surface.
    **Under water** the view turns short and blue-green.
  - **Caves**: cool blue-grey cave air against warm torch light, every block edge is darkened so blocks always read,
    **crystal and markorite ore light the stone around them**, dust drifts in torchlight, and the eyes adapt
    (brighter after a moment underground).
  - **Mark dimension**: darker violet sky, violet fog, a large cyan-and-magenta **aurora**, nights tinted violet instead
    of blue, and slow floating motes of light. The tundra gets a green aurora at night.
  - **Light-shard beams** are a landmark: brighter by day so they stay visible against the sky; by day beams fade out
    beyond ~250 m (no wall of lines on the horizon; the compass still shows shards), at night all of them shine.
  - **Powered cables** show their metal (copper, gold) and carry **cyan pulses**; faster pulses = more power used.
  - **Grafika: střední / vysoká** draw through a post-processing chain (`client/src/render/post.js`, `postprocessing`
    + `n8ao`): HDR; sun/moon **shadows** (`shadows.js`: one map that follows the player, 15–30 updates per second
    (15 on integrated graphics with *střední*); near trees cast shadows through invisible copies; caves without a hole
    from the surface are left out of the shadow map); **height fog coloured by the sky** in the view direction (bluer away
    from the sun, warmer toward it) plus a distant lighter mountain ridge; **bloom** on lights, lava, crystals and neon;
    AgX tone mapping with hue protection (no orange-to-red shift), cool shadows and warm highlights, moonlit blue
    nights; **eye adaptation** (up to +0.8 EV at night, +1.2 EV in caves, over ~1.5 s); **clouds** lit by the sun with
    pink undersides at sunset; **normal maps** on blocks and cave walls.
    - *vysoká*: MSAA 2×, sun **shafts** (16 steps, only when looking toward the sun), 2048 px shadows and **ambient
      occlusion** (N8AO, half resolution) on a separate graphics card; 1024 px shadows and no AO on integrated graphics.
    - *střední* (the club laptops): 1024 px shadows, no AO or shafts, FXAA instead of MSAA.
    - **Dynamic resolution** drops to 60–70 % (55 % on a weak integrated GPU) when a frame takes over ~18 ms and comes back when there is headroom.
      With a window open (backpack, computer, guide, *Můj oblek*) the world behind it renders at half resolution without AO.
  - **Grafika: nízká** stays as cheap as before (no composer, no shadows, ACES); it still gets the warm-white fire light,
    wind, weather, dusk sky, simple water, reeds, embers, cave edges and ore light. CI renders with it.
  - **Smoothness** (no stutters): sky reflections are redrawn into the same buffers (every ~15 s, more often at dusk and
    dawn), the forest uploads only the trees it uses, block changes from the rules (a torch falls, a ruin appears) and
    from other players are merged into one rebuild per frame (other players: at most 5× a second; your own building shows
    at once), a growing crop or food on a table rebuilds only that one model, and the HUD writes to the page only what changed.
    Measure: `npm run perf` (`tests/playtest/perf.mjs`: frame times while flying and building; `PERF_GPU=1` uses the real
    graphics card, `PERF_CPU=4` slows the processor like a weak laptop; headless numbers are only indicative).
  - Screenshots for comparing graphics: `node tests/playtest/shots.mjs dist <out> [--quality low|medium|high|auto]
    [--perf] [--views all] [--jpeg] [--size WxH] [--timeout s] [--skipdraw]` (fixed views at 1600×900, `--views all` adds golden hour, night, rain, dawn fog and the
    Mark dimension; `--perf` writes ms per frame).

*Kód:* terrain and biomes `shared/world/terrain.js` (+ GLSL twin `client/src/render/glsl.js`), underground `shared/world/voxels.js`, trees/rocks/shards/ponds `shared/world/nature.js`, structures and loot `shared/world/structures.js`, day clock `shared/sim/day.js`; drawing in `client/src/render/` (`ground`, `grass`, `forest`, `shards`, `vox-mesh` + underground textures `vox-tex`, `sky`, `daylight`; look `look.js`, post-processing `post.js`, shadows `shadows.js`, clouds and distant ridge `clouds.js`, water `water.js`, light shader bits `light-glsl.js`, weather `weather.js`, embers/smoke/dust `ambient-fx.js`), shrine and portal `client/src/world/shrine.js`.

## 3. Player
- **Survival**: health ❤️, hunger 🍗 (drops faster when running), armor 🛡. Starving hurts; full stomach heals.
  Death: *Padl jsi…*, you respawn at the shrine.
- **Creative mode** (C): fly (double-tap Space), instant breaking, all items. In multiplayer only if the host allows.
- **Movement**: walk, run (Shift), jump, step up blocks and stairs, sit on chairs.
- **Armor**: helmet, chestplate, leggings, boots in iron, crystal, markorite; special sets:
  *Stínové* (shadow: faster, shadow-eaters ignore you) and *Nebeské* (sky: double jump, slow fall, healing; chests only).
  Armor **wears out** too: every mob hit takes 1 point (1 per 20 damage) from each worn piece (iron 165/240/225/195,
  crystal and markorite more); a broken piece falls off with a snap and *Železná helma se rozbila!*.
- **Getting hurt**: the camera tilts away from the hit, the screen edge flashes red and the heart bar blinks.
- **View bobbing**: the camera dips and sways a little with every step (not while flying).
- **Mark apple** (*Markojablko*) lets you fly for 10 s.
- **Your character** is a kid in a futuristic suit (see *Můj oblek*): bevelled parts that catch the light, fabric,
  painted shell, metal plates, a reflective visor with glowing eyes behind it (they blink), glowing strips in the
  light colour that stand out at night, an emblem on the chest and a soft shadow under the feet. **Armor shows on
  the model** as plates on the helmet, chest, shoulders, thighs and boots: iron is steel, crystal is icy with glowing
  cyan cracks, markorite is violet metal with a purple glow, *Stínové* is dark with magenta seams, *Nebeské* is white
  enamel with gold trim. Putting on a piece clicks. White and light suits are never pure white, so they don't glare
  or blur into a glow in the sun with Grafika střední/vysoká.
- **Animations** (procedural, also on other players): walk and run (longer stride, leaning forward, knees bend),
  idle breathing and looking around now and then, the head follows where you look (the body turns after 75°),
  swings that depend on the tool (pick and axe chop, sword sweeps, shovel scoops, hand and blocks punch), eating
  (hand to the mouth, crumbs fly), flying (legs back, jets glow and spark), sitting, a short squash when landing,
  red flash when hurt; capes, coat flaps and the halo move on their own. Sneaking is supported by the model (pose
  `sn`) but has no key yet.
- **First-person hand**: a gloved suit sleeve (your colours, glowing cuff) holds the item. It sways with your steps,
  lags a little behind fast turns, dips and comes back up when you switch items, jolts when you get hurt, and swings
  with the same tool arcs.
- **V** (touch: *Pohled*) switches the view: *Pohled z první osoby*, *Pohled zezadu*, *Pohled zepředu* (in a vehicle V
  still switches the car camera). The camera stops in front of walls (with a wall right behind you the head hides so it
  doesn't block the view); aiming still works from the eyes.

*Kód:* movement, flying, creative `client/src/player/player.js`, health and hunger `client/src/player/survival.js`, armor data `shared/data/items.js`, armor slots `client/src/ui/inventory-ui.js`; character model, armor plates and animation `client/src/render/character.js` (one skinned mesh per material, joints are bones), first-person hand `client/src/render/held-item.js`, own body and third-person view `client/src/net/avatars.js`.

## 4. Mining, building, items
- **Mining** with hold-to-break and tool tiers: wood → stone → iron → crystal → markorite.
  Axe, pickaxe, shovel, sword (and hoe). Some ores need a better pickaxe (*Potřebuješ…*).
  - **Drops pop out** like in Minecraft: what you mine (blocks, underground, trees, rocks, grass, crops) jumps out of
    where it was as a small item with a little random hop; after 0.5 s the magnet pulls it in (see *Drop items*). Breaking a
    chest, furnace, campfire, stove, generator or table drops everything inside on the ground (tool wear kept).
    **In creative mode mined blocks drop nothing** (the contents of a chest still do).
  - **Speed** (Minecraft formula): time = hardness ÷ tool speed (hand 1, wood 2, stone 4, iron 6, crystal 8, markorite 10,
    only with the right tool for the material); 3× slower with your head under water, 2.5× slower while jumping; a sword
    cuts grass faster. A short 0.3 s pause before the next block.
  - **Cracks**: 10 crack stages grow over the block (stairs and slabs only on their shape; on the smooth ground surface as a
    decal that follows the slope). Trees, rocks and cars show a cyan progress ring instead.
  - **Chips per material**: every 0.2 s crumbs in the block's own colours fly from the hit point (with the material's hit
    sound, see *Sound*); breaking throws 64 chips (40 on *střední*, 16 on *nízká*) that fall, bounce once and fade.
- **Tool durability** (*Odolnost*): wood 59, stone 131, iron 250, crystal 900, markorite 2000 uses; hoe 131, fishing rod 64.
  A mined block costs 1, the wrong job costs 2 (sword on blocks, pickaxe on wood…), instant blocks cost nothing; a mob hit
  costs a sword 1 and other tools 2; tilling 1, a caught fish 1. A coloured bar (green → yellow → red) shows under the icon of a
  worn tool; at 10 % the hotbar slot pulses red and *Krumpáč se brzy rozbije* warns once. At 0 the tool breaks: snap
  sound, shards from the hand, the hand dips and comes back empty, *Železný krumpáč se rozbil!*. **No wear in creative.**
  Wear is kept in saves, chests, the server backpack and dropped items (old saves load as new tools).
- **Repair** (*Oprava*) in any crafting grid: two worn tools of the same kind → one with both durabilities + 5 %;
  or a worn tool + 1–4 cells of its material (any planks, stone, iron ingot, light shard, markorite; essence for the shadow
  set) → +25 % per cell. Armor too. The output glows cyan, *🔧 Oprava…* shows the result and an anvil sound plays.
- **Tooltips** of tools also show the attack speed (*⏱ 1,7 úderů/s*), what a pickaxe can mine, the crit hint,
  *Odolnost 187 / 250* (red under 10 %), how to repair.
- **Inventory** (*Batoh*, E): 9-slot hotbar + 27 slots, drag, split (right-click: take half, put one; with a different
  item it swaps like a left click), Shift-move, throw out of the window (left = all, right = one). Glassy futuristic look: slots glow on hover, rarity-tinted edges, the window is only as wide
  as the backpack; UI sounds for take, put, gather, spread, sort, open and close. Minecraft tricks:
  - **Drag with an item** over several slots: left splits the stack evenly, right puts one in each; swept slots glow and
    show the count they will get, the cursor shows what is left. Dragging over one slot is an ordinary click.
  - **Double-click** gathers the same items onto the cursor (partial stacks first, at most one full stack);
    **Shift + double-click** moves every stack of that item to the other side (chest ↔ backpack, hotbar ↔ backpack).
  - **Shift + drag** shift-moves every slot you sweep; **1–9 over a slot** swaps it with that hotbar slot (from a machine
    output it only takes); **Q over a slot** drops one, **Ctrl+Q** the stack; **wheel** over a stack moves one item to
    the other side (down) or pulls one back (up).
  - **Seřadit** (sort) merges and orders the backpack (hotbar stays) or a chest: tools, weapons, armor, food, blocks,
    materials, tech.
  - **Crafting**: hovering a recipe in the book previews it in the grid; a ready result glows (*Shift + klik = vyrob
    vše*); Shift-click on the result crafts everything; **Space** crafts the last recipe again into the backpack
    (Shift + Space as many as possible).
  - **Creative**: middle-click on a slot takes a full stack, middle-drag puts a full stack into every empty slot swept.
  - **Rich tooltips** (Czech): name coloured by rarity (white, yellow, cyan, purple), kind and tier, a short description,
    chips for attack, mining speed, armor, food, health and flying, durability (when an item has it), fuel time, what it
    smelts into, in how many recipes it is used; **F3 + H** adds the item id.
  - Clicking a tool onto the same kind of tool swaps them (tools don't stack).
  - Nothing is lost with a full backpack: closing the window, refilling the campfire or returning the grid drops the rest
    on the ground (*Batoh je plný*).
- **Hotbar**: a glowing ring slides to the selected slot, slot numbers 1–9, an icon pops when its slot gains items, the
  item name fades in above the hotbar for 2 s, worn tools pulse red (≤ 10 % durability).
- **Pick block** (middle mouse button in the world): takes what you aim at into your hand from the backpack (in creative
  a full stack even if you don't have it); otherwise *V batohu nemáš: …*.
- **Drop items** (Q one, Ctrl+Q whole stack; G and Shift+G still work): they lie on the ground, anyone can pick them up;
  they vanish after 5 min. Identical items lying together merge into one stack (decided by whoever holds the world).
  Lying items bob and spin with a soft shadow and show 1–5 models by count (1, 2–16, 17–32, 33–48, 49+). Within 2.4 m an
  item slides toward you (magnet), flies into you shrinking and plays a short high *plip* (also from a hole one block
  deeper than your feet). Like Minecraft: an item you throw can be picked up after **2 s**, a mined block after **0.5 s**;
  in a pond or lake an item dips, **floats up and bobs on the surface**; in the **lava** of a volcano crater it **burns**
  with sparks, smoke and a hiss (whoever holds the world decides); a block placed on an item pushes it up on top.
  A dropped tool keeps its wear (also with Q over a slot), and the save keeps wear and how long items have lain there.
- **Building**: ~115 block types: planks of 5 woods, stones and polished stones, bricks, tiles, glass and panes,
  sandstone, snow, obsidian, mushroom blocks, roof tiles, concrete in 8 colours (from flower dyes), copper,
  gold, steel, quartz, lanterns, torches, and futuristic blocks: **Technický panel** (graphite metal panels with
  screws and vents, 4 from steel plates), **Bílý panel** (quartz + plastic) and **neons** that glow and light their
  surroundings in their colour (they keep shadow-eaters away like torches): **Tyrkysový neon** (glass + shard),
  **Jantarový neon** (glass + torch), **Fialový neon** (glass + raw markorite).
  **Stairs and slabs** (two slabs make a full block), bars, railings, rotation from where you look. Pillar jumping
  (place under your feet).
- **Torches** (*Pochodeň*, coal or charcoal + stick = 8, fibre + stick = 4; works in the backpack grid) work like
  Minecraft's: clicking the top of a block stands a torch on it, clicking a side hangs it on the wall, its base at the
  wall and leaning away from it by 22.5°. Never on the ceiling: clicking the bottom of a block (or any spot where a torch
  can't go) tries the next direction you look along (a wall in front, else the floor); if nothing holds it:
  *Pochodeň potřebuje pevný blok pod sebou nebo vedle sebe* (under pond water: *Pod vodou pochodeň nehoří*). Torches
  stand on full blocks, glass, upper slabs, panes, bars and railings, the furnace and the ground; walls must be a full
  block face (not slabs, stairs, chests or machines). When the block holding a torch goes away (mined, dug out, removed by
  another player), the torch **pops off and drops as an item** (decided by whoever holds the world). No collision, it breaks
  instantly with anything, and its thin hit box lets you mine the wall behind it. Bright warm light that flickers, a
  teardrop flame with a glowing head, embers and thin smoke. **Fire light is baked into the cave walls** (torches,
  lanterns and campfires; up to 13 blocks, fading with distance, rock between the flame and a wall stops it,
  gently flickering), so a cave with 30+ torches is fully lit with no extra cost per frame; only the nearest few fires
  get real-time lights (3 / 4 / 6 by Grafika), and every torch has a soft warm halo around its flame (it fades out up
  close, where the real light is), so walls built from blocks glow around far torches too. Old saves: a torch from
  before learns once whether it stands or hangs on the wall next to it. Not in the game, so not done: water flow and
  lava (they would wash a torch away), melting snow and ice, falling sand.
- **Block materials**: every block family has its own physical material (`client/src/render/materials.js`): stone is
  rough, polished stone and marble are glossy, metal blocks reflect the sky, glass is clear but keeps its reflections,
  bricks have recessed mortar, planks grooves and nails, metal blocks seams, rivets and brushed streaks. On *střední*
  and *vysoká* each texture also gets a normal map and a roughness/metal/cavity map (made once, only for blocks that
  are actually built); *nízká* keeps flat textures. Block edges are slightly darker so every block's outline reads.
- **Icons**: building blocks and machines have **3D icons** rendered from their real model and material (metal shines,
  machine strips glow); they are drawn in the background right after the start. Items keep their pixel-art icons.
- **Crafting**: 2×2 in the inventory, 3×3 at the **workbench** (*Pracovní stůl*), advanced recipes at the
  **workshop** (*Dílna*). ~260 recipes in 12 categories with a recipe book and "only what I can make".
  A **search box** (🔍 *Hledat…*) above the book filters it by item name (accents optional, so *zelezo* finds *Železo*);
  it works for recipes, the creative item list, the campfire, the furnace and the stove cookbook, and is cleared when the window closes.
- **Second hand** (like Minecraft): one more slot under the armor in the backpack (a shield outline when empty); **F** swaps the
  item in the hand with the second hand (aiming at a vehicle, F still gets in). Any item can be held there (not the owner's
  wand or potion) and is shown in the left hand, in first person and to other players (pose `oh`). A **shield** (*Štít*:
  planks + iron, `PIP / PPP / _P_`) guards while the right button is held, in either hand (in the second hand only while the
  main hand is empty or holds a sword, axe, pickaxe, shovel or armor): a hit from the front (about ±70°: mobs, the dragon,
  swords and arrows of other players) is stopped and only pushes a little, the shield wears by 1 (336 blocks); from behind
  it doesn't help, and the owner's Avada Kedavra goes through. Other players see the raised arm (pose `bl`). Shift + click
  puts a shield from the backpack into the second hand. A **torch** in either hand lights the area around you. A **block**
  in the second hand is placed with the right button (with the white outline) while the main hand is empty or holds a tool,
  weapon or armor. The **bow** takes arrows from the second hand first. On death the second hand drops too; the arena
  empties it. Saved in the browser and on the server (`off`). Code: `client/src/player/offhand.js`, the left hand in
  `client/src/render/offhand-view.js`, the shield model `client/src/render/shield-model.js`.
- **Chest** (*Truhla*, 27 slots).
- **Safe** (*Trezor*, 27 slots, recipe in the backpack: a chest + 3 stones). The first time it is opened the player
  makes up a code (4–8 digits, typed twice); after that it opens only with that code (3 wrong tries → a short wait
  that doubles each time, at most 5 minutes). It can't be mined (also not by magic or in creative); whoever knows the code can take an
  empty safe back (*Sebrat trezor*). The code is kept only as a fingerprint in the safe's `blockMeta` (bits 0–2
  rotation, above that the fingerprint), so the save format is unchanged. It is a lock for friends, not a bank (see
  [KNOWN-ISSUES.md](KNOWN-ISSUES.md)).
- **Farm traps**: spikes (*Bodce*) hurt mobs; loot of mobs killed on spikes goes to a chest nearby.
- **Mob spawner** blocks in dungeons and fortresses.
- **Graphic update (Hytale style)**: every hit while mining makes the block jolt (the crack shell swells for 130 ms), knocks out
  a handful of bigger chips and a puff of dust in the block's colours; a broken block also throws 5–7 big chunks that bounce and
  lie for 1–2 s plus a dust cloud. Item icons in windows and the hotbar get a thicker dark outline, light from above and lit top
  and left edges (`client/src/ui/icon-style.js`; 3D block icons and items in hand stay as they are). Animals have big Hytale eyes
  (white, coloured iris, pupil, highlight) turned half forward and a 15–20 % bigger head; the Markoman is a purple knight hero.

*Kód:* torches `shared/world/torch.js` (rules), `client/src/render/torch-model.js` (model), `client/src/render/torch-light.js` (baked light), block textures `client/src/render/textures.js` (helpers `texgen.js`), materials `client/src/render/materials.js`, 3D icons `client/src/render/icon-render.js`, tool rules (durability, mining speed, attack charge, repair) `shared/tools.js`, wear on this screen `client/src/player/durability.js`,
cracks `client/src/render/crack.js`, chips and crit stars `client/src/render/chips.js`, tool and combat sounds `client/src/audio/tool-sounds.js`,
mining and placing `client/src/player/interaction.js` + `targeting.js`, backpack `client/src/player/inventory.js`, inventory window and crafting `client/src/ui/inventory-ui.js` (safe code `client/src/machines/safe.js` + rules `shared/world/safe.js` + model `safe-model.js`, search box `book-search.js`, tricks `inv-tricks.js`, tooltips `item-tooltip.js`, slots and hotbar `slots.js`, look `client/src/styles/inventory.css`, UI sounds `client/src/audio/ui-sounds.js`), inventory rules `shared/inventory.js`, data `shared/data/` (items, blocks, recipes), dropped items `shared/sim/ground-items.js` + `client/src/world/ground-items.js`, spikes and spawners `shared/sim/mobs.js`.

- **Gold shop**: in the chat (T, now also in single player, where it is only for commands) `/sell` (or `/prodat`) sells
  all gold from the backpack for coins (*Zlaťák*, a normal item: gold ingot 10, gold ore 6, gold block 90, gold wire 1, gold
  contact 3) and `/shop` (or `/obchod`) opens the shop window. Gadgets only from the shop: light sabers (blue, green, purple
  16 dmg, red 17; glowing blade in the hand), trident (stabs like a sword, right-click throws it: 14 dmg, stays in the hand),
  wings (right-click = 30 s of flying), flamethrower (hold right-click = stream of fire ~9 m), medkit (full health) and the
  fighter jet (*Stíhačka*, vehicle `jet`: flies like the biplane with a 3.4× stronger engine). Prices and items
  More special gadgets: golden light saber (18), jetpack (hold right-click = fly up), teleport orb (right-click = jump
  where you look, up to 40 m, used up), freeze ray (5 damage, slows the mob 4 s), blaster (hold = fast laser fire, 6 each),
  thunder hammer (13 like a sword, right-click = lightning where you aim, every 3 s), speed potion (30 s 60 % faster),
  grenade (thrown in an arc, explodes: 14 damage within 4 m), firework (a rocket that bursts in a random colour) and the
  grappling hook (catches a block or the ground up to 35 m away and pulls you there).
  Plus 123 normal game items (`SHOP_MORE`: basics, tools, armor, food, farming, building blocks, tech parts, vehicles; no gold,
  so nobody can buy and sell in a loop); the window has a search box and scrolls. Prices and items
  `shared/data/shop.js`, window `client/src/ui/shop.js`, gadgets `client/src/player/gadgets.js`, jet model `client/src/vehicles/jet-model.js`.
- **Film music player** (*Přehrávač filmové hudby*, block `jukebox`, 60 coins) and 5 **music discs** (25 coins each:
  Hrdinský pochod, Hvězdná výprava, Tajemný les, Poslední bitva, Velké finále). Right-click the player with a disc in hand =
  the disc goes in and plays; right-click again = the disc comes back. Breaking the player drops the disc too. The tracks are
  our own film-style compositions (march, space, mystery, battle, finale) played by a WebAudio synthesizer (strings, brass,
  bass, timpani, drums) from the player's place (heard up to 60 m, loud: full volume within 8 m, concert hall echo, uses the
  *Hudba* volume). *Hvězdná výprava* is a big space opera in the style of film scores (brass fanfare, march drums,
  cymbals, strings in two octaves); all melodies are our own, none is copied from a film. The disc is kept in `blockMeta`
  (player key → disc id), so every player nearby hears it. Code `client/src/audio/film-music.js`.

- **Hell** (*Peklo*): a big closed cave of hell rock high in the sky far away (`HELL` in `shared/world/hell.js`: floor,
  walls and roof can't be mined, so nobody digs out). Inside: lava pools on the floor (glow, burn 6 HP every 0.5 s; the
  full fire armor set protects), pillars of fire ore (rare: needs an iron pick, gives a fire gem), up to 5 **devils**
  (*Ďábel*: fast, 28 HP, 11 damage, horns, tail, trident; drop fire balls, rarely a fire gem 8 % and the horror music disc
  5 %) and the **statue of Marek the almighty god** with a glowing sign *MAREK – BŮH VŠEMOHOUCÍ*. In front of it the
  **altar**: the only way home. It takes 3 music discs (any), 24 fire gems and a lava bucket (fill an empty bucket at the
  lava); the items disappear (nobody gets them) and you go home to the spawn. Way in: the **hell portal** block (crafted
  from 8 obsidian + coal), right-click warns first. From fire gems: fire armor set (*Ohnivá sada*, 4/8/7/4, set bonus:
  lava doesn't burn) and the fire sword (15 damage). The fire ball (*Ohnivá koule*) is thrown with right-click (10 damage).
  The hell is built once by whoever holds the world (`ensureHell` in `updateSpawns`). Sending players there as a punishment
  is **not** built (rule 11: Richard's decision); `sendToHell()` in `client/src/world/hell.js` is ready for him.
  Code: data `shared/data/hell.js`, place `shared/world/hell.js`, browser `client/src/world/hell.js`, devil model `client/src/mobs/mob-models.js`.

- **Islands** (*Ostrov*): every player has a floating island with a **golden palace**, far north high in the sky
  (`islandOf(name)` in `shared/world/islands.js`, built the first time someone goes there). Chat (T): `/ostrov` = to your own
  island, `/ostrov <name>` = asks that player (online) for permission, the owner answers `/povolit <name>` (valid until the
  restart), `/doma` = back to where you came from. On an island you are in **creative mode**; the backpack, armor and second
  hand are put away when you arrive and come back at `/doma` (or when you fly away or die), so nothing gets out of an island;
  saving while there saves the put-away backpack and the place you came from. The host lets creative edits from a player
  without creative permission through only on islands they may use (`islandOpsOk`), refuses the rest. No mobs on islands.
  Single player: only your own island. Code `shared/net/islands-room.js`, `client/src/world/island.js`.

## 5. Food and cooking
- **Campfire** (*Táborák*): roast meat and fish, smelt iron, bake sand into glass, clay into tiles.
- **Stove kitchen** (*Sporák*, cookbook *Kuchařka*): 36 dishes (goulash, schnitzel, dumplings, pizza, pancakes,
  strudel, soups, sushi…). Needs ingredients **and utensils** (pot, pan, knife… they are not used up). Takes time.
- **Fields** (*Pole*): hoe turns grass into farmland; plant wheat, tomatoes, potatoes, rice; 4 growth stages.
- **Animals**: chickens lay eggs (right-click), cows give milk (bucket), well gives water.
- **Fishing** (*Prut*): cast into a pond, wait for *Zabírá!*, right-click fast: trout, salmon, seaweed.
- **Rod hook**: right-click with the rod on a player or mob (up to 24 m) hooks them (a line leads to them); the second
  right-click pulls them right in front of you, even after you went through a portal to another dimension. The world holder
  checks that the place is within 5 m of the one pulling (`pullTarget` in `shared/net/room.js`); code `client/src/player/rod-hook.js`.
- **Eating**: hold right-click. With **cutlery** (and chopsticks for sushi) you eat bite by bite with an animation
  (twirl spaghetti, cut steak, spoon soup); sitting at a **table** with cutlery gives a bigger bonus.
  Food can be put on a table. Every dish has its own 3D model.

*Kód:* campfire, stove, crops `shared/sim/machines.js` + `client/src/machines/kitchen.js`, recipes `KITCHEN`/`CROPS`/`COOKING` in `shared/data/items.js`, fishing `client/src/world/fishing.js`, eating `client/src/player/eating.js`, table manners and food models `client/src/dining/`.

## 6. Animals and monsters
| | HP | Behaviour |
|---|---|---|
| Ovce (sheep) | 5 | flees when hit; mutton, wool |
| Slepice (chicken) | 4 | flees; eggs |
| Kráva (cow) | 10 | flees; beef, milk |
| Jelen (deer) | 8 | shy, flees; venison |
| Kanec (boar) | 12 | attacks when hit |
| Vlk (wolf) | 14 | attacks at night or when hit |
| Stínožrout (shadow-eater) | 10 | night monster, burns at sunrise, avoids light and the shrine; violet veins and a moonlit rim show its outline at night |
| Markoman | 26 | Mark dimension, always hostile, good loot |
| Krystalový golem | 60 | Mark dimension, strong, drops shards and markorite |
| Obří pavouk (giant spider) | 30 | only in the club server's prison maze: fast (6.6 m/s), bites for 12, always hostile; black, 8 legs, 8 glowing red eyes, clicks and hisses; drops *Oko obřího pavouka*; killing 3 is one of the prison tasks |
| Drak Země draka | 1200 | ranged fireball boss; locks a marked impact circle, charges for 0.75 s, tracks until 0.3 s before launch, then fires up to 48 m away at 42 m/s; blast radius 3.2 m, damage 44 before armor; below half health charges in 0.55 s and deals 55; alternates single shots and a three-ball fan covering both side lanes; after three shots lands for 2.5 seconds without attacking, giving melee fighters an opening |

The dragon has horns, wings, a moving tail, a roar and a health bar. It can be hit with existing weapons and arrows.
Fireballs track during the yellow warning, then lock for the final 0.3 s before launch. Keep moving; fan volleys also cover both side lanes, so dodge along their axis or use cover. Walls intercept shots already in flight. Overlapping balls from the same volley hurt each player only once.
Within 4.5 m the dragon warns of a radial stomp (0.8 s, or 0.7 s below half HP), dealing 95 / 130 damage and knockback even directly beneath its body. Sprint out of the red circle; walls and solid floors block the strike. No new stomp starts during the 2.5-second landing window.
The dragon stops only to aim, stomp or rest, keeps roughly 7-12 m distance, chases at up to 18 m/s and retreats at 9 m/s; after launch it keeps moving instead of waiting for the explosion. It descends while resting so a sword can reach it.
It prioritizes survival players, so a creative bystander cannot shield another fighter. Creative players, dead players and players outside the dragon dimension are safe.
After a lethal fireball it restores all 1200 HP; surviving or escaping the attack does not heal it. Dead dragons cannot finish an attack.
Stomps recharge in 1.4 s; between volleys it waits only 0.55 s, or 0.35 s below half health. Heavy armor and sprinting are strongly advised.
The host synchronizes all three fireball trajectories, stomp warnings, explosions and the landing timer with all clients through an optional extra field of the mob snapshot.
Defeating it guarantees a complete sky armor set
(helmet, chestplate, leggings, boots; double jump, slow fall and healing), a markorite sword and pick,
128 markorite ingots (two stacks), 32 gold ingots, 24 light shards and 10 Mark apples. Equipment is unworn.
The player who lands the killing blow gets the reward on every victory, including ranged kills; local backpack overflow drops at the winner's feet.
A Czech victory message gives the winner **two real minutes to return home through the portal** before the dragon can return.
It marks its cave explored in `ruinsOpened`, but this no longer prevents another fight. The optional saved field
`dragonRespawnAt` keeps the return deadline across reloads and server restarts; time offline counts too.
After that deadline, one dragon with full health spawns in its cave when a player is within 80 m in the dragon dimension.
Old saves without a deadline can spawn a dragon again, including caves cleared in earlier versions.
Leaving an undefeated dragon and returning can restore its health, as for other monsters.
Code: `shared/sim/dragon.js`, `mobs.js`; model `client/src/mobs/dragon-model.js`; effects `client/src/mobs/dragon-fire.js`.

Monsters stay away from the shrine; light blocks keep shadow-eaters away.

- **Models** (Hytale-like, blocky but detailed): bevelled parts with generated wool, fur, hide and feather textures
  with normal maps, eyes with a white catchlight, a soft contact shadow. Sheep have a woolly cap, cows spots, horns and
  a tail tuft, chickens a comb and wings, deer antlers and a white tail, boars tusks and a bristly back, wolves a
  light mane. Hostile mobs have glowing eyes (wolf amber, shadow-eater magenta slits, Markoman magenta, golem cyan).
  *Markoman* is a guard suit in iron armor with an iron sword; the *Krystalový golem* is stone with pulsing cyan cracks.
- **Life**: eyes blink, the head turns to look at a player within 8 m, animals graze, sniff or look around when
  standing, ears and tails twitch, chickens flap on the run, running kicks up dust, the shadow-eater trails smoke, the
  golem gives off light motes, hit = short red flash, death = tips over sideways, then a puff of smoke (and a soft
  sound). At night mobs and players get a faint blue moonlight rim so their outline reads in the dark.


- **Death**: the whole backpack, the cursor item and the armor fall to the ground where you died (like Minecraft); you wake up
  at the shrine without them and can go back for them (anyone can pick them up; they vanish after 5 minutes). Not in the
  arena (a fresh kit) and not in creative mode. Code: `dropEverything` in `client/src/player/survival.js`.
- **XP, levels and the magic wand** (*Čarovná hůl*: stick + shadow essence, 2×2): XP for a knocked-out mob you hit
  (chicken 1 … boar 4, shadow-eater 6, Markoman 10, golem 25, dragon 120; within 4 s of your hit, any weapon or spell), for
  ore (coal 1, iron 2, crystal 6, markorite 8…), for crafting (1 per craft) and for taking cooked / smelted output (2). Levels
  need 20, 35, 50… XP (green bar with the level above the hotbar). Each new level offers **3 spells, you pick one** (mixed
  kinds; stronger ones need a level and an easier spell first). The wand casts the chosen spell with the right button for
  **mana** (blue bar, 40 + 10 per level, refills 4/s); **R** = next spell, **K** = spell book (learned spells, pick the active
  one). Spells: attack – *Magická střela* (6), *Ohnivá koule* (10 in 3 m + burning), *Ledová střela* (8 + slow 4 s; slow only
  in single player / browser host), *Blesk* (18 in 3 m where you aim, up to 40 m); healing – *Léčení* (+35), *Regenerace*
  (3/s for 10 s), *Ochranný štít* (half damage 10 s); movement – *Vysoký skok*, *Přenesení* (up to 20 m), *Krátký let* (6 s);
  utility – *Světlo* (glowing orb 60 s), *Těžba na dálku* (16 m, like an iron pickaxe), *Duchovní vlk* (20 s, attacks hostile
  mobs). Bolts also hit players when fights are on. Saved as `magic` in the browser and on the server. Code: data
  `shared/data/magic.js`, XP and windows `client/src/player/xp.js`, spells `client/src/player/magic.js`.
**Combat feel**
- **Attack charge**: every weapon has a speed (fist 4, sword 1.7, pickaxe 1.3, shovel 1.2, axe 1 hits per second). A thin cyan
  meter under the crosshair fills up; a hit does 20–100 % damage depending on the charge (Minecraft formula). Holding the
  button attacks every time the meter is full; clicking early gives a weak slap.
- **Critical hit**: a full-charge hit while falling (after a jump, not running) does 1.5× damage with gold stars and a bright *šing*.
  A full-charge hit while running knocks the mob 1.6× further.
- **Hit feedback**: the mob turns red, hops back with knockback, drops blood/crystal chips; the camera kicks up and a strong
  hit freezes the game for ~50 ms (hit-stop). After a hit a mob is invulnerable for 0.5 s (clicking faster does nothing).
- **Bow and arrows** (*Luk*: 3 sticks + 3 fibres at a workbench; *Šíp* ×4: stone + stick + fibre): hold the right
  button to draw (1 s, the bow comes up in front of the eyes with a nocked arrow, a creak and a click when full), let go
  to shoot. The arrow flies in an arc (gravity), its speed and damage grow with the draw: a full draw does 10 (more than an
  iron sword), a half draw 2–3. It hurts the mob it hits (the same `hit` message as a sword); one that hits the ground or
  a block sticks there for 4 s and then lies there as an arrow you can pick up. One shot uses one arrow (not in creative)
  and wears the bow by 1 (250 shots). With a bow in hand, the right button still opens chests, tables and machines.
  Only the shooter sees arrows in flight.
- **Death**: the mob tips over sideways and vanishes in a puff of smoke (0.8 s).
- **First-person hand**: an empty hand is the sleeve of your suit (colours and light from *Můj oblek*) with a glowing stripe
  and an armoured glove; holding an item, the gloved hand grips it.
  Swings differ per tool (sword sweeps sideways, axe and pickaxe chop down, shovel scoops, fist jabs), mining loops the
  swing, a new item slides up from below, and the hand lags a little behind camera turns.

*Kód:* behaviour, spawning, loot, invulnerability `shared/sim/mobs.js`; attack rules `shared/tools.js`; models `client/src/mobs/mob-models.js`; animation and life (`poseMob`, also for the client's puppets), sounds, hit effects `client/src/mobs/mobs.js`;
attack and meter `client/src/player/interaction.js`; camera kick, hurt tilt, hit-stop, view bobbing `client/src/player/camera-feel.js`; hand and swings `client/src/render/held-item.js`; bow and arrows `client/src/player/bow.js` (models `client/src/render/bow-model.js`).

- **Arcidábel** (boss): lives only in **hell**: it appears in the middle of hell (in front of the statue) when a player is
  there, at most one at a time, the next one at the earliest 10 minutes after the last was killed; a boss outside hell
  disappears (`hellBoss` in `shared/sim/archdevil.js`). It comes with a fire pillar, a roar and a toast. 17 000 HP, **only swords hurt it**
  (`swordsOnly`: spells, wands, the bow, shop gadgets, the ogre and the army do nothing; the owner's wand is Richard's and
  unchanged). Chases players like other monsters (30 damage) and every 3.5–6 s (a third faster below half HP, also
  stronger) does a super attack with a red warning circle: *fire wave* around itself (45 within 9 m), *leap* onto a
  player (70 within 5 m, shock wave, camera shake) or *summoning* 3–4 devils through purple portals (at most 8 near).
  Fire aura, flapping bat wings, a golden crown, a health bar at the top with what it is doing; a big explosion when it
  dies. Drops the **legendary fire armor** (*Legendární ohnivá zbroj*, 6/11/9/6, the strongest; full set: lava doesn't burn
  and you heal 1.5 HP/s), the **ogre horn**, 16–24 fire gems and 32–64 gold ingots.
- **Atomic bomb from the shop** (*Atomovka*, 3000 coins, `nuke_item`): right-click throws it where you aim (up to 90 m).
  Everyone sees the missile fall for 2.5 s, then flash, fireball, mushroom cloud and shock wave; the crater is a huge bowl
  44 m wide and 22 m deep, over 20 000 blocks (underground and built blocks; the server needs about 0.25 s once for it).
  (The kid asked for 1000 × 200 m: that would be ~150 million blocks and freeze the server.) Safety: never the unbreakable
  blocks (statue, prison, hell: `fixed`) or bedrock, not within 70 m of a shrine (the spawn and the statue are there), and it hurts players (999 within 30 m) only
  where fights are allowed (a `pvp` / `pvp-all` world, `pvp-mark` in Markova dimenze, or both with N on; yourself always).
  Mobs in reach die (not the archdevil). Rules `shared/sim/strikes.js` (`canHurt` in `shared/net/room.js`), look
  `client/src/world/boom.js`.
- **Ogre** (*Zlobr*, from the ogre horn, right-click, once per 30 s): a big green brute with a club (160 HP, 20 damage)
  that follows its owner; when the owner hits a mob it goes after it, a player only with a valid hit (fights on with N,
  like Marek's army). One per player, it leaves when its owner leaves. Rules `shared/sim/archdevil.js`, `shared/sim/pets.js`,
  look `client/src/mobs/boss-fx.js` and `mob-models.js`.

## 7. Technology
- **Furnace** (*Pec*): ores → ingots (iron, copper, gold), quartz → silicon, iron → steel, resin → rubber,
  glass → lens, logs → charcoal; needs fuel. Works like Minecraft's: the top slot takes only things that smelt and the
  bottom only fuel (Shift+click sorts them; wood with no room on top goes to fuel). One fuel item burns out fully, no
  new fuel is lit while there is nothing to smelt or the output is full or holds something else. Without fuel the
  progress runs back, and a different input starts from zero. The window says why it stopped and how many items the
  fuel still smelts. A burning furnace **lights its surroundings**, smokes from the chimney and spits sparks from the
  mouth. The recipe book adds only as much fuel as needed (coal first, then wood; never ethanol).
- **Parts chain**: plates, rods, screws, gears, springs, wires, coils, magnets, LEDs, transistors, chips, CPU,
  engines, gearbox… (categories *Stroje, Elektro, Elektronika, Motory, Vozidla, Letadla, Počítače, Kancelář*).
- **Electricity** (*Elektrická síť*): copper and gold cables, coal generator, solar panel, battery block, switch;
  devices: electric lamp, bulb, motor, electric furnace, charger (charges car batteries), computer, printer.
  Cable capacity limits the power; devices switch off when there is not enough.
- **Full-size missile equipment**: radar and interceptor launcher are static 3 × 7 × 5 block trucks,
  control cabin 7 × 3 × 4, silo/bunker 5 × 5 × 5, dirt generator retains its original compact 1 × 1 × 1 size (width × length × height).
  Models include cabs, six wheels, stabilizers, radar panel, launcher tubes, control desks/screens and concrete silo walls.
  Flying missiles are three times the original size; launches start above the 5-block silo. Machines are stationary.
  The placement preview and selection outline show their footprint; occupied space rejects new blocks and player overlap.
  Collision and targeting use an indexed footprint while saves keep the original anchor block. Rotation swaps width/depth.
  Datový kabel connects at the center of each side at ground level; legacy anchor connections remain valid.
  Previously cramped layouts need moving to provide enough room. Geometry: client/src/machines/clay-defense.js;
  bounds/ports: shared/world/missile-structures.js.
- **Missile defense system**: olive metal models inspired by radar vehicles, an angled six-tube launcher,
  a control cabin with blue screens and a silo with an opening hatch. Datový kabel connects a dedicated
  120 W dirt-burning generator, 12 W radar, 10 W control center, 18 W launcher and 8 W silo. Recipes use steel plates,
  copper wire and circuit boards in the backpack; no dirt. Both powered radar and control center must
  share the launcher's data network for automatic interception within 28 blocks. Removing either or
  cutting a cable disables interception. Load rockets into the silo with the right-click UI, then launch
  one along a 24-block arc. A visible counter-rocket and bright explosion mark interception; impacts
  have effects without terrain damage. Untargeted test launches do not hurt players. Four-second silo reload, 16-round storage. State is saved
  and synchronized by the host in all modes. Existing dirt_* IDs remain for saved-world compatibility;
  their displayed names, recipes, sounds and materials are now metal. The generator accepts up to 64 dirt via its right-click window; one dirt burns for 60 seconds. New fuel ignites only when power is demanded. With no fuel, the network switches off; stored fuel and burn time survive saves. Models/UI:
  client/src/machines/clay-defense.js; rules: shared/sim/clay-defense.js. Browser check: npm run playtest:clay.
  The control center has a live player/animal map (80-block radius), target selection and a targeted launch button. Green markers represent living sheep, boars, chickens, cows, deer and wolves. Animals can be targeted in single player and non-PvP worlds too; a hit deals 20 damage through hurtMob, with normal loot and kill credit. Dead and out-of-range animals disappear; moving away or interception prevents damage.
  A powered radar and a loaded, powered silo must share its network. Targeted missiles fly to the player's
  position at launch; moving 3.5 blocks away or interception prevents the hit. Impacts use existing PvP
  rules (30 damage before armor, creative/dead/self protection, PvP-Mark dimension checks, invulnerability,
  kill credit); normal worlds do not allow player attacks. Server reception in shared/net/room.js stamps
  the firing player's ID on control commands; the shared simulation validates launches and applies one hit.
  Rules: shared/sim/missile-targeting.js; map: client/src/machines/missile-map.js.
- **Futuristic machines**: graphite metal housings with panel seams and screws, white trim, one glowing strip in the
  colour of its job (cyan = electricity, amber = heat), and a **status light** (green = working, amber blinking = no
  power). The generator has a spinning side fan and an amber firebox, solar cells glow cyan at their edges in
  sunshine, the battery shows its charge with cyan bars, the electric lamp is a street lamp with a warm white panel,
  the computer has a lit keyboard and scanlines running over the screen (switched off but on a powered network it shows
  a slowly scrolling standby terminal). Above every running machine floats a
  **hologram** with its icon and a live value (*+60 W*, *40 W*, *75 %*): cyan, flickering, with scanlines, turned
  to the player, visible within ~22 m. A machine nearby that starts makes a short electric sound.
- **Cables** show their metal (copper, gold; a faint glow of their own metal keeps gold golden even at dusk) and carry
  **cyan energy pulses** when power flows: faster and brighter the more the network produces or uses; a cable without
  power shows only its metal.

*Kód:* furnace `shared/sim/machines.js`, power grid and printer `shared/sim/power.js`, data `shared/data/tech.js`, models and windows `client/src/machines/furnace.js` + `power.js`, machine look (materials, status lights, holograms) `client/src/machines/machine-models.js`.

## 8. Vehicles
- **Car** (*Auto*): place it, fill fuel (canister), put in a charged car battery, F to get in. Drive with WASD,
  Space handbrake, L lights, B horn, N nitro (from the garage), V camera. Trunk with 18 slots, front and back seats. Hits animals and monsters.
- **Bicycle** (*Jízdní kolo*, workbench: iron rods, wool saddle, gear, 2 tyres): no fuel, you pedal (W), which uses a
  little hunger (more in a higher gear; with an empty stomach you barely move). **Gears 1/2/3** (touch: *Převod*):
  1 climbs hills, 3 is fast on the flat (~49 km/h). Coasts and speeds up downhill on its own, leans into turns, S/Space
  brakes, B rings the **bell**, L dynamo lamp. It won't ride into deep water; shallow water slows it. Basket with 4 slots.
  The wheels spin, the handlebar turns with the front wheel and the pedals go round while you pedal.
- **Motorboat** (*Motorový člun*, workshop: hull, outboard motor, fuel tank, steering wheel, seat, headlight): launched
  onto a pond or lake with right click (it slides out from the shore until the water is deep enough). Fuel from the
  canister. W/S throttle and reverse, A/D rudder (turns even from standstill with the motor on), bow rises at speed,
  L lights, B horn, N nitro. Stops at shallow water and the shore with *Mělčina!* (never drives onto land). 9 slots.
- **Sailboat** (*Plachetnice*, workbench: sail, mast, hull, iron rods): driven only by the **wind**. W hoists the sail,
  S furls it, A/D rudder; the sail trims itself. **Points of sail**: within ~34° of the wind the sail **luffs** (flaps,
  no drive), close-hauled is slower, **beam reach** (wind from the side) is the fastest, running downwind is slower
  again, so to go upwind you **tack** (zig-zag). The boom swings to the side away from the wind, the sail bellies out
  and flutters when luffing, she heels away from the wind, and a cyan pennant on the masthead shows where the wind
  blows. The HUD shows the wind relative to the bow (arrow), where it comes from (*od SV*), its speed, the point of sail
  and how much sail is up. Same no-shore rule as the motorboat.
- **Boats** bob and roll on small waves (more in strong wind), leave a **wake** of foam rings and throw **spray** from
  the bow at speed, with slapping water and (sailboat) flapping sounds. F gets you out onto the nearest dry shore, or
  into the water to swim if there is none nearby. A parked boat keeps bobbing.
- **Seaplane** (*Hydroplán*, biplane + floats): placed on a lake, floats on two pontoons. Throttle up on the water,
  pull up at ~70 km/h; lands back on water (softer than on land) with a splash. On land it only slides and can't take
  off. Spray from the floats while taxiing.
- **Garage** (*Garáž*, workbench block): right click shows the vehicles parked within 8 m. **Repaint** in 16 colours
  (free, the model changes for everyone), and upgrades stored in the vehicle: **nitro** (*Nitro* bottles, up to 5 charges;
  N or 🔥 = 3 s of extra power with blue flames), **off-road tyres** (less slowdown uphill and in water, higher step;
  car and bike) and a **turbo** (*Turbodmychadlo*: higher top speed and acceleration; car, motorboat, planes).
- **Passengers** (multiplayer): F on a vehicle someone else drives puts you in a free seat (car 3, motorboat 3,
  sailboat 2, biplane and seaplane 1 in the front cockpit, bike none). You ride along, look around with the mouse, and
  F gets you out (not in the air). Your seat is part of your position, so it frees itself when you leave the game.
- **Riders are visible** on open vehicles (bike, boats, cockpits) for other players, and for yourself with the rear
  vehicle camera (V); in the car you sit inside.
- **Look „Jasná budoucnost“** (shared parts in `client/src/vehicles/veh-look.js`, one model file per vehicle): metallic
  clearcoat paint (*střední*, *vysoká*; plain gloss on *nízká*), graphite and white parts, tinted glass that reflects
  the sky, and **cyan light strips** (cyan = technology, like the machines and suits).
  - **Car**: smooth body from a side profile with wheel arches, tinted cabin under a black glass roof, LED light bars
    front and back (the front one is a daytime light, full with L), a cyan side stripe, an **underglow** (dim when
    parked, bright while driving or with lights on) and aero rims with a glowing ring.
  - **Biplane and seaplane**: smooth fuselage, a tinted canopy over both seats (invisible from inside, so the cockpit
    view stays clear), white wings joined at the tips by slim end plates with a glowing edge (no wooden struts),
    chrome spinner, cyan intake ring, two side **thrusters** that glow with the throttle (nitro flames come out of
    them), wheel spats or white floats with a glowing waterline. The club emblem (navy disc, glowing cyan ring, white
    *Ř*) is on the upper wing instead of military roundels.
  - **Bicycle**: thick frame with a cyan strip on the down tube, tri-spoke rims with glowing rings, LED lamp and tail light.
  - **Motorboat**: V-hull, curved tinted windscreen, console with a screen, electric outboard in a white cowl with a
    glowing ring. **Sailboat**: V-hull with a keel bulb, carbon mast and boom, shrouds, sails with the club emblem and
    a cyan band, a masthead light.
  - **Garage upgrades show on the model**: off-road tyres are wider and knobbly (the car also gets fender flares), the
    turbo adds a hood scoop and a rear wing (car), an intake under the engine (planes) or a bigger cowl with an intake
    (motorboat), nitro adds blue nozzles (car exhaust tips, rings on the plane thrusters, motorboat). The model is
    rebuilt when the paint or the upgrades change. Inventory icons show the new look.
  - Cheap to draw: fixed parts are merged per material; boats cast no shadow (a bobbing hull would stripe itself).
  - In first person the hand is hidden in every vehicle (and at a dining table); the car's driver camera follows the
    car's tilt, so on a slope it stays above the seat.
- **Biplane** (*Dvouplošník*): needs flat ground to place. Throttle Space/Shift, pitch W/S, roll A/D; stall if too slow;
  crash landing hurts.
- While you sit in a vehicle, its HUD line (speed, gear, fuel, wind) takes the place of the key hint, which hides.

*Kód:* kinds of vehicles (names, sizes, seats, upgrades) `client/src/vehicles/kinds.js`; shared parts (get in/out,
drawing, cameras, nitro, the car's driving) `car.js`; models `car-model.js`, `bike-model.js`, `boat-model.js`,
`plane-model.js` with the shared look (materials, tyres, rims, merging) in `veh-look.js`, icons
`client/src/render/icons-vehicles.js`; `bike.js`, `boat.js` (both boats, wake, wind), `plane.js` (biplane and seaplane), `garage.js` (window; block model `client/src/machines/garage-model.js`),
`passengers.js`, HUD and vehicle window `vehicle-ui.js`. State in `vehicles` (`shared/world/state.js`), wind in
`shared/sim/weather.js`, lakes in `shared/world/terrain.js` (+ GLSL twin). Console: `game.spawnVehicle('bike', x, z, yaw)`,
`game.spawnOnLake('sailboat' | 'motorboat' | 'seaplane')`, `game.windAt(day, t)`, `game.toggleCarCam()`.

## 9. Computer and documents
- **Computer** (*Počítač*, OS *ŘíšeOS*): needs power. Desktop with windows, start menu, clock.
  Apps: **Tanky 2D** (tank game vs. AI or 2 players), **Textový editor**, wallpapers, system info.
- **Documents**: write in the editor, **print** on a printer in the same network (needs paper). A printed document
  is an item: read it, put it on a table, hang it on a wall or in a picture frame, give it to another player.

*Kód:* `client/src/pc/` (computer, Tanks, editor, printer window, papers in the world, reading), printing `shared/sim/power.js`, document items `shared/world/papers.js`.

## 10. Multiplayer
- **Marek's army** (secret in the game: not in the guide, no message to anyone else; for the lektor): the player named
  *Marek* commands an army in every dimension with chat commands that are not sent to anyone (the answers go only to him):
  `/armada [n]` (90 units by default and at most: every fifth a crystal golem, the rest Markomen; never attacks Marek), `/utok <player>`, `/stop`,
  `/palac` (builds a palace 16 m in front of him, 20 blocks/s), `/tezit` (digs a pit 8 m in front, ores and some stone go to
  his backpack), `/rozpustit`, `/svet <name>` (club server only: Marek's browser leaves and joins that world by name or id),
  `/markorit [n]` (n markorite ingots, default 64, max. 640), `/gold [n]` (n gold ingots, default 64, max. 640; sell them in the shop with `/sell`), `/pomoc`. When Marek hits a player (a valid hit, fights on) or a mob, the army goes after that one too (`armyHit`).
  Runs where the world is held (server or browser host); the soldiers are normal mobs
  whose goal comes from `armyPlan`. On the club server the name is protected by the PIN, and the server owner (`OWNER_ID`) can command the army too. Code: `shared/sim/army.js`, owner part `server/army-owner.js`.
- **Fights by choice (key N)** in every multiplayer world: N switches fights on or off (a badge top right, ⚔ in the name tag).
  Two players can hurt each other only when both have them on (pose `pv`, checked by the host in `hitPlayer`). After a hit both
  the attacker and the one hit can't switch them off for 20 s (`['pvlock', 20]`, the badge counts down; the host keeps them in the
  fight even if a client tries). The arena and pvp-mark rules stay as they were. H is still the guide.
- Host in the browser via code, max 6 players, the host's tab is the server, world saved in the host's browser.
- **Server** (Node.js, `npm start`, v2): always-on world on a VPS or a laptop, saved to disk every 30 s with daily backups,
  serves the game itself; its worlds are buttons in the main menu (when the game comes from the server, from a
  `?server=` link, or from the Pages build's `SERVER_URL`), optional password (asked once), max. 8 players by default.
- **Player profiles on the server**: nickname + PIN (asked once per device, then a remembered login); the backpack,
  armor, position and health are saved on the server per player and world (in that world's `world.json`).
  For Richard: the page `/admin` (password `ADMIN_PASSWORD`; players, last seen, last world, who plays now, *Resetovat
  PIN*) and `node server/admin.js players | reset-pin <name>`; the server log shows who logs in, joins and leaves.
- **Several worlds on one server** (`WORLDS`, e.g. *Hlavní svět* + *Kreativní svět*): the main menu shows a button per
  world (name, one line about the world, players n/max, full worlds disabled); the last choice is highlighted and a
  `?world=<id>` link preselects one. Each world has its own buildings, animals, day, players and chat;
  creative mode is on or off for everyone in a world. The backpack and position are saved per player and world on the server. The info box and the
  Esc menu show the world name.
- **Fights between players** (only in a world with the `:pvp` option, e.g. `arena:Aréna:pvp`): another player is a target
  (*hráč · souboj*), a sword or an arrow hurts them. Weapons are tuned for mobs, so a player gets 2.5× the damage (full iron
  sword 15, full arrow 25 of 100 hp; armor protects as against mobs). The host checks every hit: reach 7 m (arrows 90 m),
  0.45 s invulnerability after a hit, no hits on or by dead players or players in creative mode. Other worlds have no fights.
  *Kód:* rules `hitPlayer` in `shared/net/room.js`, the player's side `client/src/player/pvp.js`.
- **Fights only in Markova dimenze** (a world with the `:pvp-mark` option, e.g. `svet:Hlavní svět:pvp-mark`): the same fights,
  but only when both players are in Markova dimenze (behind the portal, `isMark(x)`); everywhere else the other player is no
  target and the host ignores the hit. It stays a normal world: no arena, no kit, your own backpack, normal respawn at the
  shrine, no score table. A knock-out by a player still gets the feed line (*⚔ Ája vyřadil(a) hráče Bára*); a death without a
  player hit is not announced. The world button says *Přežij a stav spolu, v Markově dimenzi se bojuje*.
- **Fights in every dimension** (option `:pvp-all`, e.g. `svet:Hlavní svět:pvp-all`, the lektor decides in `WORLDS`): like
  `pvp-mark`, but the fights count everywhere (normal world, Markova dimenze, hell, the dragon's land). No arena. The world
  button says *Přežij a stav spolu, bojuje se ve všech dimenzích*. With the key N fights work in every dimension in any world.
  *Kód:* the same files; the check is in `hitPlayer` (host) and `pvpPlayers` (player).
- **Arena** (every `:pvp` world): the server builds it once when the world starts, 40 m west of the shrine: a round brick floor
  (radius 13) with a 4-block wall, 8 cover pillars and torches; trees and boulders inside are gone. Joining and every respawn
  put you on a free spot in the arena with the kit (iron sword, bow, 32 arrows, 32 planks, 8 meat, full iron armor) and full
  health; the backpack is replaced. A knock-out gives a point to the player who last hit you (within 10 s); everyone gets a feed
  line (*⚔ Ája vyřadil(a) hráče Bára*) and the score table (top left: player, points, falls). Scores count from the server start.
  The world button in the menu says *Aréna: bojuj mečem a lukem, sbírej body*.
  *Kód:* building `shared/world/arena.js` (from `server/sim.js`), points `arenaDeath` in `shared/net/room.js`, kit, respawn and table `client/src/player/arena.js`.
- **Donation statue** (every world of the club server): the server builds it once near spawn (first free spot from
  `STATUE_SPOTS`, normally 9 m east and 23 m south of the shrine, about 11 m from spawn): a stone pedestal with a golden figure
  (7 blocks tall) and a golden **donation box** (*Pokladnička darů*) 2 blocks in front of it. The statue cannot be mined or
  dug under (the server undoes any change). Right-click the box: put an item into its slot and it is donated (it leaves your
  backpack; you cannot take it back). Only the **owner** of the server (`OWNER_ID` = Richard's profile id) sees the box contents
  and takes them out (one stack per click); the server refuses a take from anyone else. The box window and the aim hint on the
  statue show the top donors (*Nejštědřejší: …*). Every donation goes to the ledger (`DATA_DIR/donations.json`, daily backup);
  the box contents are saved with the world. For Richard: `/admin/dary` (totals per player, every donation newest first,
  and *Dát hráči předmět*: a bonus delivered to the backpack now, or at the player's next login).
  Owner powers belong to Richard only (rule in `AGENTS.md`).
  *Kód:* statue `shared/world/statue.js` (from `server/sim.js`), owner `server/owner.js`, box `server/donation-box.js`
  (in `server/world-worker.js`), ledger and gifts `server/donations.js`, admin page `server/donations-admin.js`, window `client/src/ui/donation-ui.js`.
- **Owner's wand** (*Hůl vlastníka*, club server only): the owner (`OWNER_ID`) always has it. It cannot be crafted, is not in
  the creative list, cannot be thrown, dropped at death (it stays in the backpack, also on an arena reset), put into a chest,
  machine, car or the crafting grid, or donated. If it is missing from the owner's backpack, the server gives it back (at
  most every 20 s); anyone else loses it (the server removes it from their saved state, from ground drops and from chests;
  the browser removes it too). It casts like the magic wand (right button, **R** = next spell; the owner's learned spells
  work with it as well) plus two owner spells that the server checks against the logged-in profile:
  - ***Avada Kedavra*** (green beam, 1000 m, 5 mana, 1.5 s): 1 000 000 damage. Kills a mob anywhere, at any distance
    the beam reaches (loot and XP to the owner); kills a player only where fights are on: a `pvp` world, or a `pvp-mark`
    world with both in Markova dimenze (not in fights by N, not a creative player), also far away. Armor, *Ochranný štít*
    and the donor bonus *obrana* do not save you. A wall stops the beam.
  - ***Štvanice*** (red beam at a player, 1000 m, 5 mana, 3 s): for 60 s (`HUNT.time`) every living mob within 40 m of that player
    except the dragon and Marek's army (also normally peaceful animals: they bite for 6) gets **red glowing eyes** (everyone
    sees them) and hunts the player; a mob lets go beyond 80 m. Ends after 60 s, when the player falls or leaves the world.
    Mobs do not hurt the player inside a shrine (11 m). Works in every world.
  *Kód:* `server/owner-wand.js` (in `server/world-worker.js`), hunt rules `shared/sim/hunt.js` (used by `shared/sim/mobs.js`),
  browser `client/src/player/owner-wand.js`, item `shared/data/items.js`, spells `shared/data/magic.js`.
- **Owner's XP potion** (*Lektvar nekonečných XP*, club server only; Richard, 18.11.2026): an owner item with the same rules as the
  owner's wand (`OWNER_ITEMS`: the owner always has exactly one of each, given back when missing; nobody else keeps it; not
  craftable, not in the creative list, cannot be thrown, dropped at death, put into a chest, machine, car or the crafting grid,
  or donated). Right button with it in hand = drink: it gives exactly the XP still missing to the next level (`xpToLevelUp`),
  so every drink is a level-up with the spell pick. It is never used up; holding the button drinks at most once a second.
  Anyone else, or single player / a browser host, gets a toast that it works only for the server owner.
  *Kód:* item `shared/data/items.js`, `xpToLevelUp` in `shared/data/magic.js`, drink `client/src/player/owner-wand.js`
  (`drinkXpPotion`, called from `client/src/player/gadgets.js`), server `server/owner-wand.js`.
- **Prison** (*Vězení*, every world of the club server; owner power, Richard's): a maze of unbreakable white *Vězeňský blok*
  high in the sky far from everything (x 0, z −24000, y 120; 9×9 cells, 3-block corridors, 4-block walls, lanterns on some
  posts; always the same maze). Only the owner sends players there, by chat: `/vezeni <jméno>` (also a
  player who is not online; they go in at their next login), `/propustit <jméno>`, `/vezeni` = who is inside and how far they
  are. The commands are never shown to others; from anyone else they are normal chat. Whoever kills the owner in a player
  fight goes to prison automatically. In prison you can't build, dig, place vehicles, use creative mode or chat commands;
  leaving (flying, falling, a portal) puts you back; dying puts you back at the start of the maze (the task progress stays).
  **Getting out** (Richard, 18.11.2026: fun, about 5 minutes): the maze has a gate (*Brána z vězení*) in the middle of each side.
  Each time a player is sent in, the server picks **one gate** for them (the compass shows it as ⛓; the others say "Tahle brána tě
  nepustí") and **one task**: kill 3 giant spiders in the maze, touch 3 different *Runový kámen* in dead ends, or answer 3 math
  problems / 3 logic riddles at the gate (number sequences, who is tallest, days of the week). Problems and riddles are new every
  time and checked by the server (a wrong answer shows the right one and the gate waits 3 s). Task done + right click on the own
  gate = free, back at spawn; the owner is told. The top line shows the progress (*Vězení: runy 1/3*). Who is in prison, their
  gate, task and progress are saved with the world (`world.json` → `prison`; an old save from the spider-eye prison gets a new
  task), so it survives a restart and a new login; it is per world. Single player and the browser host have no prison.
  *Kód:* maze, gates, runes and spider spots `shared/world/prison.js` (from `server/sim.js`), tasks `server/prison-tasks.js`, rules `server/prison.js` (in
  `server/world-worker.js`; owner kill via `room.onKill` in `shared/net/room.js`), spider `shared/sim/mobs.js` + `client/src/mobs/spider-model.js`,
  player side `client/src/player/prison.js`.
- **Bonuses for donors** (*Bonusy*, club server only; owner power, Richard's): the owner gives players bonuses by chat:
  `/bonus <jméno> <druh…>` (druh: `syty`, `obrana`, `let`, `teleport` or `vse`; Czech synonyms work, e.g. `duch`, `letani`, `hlad`),
  `/odebrat <jméno> [druh…]` (no kind = all), `/bonus <jméno>` = what the player has, `/bonus` = everyone with bonuses. A name
  works without diacritics (`/bonus bara` = Bára) and the player does not have to be online. The commands are never shown to
  others; from anyone else they are normal chat. Bonuses belong to the profile and work in **every world** of the server,
  survive a restart, and reach a player at once wherever they play (a toast says what they got and how to use it).
  They do not work in prison or in an arena (`pvp` world).
  - ***Bez hladu*** (`syty`): hunger never drops.
  - ***Velká obrana*** (`obrana`): every hit does a third of its damage (`BONUS_DEFENSE`, after armor).
  - ***Létání*** (`let`): double Space = fly, like in creative mode (Space up, Shift down, Ctrl faster).
  - ***Teleport duchem*** (`teleport`): **X** = your ghost leaves the body and flies fast (30 m/s, Ctrl 90 m/s) through
    blocks and the ground, looking where it flies; a blue veil shows the ghost, and you see your body standing where you left it
    (others see only the body). **X** again = you teleport there (inside a block or the ground: on top of it). **Shift+X** = back
    to the body without teleporting. A hit, death or losing the bonus sends the ghost back.
  *Kód:* bonuses `shared/data/bonus.js`, commands in a world `server/bonus.js` (in `server/world-worker.js`), storage
  `server/bonuses.js` (main thread, `DATA_DIR/bonuses.json`), player side `client/src/player/bonus.js` (hunger and damage in
  `survival.js`, flying in `player.js`) and the ghost `client/src/player/ghost.js` (in `client/src/game/loop.js`).
- **Pause menu** (Esc): code + copy, player list, host can allow creative for one player or everyone, and kick.
- **Chat** (T), only to players in the same world.
- Everyone sees other players in **their own suit** (*Můj oblek*, sent in the position as `lk`), with a modern
  name tag (dark glass, cyan edge, a dot in their light colour, a health bar when hurt; it fades with distance),
  armor plates, the held item, and all the animations (walking, running with dust, swinging per tool, eating with
  crumbs, flying with jet sparks, sitting, red flash when hurt); their blocks, vehicles, animals, day/night. Only one player can have a chest or machine open at a time.

*Kód:* host logic `shared/net/room.js` (browser host and server), world changes `shared/net/ops.js`, `shared/net/net.js`; browser side `client/src/net/` (client messages, avatars, chat and Esc menu, net loop); server `server/` (worlds: `server/worlds.js`, `server/world-worker.js`; profiles: `server/profiles.js`, `server/me.js`; admin: `server/admin-http.js`, `server/admin.js`; donations: `server/donation-box.js`, `server/donations.js`); menu `client/src/menu/menu.js` (world buttons: `renderWorlds`, login: `askProfile`).

## 11. Sound and music
All sound is made in the browser (WebAudio synthesis, no recordings). Every sound varies a little in pitch (±10 %) and
volume (±15 %) so repeats don't sound like a machine gun; at most 32 short sounds play at once (ambient ones give way first).
A gentle compressor keeps the mix from clipping.
- **Footsteps by material** in the rhythm of the walk (heel + toe on hard floors): grass, leaves and crops, dirt, sand
  (grainy), snow (crunch and squeak), wood (hollow knock), stone, metal and machines (ringing), glass, crystal (chime) and
  shallow water (splash). Running steps are louder. **Landing** after a fall thumps, louder the higher the fall.
  **Jumping** adds a soft material-specific push-off and a short whoosh, once per actual jump.
  **Water:** entering slowly makes a small splash (a fast fall makes a larger one), leaving water drips from wet boots.
  Active swimming makes regular strokes even when the feet do not touch the bottom; waiting or flying stays quiet.
  Loading a save in water and long-distance teleports do not trigger entry/exit splashes. With the head under water everything
  is muffled (low-pass) with bubbles.
- **Mining, breaking and placing by material**: each hit of the hold-to-break sounds like the block (quieter and lower than
  the final break, plus a pickaxe clink on stone and ores), the break crumbles (glass shatters, crystal rings), placing knocks.
  Wrong tool: a dull *tonk*. A felled tree crashes with its crown rustling. Sounds come from where the block is (left/right).
- **Items and food**: pick-up *plip* with random pitch, throwing, opening a chest (creaky lid), filling a bucket or the car,
  eating crunches (soup and drinks slurp) and a swallow at the end, tool-break snap (`Sound.toolBreak()`, ready for tool wear).
- **Windows**: soft clicks on buttons, a quiet tick when hovering slots and buttons, pick / put sounds when moving items,
  a rising blip when the backpack opens and a falling one when it closes, a tick when the hotbar slot changes.
- **Ambience** that cross-fades with the place and time: wind by gusts (stronger in tundra, desert and high up; whistling
  in the tundra), leaves rustling in forests, insects by day (a loud drone in the jungle), **birds** by day (warbler,
  tit, cuckoo, dove, woodpecker; jungle calls and parrots; a hawk over the desert) with a **dawn chorus**,
  **crickets** at night, **owls** in night forests, **frogs** at ponds, lapping water; **caves**: low rumble,
  echoing drips and the occasional rock settling, plus **reverb** that grows with depth (also a little under a roof);
  volcano lava rumble and bubbling pops; the Mark dimension: a dark detuned drone and alien sweeps.
- **Things in the world hum** from where they stand (the 4 nearest): campfire and torches crackle, a burning furnace roars,
  a cooking stove sizzles, a running generator hums at 50 Hz, motors whine, electric furnaces and chargers buzz, computers
  whir, powered lamps and live cables buzz softly when you are close, spawners drone, an awake portal and light shards shimmer.
- **Positional sound in multiplayer**: other players' footsteps (by the material under them) and their building and
  breaking are heard from where they are; animal and monster voices (sheep, cow, chicken, wolf, boar, deer, shadow-eater,
  markoman, crystal golem) come from the creature, also for joined players; the golem stomps.
- **Music**: a quiet generated piece (soft piano, pads, bass) plays for 1–3 minutes, then 3–7 minutes of silence, like in
  Minecraft. Day: D dorian; night: A minor; caves: phrygian; the Mark dimension: whole-tone (it comes sooner when you
  arrive). When a piece starts its Czech name shows for a moment under the clock (*♪ Ranní louka*, *♪ Hvězdná noc*,
  *♪ Hlubiny*, *♪ Markova hvězda*…). Turn it off with the **Hudba** slider.
- **Weather hooks** (no weather yet): `Sound.rainLevel = 0–1` plays layered rain (muffled under a roof) and
  `Sound.thunder(distance)` a crackle and rumble delayed by the distance.

*Kód:* `client/src/audio/`: `sound.js` (mix, volumes, positional sound, reverb, test renderer `Sound.offline`), `sfx.js`
(material and game sound recipes), `voices.js` (animals, birds, insects, thunder), `materials.js` (which material is
under the feet / being mined), `ambience.js` (ambience beds and one-shots), `hums.js` (machines and fires), `music.js`,
`soundscape.js` (senses the surroundings each frame, other players, remote edits), `ui-sounds.js` (window and inventory sounds),
`volume.js` (slider values), `movement.js` (water entry/exit and swimming cadence). Console: `game.Sound.music.start('night')`, `game.soundEnv`, `game.Sound.level()`.

## 12. Controls (summary)
- **Zasypání díry:** do chatu (T) napiš `zapln diru` (také `/zapln diru` nebo `zaplň díru`), pak klikni levým nebo pravým tlačítkem na dno či okraj. Souvislá vykopaná díra se zasype zeminou až k původnímu povrchu okolního terénu; stavby a přirozené jeskyně zůstanou zachované. Příkaz funguje i ve hře pro více hráčů, mimo vězení. Kliknutí mimo díru výběr zruší. Stejným příkazem se výběr také zruší; limit je 1024 sloupců a 8192 bloků.
- **Body control with a webcam** (Settings → *Ovládání tělem*: *Chůze na místě*, *Náklon* or *Jen rukama (vsedě)*): MediaPipe Pose (Google; the library
  and the model are downloaded from the internet only when switched on) finds the body in the camera picture; the video stays in
  the computer. Walk: march on the spot (speed by the pace, fast = run) or lean forward / back; lean to the side = step aside; arm
  out to the left / right = turn (you keep facing the screen); a small nod = look up / down; right hand above the head = attack /
  mine, left hand above the head = right button; a jump = jump. First 3 s standing still = calibration (button *Kalibrovat*).
  Coarse on purpose: only clear gestures count (arm fully out, hand well above the head for 0.2 s, a clear nod or lean) and then
  move at one steady speed; everything is smoothed, so a shaky camera or small sways do nothing. Without visible knees (a laptop
  camera) marching is recognised by the shoulders bobbing. Turning speed follows *Citlivost otáčení*; the calm pose adapts slowly.
  *Jen rukama (vsedě)*: pumping the arms up and down alternately = walk (fast = run), arm out = turn, right / left hand above
  the head = attack / right button, both hands above the head = jump, a nod = look; no side steps.
  A small window bottom left shows the camera, the skeleton and what it understood. Gestures: `client/src/player/body-gestures.js`
  (unit test `tests/unit/body.test.mjs`), camera: `client/src/player/body-control.js`.
WASD move · Shift run · Space jump · mouse look · left button mine/attack · right button place/use/eat ·
E inventory · Q / G drop (Ctrl+Q / Shift+G stack) · middle button pick block · C creative · H help · T chat · 1–9 / wheel hotbar · F vehicle (or passenger seat) · L lights · B horn / bell · N nitro · 1/2/3 bike gears · V view (first person / behind / front; vehicle camera in a vehicle) · O suit (*Můj oblek*) · Esc menu.
In vehicles the touch screen adds *Brzda, Převod, Nitro, Klakson/Zvonek/Houkačka, Světla, Kamera, Vystoupit*; a passenger only gets *Kamera* and *Vystoupit*.
Phones and tablets: joystick + buttons (*Těžit, Použít, Skok, Běh, Batoh, Výroba, Pohled…*), landscape only.

*Kód:* keyboard and mouse `client/src/player/player.js`, touch `client/src/ui/touch.js`, settings `client/src/menu/settings.js`.

## 13. Usage statistics (OFF)
Scaffolding only: aggregate PostHog events for a few inventory window actions. It is **switched off** (empty key, opt-in `false`)
and **collects nothing**. Activation is prohibited until a privacy review; see [ANALYTICS.md](ANALYTICS.md).

*Kód:* `client/src/ui/analytics.js`, calls in `client/src/ui/inventory-ui.js`, tests `tests/unit/analytics.test.mjs`.

### Flight potion chat shortcut

Type exactly potion in the in-game chat (T, Enter; whitespace/case ignored) to receive one Lektvar nekonečného létání. Available in solo, browser-hosted and Node games through the existing give message; ordinary chat is unchanged. Right-click the bottle to consume it and enable flight without a countdown (Space up, Shift down). flyT=100000 is a reserved, finite JSON-safe value, preserved by existing saves and server cleanMe; movement never decrements it and the HUD displays ∞. Apples and wings cannot shorten it. Prison still clears/blocks flight under existing rules. A full solo backpack reports that it is full. The item is separate from owner-only XP potions and donor bonuses.
