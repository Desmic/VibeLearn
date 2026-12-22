import * as T from 'three';

/** A picture file as a texture, decoded beside the page (task LD1). three's TextureLoader gives the card an <img>, which the browser
 *  decodes on the page's own thread when it is first drawn with: 80 ms (up to 330) for each 4096 x 4096 picture, all in the first
 *  frame. createImageBitmap decodes on the browser's workers; the pixels are the same (no colour conversion, no alpha multiplied in).
 *  The picture is the right way up for glTF's coordinates (flipY false). Game-agnostic. */
export async function loadPicture(url: string): Promise<T.Texture> {
  if (typeof createImageBitmap === 'undefined') { const t = await new T.TextureLoader().loadAsync(url); t.flipY = false; return t; }
  const image = await new T.ImageBitmapLoader().setOptions({ premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).loadAsync(url);
  const t = new T.Texture(image as unknown as HTMLImageElement); t.flipY = false; t.needsUpdate = true; return t;
}
