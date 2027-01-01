import type { runShader } from "@/lib/shader";
import type { Finish } from "./SilkBackdrop.types";

// both finishes draw only light and shade, so the cloth takes the colour of what is behind it
const NOISE = `#version 300 es
precision highp float;
uniform vec2 span;
uniform float time;
in vec2 uv;
out vec4 color;

float hash(vec2 p) {
  p = fract(p * vec2(0.1031, 0.1130));
  p += dot(p, p.yx + 33.33);
  return fract((p.x + p.y) * p.x * 43.7);
}

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
`;

// plain cloth: wide, soft folds
const MATTE = `${NOISE}
// a fold: rounded on top, with a soft crease where it meets the next
float fold(vec2 p) {
  float n = noise(p) * 2.0 - 1.0;
  return 1.0 - sqrt(n * n + 0.004);
}

float cloth(vec2 p) {
  float t = time * 0.035;
  // the folds run from bottom left to top right
  p = mat2(0.82, 0.57, -0.57, 0.82) * p;
  vec2 bend = vec2(noise(p * 0.9 + t), noise(p * 0.9 + vec2(7.3, 2.1) - t));
  p += bend * 1.3;
  float wide = fold(p * vec2(0.55, 1.5) + vec2(t, 0.0));
  float fine = fold(p * vec2(0.8, 2.6) + vec2(3.7 - t, 9.2));
  return wide * 0.62 + fine * 0.2 * noise(p * 0.8 + 4.0);
}

void main() {
  vec2 p = uv * span;
  float e = 0.012;
  float h = cloth(p);
  vec2 slope = vec2(cloth(p + vec2(e, 0)) - h, cloth(p + vec2(0, e)) - h) / e;
  float light = dot(slope, vec2(0.45, 0.89));
  float shade = 1.0 - exp(-max(-light, 0.0) * 0.9);
  float shine = 1.0 - exp(-max(light, 0.0) * 1.4);
  float dark = shade * 0.11;
  float white = shine * 0.85;
  color = vec4(vec3(0.13, 0.12, 0.26) * dark + white, dark + white);
}`;

// satin: long, tight folds that mirror the light, so every ridge has a bright line
const SATIN = `${NOISE}
float cloth(vec2 p) {
  float t = time * 0.03;
  // the folds run from bottom left to top right
  p = mat2(0.74, 0.67, -0.67, 0.74) * p;
  p += 1.5 * vec2(noise(p * 0.55 + t), noise(p * 0.55 + vec2(7.3, 2.1) - t));
  float wide = noise(p * vec2(0.45, 1.5) + vec2(t, 0.0));
  float tight = noise(p * vec2(0.6, 3.4) + vec2(3.7 - t, 9.2));
  return wide + tight * 0.34 * noise(p * 0.7 + 4.0);
}

void main() {
  vec2 p = uv * span;
  float e = 0.008;
  float h = cloth(p);
  vec2 slope = vec2(cloth(p + vec2(e, 0)) - h, cloth(p + vec2(0, e)) - h) / e;
  float tilt = dot(slope, vec2(0.5, 0.87));
  // satin reflects the room in bands: bright, grey, bright again as it turns away
  float band = 0.5 + 0.5 * sin(tilt * 3.2 + h * 2.4);
  float shine = pow(band, 5.0);
  float shade = pow(1.0 - band, 1.5);
  float dark = (0.07 + shade * 0.16) * (1.0 - shine);
  color = vec4(vec3(0.16, 0.16, 0.26) * dark + shine, dark + shine);
}`;

const FRAGMENTS: Record<Finish, string> = { matte: MATTE, satin: SATIN };

export const silk = (finish: Finish): Parameters<typeof runShader>[1] => ({
  fragment: FRAGMENTS[finish],
  // soft shapes: more would be wasted work; satin has finer lines
  maxPixels: finish === "satin" ? 1_000_000 : 500_000,
  fps: 30, // the cloth moves so slowly that this looks the same
  resize({ gl, uniform }, { clientWidth: width, clientHeight: height }) {
    // about as many folds on a phone as on a wide monitor
    const unit = Math.sqrt(width * height) / 2.6;
    gl.uniform2f(uniform("span"), width / unit, height / unit);
  },
});
