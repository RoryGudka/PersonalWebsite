export type Vec3 = [number, number, number];
/** Column-major, the way WebGL wants it. */
export type Mat4 = Float32Array;

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const mix3 = (a: Vec3, b: Vec3, k: number): Vec3 => [
  mix(a[0], b[0], k),
  mix(a[1], b[1], k),
  mix(a[2], b[2], k),
];
export const smooth = (v: number) => {
  const x = clamp(v);
  return x * x * x * (x * (x * 6 - 15) + 10);
};
/** Eases toward a target at the same pace on any frame rate. */
export const damp = (from: number, to: number, rate: number, dt: number) =>
  mix(to, from, Math.exp(-rate * dt));

export const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const normalize = (a: Vec3): Vec3 => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

export const multiply = (a: Mat4, b: Mat4): Mat4 => {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      for (let i = 0; i < 4; i++) o[c * 4 + r] += a[i * 4 + r] * b[c * 4 + i];
    }
  }
  return o;
};

/** Transforms a point and divides by w. */
export const transform = (m: Mat4, p: Vec3): Vec3 => {
  const w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15];
  const at = (i: number) => (m[i] * p[0] + m[4 + i] * p[1] + m[8 + i] * p[2] + m[12 + i]) / w;
  return [at(0), at(1), at(2)];
};

/** The camera's right, up and backward directions. */
export const basis = (eye: Vec3, target: Vec3, roll = 0): [Vec3, Vec3, Vec3] => {
  const z = normalize(sub(eye, target));
  const x0 = normalize(cross([0, 1, 0], z));
  const y0 = cross(z, x0);
  const c = Math.cos(roll);
  const s = Math.sin(roll);
  const x: Vec3 = [x0[0] * c + y0[0] * s, x0[1] * c + y0[1] * s, x0[2] * c + y0[2] * s];
  return [x, cross(z, x), z];
};

export const lookAt = (eye: Vec3, [x, y, z]: [Vec3, Vec3, Vec3]): Mat4 =>
  // prettier-ignore
  new Float32Array([
    x[0], y[0], z[0], 0,
    x[1], y[1], z[1], 0,
    x[2], y[2], z[2], 0,
    -dot(x, eye), -dot(y, eye), -dot(z, eye), 1,
  ]);

/** shiftX and shiftY slide the picture, in half-screens, without changing the perspective. */
export const perspective = (
  tanHalf: number,
  aspect: number,
  near: number,
  far: number,
  shiftX: number,
  shiftY: number,
): Mat4 =>
  // prettier-ignore
  new Float32Array([
    1 / (tanHalf * aspect), 0, 0, 0,
    0, 1 / tanHalf, 0, 0,
    -shiftX, -shiftY, (far + near) / (near - far), -1,
    0, 0, (2 * far * near) / (near - far), 0,
  ]);

export const orthographic = (half: number, near: number, far: number): Mat4 =>
  // prettier-ignore
  new Float32Array([
    1 / half, 0, 0, 0,
    0, 1 / half, 0, 0,
    0, 0, 2 / (near - far), 0,
    0, 0, (far + near) / (near - far), 1,
  ]);

/** Turns by an angle around the upright line through (px, py), then moves by d. */
export const place = (d: Vec3, angle: number, px: number, py: number): Mat4 => {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  // prettier-ignore
  return new Float32Array([
    c, s, 0, 0,
    -s, c, 0, 0,
    0, 0, 1, 0,
    px - c * px + s * py + d[0], py - s * px - c * py + d[1], d[2], 1,
  ]);
};
