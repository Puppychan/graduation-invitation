import { SCREEN_SIZES } from "./screen-size-constants";

// Phones and small tablets (short side <= 768px, landscape included) have weak
// CPUs/GPUs, so they trade some detail for speed. Decided once at startup.
const isLow =
  typeof window !== "undefined" &&
  Math.min(window.innerWidth, window.innerHeight) <= SCREEN_SIZES.MOBILE;

export const quality = isLow
  ? { low: true, maxDpr: 1.25, maxFps: 30, idleFps: 15, modalFps: 10, density: 0.5, cloudSegments: 7, multisampling: 0 }
  : { low: false, maxDpr: 2, maxFps: 60, idleFps: 30, modalFps: 20, density: 1, cloudSegments: 10, multisampling: 8 };

// Scale a particle/object count to the device tier.
export const scaled = (count: number) =>
  Math.max(1, Math.round(count * quality.density));

// Lets CSS drop expensive effects (backdrop blur) on weaker devices.
if (typeof document !== "undefined") {
  document.documentElement.dataset.quality = quality.low ? "low" : "high";
}
