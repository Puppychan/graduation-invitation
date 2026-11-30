// three.js needs WebGL2. Checked once; the probe context is released at once
// because browsers cap how many WebGL contexts a page may hold.
let cached: boolean | undefined;

export function hasWebGL2(): boolean {
  if (cached !== undefined) return cached;
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2");
    cached = !!gl;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    cached = false;
  }
  return cached;
}
