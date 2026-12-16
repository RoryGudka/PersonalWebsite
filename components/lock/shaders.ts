/** Number of nets on the board, plus one for "no net". */
export const NETS = 48;
export const MATERIALS = 34;

export const partVertex = `#version 300 es
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNormal;
layout(location=2) in float aAo;
layout(location=3) in uint aMat;
uniform mat4 uView, uModel, uLight;
uniform vec3 uLo, uSize;
out vec3 vWorld, vNormal, vRest;
out vec4 vShadow;
out float vAo;
flat out uint vMat;
void main() {
  vRest = uLo + aPos * uSize;
  vec4 w = uModel * vec4(vRest, 1.);
  vWorld = w.xyz;
  vNormal = mat3(uModel) * aNormal;
  vShadow = uLight * w;
  vAo = aAo;
  vMat = aMat;
  gl_Position = uView * w;
}`;

export const depthVertex = `#version 300 es
layout(location=0) in vec3 aPos;
uniform mat4 uLight, uModel;
uniform vec3 uLo, uSize;
void main() { gl_Position = uLight * uModel * vec4(uLo + aPos * uSize, 1.); }`;

export const depthFragment = `#version 300 es
precision mediump float;
void main() {}`;

const shadow = `
uniform highp sampler2DShadow uShadow;
float noise(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
float lit(vec3 s, float radius, int taps) {
  float a = noise(gl_FragCoord.xy) * 6.2832, sum = 0.;
  for (int i = 0; i < taps; i++) {
    float f = (float(i) + .5) / float(taps), t = a + float(i) * 2.39996;
    sum += texture(uShadow, vec3(s.xy + sqrt(f) * radius * vec2(cos(t), sin(t)), s.z));
  }
  return sum / float(taps);
}`;

