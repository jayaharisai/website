// Builds the brain off the main thread: it takes long enough to stall a scroll on a phone.
import { createBrain } from "./NeuralScene.brain";
import { packBrain } from "./NeuralScene.pack";

const brain = packBrain(createBrain());
const arrays = [brain.dots, brain.lines, brain.soft].flatMap((part) =>
  Object.values(part).map((array) => array.buffer as ArrayBuffer),
);
self.postMessage(brain, { transfer: arrays });
