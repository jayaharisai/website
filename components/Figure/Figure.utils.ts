import { runShader } from "@/lib/shader";

const MAX_PIXELS = 1_600_000; // enough for a sharp dot, even on a 4K screen
const WIDTH = 864; // the picture's width in the units the dots are measured in
const OUTLINE = 432; // width of the small copy the dots read his outline and light from
const MIN_SPACING = 5.5; // screen pixels between dots, so they stay readable on a phone

// measured on the picture, so the dots scale with him
const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D picture;
uniform vec2 size;
uniform float spacing;
uniform float pixel;
uniform float time;
in vec2 uv;
out vec4 color;

// the picture blurred until it is only that many cells wide
vec4 blurred(float cells) {
  return textureLod(picture, uv, log2(float(textureSize(picture, 0).x) / cells));
}

void main() {
  // the blurred outline: dots fade out before they reach it, so none is cut in half
  float body = texture(picture, uv).a * smoothstep(0.78, 0.98, blurred(66.0).a);
  if (body < 0.01) { color = vec4(0.0); return; }

  vec2 at = uv * size;
  // light parts stand closer, which bends the rows around the muscles
  float depth = blurred(27.0).g;
  vec2 flow = vec2(-5.0, 15.0) * time;
  vec2 sway = 6.0 * sin(at.yx * 0.014 + vec2(time * 0.7, time * 0.5));
  vec2 grid = (at + flow + sway + depth * 20.0) / spacing;

  // every second row is shifted by half a step
  float row = floor(grid.y / 0.866);
  vec2 cell = vec2(fract(grid.x + mod(row, 2.0) * 0.5) - 0.5, grid.y - (row + 0.5) * 0.866);

  // a wave of light that travels up through him
  float pulse = pow(0.5 + 0.5 * sin(dot(at, vec2(-0.003, 0.009)) + time * 1.3), 5.0);
  float radius = spacing * mix(0.15, 0.25, pulse);
  float dot = 1.0 - smoothstep(radius - pixel * 0.7, radius + pixel * 0.7, length(cell) * spacing);
  color = vec4(dot * body * mix(0.62, 1.0, pulse));
}`;

/** Lets the dots flow over the picture. Returns a function that stops them. */
export function runDots(canvas: HTMLCanvasElement, picture: HTMLImageElement) {
  let stop: (() => void) | undefined;
  let stopped = false;

  // handing the full picture to the graphics chip would freeze a phone while the page opens;
  // the browser makes this small copy in the background
  createImageBitmap(picture, { resizeWidth: OUTLINE, resizeQuality: "high" }).then(
    (outline) => {
      if (!stopped) stop = drawDots(canvas, outline);
    },
    () => {}, // without it he simply has no dots
  );

  return () => {
    stopped = true;
    stop?.();
  };
}

function drawDots(canvas: HTMLCanvasElement, outline: ImageBitmap) {
  const tall = (WIDTH * outline.height) / outline.width;

  return runShader(canvas, {
    fragment: FRAGMENT,
    maxPixels: MAX_PIXELS,
    setup({ gl, uniform }) {
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, outline);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.uniform2f(uniform("size"), WIDTH, tall);
    },
    resize({ gl, uniform }, { height, clientHeight }) {
      gl.uniform1f(uniform("pixel"), tall / height);
      gl.uniform1f(uniform("spacing"), Math.max(12, (MIN_SPACING * tall) / clientHeight));
    },
  });
}