export const partFragment = `#version 300 es
precision highp float;
precision highp int;
in vec3 vWorld, vNormal, vRest;
in vec4 vShadow;
in float vAo;
flat in uint vMat;
uniform vec3 uEye, uSun, uBoard;
uniform vec4 uMat[${MATERIALS}];
uniform vec4 uNet[${NETS}];
uniform float uHot, uDim, uFade, uTime, uTexel, uLed, uUnitLed;
uniform int uBoardMat, uLedMat, uDoorMat, uWallMat, uUnitLedMat;
/** The door and wall fade into the page outside an oval: centre and radii, as parts of the canvas. */
uniform vec4 uSpot;
uniform vec2 uCanvas;
uniform vec3 uPaper;
uniform sampler2D uArt, uFlow;
out vec4 color;
${shadow}
const vec3 ORANGE = vec3(1., .102, .0137);
// A photo studio: pale room, one big softbox above and a strip light to the side.
float box(vec3 d, vec3 c, vec3 u, vec3 v, vec2 size, float blur) {
  float k = dot(d, c);
  if (k <= 0.) return 0.;
  vec2 p = vec2(dot(d, u), dot(d, v)) / k;
  vec2 e = 1. - smoothstep(size - blur, size + blur, abs(p));
  return e.x * e.y;
}
vec3 room(vec3 d, float rough) {
  vec3 c = mix(vec3(.20, .205, .215), vec3(.62, .645, .68), smoothstep(-.9, .9, d.y + d.z * .35));
  float b = .08 + rough * 1.1;
  vec3 n = normalize(vec3(-.25, .75, .6)), u = normalize(cross(vec3(0, 1, 0), n)), v = cross(n, u);
  c += 2.3 * box(d, n, u, v, vec2(.75, .32), b) / (1. + 1.4 * rough);
  n = normalize(vec3(.95, -.05, .35)); u = normalize(cross(vec3(0, 1, 0), n)); v = cross(n, u);
  c += 1.2 * box(d, n, u, v, vec2(.16, .9), b) / (1. + 1.4 * rough);
  return c;
}
void main() {
  if (uFade < 1. && noise(gl_FragCoord.xy + 17.) >= uFade) discard;
  vec3 n = normalize(vNormal), eye = normalize(uEye - vWorld);
  if (dot(n, eye) < 0.) n = normalize(n - 1.02 * dot(n, eye) * eye);
  vec4 m = uMat[vMat];
  vec3 base = m.rgb, glow = vec3(0.);
  float metal = step(1.5, m.a), rough = m.a - 2. * metal, ao = vAo;

  if (int(vMat) == uBoardMat && vNormal.z > .9) {
    vec2 uv = vec2(vRest.x - uBoard.x, uBoard.y - vRest.y) / vec2(77.6, 43.6);
    vec4 art = texture(uArt, uv); // gold pads, silkscreen, copper, signal traces
    ivec2 at = ivec2(uv * vec2(textureSize(uFlow, 0)));
    vec4 flow = texelFetch(uFlow, at, 0);
    ao = texture(uFlow, uv).b;
    vec2 px = vec2(1.6) / vec2(textureSize(uArt, 0));
    vec2 slope = vec2(texture(uArt, uv + vec2(px.x, 0.)).b - texture(uArt, uv - vec2(px.x, 0.)).b,
                      texture(uArt, uv + vec2(0., px.y)).b - texture(uArt, uv - vec2(0., px.y)).b);
    n = normalize(n + vec3(-slope.x, slope.y, 0.) * .38 * (1. - art.r));
    base = mix(base, base * 2.1 + vec3(.004, .003, .002), art.b);
    rough = mix(.42, .30, art.b);
    base = mix(base, vec3(.70, .73, .76), art.g);
    rough = mix(rough, .7, art.g);
    base = mix(base, vec3(.83, .55, .22), art.r);
    metal = art.r;
    rough = mix(rough, .26, art.r);

    vec4 net = uNet[int(flow.r * 255. + .5) % ${NETS}];
    if (net.y > .002) {
      float mm = flow.g * 51.;
      float reached = 1. - smoothstep(net.x - 2.5, net.x, mm);
      float beat = net.z == 0. ? .75 : pow(.5 + .5 * cos(6.2832 * (mm / 9. - uTime * net.z)), 5.);
      float k = net.y * reached * max(art.a, art.r * .5);
      float head = exp(-pow((mm - net.x + 2.) / 2.2, 2.)) * net.y * art.a;
      vec3 tint = mix(ORANGE * 1.15, vec3(.80, .92, 1.), net.w);
      base = mix(base, tint * .5, k * .8);
      glow = tint * (k * (.30 + 1.25 * beat) + head * 1.2);
      metal *= 1. - k;
    }
  }
  if (int(vMat) == uLedMat) glow += vec3(.06, .9, .22) * uLed;
  if (int(vMat) == uUnitLedMat) glow += ORANGE * 1.6 * uUnitLed;

  float shade = lit(vShadow.xyz / vShadow.w * .5 + .5 - vec3(0., 0., .0016), uTexel * 2.6, 12);
  float sun = max(dot(n, uSun), 0.) * shade;
  vec3 f0 = mix(vec3(.04), base, metal);
  float nv = max(dot(n, eye), 0.), fres = pow(1. - nv, 5.);
  vec3 f = (f0 + (max(vec3(1. - rough), f0) - f0) * fres) * mix(.5, 1., metal);
  vec3 ambient = mix(vec3(.46, .47, .50), vec3(1.02, 1.03, 1.05), .5 + .5 * dot(n, normalize(vec3(-.2, .6, .75))));
  vec3 c = base * (1. - metal) * (ambient * ao * .62 + sun * vec3(1.55, 1.50, 1.42));
  float spec = mix(1., ao, .75) * (.45 + .55 * shade);
  c += f * room(reflect(-eye, n), rough) * spec;
  vec3 h = normalize(eye + uSun);
  float a2 = pow(max(rough, .14), 4.), nh = max(dot(n, h), 0.), q = nh * nh * (a2 - 1.) + 1.;
  c += f * min(a2 / (3.14 * q * q), 12.) * .25 * sun;
  c = c * mix(1., .42, uDim) + glow;
  c += ORANGE * uHot * (.02 + .9 * pow(1. - nv, 2.2) + .35 * metal);
  c = mix(c, 1. - exp(-c * 1.25), smoothstep(.35, 1., max(c.r, max(c.g, c.b))));
  color = vec4(pow(clamp(c, 0., 1.), vec3(1. / 2.2)), 1.);
  if (int(vMat) == uDoorMat || int(vMat) == uWallMat) {
    vec2 q = (gl_FragCoord.xy / uCanvas - uSpot.xy) / uSpot.zw;
    color.rgb = mix(color.rgb, uPaper, smoothstep(.42, .9, length(q)));
  }
}`;

export const planeVertex = `#version 300 es
layout(location=0) in vec2 aPos;
uniform mat4 uView, uLight;
uniform vec3 uCenter;
uniform float uHalf;
out vec4 vShadow;
out vec2 vAt;
void main() {
  vec4 w = vec4(uCenter + vec3(aPos * uHalf, 0.), 1.);
  vAt = aPos;
  vShadow = uLight * w;
  gl_Position = uView * w;
}`;

/** The shadow the parts drop on the page behind them. */
export const groundFragment = `#version 300 es
precision highp float;
in vec4 vShadow;
in vec2 vAt;
uniform float uTexel, uStrength;
out vec4 color;
${shadow}
void main() {
  vec3 s = vShadow.xyz / vShadow.w * .5 + .5;
  float a = (1. - lit(s, uTexel, 28)) * uStrength * (1. - smoothstep(.55, 1., length(vAt)));
  color = vec4(vec3(.05, .065, .085) * a, a);
}`;

/** Radio waves leaving (uWave.y > 0) or reaching (uWave.y < 0) the antenna. */
export const waveFragment = `#version 300 es
precision highp float;
in vec2 vAt;
uniform vec2 uWave;
out vec4 color;
void main() {
  float r = length(vAt), dir = sign(uWave.y);
  float ring = fract(r * 3.4 - uWave.x * dir);
  float w = fwidth(r * 3.4) * 1.5 + .035;
  float line = 1. - smoothstep(0., w, abs(ring - .5));
  float a = line * abs(uWave.y) * (1. - smoothstep(.25, 1., r)) * smoothstep(.05, .14, r);
  color = vec4(vec3(1., .353, .122) * a, a);
}`;
