// HISTORICAL since 20 December 2026: the old game (tag old-game-20261220), not played in the first level. The story is docs/THE-STORY.md.   (task SL1)
// Pure rules. A sentence suggests properties. The force and those properties decide the result.
// Keep evidence separate so a different language reader can supply the same card later.
export type Force = 'glare' | 'gale' | 'hush';
export type Matter = 'mirror' | 'veil' | 'anchor' | 'song' | 'prism' | 'wing' | 'leaf' | 'paper' | 'signal';
export const winds = {
  glare: { name: 'White light', omen: 'The light will bleach the letters off the bells.', hint: 'What could turn light aside or cast a shadow?', example: 'a river of polished silver', color: 0xffc36a },
  gale: { name: 'Crosswind', omen: 'A gale is lifting the bells from their hooks.', hint: 'Let the wind through, bend with it or hold fast.', example: 'a lattice of deep roots', color: 0x56e8e4 },
  hush: { name: 'Hush', omen: 'The Warden is swallowing the last echoes.', hint: 'Could the gardener hear a tune, or see a signal?', example: 'a chorus of tiny frogs', color: 0xd3a2ff },
} as const;
const traits = {
  reflect: /\b(mirrors?|silver(ed)?|chrome|polished|reflect(?:s|ed|ing|ive|ion|ions|ors?)?|shiny|shining metal|bounce\w*|foil|looking glass|still water|redirect\w*)\b/,
  split: /\b(refract\w*|prisms?|rainbows?|diamonds?|crystals?|lenses|lens|diffract\w*|scatter\w*|kaleidoscope\w*|stained glass|glass triangles?|raindrops?|droplets?)\b/,
  shade: /\b(shade\w*|shadow\w*|opaque|black|blackout|dark\w*|eclipse|umbrellas?|canop\w*|curtains?|tarp\w*|blinds?|cloud\w*|fog|mist|ink|smoke|night|absorb\w*|cloak\w*)\b/,
  wall: /\b(walls?|shield\w*|parasol\w*|awnings?|barrier\w*|dome\w*|boulder\w*|mountains?|castle\w*|forts?|fortress(?:es)?|fortifications?|towers?|shell\w*|bricks?|screens?|roof\w*|blocks?|blankets?)\b/,
  clear: /\b(glass|transparent|clear|invisible|see through)\b/,
  air: /\b(nets?|grates?|grids?|sieves?|webs?|webbing|lace|mesh\w*|porous|perforat\w*|holes?|lattice\w*|vents?|let\w* .{0,18}through|tunnels?|filter\w*)\b/,
  hold: /\b(root\w*|earth|anchor(?:s|ed|ing)?|moor(?:ing|ed|s)?|bolts?|cement|heavy|weights?|weighted|stone\w*|granite|rocks?|concrete|iron|lead weights?|mountains?|boulders?|gravity|magnet\w*|chains?|lock\w*|knots?|ropes?|glue|sticky|vine\w*|tether\w*|tie[ds]?|tying|bind\w*|trees?|fasten\w*|nails?|freeze\w*|hooks?)\b/,
  bend: /\b(bamboo|reed\w*|bend\w*|flex\w*|willow\w*|swirl\w*|sails?|kites?|wings?|feathers?|windmills?|fans?|turbines?|counterwind|opposite wind|reverse the wind|propeller\w*|spin\w*|spinning)\b/,
  live: /\b(leaf|leaves|roots?|trees?|bamboo|forest\w*|garden\w*|willow\w*|flowers?|blooms?|vines?|brambles?|hedges?)\b/,
  ring: /\b(reson\w*|vibrat\w*|echo\w*|chimes?|bells?|drums?|gongs?|tuning forks?|bronze|brass|copper|steel|rattle\w*|bellsong|rings?|ringing|ringers?|harps?|strings?|guitar\w*|pianos?|trumpets?|flutes?|horns?|speakers?|amplif\w*)\b/,
  sing: /\b(sing\w*|choir\w*|chorus\w*|music\w*|sound\w*|songs?|voices?|whistl\w*|scream\w*|nois\w*|clap\w*|thunder\w*|croak\w*|chirp\w*|hums?|humming|hummed|pulses? of sound|bagpipes?|flocks? of birds|birds?|frogs?|crickets?|roar\w*|melod\w*|orchestra\w*|rhythm\w*|shout\w*|howl\w*|loud\w*|yell\w*|laughter|waterfalls?)\b/,
  // The hush can suppress sound, but a message can cross it by sight.
  signal: /\b(?:lights|light$|light (?:signals?|beams?|pulses?|shows?|trails?)|(?:signal|flashing|blinking|pulsing|guiding|of|with) light|lanterns?|beacons?|fireflies|glowworms?|flares?|semaphore|morse(?: code)?|sign language|hand signals?|signal flags?|wave (?:a |the )?flag|(?:write|draw|paint) (?:it |a message |words? )?(?:in|across|on) the sky|(?:written|paper|glowing|silent) (?:note|letter|message)s?|paper swallows?)\b/,
  soft: /\b(silent|silence|mute\w*|soundproof\w*|voiceless|deaf|vacuum|noiseless)\b/,
  thin: /\b(tiny|featherlight|delicate|paper|flimsy|fragile|soap|bubble\w*)\b/,
};
export type Property = keyof typeof traits;
export function readCard(text: string) {
  const phrase = text.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const fields = new Set<Property>();
  // Distinguish the threatened object from the invention. A blanket *around the
  // bell* is still just a blanket. Ringing that bell is an action in its own right.
  const positive = phrase
    .replace(/\b(?:without|no|not|never|dont|cannot|cant) (?:using |use |a |any |the )?(?:sign language|hand signals?|signal flags?|morse code|(?:flashing |blinking )?lights?)\b/g,' ')
    .replace(/\b(?:break|shatter|dispel|fight|pierce|cut through|end|drown out) (?:the )?(?:hush|silence)\b/g,' ')
    .replace(/\b(?:around|over|under|beneath|across|above|onto|on|against|behind|for|covering|protect(?:s|ing)?|to|from) (?:all )?(?:(?:the|my|our|these|those|three|last|first|second|third|remaining) )+bells?\b/g,' ')
    .replace(/\bshield(?:s|ing)? (?:the |our |my )bells?\b/g,' shield ')
    .replace(/\b(?:make|let|keep|have) (?:the |my |our )bells?\b/g,' ')
    .replace(/\b(?:doesnt|does not|wont|will not|cannot|cant|never) (?:let|allow) (?:the )?(?:light|sun|beam|ray) (?:pass|through|in)\b/g,' opaque ')
    .replace(/\b(?:doesnt|does not|wont|will not|cannot|cant|never) (?:move|budge|blow away|fly away)\b/g,' anchored ')
    .replace(/\b(?:doesnt|does not|wont|will not|cannot|cant|never) (?:make (?:a |any )?sound|ring|sing|vibrate)\b/g,' silent ')
    .replace(/\b(?:no|without|not|never|doesnt|wont|non) (?:a |the |any )?(?:shiny |silver |polished |heavy |loud )?[a-z]+/g,' ');
  for (const k of Object.keys(traits) as Property[]) if (traits[k].test(positive)) fields.add(k);
  return fields;
}
export type Result = { ok: boolean; form: Matter; why: string; returnWave: boolean };
export function counter(force: Force, properties: Set<Property>): Result {
  const has = (k: Property) => properties.has(k);
  const win = (form: Matter, why: string, returnWave = false) => ({ ok: true, form, why, returnWave });
  const miss = (why: string, form: Matter = 'paper') => ({ ok: false, form, why, returnWave: false });
  if (!properties.size) return miss('I can fold the words. What does your invention do?');
  if (force === 'glare') {
    if (has('reflect')) return win('mirror', 'His own light runs back up the beam!', true);
    if (has('split')) return win('prism', 'One white ray splits into a hundred colours.', true);
    if (has('shade')) return win('veil', 'In its shadow the writing stays bright.');
    if (has('clear')) return miss('The light passes straight through.', 'prism');
    if (has('wall') || has('live')) return win(has('live') ? 'leaf' : 'veil', 'A patch of shade saves the ink.');
    return miss('The light slips around it. The bell needs shade.');
  }
  if (force === 'gale') {
    if (has('air')) return win('wing', 'The gust slips through the gaps. The bell stays.');
    if (has('bend')) return win('wing', 'It turns the gale into lift. The skiff rises!', true);
    if (has('hold') && !has('thin')) return win(has('live') ? 'leaf' : 'anchor', 'The mooring holds against the wind.');
    return miss(has('thin') ? 'Too light to hold the line.' : 'The gust carries it off. How could it hold on?', has('reflect') ? 'mirror' : 'paper');
  }
  if (has('signal')) return win('signal', 'The message slips through in light.');
  if (has('soft')) return miss('The stillness swallows that sound too.');
  if (has('ring')) return win('song', 'The bell takes up the vibration and answers!', true);
  if (has('sing')) return win('song', 'A second voice breaks the silence.');
  return miss('Can it sing, or carry a signal?', has('live') ? 'leaf' : 'paper');
}

