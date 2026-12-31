import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export type Point = [number, number, number];
export type Surface = number | T.MeshStandardMaterial;
// All accessory meshes are batched in product coordinates. The grain must
// follow the model on the turntable, including when the customer zooms in.
export function surface(color: number, roughness: number, metalness: number,
  type: "metal" | "pearl" | "fibre" | "bamboo" | "leaf" | "leather" | "shell" | "paper") {
  const material = new T.MeshStandardMaterial({ color, roughness, metalness });
  material.customProgramCacheKey = () => "studio-prop-" + type;
  material.onBeforeCompile = shader => {
    shader.vertexShader = "varying vec3 propMM; varying vec2 propUV;\n" + shader.vertexShader.replace(
      "#include <begin_vertex>", "#include <begin_vertex>\npropMM = position; propUV = uv;");
    shader.fragmentShader = `varying vec3 propMM; varying vec2 propUV;
      #define SURFACE_${type}
      float sampleGrain(vec3 v) {
        vec3 h = fract(v * vec3(.1031,.1030,.0973));
        h += dot(h,h.yzx + 33.33);
        return fract((h.x+h.y)*h.z);
      }
    ` + shader.fragmentShader.replace("#include <color_fragment>", `
      #include <color_fragment>
      vec3 posMM = propMM;
      float fine = sampleGrain(floor(posMM * 8.)) - .5;
      float stroke = sin(dot(posMM,vec3(.39,.91,.33)) + sin(posMM.z*.93));
      #ifdef SURFACE_metal
        diffuseColor.rgb *= 1. + fine*.042 + stroke*.016;
      #elif defined(SURFACE_pearl)
        float shell = 1. - clamp(dot(normalize(vViewPosition), normalize(vNormal)), 0., 1.);
        diffuseColor.rgb *= mix(vec3(1.,.98,.94),vec3(.81,.85,.96),sqrt(shell))*(.99+.025*stroke);
      #elif defined(SURFACE_bamboo)
        float strand = sin(posMM.x*6.4 + posMM.z*3.4 + sin(posMM.y*.08)*.43);
        diffuseColor.rgb *= 1. + strand*.065 + fine*.055 + .034*stroke;
      #elif defined(SURFACE_fibre)
        diffuseColor.rgb *= 1. + .135*fine + .024*stroke;
      #elif defined(SURFACE_leaf)
        float lengthwise = smoothstep(.08,.99,propUV.y);
        float vein = 1.-smoothstep(.007,.017,abs(fract(propUV.x*2.)-.5));
        diffuseColor.rgb *= .79 + .34*lengthwise + .043*stroke + .08*fine + .12*vein;
      #elif defined(SURFACE_shell)
        float ridges = sin(6.2831853 * (propUV.x * 17. + .15*sin(propUV.y*5.) + .085*stroke));
        float stria = sin(propUV.x*615.75+1.6*stroke);
        float foot = smoothstep(.12, .31, propUV.y);
        diffuseColor.rgb *= .83 + .08*ridges + .047*stria + .18*fine + .16*foot;
      #elif defined(SURFACE_paper)
        float line = sin(posMM.y * 14. + posMM.x*.021);
        float deckle = smoothstep(.70,1.,line);
        diffuseColor.rgb *= 1. - .18*deckle + .067*fine + .021*stroke;
      #else
        diffuseColor.rgb *= 1. + .19*fine + .032*stroke;
      #endif
    `).replace("#include <roughnessmap_fragment>", `
      #include <roughnessmap_fragment>
      roughnessFactor = clamp(roughnessFactor + fine*.063 + stroke*.018,.14,1.);
    `);
  };
  return material;
}

export const brass = () => surface(0xf1c176, .225, .91, "metal");
export const steel = () => surface(0xd0cec6, .255, .86, "metal");

// All dimensions are local millimetres. Build the small parts in convenient
// coordinates, then batch them by material for the orbit and shadow passes.
export class Props {
  private colors = new Map<number, T.MeshStandardMaterial>();
  private leaves = new Map<number, T.MeshStandardMaterial>();
  leaf(colour: number) {
    if (!this.leaves.has(colour)) this.leaves.set(colour, surface(colour, .56, .01, "leaf"));
    return this.leaves.get(colour)!;
  }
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
