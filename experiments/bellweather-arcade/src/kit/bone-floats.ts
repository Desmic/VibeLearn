import * as T from 'three';

// A skinned mesh's bone numbers kept as floats (task LD1). The shader reads them as floats; given whole numbers, Windows' graphics layer
// (ANGLE on Direct3D 11, what Chrome draws with there) cannot use the vertex program it built beside the page, because the input is of
// another kind than the shader says, and builds a second one the first time each is drawn with: 50 to 180 ms of a stopped picture for
// every program that draws a person, the shadow pass's too, wherever in the game it is first met. As floats the first one fits. The
// numbers are the same (a bone's number is far below what a float holds exactly); 8 bytes a vertex more on the card. Game-agnostic.
const bind = T.SkinnedMesh.prototype.bind;
T.SkinnedMesh.prototype.bind = function (this: T.SkinnedMesh, ...a: Parameters<typeof bind>) {
  const g = this.geometry, s = g?.getAttribute?.('skinIndex');
  if (s && s.itemSize === 4 && !(s.array instanceof Float32Array)) {
    const f = new Float32Array(s.count * 4); for (let i = 0; i < s.count; i++) for (let k = 0; k < 4; k++) f[i * 4 + k] = s.getComponent(i, k);
    g.setAttribute('skinIndex', new T.BufferAttribute(f, 4));
  }
  return bind.apply(this, a);
};
