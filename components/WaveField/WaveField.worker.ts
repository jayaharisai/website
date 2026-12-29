// Draws off the main thread, so the animation can never block taps or scrolling.
import type { WaveMessage } from "./WaveField.types";
import { createWaves } from "./WaveField.utils";

let waves: ReturnType<typeof createWaves>;
let still = false;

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
    let ready = false;
    // every screen refresh (60 or 120 Hz): a frame costs well under a millisecond
    const loop = (time: number) => {
      waves.draw(time);
      if (!ready) self.postMessage("ready");
      ready = true;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
};
