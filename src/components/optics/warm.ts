import { Camera, Mesh, PlaneGeometry, Scene, type Material, type WebGLRenderer, type WebGLRenderTarget } from "three";

/**
 * Builds shaders off the main path. Used cold, a shader stops the whole page
 * while the driver compiles it. A program also depends on where it draws to, so
 * each material comes with its target.
 */
export async function warm(renderer: WebGLRenderer, items: [Material, WebGLRenderTarget | null][]) {
  // asking for errors makes the browser wait for the compiler
  if (process.env.NODE_ENV === "production") renderer.debug.checkShaderErrors = false;
  const plane = new PlaneGeometry(2, 2);
  const camera = new Camera();
  const jobs = items.map(([material, target]) => {
    renderer.setRenderTarget(target);
    return renderer.compileAsync(new Scene().add(new Mesh(plane, material)), camera);
  });
  renderer.setRenderTarget(null);
  await Promise.all(jobs);
  plane.dispose();
}
