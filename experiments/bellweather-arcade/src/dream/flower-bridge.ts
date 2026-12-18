import * as T from 'three';

// One vertex-coloured mesh. Each copy of the same cast shares its geometry, including
// the wave of buds opening from Zip's end. Local +X is the span, like the other bridges.
export function flowerBridge(colour: string | null | undefined, glow: number) {
  const points: number[] = [], colours: number[] = [], faces: number[] = [];
  const buds: { start: number; end: number; centre: T.Vector3; delay: number }[] = [];
  const vertex = (v: T.Vector3, c: T.Color) => {
    points.push(v.x, v.y, v.z);
    colours.push(c.r, c.g, c.b);
    return points.length / 3 - 1;
  };
  const tau = Math.PI * 2, V = T.Vector3;
  const root = new T.Color('#21645a'), leaf = new T.Color('#70bd70'), mint = new T.Color('#b2e79b');
  const gold = new T.Color('#ffb52e'), honey = new T.Color('#fff2a2');
  // Swept, intertwined stems. The broad central ones form the walking surface.
  function vine(path: (u: number) => T.Vector3, width: number, height: number, shade: T.Color) {
    for (let i = 0; i <= 40; i++) {
      const p = path(i / 40);
      for (let j = 0; j < 8; j++) {
        const a = j * tau / 8;
        const n = vertex(new V(p.x, p.y + height * Math.cos(a), p.z + width * Math.sin(a)),
          root.clone().lerp(shade, .5 + .5 * Math.cos(a)));
        const m = j === 7 ? n - 7 : n + 1;
        if (i) faces.push(n - 8, m - 8, n, n, m - 8, m);
      }
    }
  }
  for (let i = -3; i <= 3; i++) {
    vine(u => new V(4 * u, -.022 + .012 * Math.sin(3 * tau * u + i * 1.6),
      .17 * i + .036 * Math.sin(2 * tau * u + i)), .115, .066, i % 2 ? mint : leaf);
  }
  // A cupped petal with a lifted ridge, darker at the base.
  function petal(p: T.Vector3, axis: T.Vector3, side: T.Vector3, up: T.Vector3, base: T.Color, tip: T.Color) {
    const at = (x: number, y: number, z: number) => p.clone().addScaledVector(axis, x).addScaledVector(side, y).addScaledVector(up, z);
    const a = vertex(p, base);
    vertex(at(.52, -.42, .16), tip); vertex(at(.52, 0, .34), tip);
    vertex(at(.52, .42, .16), tip); vertex(at(1, 0, .48), tip);
    faces.push(a, a+1, a+2, a, a+2, a+3, a+1, a+4, a+2, a+2, a+4, a+3);
  }
  for (const sign of [-1, 1]) {
    const rail = (u: number) => new V(u * 4, .34 + .13 * Math.cos(2 * tau * u), sign * (.61 + .035 * Math.sin(3 * tau * u)));
    vine(rail, .054, .052, leaf);
    vine(u => rail(u).add(new V(0, .077 * Math.cos(5 * tau * u), .067 * Math.sin(5 * tau * u))), .029, .032, mint);
    for (let i = 0; i <= 8; i++) {
      const p = rail(i / 8);
      vine(u => new V(p.x + .08 * Math.sin(Math.PI * u), p.y * u, p.z), .029, .034, leaf);
    }
    for (let i = 0; i < 15; i++) {
      const u = (i + .5) / 15, p = rail(u);
      const r = .125 + .042 * Math.sin(i * 2.3 + sign);
      const normal = new V(-.64, .85, sign * .43).normalize();
      const across = new V(0, 0, 1).cross(normal).normalize(), along = normal.clone().cross(across);
      petal(p, new V(.09, .04, sign * .23), new V(.17, 0, 0), new V(0, .09, 0), root, leaf);
      p.y += .055;
      const start = points.length;
      const tint = new T.Color(colour ?? ['#ff5180','#ffaf9a','#fff0cd','#f46aaa'][i % 4]);
      for (let j = 0; j < 7; j++) {
        const a = j * tau / 7 + i;
        const axis = across.clone().multiplyScalar(Math.cos(a)).addScaledVector(along, Math.sin(a));
        petal(p, axis.clone().multiplyScalar(r), normal.clone().cross(axis).multiplyScalar(r),
          normal.clone().multiplyScalar(r), tint.clone().multiplyScalar(.46), tint);
      }
      const peak = vertex(p.clone().addScaledVector(normal, r * .56), honey);
      for (let j = 0; j < 8; j++) {
        const a = j * tau / 8;
        const n = vertex(p.clone().addScaledVector(across, Math.cos(a) * r * .37).addScaledVector(along, Math.sin(a) * r * .37).addScaledVector(normal, r * .2), gold);
        faces.push(peak, n, j === 7 ? peak + 1 : n + 1);
      }
      buds.push({ start, end: points.length, centre: p, delay: u * .86 });
    }
  }
  const geometry = new T.BufferGeometry(), position = new T.Float32BufferAttribute(points, 3);
  geometry.setAttribute('position', position);
  geometry.setAttribute('color', new T.Float32BufferAttribute(colours, 3));
  geometry.setIndex(faces);
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  const mesh = new T.Mesh(geometry, new T.MeshLambertMaterial({
    vertexColors: true, side: T.DoubleSide, emissive: '#ffc26c', emissiveIntensity: .035 + .3 * glow,
  }));
  mesh.name = 'flower-bridge';
  const offsets = new Float32Array(points.length);
  for (const {start, end, centre} of buds) {
    for (let i = start; i < end; i += 3) {
      offsets[i] = points[i] - centre.x; offsets[i+1] = points[i+1] - centre.y; offsets[i+2] = points[i+2] - centre.z;
    }
  }
  function bloom(time: number) {
    for (const {start, end, delay} of buds) {
      const k = T.MathUtils.smoothstep(time - delay, 0, .42);
      for (let i = start; i < end; i++) position.array[i] = points[i] - offsets[i] * .94 * (1 - k);
    }
    position.needsUpdate = true;
    return time >= 1.28;
  }
  return { mesh, bloom };
}
