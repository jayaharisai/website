const VERTEX = `#version 300 es
in vec2 corner;
out vec2 uv;
void main() {
  uv = vec2(corner.x, 1.0 - corner.y);
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`;

export type Shader = {
  gl: WebGL2RenderingContext;
  uniform: (name: string) => WebGLUniformLocation | null;
};

export type ShaderOptions = {
  /** Fragment shader. It receives `uv` from the top left, and `time` in seconds. */
  fragment: string;
  /** Most pixels worth drawing; larger canvases are drawn smaller and stretched. */
  maxPixels: number;
  /**
   * Frames a second, for slow backgrounds; they also pause while a finger scrolls the page.
   * As many as the screen shows when left out.
   */
  fps?: number;
  /** Rests while this is off screen; the canvas itself when left out. */
  watch?: Element;
  /** Grows or shrinks the screen for that check. Merely touching its edge does not count. */
  margin?: string;
  /**
   * Runs once the shader is ready, and again if the phone took its memory away. `redraw` shows
   * later changes to people who see a still frame.
   */
  setup?: (shader: Shader, redraw: () => void) => void;
  /** Runs when the canvas changes size, before the next frame. */
  resize?: (shader: Shader, canvas: HTMLCanvasElement) => void;
  /** Runs before every frame, for values that change with time. */
  frame?: (shader: Shader, seconds: number) => void;
};

/** One shader over the whole canvas. Returns nothing where WebGL 2 is missing. */
function compile(canvas: HTMLCanvasElement, fragment: string) {
  const gl = canvas.getContext("webgl2", { antialias: false, powerPreference: "low-power" });
  if (!gl) return;

  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);

  // asking for anything else before it is done would freeze the page until it is
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  const done = () =>
    !parallel || gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR) !== false;

  const finish = (): Shader | undefined => {
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program, "corner");
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
    return { gl, uniform: (name) => gl.getUniformLocation(program, name) };
  };

  return { done, finish };
}

/**
 * Keeps a shader running on a canvas. It rests while it cannot be seen, and shows a
 * single still frame to people who prefer less motion. Nothing is prepared until the canvas is
 * about one screen away. The first frame sets `data-ready`. Returns a function that stops it.
 */
export function runShader(canvas: HTMLCanvasElement, options: ShaderOptions) {
  const { fragment, maxPixels, fps, watch = canvas, margin = "-1px", setup, resize, frame: step } = options;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // a little under one frame, so a slightly early frame is not skipped
  const pause = fps ? 1000 / fps - 2 : 0;
  let shader: Shader | undefined;
  let time: WebGLUniformLocation | null = null;
  let frame = 0;
  let drawnAt = 0;
  let visible = false;
  let waiting = 0;
  let scrolledAt = -Infinity;

  const draw = (now: number) => {
    if (!shader) return;
    drawnAt = now;
    shader.gl.uniform1f(time, now / 1000);
    step?.(shader, now / 1000);
    shader.gl.drawArrays(shader.gl.TRIANGLE_STRIP, 0, 4);
    canvas.dataset.ready = "true";
  };
  const loop = (now: number) => {
    if (now - drawnAt >= pause && now - scrolledAt > 120) draw(now);
    frame = requestAnimationFrame(loop);
  };
  const update = () => {
    cancelAnimationFrame(frame);
    if (still) draw(0);
    else if (shader && visible) frame = requestAnimationFrame(loop);
  };
  const fit = () => {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!shader || !width || !height) return;
    const scale = Math.min(devicePixelRatio, Math.sqrt(maxPixels / (width * height)));
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    shader.gl.viewport(0, 0, canvas.width, canvas.height);
    resize?.(shader, canvas);
    // resizing clears the canvas, so fill it again at once
    draw(still ? 0 : performance.now());
  };
  const start = () => {
    const pending = compile(canvas, fragment);
    const check = () => {
      if (!pending) return;
      if (!pending.done()) {
        waiting = window.setTimeout(check, 30);
        return;
      }
      shader = pending.finish();
      if (!shader) return;
      time = shader.uniform("time");
      setup?.(shader, () => still && draw(0));
      fit();
      update();
    };
    check();
  };
  // phones may take the graphics memory back while the page is in the background
  const lost = (event: Event) => {
    event.preventDefault();
    window.clearTimeout(waiting);
    shader = undefined;
    update();
  };

  const watching = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }, { rootMargin: margin });
  const sizing = new ResizeObserver(fit);
  const scrolled = () => (scrolledAt = performance.now());
  const yields = fps && window.matchMedia("(pointer: coarse)").matches;
  if (yields) window.addEventListener("scroll", scrolled, { passive: true });
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", start);
  const near = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      near.disconnect();
      start();
    },
    { rootMargin: "100% 0px" },
  );
  near.observe(watch);
  watching.observe(watch);
  sizing.observe(canvas);

  return () => {
    cancelAnimationFrame(frame);
    window.clearTimeout(waiting);
    near.disconnect();
    watching.disconnect();
    sizing.disconnect();
    window.removeEventListener("scroll", scrolled);
    canvas.removeEventListener("webglcontextlost", lost);
    canvas.removeEventListener("webglcontextrestored", start);
  };
}
