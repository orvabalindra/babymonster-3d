/**
 * Per-frame values shared between the HTML layer and the 3D scene.
 * A plain object on purpose: writing to it never re-renders React.
 */
export const motion = {
  /** Pointer position, -1 to 1. */
  pointerX: 0,
  pointerY: 0,
  /** Home scroll progress, 0 to 1. */
  scroll: 0,
  /** Intro progress, 0 (dark) to 1 (fully revealed). */
  intro: 0,
  /** Camera position along the world's Z axis, tweened between sections. */
  travel: { z: 0 },
  /** Close-up camera pose, relative to the section. `mix` 0 is the normal view. */
  focus: { x: 0, y: 0, z: 10, mix: 0 },
  /** True while the 3D content should scroll together with the page. */
  followPage: false,
}
