"""(task LT1) the light plan's lines in files that are not mine.
  python lt1-wire.py <copy>/src            puts them into a BUILD COPY (a folder under _scratch_review)
  python lt1-wire.py --check <any>/src     writes nothing; says for each line: there already, fits, or DOES NOT FIT (ends 1)
All places are looked for first: if one is missing, nothing is written. A line that is there already is left alone.
Owners: main.ts FG1 (two of the three; the `cloud` one goes with painted.ts), city/court-place.ts WL1, painted.ts TQ1."""
import sys
CHECK = '--check' in sys.argv; R = [a for a in sys.argv[1:] if a != '--check'][0].replace('\\', '/')
if not CHECK and '_scratch_review' not in R: sys.exit('lt1-wire: this is not a build copy: ' + R)
WIRE = {
  'main.ts': [
    ('FG1', "import { warmUp } from './kit/warm';", "import { buildLightPlan } from './kit/light-plan';import { FIRST_WORDS_LIGHT, FIRST_WORDS_LIGHT_OWN, lightNow } from './worlds/first-words-light-plan';   // (task LT1)\nimport { warmUp } from './kit/warm';", 'buildLightPlan }'),
    ('FG1', "(window as any).__vlMood=skyMood;(window as any).__vlPaintStyle=setPaintStyle;(window as any).__vlWater=tickWater;\n",
     "(window as any).__vlMood=skyMood;(window as any).__vlPaintStyle=setPaintStyle;(window as any).__vlWater=tickWater;\n"
     "if(skyMood&&paintedParams.get('level')==='city'&&paintedParams.get('light')!=='0'){const plan=buildLightPlan({scenes:FIRST_WORDS_LIGHT,own:FIRST_WORDS_LIGHT_OWN,now:()=>lightNow(zip.position)});skyMood.lay((m,t)=>plan.over(m,t));(window as any).__vlLight=plan}   // (task LT1) the level's light, scene by scene; light=0: the place's own moods\n", '__vlLight=plan'),
    ('TQ1', "bandY:m.bandY,bandFall:m.bandFall})}", "bandY:m.bandY,bandFall:m.bandFall,cloud:m as any/* (task LT1) a cloud's shade, when the light plan has one */})}", 'cloud:m as any'),
  ],
  'city/court-place.ts': [
    ('WL1', "    const light = st?.sunIntensity !== undefined ? st.sunIntensity / OA_WALL_HAZE.sun : undefined;",
     "    const light = st?.sunIntensity !== undefined ? st.sunIntensity / OA_WALL_HAZE.sun * ((st as { wallLight?: number }).wallLight ?? 1) : undefined;   // (task LT1) the wall can be quieter than the sun", 'wallLight'),
  ],
  'painted.ts': [
    # GP1 found it: three clones a material's uniforms, textures too, and the clone does not hear `needsUpdate`, so a change of style reached a drawn material only by luck
    ('TQ1', "styleTex.minFilter = styleTex.magFilter = T.NearestFilter; styleTex.needsUpdate = true;\n",
     "styleTex.minFilter = styleTex.magFilter = T.NearestFilter; styleTex.needsUpdate = true;\n"
     "styleTex.clone = () => styleTex;   // (task LT1, found by GP1) three clones a material's uniforms, textures too, and a clone does not hear needsUpdate: every material holds this one, so a change of light reaches what is already drawn\n", 'styleTex.clone ='),
    ('TQ1', "  band: T.Color; bandK: number; bandY: number; bandFall: number }\n",
     "  band: T.Color; bandK: number; bandY: number; bandFall: number;\n"
     "  /** (task LT1) the shade of a cloud: its middle on the ground (world metres), its half widths, how much of the sun it takes (0: none) */\n"
     "  cloud?: { cloudX?: number; cloudZ?: number; cloudRX?: number; cloudRZ?: number; cloudK?: number } }\n", 'cloud?: {'),
    ('TQ1', "styleData[21] = st.bandFall;\n",
     "styleData[21] = st.bandFall;\n"
     "  const q = st.cloud; if (q) { styleData[22] = q.cloudX ?? 0; styleData[23] = q.cloudZ ?? 0; styleData[25] = q.cloudRX ?? 1; styleData[26] = q.cloudRZ ?? 1; styleData[27] = q.cloudK ?? 0; }   // (task LT1)\n", 'q.cloudX'),
    ('TQ1', "let installed = false;\n",
     "// (task LT1) a cloud's shade on everything the sun lights, followed down the sun's ray to the ground; its edge is broken by the brush, large and small\n"
     "const CLOUD_SHADE = /* glsl */ `\n"
     "{ vec4 cA = vlStyle(5.), cB = vlStyle(6.);\n"
     "  if (cB.a > 0. && vlWorldPos.y > -6.) { vec3 cSun = vlStyle(2.).xyz; vec2 cP = vlWorldPos.xz - cSun.xz * (vlWorldPos.y / max(.25, cSun.y));\n"
     "    float cEdge = texture2D(vlStrokeTex, cP * .045).r * .6 + texture2D(vlStrokeTex, cP.yx * .17).r * .4 - .5;\n"
     "    vlLit *= 1. - cB.a * (1. - smoothstep(.93, 1.05, length((cP - cA.ba) / max(cB.gb, vec2(.1))) + cEdge * .7)); }\n"
     "}\n`;\n\nlet installed = false;\n", 'CLOUD_SHADE = '),
    ('TQ1', "        ${court && withStrokes ? COURT_LIGHT : ''}\n", "        ${court && withStrokes ? COURT_LIGHT : ''}\n        ${CLOUD_SHADE}\n", '${CLOUD_SHADE}'),
    # the rim is for edges; flat ground seen at a low angle took it whole, and its warm light turned blue shade grey-violet
    ('TQ1', "      float vlBack = saturate(dot(-geometryViewDir, directionalLights[0].direction));\n",
     "      vlFres *= 1. - .85 * smoothstep(.96, .995, dot(geometryNormal, (viewMatrix * vec4(0., 1., 0., 0.)).xyz));   // (task LT1) an edge has a rim, a floor has none: at a low angle its warmth greyed the blue shade\n"
     "      float vlBack = saturate(dot(-geometryViewDir, directionalLights[0].direction));\n", 'vlFres *='),
  ],
}
bad, out = 0, {}
for f, steps in WIRE.items():
    p = f'{R}/{f}'; s = open(p, encoding='utf8', newline='').read(); nl = '\r\n' if '\r\n' in s else '\n'; n = 0
    for who, old, new, sign in steps:
        if sign in s: print(f'  {f:20} {who}  there already  {sign}'); continue
        old, new = old.replace('\n', nl), new.replace('\n', nl); k = s.count(old)
        if k != 1: bad += 1; print(f'  {f:20} {who}  DOES NOT FIT (found {k} times)  {old[:90].strip()}'); continue
        s = s.replace(old, new); n += 1; print(f'  {f:20} {who}  fits           {sign}')
    out[p] = (s, n)
if 'sunTurned' not in open(f'{R}/main.ts', encoding='utf8').read(): print('  NOTE main.ts has no `sunTurned` (FG1): run fg1-wire.py too, or a cut of the sun can keep the old shadows (LT1-R2)')
if bad: sys.exit(f'lt1-wire: {bad} do not fit; nothing was written')
if not CHECK:
    for p, (s, n) in out.items():
        if n: open(p, 'w', encoding='utf8', newline='').write(s)
print('lt1-wire:', 'checked, all fit or are there' if CHECK else 'wired')
