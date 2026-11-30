import { useThree } from "@react-three/fiber";

// The scene is framed for ~16:10. On narrower (portrait) screens the camera
// backs off by this factor so the slide still fits, capped at MAX_FIT.
const REF_ASPECT = 1.6;
const MAX_FIT = 3;

export const fitFactor = (aspect: number) =>
  aspect >= REF_ASPECT ? 1 : Math.min(MAX_FIT, (REF_ASPECT / aspect) ** 0.8);

// Live canvas aspect and fit; r3f updates `size` on any resize or rotation.
export function useAspectFit() {
  const aspect = useThree((state) => state.size.width / state.size.height);
  return { aspect, fit: fitFactor(aspect) };
}
