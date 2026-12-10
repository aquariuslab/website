// plato/glassRenderer.ts — Zero-Dependency Photorealistic WebGL2 DenseRender Optical Pipeline
//
// Multi-pass optical raycaster & narrow-range bilateral fluid-surface reconstructor:
//   1. Splat full-contact softspace molecules into depth & thickness float targets,
//   2. Smooth depth with narrow-range bilateral filter into one continuous liquid surface,
//   3. Trace dark studio table with wet footprint, key-light caustics & mirror reflections,
//   4. Raycast analytical thick-walled vessel (outer wall, inner wall, base, rim bevel) and
//      composite fluid between far and near walls with Beer-Lambert absorption, Fresnel
//      reflection/refraction, metallic/emissive materials, and meniscus,
//   5. Restrained bloom, ACES filmic tone curve, and FXAA — emerging cleanly from #000000.

import type { FluidMaterialSpec } from './compiler';
import type { FluidFramePacket, GlassPose3D } from './fluidSim';

export interface CameraOrbit {
  yaw: number;
  pitch: number;
  dist: number;
  target: [number, number, number];
  fov: number;
}

const v3 = {
  add: (a: number[], b: number[]): [number, number, number] => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a: number[], b: number[]): [number, number, number] => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a: number[], s: number): [number, number, number] => [a[0] * s, a[1] * s, a[2] * s],
  dot: (a: number[], b: number[]): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a: number[], b: number[]): [number, number, number] => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ],
  norm: (a: number[]): [number, number, number] => {
    const l = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  },
};

const f3 = (v: number[]) => `vec3(${v.map((x) => x.toFixed(5)).join(', ')})`;
const f2 = (v: number[]) => `vec2(${v.map((x) => x.toFixed(5)).join(', ')})`;