export function nextWind(cleared: Force[], last?: Matter): Force | null {
  // A surface that held the light catches the wind. A porous answer invites silence.
  const order: Force[] = last === 'prism' || last === 'leaf' || last === 'wing'
    ? ['hush', 'gale', 'glare'] : ['glare', 'gale', 'hush'];
  return order.find(k => !cleared.includes(k)) ?? null;
}
// What the same call sounds like to the two couriers. A force identifies a
// neighbour even when a different first cast changes the order of the last two.
export const signals = {
  glare: { who: 'The baker', clue: 'An apron goes up. Two children duck into its shade.',
    answer: '“I can see you, Zip!”', idea: 'a patch of shade under a flowering tree' },
  gale: { who: 'The kite flyer', clue: 'The wind whistles through the holes in a patchwork kite.',
    answer: '“I’ve got the line!”', idea: 'a net made of kite string' },
  hush: { who: 'The gardener', clue: 'A trowel on a rail. Two taps, a pause, then three.',
    answer: '“There you are!”', idea: 'a chorus of singing birds' },
} as const;

// Offer a way to reuse the opening rescue. The regular reader judges these too.
export function rememberedCast(force: Force, route: Route | null): string {
  if (force === 'glare' && route === 'bloom') return 'a canopy of the flowers that caught Mira’s page';
  if (force === 'glare' && route === 'canopy') return 'the canopy I made for Mira’s page';
  if (force === 'gale' && route === 'lift') return 'wings like the ones that lifted the page';
  if (force === 'gale' && route === 'chase') return 'my scarf tied to the mooring';
  if (force === 'gale' && route === 'kite') return 'a kite that turns the gale into lift';
  if (force === 'hush' && route === 'music') return 'the song that called Mira’s page back';
  if (force === 'hush' && route) return 'Follow my lights';
  return signals[force].idea;
}
export const noteSequence = [0, 2, 4] as const;
export const routeLines = {
  bloom: 'You caught my page with a flower. I’m keeping that one.',
  chase: 'You outran the wind. Wait till I tell the wind.',
  kite: 'A kite for a page. I should have thought of that.',
  lift: 'You gave my page a lift. Now it owes you one.',
  music: 'You called it back with music. I heard you from here.',
  canopy: 'You made a landing place for a page. Clever.',
} as const;
export type Route = keyof typeof routeLines;
export function deliveryRoute(text: string, kind: string): Route | null {
  const p = readCard(text);
  if (/\bkites?\b/i.test(text)) return 'kite';
  if (kind === 'sound' || p.has('sing') || p.has('ring')) return 'music';
  if (kind === 'carry' || p.has('bend') || /\b(fly|flying|float\w*|balloons?|clouds?)\b/i.test(text)) return 'lift';
  if (p.has('air') || p.has('wall') || p.has('live') || p.has('shade') || ['span','climb'].includes(kind)) return 'canopy';
  return null;
}
