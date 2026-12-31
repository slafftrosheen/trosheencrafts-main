import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export type Point = [number, number, number];
export type Surface = number | T.MeshStandardMaterial;
export const brass = () => new T.MeshStandardMaterial({ color: 0xe7b566, roughness: .28, metalness: .78 });
export const steel = () => new T.MeshStandardMaterial({ color: 0xc3bdb3, roughness: .31, metalness: .77 });

// All dimensions are local millimetres. Build the small parts in convenient
// coordinates, then batch them by material for the orbit and shadow passes.
export class Props {
  private colors = new Map<number, T.MeshStandardMaterial>();
  readonly root = new T.Group();
  group(parent: T.Group, x = 0, y = 0, z = 0) {
    const group = new T.Group();
    group.position.set(x, y, z);
    parent.add(group);
    return group;
  }
  mesh(parent: T.Group, shape: T.BufferGeometry, finish: Surface, x: number, y: number, z: number) {
    if (typeof finish === "number") {
      if (!this.colors.has(finish)) this.colors.set(finish, new T.MeshStandardMaterial({ color: finish, roughness: .68 }));
      finish = this.colors.get(finish)!;
    }
    const mesh = new T.Mesh(shape, finish);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }
  box(g: T.Group, finish: Surface, x: number, y: number, z: number, w: number, h: number, d: number, r = 0) {
    return this.mesh(g, r ? new RoundedBoxGeometry(w, h, d, 3, r) : new T.BoxGeometry(w, h, d), finish, x, y, z);
  }
  oval(g: T.Group, finish: Surface, x: number, y: number, z: number, rx: number, ry: number, rz: number, detail = 16) {
    const m = this.mesh(g, new T.SphereGeometry(1, detail, detail / 2), finish, x, y, z);
    m.scale.set(rx, ry, rz);
    return m;
  }
  cylinder(g: T.Group, finish: Surface, x: number, y: number, z: number, r: number, h: number, top = r, n = 48) {
    return this.mesh(g, new T.CylinderGeometry(top, r, h, n), finish, x, y, z);
  }
  hoop(g: T.Group, finish: Surface, x: number, y: number, z: number, r: number, wire: number) {
    const m = this.mesh(g, new T.TorusGeometry(r, wire, 10, 64), finish, x, y, z);
    m.rotation.x = Math.PI / 2;
    return m;
  }
  lathe(g: T.Group, finish: Surface, path: number[][], n = 64) {
    return this.mesh(g, new T.LatheGeometry(path.map(([x, y]) => new T.Vector2(x, y)), n), finish, 0, 0, 0);
  }
  tube(g: T.Group, finish: Surface, points: Point[], r: number, segments = 22) {
    const curve = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)));
    return this.mesh(g, new T.TubeGeometry(curve, segments, r, 8), finish, 0, 0, 0);
  }

  bake() {
    this.root.updateMatrixWorld();
    const batches = new Map<T.Material, T.BufferGeometry[]>();
    this.root.traverse(m => {
      if (!(m instanceof T.Mesh)) return;
      const shape = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry;
      if (shape !== m.geometry) m.geometry.dispose();
      shape.applyMatrix4(m.matrixWorld);
      const group = batches.get(m.material) ?? [];
      group.push(shape);
      batches.set(m.material, group);
    });
    this.root.clear();
    batches.forEach((list, material) => {
      const geometry = list.length === 1 ? list[0] : mergeGeometries(list);
      if (list.length > 1) list.forEach(g => g.dispose());
      const m = new T.Mesh(geometry, material);
      m.userData.stylingProp = true;
      this.root.add(m);
    });
    this.root.name = "Use example";
    return this.root;
  }
}
