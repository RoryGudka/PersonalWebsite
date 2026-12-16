import type { Vec3 } from "./math";

export type Model = {
  mats: string[];
  verts: number;
  index: number;
  groups: [name: string, firstVertex: number, firstIndex: number, count: number, lo: Vec3, size: Vec3][];
  /** Where the corner of the circuit board sits in the lock. */
  brd: Vec3;
  nets: Record<string, number>;
  parts: Record<string, [x: number, y: number, value: string]>;
};
export type Mesh = { model: Model; verts: ArrayBuffer; index: Uint16Array };
export type Pixels = { w: number; h: number; data: Uint8Array };

/**
 * Reads lock.bin: gzip around a JSON header and one byte stream per vertex attribute. Every
 * stream stores the change from the last vertex, which is what keeps the file small.
 */
export async function loadMesh(url: string, signal: AbortSignal): Promise<Mesh> {
  const res = await fetch(url, { signal });
  if (!res.ok || !res.body) throw new Error(`${url}: ${res.status}`);
  const raw = await new Response(res.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  const head = new DataView(raw).getUint32(0, true);
  const model: Model = JSON.parse(new TextDecoder().decode(new Uint8Array(raw, 4, head)));
  const bytes = new Uint8Array(raw, 4 + head);
  const n = model.verts;

  // 12 bytes per vertex: x, y, z in 16 bits, then normal, shading and material in 8.
  const verts = new ArrayBuffer(n * 12);
  const u16 = new Uint16Array(verts);
  const u8 = new Uint8Array(verts);
  let at = 0;
  for (let axis = 0; axis < 3; axis++) {
    for (let i = 0, v = 0; i < n; i++) {
      const z = bytes[at + i] | (bytes[at + n + i] << 8);
      v = (v + ((z >>> 1) ^ -(z & 1))) & 65535;
      u16[i * 6 + axis] = v;
    }
    at += n * 2;
  }
  for (let c = 6; c < 11; c++) {
    for (let i = 0, v = 0; i < n; i++) {
      v = (v + bytes[at + i]) & 255;
      u8[i * 12 + c] = v;
    }
    at += n;
  }

  // Indices count back from the newest vertex in their group.
  const index = new Uint16Array(model.index);
  for (const [, , first, count] of model.groups) {
    let newest = 0;
    for (let i = first; i < first + count; i++) {
      const v = newest - (bytes[at + i] | (bytes[at + model.index + i] << 8));
      index[i] = v;
      if (v === newest) newest++;
    }
  }
  return { model, verts, index };
}

/** Reads an image as raw values. Gray tiles stacked in one image become the color channels. */
export async function loadPixels(url: string, signal: AbortSignal, tiles = 1): Promise<Pixels> {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  const bmp = await createImageBitmap(await res.blob(), {
    colorSpaceConversion: "none",
    premultiplyAlpha: "none",
  });
  const w = bmp.width;
  const h = bmp.height / tiles;
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("No 2D canvas");
  const tile = (t: number) => {
    ctx.drawImage(bmp, 0, -t * h);
    return ctx.getImageData(0, 0, w, h).data;
  };
  const data = new Uint8Array(tile(0));
  for (let t = 1; t < tiles; t++) {
    const d = tile(t);
    for (let i = 0; i < d.length; i += 4) data[i + t] = d[i];
  }
  bmp.close();
  return { w, h, data };
}
