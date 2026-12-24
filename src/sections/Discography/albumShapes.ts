import { BoxGeometry, CircleGeometry, PlaneGeometry, RingGeometry, TorusGeometry } from 'three'

/** One set of geometry for all ten albums. */
export function createAlbumShapes() {
  return {
    sleeve: new BoxGeometry(1, 1, 0.07),
    face: new PlaneGeometry(0.965, 0.965),
    edge: new RingGeometry(0.77, 0.778, 4, 1, Math.PI / 4),
    record: new CircleGeometry(0.47, 64),
    label: new CircleGeometry(0.17, 40),
    hole: new CircleGeometry(0.022, 16),
    rim: new TorusGeometry(0.47, 0.006, 8, 80),
  }
}
