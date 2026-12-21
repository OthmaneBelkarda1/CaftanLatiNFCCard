/**
 * Cheap capability check — deliberately does NOT create a WebGL context, which
 * would synchronously start the GPU process (~0.5 s on phones). Real context
 * failures are caught when the scene mounts (error boundary → poster stays).
 */
export function hasWebGL(): boolean {
  return typeof window !== 'undefined' && ('WebGL2RenderingContext' in window || 'WebGLRenderingContext' in window)
}
