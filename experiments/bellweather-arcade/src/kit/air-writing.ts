import * as T from 'three';

// A line written in the air by a hand (task MI1): letters in a brush face with a dark edge, uncovered from left to right behind a
// bright nib, in parts that may each have their own colour (one writer's, then another's). A part may be added later: what
// stands glides over to make room. The line keeps its face to the lens and its size in the picture, so it reads on a phone;
// left open, a soft mote breathes where the next word would go. It can go white and thin out.
// Game-agnostic: the words, colours and face come in as data.   (task MI1)

export interface AirPart { text: string; color: string }   // (task MI1)
export interface AirWritingOpts { face: string; edge: string; /** a letter's height as a share of the picture's */ size?: number; /** letters a second */ pace?: number }   // (task MI1)

const W = 2048, H = 224, PX = 118, PAD = 60;   // (task MI1)

export function airWriting(o: AirWritingOpts) {   // (task MI1)
  const root = new T.Group(); root.name = 'air-writing'; root.visible = false;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d')!;
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
  const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, toneMapped: false, side: T.DoubleSide,
    uniforms: { uMap: { value: tex }, uTo: { value: 0 }, uFade: { value: 1 }, uWhite: { value: 0 }, uT: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform sampler2D uMap; uniform float uTo, uFade, uWhite, uT; varying vec2 vUv;
      float n(vec2 p){ return fract(sin(dot(floor(p), vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){ vec4 t = texture2D(uMap, vUv); float shown = 1. - smoothstep(uTo - .004, uTo + .004, vUv.x);
        float d = n(vUv * vec2(420., 46.)); float a = t.a * shown * smoothstep(d * .8 - .02, d * .8 + .2, uFade);
        float ink = smoothstep(.12, .4, max(t.r, max(t.g, t.b))); vec3 k = mix(t.rgb, vec3(1.), uWhite * ink); /* (the dark edge stays, or white letters cannot be read) */ k += smoothstep(uTo - .02, uTo, vUv.x) * shown * .35;
        gl_FragColor = vec4(k, a); if (gl_FragColor.a < .01) discard;
        #include <colorspace_fragment>
      }` });
  const plate = new T.Mesh(new T.PlaneGeometry(1, 1), mat); plate.renderOrder = 60; plate.frustumCulled = false; root.add(plate);
  const dot = (() => { const q = document.createElement('canvas'); q.width = q.height = 64; const x = q.getContext('2d')!, r = x.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.3, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = r; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(q); })();
  const nib = new T.Sprite(new T.SpriteMaterial({ map: dot, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, toneMapped: false })); nib.renderOrder = 61; root.add(nib);
  let parts: AirPart[] = [], ends: number[] = [], width = 0, to = 0, open = false, fadeTo = 1, fadeSecs = 1, whiteTo = 0, clock = 0, mid = 0, scale = 1;
  const v = new T.Vector3();
  const font = () => { g.font = `400 ${PX}px "${o.face}", Georgia, serif`; g.textBaseline = 'middle'; g.textAlign = 'left'; g.lineJoin = 'round'; };
  function draw() {   // (task MI1)
    font(); let all = 0; const wide = parts.map(p => g.measureText(p.text).width); for (const w of wide) all += w;
    const fit = Math.min(1, (W - PAD * 2) / Math.max(1, all)); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(fit, 0, 0, fit, PAD, H / 2);
    let x = 0; ends = []; parts.forEach((p, i) => { g.shadowColor = o.edge; g.shadowBlur = 16; g.strokeStyle = o.edge; g.lineWidth = 15; g.strokeText(p.text, x, 0); g.shadowBlur = 0; g.fillStyle = p.color; g.fillText(p.text, x, 0); x += wide[i]; ends.push(PAD + x * fit); });
    g.setTransform(1, 0, 0, 1, 0, 0); width = PAD + x * fit; tex.needsUpdate = true;
  }
  void document.fonts.load(`400 ${PX}px "${o.face}"`).then(() => { if (parts.length) draw(); }).catch(() => { /* the fallback face stays */ });
  const api = {   // (task MI1)
    root, at: new T.Vector3(),
    get text() { return parts.map(p => p.text).join(''); },
    /** its width and height where it stands (m) */
    get size() { return { w: Math.max(0, width - PAD) * scale, h: PX * 1.25 * scale }; },   // (task MI1)
    /** how far it reaches to the left and to the right of its place (m): not the same while it is open or something was just added */
    get span() { return { l: Math.max(0, mid - PAD) * scale, r: Math.max(0, width - mid) * scale }; },   // (task MI1, MI1-D12)
    /** every letter of it stands */
    get written() { return to >= width - 1; },
    /** begin anew with these parts; `left` open: the mote waits at the end */
    write(p: AirPart[], left = false) { parts = p.slice(); draw(); to = PAD * .6; mid = width / 2; open = left; root.visible = true; mat.uniforms.uFade.value = fadeTo = 1; mat.uniforms.uWhite.value = whiteTo = 0; },
    add(p: AirPart, left = false) { const was = width; parts.push(p); draw(); to = Math.min(to, was); open = left; },
    /** the nib, in the world (the writer's hand follows it) */
    nib: new T.Vector3(),
    /** all of it stands at once */
    finish() { to = width; }, whiten(now = false) { whiteTo = 1; if (now) mat.uniforms.uWhite.value = .75; }, fade(secs = 1.2) { fadeTo = 0; fadeSecs = secs; open = false; },
    tick(dt: number, cam: T.PerspectiveCamera) {   // (task MI1)
      if (!root.visible) return; clock += dt; const U = mat.uniforms; U.uT.value = clock;
      to = Math.min(width, to + dt * (o.pace ?? 15) * PX * .42); U.uTo.value = to / W;
      const gap = open ? PX * 1.5 : 0; mid += ((width + gap) / 2 - mid) * Math.min(1, dt * 4);
      U.uWhite.value += (whiteTo - U.uWhite.value) * Math.min(1, dt * 5); if (fadeTo < U.uFade.value) U.uFade.value = Math.max(0, U.uFade.value - dt / fadeSecs); if (U.uFade.value <= .001) { root.visible = false; return; }
      const d = Math.max(1.2, cam.position.distanceTo(api.at)), tall = 2 * d * Math.tan(cam.fov * Math.PI / 360), want = (o.size ?? .085) * tall / PX; let k = want;   // (m a pixel)
      k = Math.min(k, tall * cam.aspect * .62 / Math.max(1, width - PAD)); scale += (k - scale) * (scale === 1 || scale > k * 1.3 /* (task SB3: the lens has cut to a place near it: for a moment it filled the picture) */ ? 1 : Math.min(1, dt * 6));
      root.position.copy(api.at); root.quaternion.copy(cam.quaternion); plate.scale.set(W * scale, H * scale, 1); plate.position.set((W / 2 - mid) * scale, 0, 0);
      const writing = to < width - 1, x = (writing ? to : width + PX * .75) - mid; nib.visible = writing || open; nib.position.set(x * scale, writing ? Math.sin(clock * 31) * PX * .22 * scale : 0, .01); nib.scale.setScalar(PX * scale * (writing ? 1.1 : .75 + .2 * Math.sin(clock * 3.2))); (nib.material as T.SpriteMaterial).opacity = writing ? 1 : .65 + .3 * Math.sin(clock * 3.2);
      root.updateMatrixWorld(); api.nib.copy(v.copy(nib.position)).applyMatrix4(root.matrixWorld);
    },
    dispose() { root.removeFromParent(); tex.dispose(); mat.dispose(); plate.geometry.dispose(); dot.dispose(); (nib.material as T.Material).dispose(); },
  };
  return api;
}
