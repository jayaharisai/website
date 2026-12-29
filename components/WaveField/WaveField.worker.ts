// Draws off the main thread, so the animation can never block taps or scrolling.
import type { WaveMessage } from "./WaveField.types";
import { createWaves } from "./WaveField.utils";

let waves: ReturnType<typeof createWaves>;
let still = false;

// the ribbons move very slowly, so 30 frames a second looks the same and spares the phone
const MIN_FRAME_MS = 1000 / 30 - 2;

self.onmessage = ({ data }: MessageEvent<WaveMessage>) => {
  if (data.type === "pointer") return waves.setPointer(data.point);

  if (data.type === "start") {
    waves = createWaves(data.canvas);
    still = data.still;
  }
  waves.resize(data);
  if (still) waves.draw(0);

  if (data.type === "start") {
    if (still) return self.postMessage("ready");
    let drawnAt = 0;
    const loop = (time: number) => {
      if (time - drawnAt >= MIN_FRAME_MS) {
        waves.draw(time);
        if (!drawnAt) self.postMessage("ready");
        drawnAt = time;
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
};
