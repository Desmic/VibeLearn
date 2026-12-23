// The Blank (task TS4; docs/reviews/aaa-20261223/critic-art.md art-6; docs/WORLD-BIBLE.md, the material "Blank"): one drawing for what a
// cold, exact hand makes: circles and straight lines at equal intervals, satin white, no grain, with one thin red line down the middle of
// each band. Anything drawn with it looks like the work of the same maker. Colours are in the renderer's linear light.

export const BLANK = {
  white: [.86, .89, .93] as const, red: [.74, .02, .05] as const,
  /** a dome's arcs: how many, evenly round its foot; how many of those steps each arc's radius spans; half the width of the white band and of the red line (m) */
  arcs: 14, span: 2, band: .07, line: .011,
};

const f = (n: number) => n.toFixed(4), v = (c: readonly number[]) => `vec3(${c.map(f).join(', ')})`;
/** GLSL: `blankArcs(p, R)`, metres from the middle of the nearest arc on a dome of radius R, at p = (metres round its foot, height). Each arc is
 *  a true circle about a point of the foot, all of one size: they leave the ground upright, cross as pointed bays and all touch one ring at the
 *  crown. (Great circles would be even too, but from inside a dome they look like straight lines.) p.x = 0 is the middle of a bay.
 *  `blankBand(d, w, px)`: how much of a band (half width w) is there; px: a pixel's size in metres */
export const BLANK_GLSL = `
  const vec3 BLANK_WHITE = ${v(BLANK.white)}, BLANK_RED = ${v(BLANK.red)}; const float BLANK_BAND = ${f(BLANK.band)}, BLANK_LINE = ${f(BLANK.line)};
  const float BLANK_STEP = 6.28318531 / ${f(BLANK.arcs)}, BLANK_RHO = BLANK_STEP * ${f(BLANK.span)};
  float blankArc(float lam, float c, float w){ float u = (fract((lam - w) / BLANK_STEP) - .5) * BLANK_STEP; return abs(acos(clamp(c * cos(w + u), -1., 1.)) - BLANK_RHO); }
  float blankArcs(vec2 p, float R){ float s = clamp(p.y / R, 0., .9999), c = sqrt(1. - s * s), lam = p.x / R, w = acos(clamp(cos(BLANK_RHO) / c, -1., 1.));
    return min(min(blankArc(lam, c, w), blankArc(-lam, c, w)), abs(asin(s) - BLANK_RHO)) * R; }
  float blankBand(float d, float w, float px){ return clamp((w - d) / px + .5, 0., 1.) * min(1., 2. * w / px); }`;
