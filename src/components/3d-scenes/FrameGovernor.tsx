import { useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { quality } from "../../utils/quality";

const ACTIVE_FPS = quality.maxFps; // also caps 120 Hz displays (would be 2x)
const IDLE_FPS = quality.idleFps; // used after IDLE_AFTER_MS without input
const MODAL_FPS = quality.modalFps; // the scene is blurred behind the modal
const IDLE_AFTER_MS = 20_000;
const MAX_STEP = 0.1; // seconds; a hitch never advances the scene further
const INPUT_EVENTS = ["pointerdown", "pointermove", "wheel", "keydown", "touchstart"];

// Drives the canvas (use with frameloop="never"): no frames while inactive,
// capped fps otherwise. Scene time only moves while running, so no jump on resume.
export default function FrameGovernor({ active, throttle = false }: { active: boolean; throttle?: boolean }) {
  const throttleRef = useRef(throttle);
  useEffect(() => {
    throttleRef.current = throttle;
  }, [throttle]);
  const advance = useThree((state) => state.advance);
  const sceneTime = useRef(0);
  const lastInput = useRef(performance.now());

  useEffect(() => {
    const onInput = () => {
      lastInput.current = performance.now();
    };
    INPUT_EVENTS.forEach((e) => window.addEventListener(e, onInput, { passive: true }));
    return () => INPUT_EVENTS.forEach((e) => window.removeEventListener(e, onInput));
  }, []);

  useEffect(() => {
    if (!active) return;
    lastInput.current = performance.now(); // coming back counts as activity
    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const idle = now - lastInput.current > IDLE_AFTER_MS;
      const fps = throttleRef.current ? MODAL_FPS : idle ? IDLE_FPS : ACTIVE_FPS;
      const elapsed = now - last;
      // 10% slack so 30/60 fps land on every 2nd/1st frame of a 60 Hz display
      if (elapsed < (1000 / fps) * 0.9) return;
      last = now;
      sceneTime.current += Math.min(elapsed / 1000, MAX_STEP);
      advance(sceneTime.current);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, advance]);

  return null;
}
