// The page's own 2D canvases are drawn in main memory unless one asks for the card (task LD1). On the card, Chrome's 2D renderer builds a
// program of its own the first time it meets each kind of drawing (a gradient, a clip, a blend, a dash), 130 to 400 ms each on a cold start
// on D3D11, on the one thread every WebGL call goes through too: some twenty of them stood in front of the game's own programs, and
// a new kind of drawing in play stopped the picture the same way. These canvases are small and mostly drawn once, to be sent as textures.
// Import it before anything that draws one. `getContext('2d', { willReadFrequently: false })` keeps a canvas on the card. Game-agnostic.
const get = HTMLCanvasElement.prototype.getContext;
HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, options?: Record<string, unknown>) {
  return (get as (k: string, o?: unknown) => unknown).call(this, kind, kind === '2d' && options?.willReadFrequently === undefined ? { ...options, willReadFrequently: true } : options);
} as typeof get;
export {};