const LIGHTS = [
  { dir: [-0.7, 0.36, 0.62], half: [0.16, 0.55], round: 0.05, color: [1.0, 0.975, 0.94], gain: 26 },
  { dir: [0.86, 0.3, -0.42], half: [0.05, 0.6], round: 0.04, color: [0.8, 0.9, 1.0], gain: 30 },
  { dir: [-0.8, 0.26, -0.54], half: [0.05, 0.55], round: 0.04, color: [0.82, 0.9, 1.0], gain: 18 },
  { dir: [0.05, 1.0, -0.12], half: [0.55, 0.34], round: 0.08, color: [0.9, 0.95, 1.0], gain: 4.0 },
  { dir: [-0.62, 0.2, -0.76], half: [0.3, 0.07], round: 0.06, color: [0.62, 0.78, 1.0], gain: 0.3 },
].map((l) => {
  const L = v3.norm(l.dir);
  const ref = Math.abs(L[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
  const U = v3.norm(v3.sub(ref, v3.mul(L, v3.dot(ref, L))));
  const V = v3.cross(L, U);
  const rad = v3.mul(l.color, l.gain);
  const irr = v3.mul(rad, 4 * l.half[0] * l.half[1] * Math.max(L[1], 0));
  return { ...l, L, U, V, rad, irr };
});

const KEY = LIGHTS[0];
const REST_IRR = LIGHTS.slice(1).reduce((acc, l) => v3.add(acc, l.irr), [0, 0, 0]);

const GLSL_STUDIO = `
float sdBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
float panel(vec3 d, vec3 L, vec3 U, vec3 V, vec2 hs, float rnd, float soft) {
  float t = dot(d, L);
  if (t < 0.05) return 0.0;
  vec2 q = vec2(dot(d, V), dot(d, U)) / t;
  return smoothstep(soft, -soft, sdBox(q, hs, rnd));
}
vec3 studio(vec3 d, float soft) {
  vec3 c = mix(vec3(0.0005, 0.0007, 0.0012), vec3(0.0045, 0.0068, 0.0115), smoothstep(-0.25, 0.9, d.y));
  float e = 0.012 + soft;
${LIGHTS.map((l) => `  c += ${f3(l.rad)} * panel(d, ${f3(l.L)}, ${f3(l.U)}, ${f3(l.V)}, ${f2(l.half)}, ${l.round.toFixed(3)}, e);`).join('\n')}
  return c;
}
vec3 roomDark(vec3 d) {
  return vec3(0.0);
}
const vec3 KEY_L = ${f3(KEY.L)};
const vec3 KEY_E = ${f3(KEY.irr)};
const vec3 REST_E = ${f3(REST_IRR)};
`;

const GLSL_HEAD = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
const float BIG = 1.0e9;
const float FAR = 1.0e5;
const float FARHALF = 5.0e4;
const float EPS = 1.0e-4;
uniform vec3 u_eye;
uniform vec3 u_right;
uniform vec3 u_up;
uniform vec3 u_fwd;
uniform vec2 u_tan;
uniform vec2 u_res;
uniform vec3 u_gpos;
uniform mat3 u_grot;
uniform vec4 u_gdim;
uniform vec2 u_gwall;
uniform float u_vesselVisible;

vec3 rayDir(vec2 uv) {
  vec2 n = uv * 2.0 - 1.0;
  return normalize(u_fwd + u_right * (n.x * u_tan.x) + u_up * (n.y * u_tan.y));
}
vec3 toScreen(vec3 P) {
  vec3 v = P - u_eye;
  float z = dot(v, u_fwd);
  float iz = 1.0 / max(z, 1.0e-4);
  return vec3(0.5 + 0.5 * dot(v, u_right) * iz / u_tan.x, 0.5 + 0.5 * dot(v, u_up) * iz / u_tan.y, z);
}
vec3 toLocal(vec3 p) { return (p - u_gpos) * u_grot; }
vec3 dirLocal(vec3 d) { return d * u_grot; }
vec3 toWorld(vec3 p) { return u_grot * p + u_gpos; }
vec3 dirWorld(vec3 d) { return u_grot * d; }

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x), mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fresnel(float cosi, float eta) {
  float sint2 = (1.0 - cosi * cosi) / (eta * eta);
  if (sint2 >= 1.0) return 1.0;
  float cost = sqrt(1.0 - sint2);
  float rs = (cosi - eta * cost) / (cosi + eta * cost);
  float rp = (eta * cosi - cost) / (eta * cosi + cost);
  return 0.5 * (rs * rs + rp * rp);
}
`;

const GLSL_GLASS = `
struct Hit { float t; int id; vec3 n; };

float sideHit(vec3 o, vec3 d, float a, float b, float y0, float y1, float tmin) {
  float r0 = a + b * o.y;
  float A = d.x * d.x + d.z * d.z - b * b * d.y * d.y;
  float B = o.x * d.x + o.z * d.z - b * r0 * d.y;
  float C = o.x * o.x + o.z * o.z - r0 * r0;
  if (abs(A) < 1.0e-9) {
    if (abs(B) < 1.0e-9) return BIG;
    float t = -C / (2.0 * B);
    float y = o.y + d.y * t;
    return (t > tmin && y >= y0 && y <= y1) ? t : BIG;
  }
  float disc = B * B - A * C;
  if (disc < 0.0) return BIG;
  float s = sqrt(disc);
  float ta = (-B - s) / A;
  float tb = (-B + s) / A;
  float lo = min(ta, tb);
  float hi = max(ta, tb);
  float y = o.y + d.y * lo;
  if (lo > tmin && y >= y0 && y <= y1) return lo;
  y = o.y + d.y * hi;
  if (hi > tmin && y >= y0 && y <= y1) return hi;
  return BIG;
}
float capHit(vec3 o, vec3 d, float y, float rmin, float rmax, float tmin) {
  if (abs(d.y) < 1.0e-9) return BIG;
  float t = (y - o.y) / d.y;
  if (t <= tmin) return BIG;
  vec2 p = o.xz + d.xz * t;
  float r2 = dot(p, p);
  return (r2 >= rmin * rmin && r2 <= rmax * rmax) ? t : BIG;
}
vec3 gNormal(vec3 p, int id) {
  float H = u_gdim.z;
  float tb = u_gdim.w;
  float b = (u_gdim.y - u_gdim.x) / H;
  float w = u_gwall.y;
  float r = length(p.xz);
  vec2 dxz = r > 1.0e-6 ? p.xz / r : vec2(1.0, 0.0);
  vec3 rad = normalize(vec3(dxz.x, -b, dxz.y));
  vec3 up = vec3(0.0, 1.0, 0.0);
  if (id == 1) {
    float kt = smoothstep(H - w, H, p.y);
    float kb = smoothstep(w, 0.0, p.y);
    return normalize(rad + up * (kt - kb + 0.17 * (2.0 * p.y / H - 1.0)));
  }
  if (id == 2) {
    float k = smoothstep(u_gdim.x - w, u_gdim.x, r);
    return normalize(rad * k - up);
  }
  if (id == 3) {
    float ro = u_gdim.y;
    float ri = ro - u_gwall.x;
    float ko = smoothstep(ro - w, ro, r);
    float ki = smoothstep(ri + w, ri, r);
    return normalize(up + rad * ko - rad * ki);
  }
  if (id == 4) {
    float kt = smoothstep(H - w, H, p.y);
    float kb = smoothstep(tb + 3.0 * w, tb, p.y);
    return normalize(up * kt + up * kb - rad);
  }
  float ri = u_gdim.x - u_gwall.x + b * tb;
  float k = smoothstep(ri - 3.0 * w, ri, r);
  return normalize(up - rad * k);
}
Hit nextHit(vec3 o, vec3 d, float tmin) {
  Hit h;
  h.t = BIG;
  h.id = 0;
  h.n = vec3(0.0, 1.0, 0.0);
  if (u_vesselVisible < 0.5) return h;
  float H = u_gdim.z;
  float tb = u_gdim.w;
  float ao = u_gdim.x;
  float b = (u_gdim.y - u_gdim.x) / H;
  float ai = ao - u_gwall.x;
  float t = sideHit(o, d, ao, b, 0.0, H, tmin);
  if (t < h.t) { h.t = t; h.id = 1; }
  t = capHit(o, d, 0.0, 0.0, ao, tmin);
  if (t < h.t) { h.t = t; h.id = 2; }
  t = capHit(o, d, H, ai + b * H, ao + b * H, tmin);
  if (t < h.t) { h.t = t; h.id = 3; }
  t = sideHit(o, d, ai, b, tb, H, tmin);
  if (t < h.t) { h.t = t; h.id = 4; }
  t = capHit(o, d, tb, 0.0, ai + b * tb, tmin);
  if (t < h.t) { h.t = t; h.id = 5; }
  if (h.id != 0) h.n = gNormal(o + d * h.t, h.id);
  return h;
}
`;

const GLSL_TABLE = `
const vec3 TABLE_ALBEDO = vec3(0.0020, 0.0023, 0.0029);
float tablePool(vec3 P) { return 1.0 / (1.0 + dot(P.xz, P.xz) / 9.5); }
vec3 tableApprox(vec3 P, vec3 rd) {
  float cosv = clamp(-rd.y, 0.0, 1.0);
  float F = 0.04 + 0.96 * pow(1.0 - cosv, 5.0);
  vec3 R = vec3(rd.x, -rd.y, rd.z);
  vec3 spec = min(studio(R, 0.05), vec3(0.45));
  vec3 diff = TABLE_ALBEDO * (KEY_E + REST_E);
  return (diff + spec * F) * tablePool(P);
}
`;

const GLSL_BEHIND = `
uniform sampler2D u_back;
vec3 behind(vec3 P, vec3 d) {
  if (d.y < -1.0e-4) {
    float t = -P.y / d.y;
    if (t > -1.0e-3) {
      vec3 X = P + d * max(t, 0.0);
      vec3 approx = tableApprox(X, d);
      vec3 s = toScreen(X);
      if (s.z > 0.0) {
        vec2 e = min(s.xy, 1.0 - s.xy);
        float inside = smoothstep(0.0, 0.05, min(e.x, e.y));
        if (inside > 0.0) return mix(approx, textureLod(u_back, s.xy, 0.0).rgb, inside);
      }
      return approx;
    }
  }
  return studio(d, 0.0);
}
vec3 glassSimple(vec3 o, vec3 d, Hit h) {
  vec3 nf = dot(d, h.n) < 0.0 ? h.n : -h.n;
  float c = clamp(-dot(d, nf), 0.0, 1.0);
  float F = fresnel(c, 1.5);
  vec3 col = F * studio(dirWorld(reflect(d, nf)), 0.0);
  vec3 through = studio(dirWorld(d), 0.02);
  Hit h2 = nextHit(o, d, h.t + 0.05);
  if (h2.id != 0) {
    vec3 n2 = dot(d, h2.n) < 0.0 ? h2.n : -h2.n;
    float F2 = fresnel(clamp(-dot(d, n2), 0.0, 1.0), 1.5);
    through += F2 * studio(dirWorld(reflect(d, n2)), 0.0);
  }
  return col + (1.0 - F) * through * vec3(0.92, 0.96, 0.97);
}
`;

const VS_FULL = `#version 300 es
out vec2 v_uv;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  v_uv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const VS_SPLAT = `#version 300 es
precision highp float;
layout(location = 0) in vec4 a_p;
uniform vec3 u_eye;
uniform vec3 u_right;
uniform vec3 u_up;
uniform vec3 u_fwd;
uniform vec2 u_tan;
uniform vec3 u_pmin;
uniform vec3 u_pext;
uniform float u_vscale;
uniform float u_radius;
uniform float u_mirror;
uniform vec3 u_gpos;
uniform mat3 u_grot;
uniform vec4 u_gdim;
uniform vec2 u_gwall;
uniform float u_vesselVisible;
out vec2 v_c;
out vec3 v_view;
out float v_tag;
void main() {
  vec3 w = u_pmin + a_p.xyz * u_pext;
  vec3 l = (w - u_gpos) * u_grot;
  float b = (u_gdim.y - u_gdim.x) / u_gdim.z;
  float ri = u_gdim.x - u_gwall.x + b * l.y;
  float m = 0.35 * u_radius;
  bool inside = u_vesselVisible > 0.5 && l.y > u_gdim.w - m && l.y < u_gdim.z && length(l.xz) < ri + m;
  float speed = a_p.w * u_vscale;
  v_tag = (speed + 1.0) * (inside ? -1.0 : 1.0);
  if (u_mirror > 0.5) w.y = -w.y;
  vec3 v = w - u_eye;
  vec3 c = vec3(dot(v, u_right), dot(v, u_up), dot(v, u_fwd));
  v_view = c;
  vec2 corner = vec2(float(gl_VertexID & 1), float((gl_VertexID >> 1) & 1)) * 2.0 - 1.0;
  v_c = corner;
  if (c.z < 0.05) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }
  vec2 xy = c.xy + corner * u_radius * 1.15;
  gl_Position = vec4(xy.x / u_tan.x, xy.y / u_tan.y, 0.0, c.z);
}`;

const FS_SPLAT_DEPTH = `#version 300 es
precision highp float;
in vec2 v_c;
in vec3 v_view;
in float v_tag;
uniform vec2 u_tan;
uniform vec2 u_res;
uniform float u_radius;
uniform vec2 u_zrange;
uniform vec3 u_eye;
uniform vec3 u_right;
uniform vec3 u_up;
uniform vec3 u_fwd;
uniform float u_cap;
out vec4 o_color;
void main() {
  vec2 ndc = gl_FragCoord.xy / u_res * 2.0 - 1.0;
  vec3 rd = normalize(vec3(ndc * u_tan, 1.0));
  float b = dot(v_view, rd);
  float disc = u_radius * u_radius - (dot(v_view, v_view) - b * b);
  if (disc < 0.0) discard;
  float sq = sqrt(disc);
  float t = b - sq;
  if (v_tag < 0.0 && u_cap < 1.0e4) {
    float ry = dot(vec3(u_right.y, u_up.y, u_fwd.y), rd);
    if (u_eye.y + ry * t > u_cap) {
      if (ry >= 0.0) discard;
      float tp = (u_cap - u_eye.y) / ry;
      if (tp > b + sq) discard;
      t = tp;
    }
  }
  gl_FragDepth = clamp((t - u_zrange.x) / (u_zrange.y - u_zrange.x), 0.0, 1.0);
  o_color = vec4(t, v_tag, 0.0, 1.0);
}`;

const FS_SPLAT_THICK = `#version 300 es
precision highp float;
in vec2 v_c;
in vec3 v_view;
in float v_tag;
uniform vec2 u_tan;
uniform vec2 u_res;
uniform float u_radius;
uniform float u_tnorm;
uniform vec3 u_eye;
uniform vec3 u_right;
uniform vec3 u_up;
uniform vec3 u_fwd;
uniform float u_cap;
out vec4 o_color;
void main() {
  vec2 ndc = gl_FragCoord.xy / u_res * 2.0 - 1.0;
  vec3 rd = normalize(vec3(ndc * u_tan, 1.0));
  float b = dot(v_view, rd);
  float disc = u_radius * u_radius - (dot(v_view, v_view) - b * b);
  if (disc < 0.0) discard;
  float sq = sqrt(disc);
  float t0 = b - sq;
  float t1 = b + sq;
  if (v_tag < 0.0 && u_cap < 1.0e4) {
    float ry = dot(vec3(u_right.y, u_up.y, u_fwd.y), rd);
    if (abs(ry) > 1.0e-5) {
      float tp = (u_cap - u_eye.y) / ry;
      if (ry < 0.0) t0 = max(t0, tp);
      else t1 = min(t1, tp);
    } else if (u_eye.y > u_cap) discard;
    if (t1 <= t0) discard;
  }
  o_color = vec4((t1 - t0) * u_tnorm, 0.0, 0.0, 1.0);
}`;

const FS_SPLAT_MIRROR = `#version 300 es
precision highp float;
in vec2 v_c;
in vec3 v_view;
in float v_tag;
uniform vec3 u_right;
uniform vec3 u_up;
uniform vec3 u_fwd;
uniform vec3 u_matTint;
layout(location = 0) out vec4 o_color;
layout(location = 1) out vec4 o_dist;
${GLSL_STUDIO}
void main() {
  float r2 = dot(v_c, v_c) * 1.3225;
  if (r2 > 1.0) discard;
  vec3 nv = vec3(v_c * 1.15, -sqrt(1.0 - r2));
  vec3 n = normalize(u_right * nv.x + u_up * nv.y + u_fwd * nv.z);
  vec3 rd = normalize(u_right * v_view.x + u_up * v_view.y + u_fwd * v_view.z);
  vec3 nm = vec3(n.x, -n.y, n.z);
  vec3 rm = vec3(rd.x, -rd.y, rd.z);
  float c = clamp(-dot(rm, nm), 0.0, 1.0);
  float F = 0.02 + 0.98 * pow(1.0 - c, 5.0);
  vec3 col = studio(reflect(rm, nm), 0.03) * F + studio(rm, 0.05) * (1.0 - F) * u_matTint;
  float a = smoothstep(1.0, 0.7, r2);
  o_color = vec4(col * a, a);
  o_dist = vec4(0.0);
}`;

const VS_TMAP = `#version 300 es
precision highp float;
layout(location = 0) in vec4 a_p;
uniform vec3 u_pmin;
uniform vec3 u_pext;
uniform float u_radius;
uniform vec4 u_rect;
uniform vec3 u_keyL;
uniform vec3 u_gpos;
uniform mat3 u_grot;
uniform vec4 u_gdim;
uniform vec2 u_gwall;
uniform float u_vesselVisible;
out vec2 v_c;
out float v_w;
void main() {
  vec3 w = u_pmin + a_p.xyz * u_pext;
  vec3 l = (w - u_gpos) * u_grot;
  float b = (u_gdim.y - u_gdim.x) / u_gdim.z;
  float ri = u_gdim.x - u_gwall.x + b * l.y;
  bool inside = u_vesselVisible > 0.5 && l.y > u_gdim.w - 0.3 * u_radius && l.y < u_gdim.z && length(l.xz) < ri + 0.3 * u_radius;
  vec2 corner = vec2(float(gl_VertexID & 1), float((gl_VertexID >> 1) & 1)) * 2.0 - 1.0;
  v_c = corner;
  vec2 xz = w.xz;
  float weight = 1.0;
  if (u_rect.w < 0.5) {
    weight = (1.0 - smoothstep(1.5 * u_radius, 3.5 * u_radius, w.y)) * (inside ? 0.0 : 1.0);
  } else {
    xz -= u_keyL.xz * (max(w.y, 0.0) / max(u_keyL.y, 0.05));
    weight = inside ? 0.0 : 1.0;
  }
  v_w = weight;
  if (weight <= 0.0) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }
  vec2 p = (xz + corner * u_radius * 2.0 - u_rect.xy) / u_rect.z;
  gl_Position = vec4(p, 0.0, 1.0);
}`;

const FS_TMAP = `#version 300 es
precision highp float;
in vec2 v_c;
in float v_w;
uniform float u_gain;
out vec4 o_color;
void main() {
  float r2 = dot(v_c, v_c);
  if (r2 > 1.0) discard;
  float k = (1.0 - r2) * (1.0 - r2) * v_w * u_gain;
  o_color = vec4(k, k, 0.0, 1.0);
}`;

const FS_PREP = `${GLSL_HEAD}${GLSL_GLASS}
in vec2 v_uv;
uniform sampler2D u_raw;
out vec4 o_color;
void main() {
  ivec2 px = ivec2(gl_FragCoord.xy);
  vec2 w = texelFetch(u_raw, px, 0).rg;
  float z = w.r;
  if (z > FARHALF) { o_color = vec4(FAR); return; }
  if (w.g < 0.0 && u_vesselVisible > 0.5) {
    vec3 o = toLocal(u_eye);
    vec3 d = dirLocal(rayDir(v_uv));
    Hit h1 = nextHit(o, d, 0.0);
    if (h1.id == 0) z = FAR;
    else if (h1.id < 4) {
      Hit h2 = nextHit(o, d, h1.t + EPS);
      if (h2.id >= 4) {
        Hit hb = nextHit(o, d, h2.t + EPS);
        z = max(z, h2.t);
        if (hb.id >= 4 && z > hb.t) z = FAR;
      } else z = FAR;
    } else if (z > h1.t) z = FAR;
  }
  o_color = vec4(z);
}`;

const FS_SMOOTH = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 v_uv;
uniform sampler2D u_z;
uniform sampler2D u_raw;
uniform ivec2 u_dir;
uniform float u_radius;
uniform float u_pxUnit;
uniform float u_world;
uniform float u_calm;
uniform float u_speedRef;
out vec4 o_color;
const int TAPS = 24;
void main() {
  ivec2 px = ivec2(gl_FragCoord.xy);
  float zc = texelFetch(u_z, px, 0).r;
  if (zc > 5.0e4) { o_color = vec4(1.0e5); return; }
  float speed = abs(texelFetch(u_raw, px, 0).g) - 1.0;
  float reach = u_world * (1.0 + u_calm * (1.0 - smoothstep(0.0, u_speedRef, speed)));
  float pxr = clamp(reach * u_pxUnit / zc, 1.0, 56.0);
  float stride = max(1.0, pxr / float(TAPS));
  float sigma = pxr * 0.5;
  float delta = 6.0 * u_radius;
  float mu = 0.6 * u_radius;
  float upper = zc + delta;
  float lower = zc - delta;
  float sum = zc;
  float wsum = 1.0;
  for (int i = 1; i <= TAPS; i++) {
    float off = float(i) * stride;
    if (off > pxr) break;
    float w = exp(-off * off / (2.0 * sigma * sigma));
    ivec2 o = u_dir * int(off + 0.5);
    float za = texelFetch(u_z, px + o, 0).r;
    float zb = texelFetch(u_z, px - o, 0).r;
    float wa = w;
    float wb = w;
    if (za > upper) wa = 0.0;
    else if (za < lower) za = zc - mu;
    else { upper = max(upper, za + delta); lower = min(lower, za - delta); }
    if (zb > upper) wb = 0.0;
    else if (zb < lower) zb = zc - mu;
    else { upper = max(upper, zb + delta); lower = min(lower, zb - delta); }
    sum += za * wa + zb * wb;
    wsum += wa + wb;
  }
  o_color = vec4(sum / wsum);
}`;

const FS_BLUR = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform sampler2D u_src;
uniform vec2 u_step;
out vec4 o_color;
void main() {
  vec4 c = texture(u_src, v_uv) * 0.227027;
  c += (texture(u_src, v_uv + u_step * 1.384615) + texture(u_src, v_uv - u_step * 1.384615)) * 0.316216;
  c += (texture(u_src, v_uv + u_step * 3.230769) + texture(u_src, v_uv - u_step * 3.230769)) * 0.070270;
  o_color = c;
}`;

const FS_REFL = `${GLSL_HEAD}${GLSL_STUDIO}${GLSL_GLASS}${GLSL_TABLE}${GLSL_BEHIND}
in vec2 v_uv;
layout(location = 0) out vec4 o_color;
layout(location = 1) out vec4 o_dist;
void main() {
  o_color = vec4(0.0);
  o_dist = vec4(0.0);
  vec3 rd = rayDir(v_uv);
  if (rd.y > -1.0e-4) return;
  float t = -u_eye.y / rd.y;
  vec3 P = u_eye + rd * t;
  vec3 o = toLocal(P);
  vec3 d = dirLocal(vec3(rd.x, -rd.y, rd.z));
  Hit h = nextHit(o, d, 1.0e-3);
  if (h.id == 0) return;
  o_color = vec4(glassSimple(o, d, h), 1.0);
  o_dist = vec4(h.t);
}`;

const FS_BG = `${GLSL_HEAD}${GLSL_STUDIO}${GLSL_GLASS}${GLSL_TABLE}
in vec2 v_uv;
uniform sampler2D u_refl;
uniform sampler2D u_rdist;
uniform sampler2D u_tmap;
uniform vec4 u_tmapRect;
uniform float u_fill;
uniform float u_hasWater;
out vec4 o_color;

float glassLight(vec3 P) {
  if (u_vesselVisible < 0.5) return 1.0;
  vec3 o = toLocal(P + vec3(0.0, 1.0e-3, 0.0));
  vec3 d = dirLocal(KEY_L);
  float dd = dot(d.xz, d.xz);
  if (dd < 1.0e-6) return 1.0;
  float ts = -dot(o.xz, d.xz) / dd;
  if (ts < 0.0) return 1.0;
  vec3 q = o + d * ts;
  float H = u_gdim.z;
  float ro = mix(u_gdim.x, u_gdim.y, clamp(q.y / H, 0.0, 1.0));
  float rho = length(q.xz) / ro;
  float s = 0.03 + 0.07 * ts;
  float inY = smoothstep(-s, s, q.y) * (1.0 - smoothstep(H - s, H + s, q.y));
  float edge = 1.0 - smoothstep(1.0 - s, 1.0 + s, rho);
  float wall = smoothstep(0.6, 0.98, rho);
  float level = u_gdim.w + u_fill * (H - u_gdim.w);
  float lens = max(1.0 - smoothstep(u_gdim.w - 0.02, u_gdim.w + 0.02, q.y), u_fill > 0.02 ? 1.0 - smoothstep(level - 0.04, level + 0.04, q.y) : 0.0);
  float core = exp(-rho * rho / 0.05) * mix(0.18, 1.0, lens);
  float cover = edge * inY;
  return 1.0 - cover * (0.22 + 0.5 * wall) + cover * core * 1.75;
}
float contactDist(vec3 P) {
  if (u_vesselVisible < 0.5) return 9.0;
  vec3 a = u_gpos;
  vec3 ab = u_grot[1] * u_gdim.z;
  float k = clamp(dot(P - a, ab) / dot(ab, ab), 0.0, 1.0);
  return length(P - (a + ab * k)) - mix(u_gdim.x, u_gdim.y, k);
}
vec4 mirrored(vec2 uv) {
  vec2 px = 1.0 / u_res;
  float d0 = texture(u_rdist, uv).r;
  float rad = (1.2 + 18.0 * d0) * u_res.y / 800.0;
  vec4 acc = vec4(0.0);
  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    float a = fi * 2.399963;
    float r = sqrt((fi + 0.5) / 8.0) * rad;
    acc += texture(u_refl, uv + vec2(cos(a), sin(a)) * r * px);
  }
  return acc / 8.0 * mix(1.0, 0.5, smoothstep(0.0, 1.6, d0));
}
vec3 table(vec3 P, vec3 rd, vec2 uv) {
  float g1 = vnoise(P.xz * 2.3);
  float g2 = vnoise(P.xz * 23.0 + 11.0);
  float g3 = vnoise(P.xz * 23.0 + 47.0);
  float rough = 0.035 + 0.03 * g1;
  float cosv = clamp(-rd.y, 0.0, 1.0);
  float F = 0.04 + 0.96 * pow(1.0 - cosv, 5.0);
  vec3 R = normalize(vec3(rd.x, -rd.y, rd.z) + vec3(g2 - 0.5, 0.0, g3 - 0.5) * 0.008);
  vec3 spec = min(studio(R, rough), vec3(0.42));
  vec4 m = mirrored(uv);
  spec = spec * (1.0 - m.a) + m.rgb;
  float wet = 0.0;
  float ws = 1.0;
  if (u_hasWater > 0.5) {
    vec2 muv = (P.xz - u_tmapRect.xy) / (2.0 * u_tmapRect.z) + 0.5;
    if (muv.x > 0.0 && muv.x < 1.0 && muv.y > 0.0 && muv.y < 1.0) {
      vec2 wm = textureLod(u_tmap, muv, 0.0).rg;
      wet = smoothstep(0.05, 0.4, wm.r);
      vec2 ld = normalize(KEY_L.xz) * u_tmapRect.w * 2.5;
      float slope = textureLod(u_tmap, muv + ld, 0.0).g - textureLod(u_tmap, muv - ld, 0.0).g;
      ws = clamp(1.0 - 0.10 * min(wm.g, 4.0) + 0.55 * slope, 0.35, 3.2);
    }
  }
  float cd = contactDist(P);
  float ao = 1.0 - 0.8 * exp(-max(cd, 0.0) / 0.09) * step(-0.5, cd);
  if (cd < 0.0) ao = 0.2;
  vec3 E = KEY_E * glassLight(P) * ws + REST_E * ao;
  vec3 diff = TABLE_ALBEDO * (1.0 + 0.35 * (g1 - 0.5)) * E * (1.0 - 0.3 * wet);
  return (diff + spec * F * (1.0 - 0.92 * wet)) * tablePool(P);
}
void main() {
  vec3 rd = rayDir(v_uv);
  vec3 col = roomDark(rd);
  float depth = 60.0;
  if (rd.y < -1.0e-4) {
    float t = -u_eye.y / rd.y;
    vec3 P = u_eye + rd * t;
    depth = min(t, 60.0);
    // Dissolve table smoothly into pure #000000 negative space at the periphery
    float edgeFade = smoothstep(3.8, 12.5, length(P.xz));
    col = mix(table(P, rd, v_uv), vec3(0.0), edgeFade);
  }
  o_color = vec4(col, depth);
}`;

const FS_BACK = `${GLSL_HEAD}${GLSL_STUDIO}${GLSL_GLASS}${GLSL_TABLE}${GLSL_BEHIND}
in vec2 v_uv;
out vec4 o_color;
const vec3 GLASS_SIGMA = vec3(0.9, 0.25, 0.42);
void main() {
  vec3 o = toLocal(u_eye);
  vec3 d = dirLocal(rayDir(v_uv));
  Hit h1 = nextHit(o, d, 0.0);
  if (h1.id == 0) discard;
  Hit hb = h1;
  if (h1.id < 4) {
    Hit h2 = nextHit(o, d, h1.t + EPS);
    if (h2.id < 4) discard;
    hb = nextHit(o, d, h2.t + EPS);
    if (hb.id < 4) discard;
  }
  vec3 p = o + d * hb.t;
  vec3 nf = dot(d, hb.n) < 0.0 ? hb.n : -hb.n;
  float cosi = clamp(-dot(d, nf), 0.0, 1.0);
  float F = fresnel(cosi, 1.5);
  vec3 refl = studio(dirWorld(reflect(d, nf)), 0.0) * 0.8;
  vec3 dg = refract(d, nf, 1.0 / 1.5);
  vec3 col = F * refl;
  float thr = 1.0 - F;
  float path = 0.0;
  for (int i = 0; i < 3; i++) {
    Hit h = nextHit(p, dg, EPS);
    if (h.id == 0) break;
    p += dg * h.t;
    path += h.t;
    vec3 n = dot(dg, h.n) > 0.0 ? -h.n : h.n;
    float c = clamp(-dot(dg, n), 0.0, 1.0);
    float Fo = fresnel(c, 1.0 / 1.5);
    vec3 t = refract(dg, n, 1.5);
    if (Fo < 0.999 && dot(t, t) > 0.0) {
      col += thr * (1.0 - Fo) * behind(toWorld(p), dirWorld(normalize(t))) * exp(-GLASS_SIGMA * path);
      thr *= Fo;
      if (thr < 0.03) break;
    }
    dg = reflect(dg, n);
  }
  o_color = vec4(col, hb.t);
}`;

const FS_FRONT = `${GLSL_HEAD}${GLSL_STUDIO}${GLSL_GLASS}${GLSL_TABLE}${GLSL_BEHIND}
in vec2 v_uv;
uniform sampler2D u_scene;
uniform sampler2D u_raw;
uniform sampler2D u_wz;
uniform float u_radius;
uniform float u_hasWater;
uniform vec3 u_matParams; // ior, metallic, emissive
out vec4 o_color;
const vec3 GLASS_SIGMA = vec3(0.9, 0.25, 0.42);
vec2 clampUv(vec2 uv) { return clamp(uv, vec2(0.002), vec2(0.998)); }
void main() {
  vec3 rd = rayDir(v_uv);
  vec3 o = toLocal(u_eye);
  vec3 d = dirLocal(rd);
  Hit h1 = nextHit(o, d, 0.0);
  if (h1.id == 0 || h1.id >= 4) discard;
  ivec2 px = ivec2(gl_FragCoord.xy);
  float wz = FAR;
  bool winside = false;
  if (u_hasWater > 0.5) {
    wz = texelFetch(u_wz, px, 0).r;
    winside = texelFetch(u_raw, px, 0).g < 0.0;
  }
  bool water = wz < FARHALF;
  if (water && !winside && wz < h1.t - 0.5 * u_radius) discard;
  Hit h2 = nextHit(o, d, h1.t + EPS);
  bool wet = water && winside && h2.id >= 4 && wz - h2.t < 0.65 * u_radius;
  float nCav = wet ? u_matParams.x : 1.0;

  vec3 p = o + d * h1.t;
  vec3 n1 = dot(d, h1.n) < 0.0 ? h1.n : -h1.n;
  float c1 = clamp(-dot(d, n1), 0.0, 1.0);
  float F1 = fresnel(c1, 1.5);
  vec3 col = F1 * behind(toWorld(p), dirWorld(reflect(d, n1)));
  vec3 dg = refract(d, n1, 1.0 / 1.5);
  float thr = 1.0 - F1;
  float path = 0.0;
  for (int i = 0; i < 3; i++) {
    Hit h = nextHit(p, dg, EPS);
    if (h.id == 0) break;
    p += dg * h.t;
    path += h.t;
    bool cav = h.id >= 4;
    float n2 = cav ? nCav : 1.0;
    vec3 n = dot(dg, h.n) > 0.0 ? -h.n : h.n;
    float c = clamp(-dot(dg, n), 0.0, 1.0);
    float Fo = fresnel(c, n2 / 1.5);
    vec3 t = refract(dg, n, 1.5 / n2);
    if (Fo < 0.999 && dot(t, t) > 0.0) {
      t = normalize(t);
      vec3 beyond;
      if (cav) {
        vec3 X = p;
        if (!wet) {
          Hit hc = nextHit(p, t, EPS);
          float L = hc.id == 0 ? (t.y > 1.0e-4 ? (u_gdim.z - p.y) / t.y : 0.5) : hc.t;
          if (water && wz > h2.t) L = min(L, wz - h2.t);
          X = p + t * L;
        }
        beyond = textureLod(u_scene, clampUv(toScreen(toWorld(X)).xy), 0.0).rgb;
      } else {
        beyond = behind(toWorld(p), dirWorld(t));
      }
      col += thr * (1.0 - Fo) * beyond * exp(-GLASS_SIGMA * path);
      thr *= Fo;
      if (thr < 0.03) break;
    }
    dg = reflect(dg, n);
  }
  o_color = vec4(col, h1.t);
}`;

const FS_WATER = `${GLSL_HEAD}${GLSL_STUDIO}${GLSL_GLASS}${GLSL_TABLE}${GLSL_BEHIND}
in vec2 v_uv;
uniform sampler2D u_scene;
uniform sampler2D u_raw;
uniform sampler2D u_wz;
uniform sampler2D u_thick;
uniform float u_radius;
uniform float u_cap;
uniform vec3 u_waterSigma;
uniform vec3 u_matTint;
uniform vec3 u_matParams; // ior, metallic, emissive
out vec4 o_color;
const vec3 GLASS_SIGMA = vec3(0.9, 0.25, 0.42);

vec2 clampUv(vec2 uv) { return clamp(uv, vec2(0.002), vec2(0.998)); }
vec3 posAt(ivec2 p, float z) { return u_eye + rayDir((vec2(p) + 0.5) / u_res) * z; }

vec3 throughWall(vec3 p, vec3 d, vec3 n, float nIn) {
  vec3 nf = dot(d, n) < 0.0 ? n : -n;
  float cosi = clamp(-dot(d, nf), 0.0, 1.0);
  float F = fresnel(cosi, 1.5 / nIn);
  vec3 col = F * studio(dirWorld(reflect(d, nf)), 0.0) * 0.7;
  vec3 dg = refract(d, nf, nIn / 1.5);
  float thr = 1.0 - F;
  float path = 0.0;
  for (int i = 0; i < 3; i++) {
    Hit h = nextHit(p, dg, EPS);
    if (h.id == 0) break;
    p += dg * h.t;
    path += h.t;
    vec3 nn = dot(dg, h.n) > 0.0 ? -h.n : h.n;
    float c = clamp(-dot(dg, nn), 0.0, 1.0);
    float n2 = h.id >= 4 ? nIn : 1.0;
    float Fo = fresnel(c, n2 / 1.5);
    vec3 t = refract(dg, nn, 1.5 / n2);
    if (Fo < 0.999 && dot(t, t) > 0.0) {
      col += thr * (1.0 - Fo) * behind(toWorld(p), dirWorld(normalize(t))) * exp(-GLASS_SIGMA * path);
      thr *= Fo;
      if (thr < 0.03) break;
    }
    dg = reflect(dg, nn);
  }
  return col;
}
vec3 insidePath(vec3 p, vec3 d, float T, float nFluid, out float wpath) {
  p += d * 2.0e-3;
  Hit hc = nextHit(p, d, 0.0);
  float tc = hc.id == 0 ? BIG : hc.t;
  if (T >= 0.55 * tc) {
    wpath = tc;
    return throughWall(p + d * tc, d, hc.n, nFluid);
  }
  wpath = T;
  vec3 q = p + d * T;
  vec3 upL = dirLocal(vec3(0.0, 1.0, 0.0));
  vec3 ns = dot(d, upL) > 0.0 ? -upL : upL;
  vec3 da = refract(d, ns, nFluid);
  if (dot(da, da) < 1.0e-8) {
    vec3 dr = reflect(d, ns);
    Hit hr = nextHit(q, dr, EPS);
    if (hr.id == 0) return behind(toWorld(q), dirWorld(dr));
    wpath += hr.t;
    return throughWall(q + dr * hr.t, dr, hr.n, nFluid);
  }
  da = normalize(da);
  Hit ha = nextHit(q, da, EPS);
  if (ha.id == 0) return behind(toWorld(q), dirWorld(da));
  return throughWall(q + da * ha.t, da, ha.n, 1.0);
}
void main() {
  vec4 scene = texture(u_scene, v_uv);
  ivec2 px = ivec2(gl_FragCoord.xy);
  float z = texelFetch(u_wz, px, 0).r;
  if (z > FARHALF) { o_color = scene; return; }
  float tag = texelFetch(u_raw, px, 0).g;
  bool inside = tag < 0.0 && u_vesselVisible > 0.5;
  vec3 rd = rayDir(v_uv);
  vec3 ol = toLocal(u_eye);
  vec3 dl = dirLocal(rd);
  Hit h1 = nextHit(ol, dl, 0.0);
  float tin = -1.0;
  vec3 nin = vec3(0.0, 1.0, 0.0);
  bool viaWall = false;
  if (h1.id != 0 && h1.id < 4) {
    Hit h2 = nextHit(ol, dl, h1.t + EPS);
    if (h2.id >= 4) { tin = h2.t; nin = h2.n; viaWall = true; }
  }
  if (inside && viaWall) z = max(z, tin);
  float wc = (inside && viaWall) ? 1.0 - smoothstep(0.15 * u_radius, 0.9 * u_radius, z - tin) : 0.0;

  vec3 Pc = u_eye + rd * z;
  float zl = texelFetch(u_wz, px + ivec2(-1, 0), 0).r;
  float zr = texelFetch(u_wz, px + ivec2(1, 0), 0).r;
  float zd = texelFetch(u_wz, px + ivec2(0, -1), 0).r;
  float zu = texelFetch(u_wz, px + ivec2(0, 1), 0).r;
  float zraw = texelFetch(u_wz, px, 0).r;
  float lim = 2.5 * u_radius;
  vec3 ddx;
  vec3 ddy;
  bool okl = abs(zl - zraw) < lim;
  bool okr = abs(zr - zraw) < lim;
  bool okd = abs(zd - zraw) < lim;
  bool oku = abs(zu - zraw) < lim;
  vec3 P0 = u_eye + rd * zraw;
  if (okl && okr) ddx = (posAt(px + ivec2(1, 0), zr) - posAt(px + ivec2(-1, 0), zl)) * 0.5;
  else if (okr) ddx = posAt(px + ivec2(1, 0), zr) - P0;
  else if (okl) ddx = P0 - posAt(px + ivec2(-1, 0), zl);
  else ddx = u_right * (zraw * 2.0 * u_tan.x / u_res.x);
  if (okd && oku) ddy = (posAt(px + ivec2(0, 1), zu) - posAt(px + ivec2(0, -1), zd)) * 0.5;
  else if (oku) ddy = posAt(px + ivec2(0, 1), zu) - P0;
  else if (okd) ddy = P0 - posAt(px + ivec2(0, -1), zd);
  else ddy = u_up * (zraw * 2.0 * u_tan.y / u_res.y);
  vec3 N = normalize(cross(ddx, ddy));
  if (dot(N, rd) > 0.0) N = -N;
  if (wc > 0.0) N = normalize(mix(N, dirWorld(-nin), wc));
  if (dot(N, rd) > -0.02) N = normalize(N - rd * (dot(N, rd) + 0.02));

  float nFluid = u_matParams.x;
  float metallic = u_matParams.y;
  float emissive = u_matParams.z;
  float cosv = clamp(-dot(rd, N), 0.0, 1.0);
  float F = mix(fresnel(cosv, nFluid), 0.92, metallic) * (1.0 - wc * (1.0 - metallic));
  vec3 R = reflect(rd, N);
  vec3 refl;
  if (inside) refl = studio(R, 0.0) * 0.9;
  else {
    vec3 ro = toLocal(Pc);
    vec3 rl = dirLocal(R);
    Hit hg = nextHit(ro, rl, 2.0e-3);
    refl = hg.id != 0 ? glassSimple(ro, rl, hg) : behind(Pc, R);
  }
  refl *= mix(vec3(1.0), u_matTint, metallic * 0.75);

  vec3 dt = normalize(refract(rd, N, 1.0 / max(1.01, nFluid)));
  float T = max(texture(u_thick, v_uv).r, 0.0);
  float wpath = T;
  vec3 trans;
  if (inside) {
    trans = insidePath(toLocal(Pc), dirLocal(dt), T, nFluid, wpath);
    wpath = min(wpath, 4.0);
  } else {
    float tt = dt.y < -1.0e-4 ? -Pc.y / dt.y : BIG;
    if (tt < max(2.2 * T, 5.0 * u_radius)) {
      vec3 X = Pc + dt * tt;
      trans = textureLod(u_scene, clampUv(toScreen(X).xy), 0.0).rgb;
      wpath = min(tt, T);
    } else {
      vec3 q = Pc + dt * T;
      vec3 nb = normalize(N - 2.0 * dot(N, dt) * dt);
      vec3 da = refract(dt, -nb, nFluid);
      if (dot(da, da) < 1.0e-8) da = reflect(dt, -nb);
      da = normalize(da);
      vec3 far = behind(q, da);
      vec3 near = textureLod(u_scene, clampUv(toScreen(q + da * 0.8).xy), 0.0).rgb;
      trans = mix(far, near, smoothstep(0.86, 0.985, dot(da, rd)));
    }
  }
  vec3 col = refl * F + trans * exp(-u_waterSigma * wpath) * (1.0 - F);
  col += u_matTint * emissive * (0.45 + 0.85 * (1.0 - cosv) + 0.35 * min(T, 1.5));
  if (wc > 0.0 && u_cap < 1.0e4) {
    float dy = Pc.y - u_cap;
    float line = exp(-dy * dy / 0.00006) * wc;
    float under = exp(-(dy + 0.022) * (dy + 0.022) / 0.0004) * wc;
    col *= 1.0 - 0.45 * under;
    col += line * (studio(reflect(rd, normalize(N + vec3(0.0, 0.9, 0.0))), 0.04) * 0.5 + REST_E * 0.004);
  }
  o_color = vec4(col, min(scene.a, z));
}`;

const FS_BLOOM_DOWN = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform sampler2D u_src;
uniform vec2 u_texel;
uniform float u_knee;
out vec4 o_color;
vec3 pick(vec2 uv) {
  vec3 c = texture(u_src, uv).rgb;
  if (u_knee > 0.0) {
    float l = max(c.r, max(c.g, c.b));
    c *= smoothstep(u_knee, u_knee * 3.0, l);
    c = min(c, vec3(24.0));
  }
  return c;
}
void main() {
  vec3 c = pick(v_uv) * 4.0;
  c += pick(v_uv + u_texel * vec2(-1.0, -1.0));
  c += pick(v_uv + u_texel * vec2(1.0, -1.0));
  c += pick(v_uv + u_texel * vec2(-1.0, 1.0));
  c += pick(v_uv + u_texel * vec2(1.0, 1.0));
  o_color = vec4(c / 8.0, 1.0);
}`;

const FS_BLOOM_UP = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform sampler2D u_src;
uniform sampler2D u_add;
uniform vec2 u_texel;
out vec4 o_color;
void main() {
  vec3 c = texture(u_src, v_uv + u_texel * vec2(-2.0, 0.0)).rgb;
  c += texture(u_src, v_uv + u_texel * vec2(2.0, 0.0)).rgb;
  c += texture(u_src, v_uv + u_texel * vec2(0.0, -2.0)).rgb;
  c += texture(u_src, v_uv + u_texel * vec2(0.0, 2.0)).rgb;
  c += texture(u_src, v_uv + u_texel * vec2(-1.0, 1.0)).rgb * 2.0;
  c += texture(u_src, v_uv + u_texel * vec2(1.0, 1.0)).rgb * 2.0;
  c += texture(u_src, v_uv + u_texel * vec2(-1.0, -1.0)).rgb * 2.0;
  c += texture(u_src, v_uv + u_texel * vec2(1.0, -1.0)).rgb * 2.0;
  o_color = vec4(c / 12.0 + texture(u_add, v_uv).rgb, 1.0);
}`;

const FS_TONE = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform sampler2D u_src;
uniform sampler2D u_bloom;
uniform float u_exposure;
uniform float u_bloomGain;
out vec4 o_color;
vec3 film(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
void main() {
  vec3 c = texture(u_src, v_uv).rgb + texture(u_bloom, v_uv).rgb * u_bloomGain;
  c *= u_exposure;
  c = film(c);
  c = pow(c, vec3(1.0 / 2.2));
  o_color = vec4(c, dot(c, vec3(0.299, 0.587, 0.114)));
}`;

const FS_FXAA = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform sampler2D u_src;
uniform vec2 u_texel;
uniform float u_grain;
uniform float u_seed;
out vec4 o_color;
float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
void main() {
  vec4 m = texture(u_src, v_uv);
  float lNW = texture(u_src, v_uv + u_texel * vec2(-1.0, -1.0)).a;
  float lNE = texture(u_src, v_uv + u_texel * vec2(1.0, -1.0)).a;
  float lSW = texture(u_src, v_uv + u_texel * vec2(-1.0, 1.0)).a;
  float lSE = texture(u_src, v_uv + u_texel * vec2(1.0, 1.0)).a;
  float lM = m.a;
  float lMin = min(lM, min(min(lNW, lNE), min(lSW, lSE)));
  float lMax = max(lM, max(max(lNW, lNE), max(lSW, lSE)));
  vec3 col = m.rgb;
  if (lMax - lMin > max(0.02, lMax * 0.1)) {
    vec2 dir = vec2(-((lNW + lNE) - (lSW + lSE)), (lNW + lSW) - (lNE + lSE));
    float reduce = max((lNW + lNE + lSW + lSE) * 0.03125, 1.0 / 128.0);
    float rcp = 1.0 / (min(abs(dir.x), abs(dir.y)) + reduce);
    dir = clamp(dir * rcp, vec2(-8.0), vec2(8.0)) * u_texel;
    vec4 a = 0.5 * (texture(u_src, v_uv + dir * (1.0 / 3.0 - 0.5)) + texture(u_src, v_uv + dir * (2.0 / 3.0 - 0.5)));
    vec4 b = a * 0.5 + 0.25 * (texture(u_src, v_uv + dir * -0.5) + texture(u_src, v_uv + dir * 0.5));
    col = (b.a < lMin || b.a > lMax) ? a.rgb : b.rgb;
  }
  float g = hash21(gl_FragCoord.xy + u_seed) - 0.5;
  float luma = dot(col, vec3(0.333));
  // Keep pure #000000 background cleanly black with zero grain floor
  col += g * u_grain * smoothstep(0.01, 0.08, luma);
  o_color = vec4(col, 1.0);
}`;

interface RenderTarget {
  tex: WebGLTexture;
  fbo: WebGLFramebuffer;
  w: number;
  h: number;
  tex2: WebGLTexture | null;
  rbo: WebGLRenderbuffer | null;
}

interface ProgramBundle {
  prog: WebGLProgram;
  u: Record<string, WebGLUniformLocation | null>;
}

const QUALITY_LEVELS = [
  { scale: 1.0, smooth: 2, reach: 4.2, bloom: true, mirror: true, maps: 320 },
  { scale: 0.78, smooth: 2, reach: 3.8, bloom: true, mirror: false, maps: 256 },
  { scale: 0.58, smooth: 1, reach: 3.4, bloom: false, mirror: false, maps: 192 },
];

export class PlatoGlassRenderer {
  readonly ok: boolean;
  private gl: WebGL2RenderingContext | null = null;
  private canvas: HTMLCanvasElement;
  private programs: Record<string, ProgramBundle> = {};
  private fullVao: WebGLVertexArrayObject | null = null;
  private pointVao: WebGLVertexArrayObject | null = null;
  private pointBuf: WebGLBuffer | null = null;

  private targets: {
    raw: RenderTarget;
    zA: RenderTarget;
    zB: RenderTarget;
    thick: RenderTarget;
    thickB: RenderTarget;
    tmap: RenderTarget;
    refl: RenderTarget;
    t0: RenderTarget;
    t1: RenderTarget;
    t2: RenderTarget;
    t3: RenderTarget;
    ldr: RenderTarget;
    bloom: { down: RenderTarget; up: RenderTarget }[];
  } | null = null;

  private sizeKey = '';
  private level = 0;
  private slowFrames = 0;
  private lastDrawAt = 0;
  private destroyed = false;

  cam: CameraOrbit = {
    yaw: 0.36,
    pitch: 0.24,
    dist: 3.85,
    target: [0.05, 0.45, 0],
    fov: (31 * Math.PI) / 180,
  };

  private glass: GlassPose3D = {
    pos: [0, 0, 0],
    rot: [1, 0, 0, 0, 1, 0, 0, 0, 1],
    rBase: 0.33,
    rRim: 0.38,
    height: 1,
    base: 0.085,
    wall: 0.03,
    bevel: 0.014,
    visible: true,
  };

  private ptsMeta = {
    count: 0,
    min: [-2.4, -0.04, -2.4] as [number, number, number],
    ext: [4.8, 2.14, 4.8] as [number, number, number],
    vscale: 5.0,
    radius: 0.052,
    spacing: 0.036,
    speedRef: 1.8,
  };

  private fill = 0.78;
  private cap: number | null = null;
  private matSigma: [number, number, number] = [1.15, 0.22, 0.13];
  private matTint: [number, number, number] = [0.84, 0.96, 1.0];
  private matParams: [number, number, number] = [1.333, 0.0, 0.0];
  private aspect = 1;

  constructor(canvas: HTMLCanvasElement, existingGl?: WebGL2RenderingContext | null) {
    this.canvas = canvas;
    const gl =
      existingGl ||
      canvas.getContext('webgl2', {
        antialias: false,
        alpha: false,
        depth: false,
        stencil: false,
        preserveDrawingBuffer: false,
        powerPreference: 'high-performance',
      });
    if (!gl || !gl.getExtension('EXT_color_buffer_float')) {
      this.ok = false;
      return;
    }
    this.gl = gl;

    const sources: Record<string, [string, string]> = {
      splatDepth: [VS_SPLAT, FS_SPLAT_DEPTH],
      splatThick: [VS_SPLAT, FS_SPLAT_THICK],
      splatMirror: [VS_SPLAT, FS_SPLAT_MIRROR],
      tmap: [VS_TMAP, FS_TMAP],
      prep: [VS_FULL, FS_PREP],
      smooth: [VS_FULL, FS_SMOOTH],
      blur: [VS_FULL, FS_BLUR],
      refl: [VS_FULL, FS_REFL],
      bg: [VS_FULL, FS_BG],
      back: [VS_FULL, FS_BACK],
      water: [VS_FULL, FS_WATER],
      front: [VS_FULL, FS_FRONT],
      bloomDown: [VS_FULL, FS_BLOOM_DOWN],
      bloomUp: [VS_FULL, FS_BLOOM_UP],
      tone: [VS_FULL, FS_TONE],
      fxaa: [VS_FULL, FS_FXAA],
    };

    try {
      for (const [name, [vsSrc, fsSrc]] of Object.entries(sources)) {
        const vs = this.compile(gl, gl.VERTEX_SHADER, vsSrc);
        const fs = this.compile(gl, gl.FRAGMENT_SHADER, fsSrc);
        const prog = gl.createProgram()!;
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
          throw new Error(gl.getProgramInfoLog(prog) || `link failed: ${name}`);
        }
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        const u: Record<string, WebGLUniformLocation | null> = {};
        const count = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS);
        for (let i = 0; i < count; i++) {
          const info = gl.getActiveUniform(prog, i);
          if (info) u[info.name.replace(/\[0\]$/, '')] = gl.getUniformLocation(prog, info.name);
        }
        this.programs[name] = { prog, u };
      }

      this.fullVao = gl.createVertexArray();
      this.pointVao = gl.createVertexArray();
      this.pointBuf = gl.createBuffer();
      this.ok = true;
    } catch {
      this.ok = false;
    }
  }

  private compile(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(sh) || 'shader error';
      gl.deleteShader(sh);
      throw new Error(log);
    }
    return sh;
  }

  private makeTex(w: number, h: number, internal: number, filter: number): WebGLTexture {
    const gl = this.gl!;
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texStorage2D(gl.TEXTURE_2D, 1, internal, w, h);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return tex;
  }

  private makeTarget(w: number, h: number, internal: number, filter: number, extra?: { second?: number; depth?: boolean }): RenderTarget {
    const gl = this.gl!;
    const tex = this.makeTex(w, h, internal, filter);
    const fbo = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    const t: RenderTarget = { tex, fbo, w, h, tex2: null, rbo: null };
    if (extra?.second) {
      t.tex2 = this.makeTex(w, h, extra.second, gl.LINEAR);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, t.tex2, 0);
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    }
    if (extra?.depth) {
      t.rbo = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, t.rbo);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, t.rbo);
    }
    return t;
  }

  private freeTarget(t: RenderTarget): void {
    const gl = this.gl;
    if (!gl) return;
    gl.deleteTexture(t.tex);
    if (t.tex2) gl.deleteTexture(t.tex2);
    if (t.rbo) gl.deleteRenderbuffer(t.rbo);
    gl.deleteFramebuffer(t.fbo);
  }

  private freeAllTargets(): void {
    if (!this.targets) return;
    const T = this.targets;
    this.freeTarget(T.raw);
    this.freeTarget(T.zA);
    this.freeTarget(T.zB);
    this.freeTarget(T.thick);
    this.freeTarget(T.thickB);
    this.freeTarget(T.tmap);
    this.freeTarget(T.refl);
    this.freeTarget(T.t0);
    this.freeTarget(T.t1);
    this.freeTarget(T.t2);
    this.freeTarget(T.t3);
    this.freeTarget(T.ldr);
    for (const b of T.bloom) {
      this.freeTarget(b.down);
      this.freeTarget(b.up);
    }
    this.targets = null;
  }

  private allocate(w: number, h: number): void {
    const L = QUALITY_LEVELS[this.level];
    const key = `${w}x${h}:${this.level}`;
    if (key === this.sizeKey && this.targets) return;
    this.freeAllTargets();
    this.sizeKey = key;
    const gl = this.gl!;
    const hw = Math.max(2, w >> 1);
    const hh = Math.max(2, h >> 1);
    const bloom: { down: RenderTarget; up: RenderTarget }[] = [];
    let bw = hw;
    let bh = hh;
    for (let i = 0; i < 4; i++) {
      bloom.push({
        down: this.makeTarget(bw, bh, gl.RGBA16F, gl.LINEAR),
        up: this.makeTarget(bw, bh, gl.RGBA16F, gl.LINEAR),
      });
      bw = Math.max(2, bw >> 1);
      bh = Math.max(2, bh >> 1);
    }
    this.targets = {
      raw: this.makeTarget(w, h, gl.RG32F, gl.NEAREST, { depth: true }),
      zA: this.makeTarget(w, h, gl.R32F, gl.NEAREST),
      zB: this.makeTarget(w, h, gl.R32F, gl.NEAREST),
      thick: this.makeTarget(hw, hh, gl.R16F, gl.LINEAR),
      thickB: this.makeTarget(hw, hh, gl.R16F, gl.LINEAR),
      tmap: this.makeTarget(L.maps, L.maps, gl.RG16F, gl.LINEAR),
      refl: this.makeTarget(hw, hh, gl.RGBA16F, gl.LINEAR, { second: gl.R16F }),
      t0: this.makeTarget(w, h, gl.RGBA16F, gl.LINEAR),
      t1: this.makeTarget(w, h, gl.RGBA16F, gl.LINEAR),
      t2: this.makeTarget(w, h, gl.RGBA16F, gl.LINEAR),
      t3: this.makeTarget(w, h, gl.RGBA16F, gl.LINEAR),
      ldr: this.makeTarget(w, h, gl.RGBA8, gl.LINEAR),
      bloom,
    };
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  getCameraBasis() {
    const c = this.cam;
    const cp = Math.cos(c.pitch);
    const eye = v3.add(c.target, [
      Math.sin(c.yaw) * cp * c.dist,
      Math.sin(c.pitch) * c.dist,
      Math.cos(c.yaw) * cp * c.dist,
    ]);
    const fwd = v3.norm(v3.sub(c.target, eye));
    const right = v3.norm(v3.cross(fwd, [0, 1, 0]));
    const up = v3.cross(right, fwd);
    return { eye, fwd, right, up };
  }

  /** Cast a 3D world ray through normalized screen coordinates (nx, ny in [0..1]) */
  screenToRay(nx: number, ny: number): { origin: [number, number, number]; dir: [number, number, number] } {
    const basis = this.getCameraBasis();
    const w = this.canvas.clientWidth || 1;
    const h = this.canvas.clientHeight || 1;
    const tanY = Math.tan(this.cam.fov * 0.5);
    const tanX = tanY * (w / h);
    const sx = nx * 2 - 1;
    const sy = 1 - ny * 2;
    const dir = v3.norm([
      basis.fwd[0] + basis.right[0] * sx * tanX + basis.up[0] * sy * tanY,
      basis.fwd[1] + basis.right[1] * sx * tanX + basis.up[1] * sy * tanY,
      basis.fwd[2] + basis.right[2] * sx * tanX + basis.up[2] * sy * tanY,
    ]);
    return { origin: basis.eye, dir };
  }

  /** Quick bounding-sphere hit test on the glass vessel to distinguish grabbing the glass vs orbiting */
  hitTestVessel(nx: number, ny: number): boolean {
    if (!this.glass.visible) return false;
    const { origin, dir } = this.screenToRay(nx, ny);
    const g = this.glass;
    const cx = g.pos[0] + g.rot[3] * g.height * 0.5;
    const cy = g.pos[1] + g.rot[4] * g.height * 0.5;
    const cz = g.pos[2] + g.rot[5] * g.height * 0.5;
    const ox = origin[0] - cx;
    const oy = origin[1] - cy;
    const oz = origin[2] - cz;
    const b = ox * dir[0] + oy * dir[1] + oz * dir[2];
    const r = Math.max(g.rRim, g.height * 0.62);
    const c = ox * ox + oy * oy + oz * oz - r * r;
    return b * b - c >= 0;
  }

  setMaterial(mat: FluidMaterialSpec): void {
    this.matSigma = mat.absorption;
    this.matTint = mat.tint;
    this.matParams = [mat.ior, mat.metallic, mat.emissive];
  }

  uploadFrame(pkt: FluidFramePacket): void {
    if (!this.ok || !this.gl || this.destroyed) return;
    const gl = this.gl;
    this.glass = pkt.glass;
    this.fill = pkt.fill;
    this.cap = pkt.cap;
    this.ptsMeta = {
      count: pkt.count,
      min: pkt.min,
      ext: pkt.ext,
      vscale: pkt.vscale,
      radius: pkt.radius,
      spacing: pkt.spacing,
      speedRef: pkt.speedRef,
    };
    gl.bindVertexArray(this.pointVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.pointBuf);
    gl.bufferData(gl.ARRAY_BUFFER, pkt.points, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 16, 0);
    gl.vertexAttribDivisor(0, 1);
    gl.bindVertexArray(null);
  }

  private setCommon(p: ProgramBundle, cam: ReturnType<PlatoGlassRenderer['getCameraBasis']>, w: number, h: number): void {
    const gl = this.gl!;
    const u = p.u;
    const tanY = Math.tan(this.cam.fov * 0.5);
    if (u.u_eye) gl.uniform3fv(u.u_eye, cam.eye);
    if (u.u_right) gl.uniform3fv(u.u_right, cam.right);
    if (u.u_up) gl.uniform3fv(u.u_up, cam.up);
    if (u.u_fwd) gl.uniform3fv(u.u_fwd, cam.fwd);
    if (u.u_tan) gl.uniform2f(u.u_tan, tanY * this.aspect, tanY);
    if (u.u_res) gl.uniform2f(u.u_res, w, h);
    const g = this.glass;
    if (u.u_gpos) gl.uniform3fv(u.u_gpos, g.pos);
    if (u.u_grot) gl.uniformMatrix3fv(u.u_grot, false, g.rot);
    if (u.u_gdim) gl.uniform4f(u.u_gdim, g.rBase, g.rRim, g.height, g.base);
    if (u.u_gwall) gl.uniform2f(u.u_gwall, g.wall, g.bevel);
    if (u.u_vesselVisible) gl.uniform1f(u.u_vesselVisible, g.visible ? 1 : 0);
    const s = this.ptsMeta;
    if (u.u_pmin) gl.uniform3fv(u.u_pmin, s.min);
    if (u.u_pext) gl.uniform3fv(u.u_pext, s.ext);
    if (u.u_vscale) gl.uniform1f(u.u_vscale, s.vscale);
    if (u.u_radius) gl.uniform1f(u.u_radius, s.radius);
    if (u.u_speedRef) gl.uniform1f(u.u_speedRef, s.speedRef);
    if (u.u_hasWater) gl.uniform1f(u.u_hasWater, s.count > 0 ? 1 : 0);
    if (u.u_cap) gl.uniform1f(u.u_cap, this.cap === null ? 1e9 : this.cap);
    if (u.u_waterSigma) gl.uniform3fv(u.u_waterSigma, this.matSigma);
    if (u.u_matTint) gl.uniform3fv(u.u_matTint, this.matTint);
    if (u.u_matParams) gl.uniform3fv(u.u_matParams, this.matParams);
  }

  private bindTex(p: ProgramBundle, name: string, unit: number, tex: WebGLTexture): void {
    const loc = p.u[name];
    if (!loc) return;
    const gl = this.gl!;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(loc, unit);
  }

  private target(t: RenderTarget | null): void {
    const gl = this.gl!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.fbo : null);
    gl.viewport(0, 0, t ? t.w : this.canvas.width, t ? t.h : this.canvas.height);
  }

  private full(): void {
    const gl = this.gl!;
    gl.bindVertexArray(this.fullVao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  private drawPoints(): void {
    const gl = this.gl!;
    gl.bindVertexArray(this.pointVao);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.ptsMeta.count);
  }

  private blit(src: RenderTarget, dst: RenderTarget): void {
    const gl = this.gl!;
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, src.fbo);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, dst.fbo);
    gl.blitFramebuffer(0, 0, src.w, src.h, 0, 0, dst.w, dst.h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
  }

  draw(nowMs: number): void {
    if (!this.ok || !this.gl || this.destroyed) return;
    const gl = this.gl;
    const L = QUALITY_LEVELS[this.level];
    const cssW = Math.max(2, this.canvas.clientWidth || window.innerWidth);
    const cssH = Math.max(2, this.canvas.clientHeight || window.innerHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    let scale = L.scale * dpr;
    const maxPx = 1.65e6;
    if (cssW * cssH * scale * scale > maxPx) scale = Math.sqrt(maxPx / (cssW * cssH));
    const w = Math.max(2, Math.round(cssW * scale));
    const h = Math.max(2, Math.round(cssH * scale));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    this.allocate(w, h);
    const T = this.targets!;
    const P = this.programs;
    this.aspect = w / h;
    const cam = this.getCameraBasis();
    const s = this.ptsMeta;
    const hasWater = s.count > 0;
    const tanY = Math.tan(this.cam.fov * 0.5);
    const pxUnit = (0.5 * h) / tanY;

    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.SCISSOR_TEST);
    gl.depthMask(false);
    gl.colorMask(true, true, true, true);

    if (hasWater) {
      // 1. Splat molecule spheres to depth
      this.target(T.raw);
      gl.clearBufferfv(gl.COLOR, 0, [1e5, 0, 0, 0]);
      gl.depthMask(true);
      gl.clearBufferfv(gl.DEPTH, 0, [1]);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LESS);
      gl.useProgram(P.splatDepth.prog);
      this.setCommon(P.splatDepth, cam, w, h);
      gl.uniform1f(P.splatDepth.u.u_mirror, 0);
      gl.uniform2f(P.splatDepth.u.u_zrange, 0.05, 40);
      this.drawPoints();
      gl.disable(gl.DEPTH_TEST);
      gl.depthMask(false);

      // 2. Thickness pass + separable blur
      this.target(T.thick);
      gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 0]);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.useProgram(P.splatThick.prog);
      this.setCommon(P.splatThick, cam, T.thick.w, T.thick.h);
      gl.uniform1f(P.splatThick.u.u_mirror, 0);
      const ratio = s.radius / s.spacing;
      gl.uniform1f(P.splatThick.u.u_tnorm, 1 / ((4 / 3) * Math.PI * ratio * ratio * ratio));
      this.drawPoints();
      gl.disable(gl.BLEND);

      gl.useProgram(P.blur.prog);
      this.target(T.thickB);
      this.bindTex(P.blur, 'u_src', 0, T.thick.tex);
      gl.uniform2f(P.blur.u.u_step, 1.2 / T.thick.w, 0);
      this.full();
      this.target(T.thick);
      this.bindTex(P.blur, 'u_src', 0, T.thickB.tex);
      gl.uniform2f(P.blur.u.u_step, 0, 1.2 / T.thick.h);
      this.full();

      // 3. Narrow-range bilateral depth smoothing into continuous water surface
      this.target(T.zA);
      gl.useProgram(P.prep.prog);
      this.setCommon(P.prep, cam, w, h);
      this.bindTex(P.prep, 'u_raw', 0, T.raw.tex);
      this.full();

      gl.useProgram(P.smooth.prog);
      this.setCommon(P.smooth, cam, w, h);
      gl.uniform1f(P.smooth.u.u_pxUnit, pxUnit);
      this.bindTex(P.smooth, 'u_raw', 1, T.raw.tex);
      for (let i = 0; i < L.smooth; i++) {
        gl.uniform1f(P.smooth.u.u_world, s.radius * L.reach * (i === 0 ? 1.0 : 0.45));
        gl.uniform1f(P.smooth.u.u_calm, i === 0 ? 0.55 : 0);
        this.target(T.zB);
        this.bindTex(P.smooth, 'u_z', 0, T.zA.tex);
        gl.uniform2i(P.smooth.u.u_dir, 1, 0);
        this.full();
        this.target(T.zA);
        this.bindTex(P.smooth, 'u_z', 0, T.zB.tex);
        gl.uniform2i(P.smooth.u.u_dir, 0, 1);
        this.full();
      }

      // 4. Table wet-footprint & caustic map
      this.target(T.tmap);
      gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 0]);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.useProgram(P.tmap.prog);
      this.setCommon(P.tmap, cam, T.tmap.w, T.tmap.h);
      gl.uniform3fv(P.tmap.u.u_keyL, KEY.L);
      gl.uniform1f(P.tmap.u.u_gain, 0.24 / Math.max(1, Math.pow(s.radius / s.spacing, 2)));
      gl.colorMask(true, false, false, false);
      gl.uniform4f(P.tmap.u.u_rect, 0, 0, 3.2, 0);
      this.drawPoints();
      gl.colorMask(false, true, false, false);
      gl.uniform4f(P.tmap.u.u_rect, 0, 0, 3.2, 1);
      this.drawPoints();
      gl.colorMask(true, true, true, true);
      gl.disable(gl.BLEND);
    }

    // 5. Mirror reflections on table
    this.target(T.refl);
    gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 0]);
    gl.clearBufferfv(gl.COLOR, 1, [0, 0, 0, 0]);
    if (this.glass.visible) {
      gl.useProgram(P.refl.prog);
      this.setCommon(P.refl, cam, T.refl.w, T.refl.h);
      this.full();
    }
    if (hasWater && L.mirror) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(P.splatMirror.prog);
      this.setCommon(P.splatMirror, cam, T.refl.w, T.refl.h);
      gl.uniform1f(P.splatMirror.u.u_mirror, 1);
      this.drawPoints();
      gl.disable(gl.BLEND);
    }

    // 6. Dark negative-space table
    this.target(T.t0);
    gl.useProgram(P.bg.prog);
    this.setCommon(P.bg, cam, w, h);
    this.bindTex(P.bg, 'u_refl', 0, T.refl.tex);
    this.bindTex(P.bg, 'u_rdist', 1, T.refl.tex2!);
    this.bindTex(P.bg, 'u_tmap', 2, T.tmap.tex);
    gl.uniform4f(P.bg.u.u_tmapRect, 0, 0, 3.2, 1 / T.tmap.w);
    gl.uniform1f(P.bg.u.u_fill, this.fill);
    this.full();

    // 7. Far wall of glass
    this.blit(T.t0, T.t1);
    if (this.glass.visible) {
      this.target(T.t1);
      gl.useProgram(P.back.prog);
      this.setCommon(P.back, cam, w, h);
      this.bindTex(P.back, 'u_back', 0, T.t0.tex);
      this.full();
    }

    // 8. Fluid surface composite
    let scene = T.t1;
    if (hasWater) {
      this.target(T.t2);
      gl.useProgram(P.water.prog);
      this.setCommon(P.water, cam, w, h);
      this.bindTex(P.water, 'u_back', 0, T.t0.tex);
      this.bindTex(P.water, 'u_scene', 1, T.t1.tex);
      this.bindTex(P.water, 'u_raw', 2, T.raw.tex);
      this.bindTex(P.water, 'u_wz', 3, T.zA.tex);
      this.bindTex(P.water, 'u_thick', 4, T.thick.tex);
      this.full();
      scene = T.t2;
    }

    // 9. Near wall of glass
    this.blit(scene, T.t3);
    if (this.glass.visible) {
      this.target(T.t3);
      gl.useProgram(P.front.prog);
      this.setCommon(P.front, cam, w, h);
      this.bindTex(P.front, 'u_back', 0, T.t0.tex);
      this.bindTex(P.front, 'u_scene', 1, scene.tex);
      this.bindTex(P.front, 'u_raw', 2, T.raw.tex);
      this.bindTex(P.front, 'u_wz', 3, T.zA.tex);
      this.full();
    }

    // 10. Bloom
    if (L.bloom) {
      gl.useProgram(P.bloomDown.prog);
      let src = T.t3;
      for (let i = 0; i < T.bloom.length; i++) {
        const lvl = T.bloom[i];
        this.target(lvl.down);
        this.bindTex(P.bloomDown, 'u_src', 0, src.tex);
        gl.uniform2f(P.bloomDown.u.u_texel, 1 / src.w, 1 / src.h);
        gl.uniform1f(P.bloomDown.u.u_knee, i === 0 ? 1.15 : 0);
        this.full();
        src = lvl.down;
      }
      gl.useProgram(P.bloomUp.prog);
      let small = T.bloom[T.bloom.length - 1].down;
      for (let i = T.bloom.length - 2; i >= 0; i--) {
        const lvl = T.bloom[i];
        this.target(lvl.up);
        this.bindTex(P.bloomUp, 'u_src', 0, small.tex);
        this.bindTex(P.bloomUp, 'u_add', 1, lvl.down.tex);
        gl.uniform2f(P.bloomUp.u.u_texel, 1 / small.w, 1 / small.h);
        this.full();
        small = lvl.up;
      }
    } else {
      this.target(T.bloom[0].up);
      gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 0]);
    }

    // 11. ACES tone map + FXAA
    this.target(T.ldr);
    gl.useProgram(P.tone.prog);
    this.bindTex(P.tone, 'u_src', 0, T.t3.tex);
    this.bindTex(P.tone, 'u_bloom', 1, T.bloom[0].up.tex);
    gl.uniform1f(P.tone.u.u_exposure, 1.04);
    gl.uniform1f(P.tone.u.u_bloomGain, 0.085);
    this.full();

    this.target(null);
    gl.useProgram(P.fxaa.prog);
    this.bindTex(P.fxaa, 'u_src', 0, T.ldr.tex);
    gl.uniform2f(P.fxaa.u.u_texel, 1 / w, 1 / h);
    gl.uniform1f(P.fxaa.u.u_grain, 0.008);
    gl.uniform1f(P.fxaa.u.u_seed, (nowMs * 0.001) % 97);
    this.full();
    gl.bindVertexArray(null);

    // Lightweight adaptive pixel governor (keeps GPU usage minimal)
    if (this.lastDrawAt > 0 && nowMs - this.lastDrawAt < 200) {
      this.slowFrames = nowMs - this.lastDrawAt > 28 ? this.slowFrames + 1 : Math.max(0, this.slowFrames - 1);
      if (this.slowFrames > 14 && this.level < QUALITY_LEVELS.length - 1) {
        this.level++;
        this.slowFrames = 0;
      }
    }
    this.lastDrawAt = nowMs;
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    const gl = this.gl;
    if (gl && !gl.isContextLost()) {
      this.freeAllTargets();
      for (const p of Object.values(this.programs)) gl.deleteProgram(p.prog);
      if (this.fullVao) gl.deleteVertexArray(this.fullVao);
      if (this.pointVao) gl.deleteVertexArray(this.pointVao);
      if (this.pointBuf) gl.deleteBuffer(this.pointBuf);
    }
    this.gl = null;
  }
}
