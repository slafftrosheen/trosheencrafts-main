import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { createCandleDetails } from "./candleDetails";
import { createContactShadow } from "./contactShadow";
import { buildExample, printSource } from "./castProps";
import { exampleFor, exampleAvailable } from "./atelier";
import { carmineDetail, castMaterial } from "./castMaterial";
import { studioAsset } from "./lampPreviews";
import type { Line, ResolvedLine } from "../../../../shared/setStudio";

function shadeMaterial(lit: boolean) {
  const mat = new T.MeshStandardMaterial({
    color: lit ? 0xf7e5cd : 0xfff6e8,
    roughness: 0.84,
    side: T.DoubleSide,
  });
  if (!lit) return mat;
  // The LED strip wraps the 64 mm drum. Local Y is measured from the shade seat.
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = "varying vec3 shadeMM;\n" + shader.vertexShader.replace(
      "#include <begin_vertex>", "#include <begin_vertex>\nshadeMM = position;",
    );
    shader.fragmentShader = "varying vec3 shadeMM;\n" + shader.fragmentShader.replace(
      "#include <emissivemap_fragment>",
      `#include <emissivemap_fragment>
       float r = length(shadeMM.xz) - 32.;
       float h = shadeMM.y - 42.;
       float illumination = 1600. / (1300. + r*r + h*h);
       totalEmissiveRadiance += vec3(1.65, .82, .33) * illumination * smoothstep(8., 20., shadeMM.y);`,
    );
  };
  mat.customProgramCacheKey = () => "studio-shade-lit";
  return mat;
}
function arrange(objects: T.Group[], parts: ResolvedLine[], lines: Line[]) {
  const used = new Set<number>();
  lines.forEach(({ mount }, i) => {
    if (!mount) return;
    const tray = parts[mount.tray].p;
    const [x, y] = tray.seats[mount.seat];
    // CAD Z is up and +Y is the rear. The GLBs are Y up, with -Z at the rear.
    objects[i].position.set(x, tray.deck, -y);
    objects[mount.tray].add(objects[i]);
    used.add(i);
  });
  const groups = objects
    .filter((_, i) => !used.has(i))
    .map((o) => ({ o, size: new T.Box3().setFromObject(o).getSize(new T.Vector3()) }))
    .sort((a, b) => b.size.y - a.size.y);
  const rows =
    groups.length > 2
      ? [groups.slice(0, Math.ceil(groups.length / 2)), groups.slice(Math.ceil(groups.length / 2))]
      : [groups];
  let z = 0;
  for (const row of rows) {
    const depth = Math.max(...row.map((g) => g.size.z));
    let x = -row.reduce((w, g) => w + g.size.x + 10, -10) / 2;
    for (const { o, size } of row) {
      const b = new T.Box3().setFromObject(o);
      o.position.set(x - b.min.x, -b.min.y, z + (depth - size.z) / 2 - b.min.z);
      x += size.x + 10;
    }
    z += depth + 5;
  }
  return groups;
}
export function createViewer(
  el: HTMLDivElement, pins: HTMLDivElement, onSelect: (i: number) => void,
  background: "studio" | "contact" | "transparent" = "studio",
) {
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.toneMappingExposure = .77;
  // Keep fine lettering legible at fractional browser zoom and standard desktop DPI.
  renderer.setPixelRatio(T.MathUtils.clamp(window.devicePixelRatio, 1.5, 2));
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 8000);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enablePan = false;
  controls.minZoom = 0.65;
  controls.maxZoom = 3;
  controls.maxPolarAngle = Math.PI * 0.49;
  const variance = renderer.extensions.has("EXT_color_buffer_float") || renderer.extensions.has("EXT_color_buffer_half_float");
  let map: T.WebGLRenderTarget | undefined;
  if (variance) {
    const env = new RoomEnvironment();
    // A tall softbox and a low bounce card reflect along the relief as it
    // turns. Only the environment capture sees the cards, never the camera.
    const card = (x: number, y: number, z: number, w: number, h: number, intensity: number) => {
      const panel = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({
        color: new T.Color(0xfff8ea).multiplyScalar(intensity),
      }));
      panel.position.set(x, y, z);
      panel.lookAt(0, 0, 0);
      env.add(panel);
    };
    card(-5.4, 2.8, 2.35, 1.4, 5, 6);
    card(.25, -.76, 1.1, 1.6, .48, 1.95);
    const gen = new T.PMREMGenerator(renderer);
    map = gen.fromScene(env, 0, .1, 100, { size: 128 });
    scene.environment = map.texture;
    scene.environmentIntensity = .26;
    env.dispose();
    gen.dispose();
  }
  const sun = new T.DirectionalLight(0xfff5e8, 3.15);
  sun.position.set(-1140, 1490, 770);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = variance ? T.VSMShadowMap : T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.radius = variance ? 21 : 3;
  sun.shadow.blurSamples = 16;
  sun.shadow.normalBias = 0.21;
  const rim = new T.DirectionalLight(0xffe8cb, .86);
  rim.position.set(6, 7, -8);
  scene.add(rim);
  scene.add(sun, new T.HemisphereLight(0xe6edff, 0xac896e, .46));
  const bounce = new T.DirectionalLight(0xffecdf, .22);
  bounce.position.set(1, .1, 1);
  scene.add(bounce);
  el.appendChild(renderer.domElement);
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),
    textureLoader = new T.TextureLoader();
  const cache = new Map<string, Promise<T.Group>>(),
    examples = new Map<string, T.Group>(),
    textures = new Map<string, Promise<T.Texture>>();
  let dead = false,
    version = 0,
    root = new T.Group(),
    bounds = new T.Vector3(100, 100, 100);
  let loaded: { parts: ResolvedLine[]; objects: T.Group[] } | undefined;
  let study: string | undefined;
  let overhead = false;
  let deskSet = false;
  let aspect = 1, span = 1;
  const point = new T.Vector3();
  function frame() {
    let height = span;
    // At an oblique angle the width of an upright insert can project
    // beyond the top or bottom of a shallow holder's original framing.
    // Protect the frame at 1×. Explicit zoom remains independent.
    if (background === "studio" && bounds.x > 2 * bounds.z) {
      camera.updateMatrixWorld();
      const m = camera.matrixWorldInverse.elements;
      const extent = (axis: number) => Math.abs(m[axis]) * bounds.x +
        Math.abs(m[axis + 4]) * bounds.y + Math.abs(m[axis + 8]) * bounds.z;
      height = Math.max(span, 1.055 * extent(1), 1.055 * extent(0) / aspect);
    }
    camera.top = height / 2;
    camera.bottom = -camera.top;
    camera.right = camera.top * aspect;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
  }
  function draw() {
    if (dead) return;
    renderer.render(scene, camera);
    // Keep lightweight HTML buttons pinned to the actual tray deck as the
    // camera rotates. Leave the canvas free for orbit gestures between pins.
    const occupied: [number, number][] = [];
    pins.querySelectorAll<HTMLButtonElement>(".ts-pin").forEach((pin) => {
      const i = Number(pin.dataset.tray);
      const tray = loaded?.parts[i]?.p;
      const pos = tray?.seats[Number(pin.dataset.seat)];
      const object = loaded?.objects[i];
      pin.hidden = true;
      if (!object || !tray || !pos) return;
      object.localToWorld(point.set(pos[0], tray.deck + 1.5, -pos[1])).project(camera);
      const x = (1 + point.x) * el.clientWidth / 2;
      const y = (1 - point.y) * el.clientHeight / 2;
      if (x < 19 || y < 19 || x > el.clientWidth - 19 || y > el.clientHeight - 19) return;
      if (occupied.some(([a, b]) => Math.hypot(a - x, b - y) < 38)) return;
      occupied.push([x, y]);
      pin.style.left = x + "px";
      pin.style.top = y + "px";
      pin.hidden = false;
    });
  }
  let press: PointerEvent | undefined;
  const pick = new T.Raycaster();
  function down(e: PointerEvent) { press = e.isPrimary && e.button === 0 ? e : undefined; }
  function up(e: PointerEvent) {
    if (!loaded || !press || press.pointerId !== e.pointerId || Math.hypot(e.clientX - press.clientX, e.clientY - press.clientY) > 5) return;
    press = undefined;
    const rect = renderer.domElement.getBoundingClientRect();
    pick.setFromCamera(new T.Vector2(
      2 * (e.clientX - rect.left) / rect.width - 1, 1 - 2 * (e.clientY - rect.top) / rect.height,
    ), camera);
    let node: T.Object3D | null = pick.intersectObjects(loaded.objects.filter((o) => o.parent === root), true)[0]?.object;
    while (node && node !== root) {
      const i = loaded.objects.indexOf(node as T.Group);
      if (i !== -1) return onSelect(i);
      node = node.parent;
    }
  }
  renderer.domElement.addEventListener("pointerdown", down);
  renderer.domElement.addEventListener("pointerup", up);
  function resize() {
    const w = el.clientWidth || 1,
      h = el.clientHeight || 1;
    aspect = w / h;
    span = study ? Math.max(
      (Math.max(bounds.x, bounds.z) * 1.21 * h) / w,
      bounds.y * 1.09 + bounds.z * .37,
    ) : overhead ? Math.max(
      (Math.hypot(bounds.x, bounds.z * .57) * 1.18 * h) / w,
      (bounds.y * .64 + bounds.z * .82 + bounds.x * .115) * 1.11,
    ) : Math.max(
      (Math.hypot(bounds.x, bounds.z * 0.73) * 1.21 * h) / w,
      (bounds.y * 0.87 + bounds.z * 0.58 + bounds.x * 0.09) * 1.1,
    );
    frame();
    renderer.setSize(w, h);
    draw();
  }
  function reset() {
    if (study === "76_Plivurs") camera.position.set(-235, 635, 1720);
    else if (study === "82_Skaviens") camera.position.set(860, 1100, 1510);
    else if (study === "65_Vilnis") camera.position.set(1280, 506, 1420);
    else if (study) camera.position.set(360, 490, 1800);
    else if (deskSet) camera.position.set(-1110, 1390, 1040);
    else if (overhead) camera.position.set(230, 2190, 1570);
    else camera.position.set(390, 1040, 1650);
    camera.zoom = 1;
    controls.target.set(0, 0, 0);
    controls.update();
    resize();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(el);
  controls.addEventListener("change", () => {
    frame();
    draw();
  });
  const shadow = background === "transparent" ? undefined
    : createContactShadow(renderer, sun.position, background === "studio");
  const candles = createCandleDetails();
  function disposeMaterials(o: T.Object3D) {
    o.traverse((m) => {
      if (m instanceof T.Mesh && !m.userData.stylingProp && m.name !== "contact") m.material.dispose();
    });
  }
  function releaseExample(o: T.Group) {
    o.traverse(m => {
      if (!(m instanceof T.Mesh)) return;
      m.geometry.dispose();
      m.material.dispose();
    });
  }
  function releaseModel(p: Promise<T.Group>) {
    p.then((o) =>
      o.traverse((m) => {
        if (m instanceof T.Mesh) m.geometry.dispose();
      }),
    ).catch(() => {});
  }
  async function loadModel(url: string) {
    const src = studioAsset(url);
    const { scene } = await loader.loadAsync(src);
    scene.traverse((m) => {
      if (!(m instanceof T.Mesh)) return;
      const geo = m.geometry;
      // Keep the master's split normals and indexed buffer. Only legacy uploads
      // without normals need to reconstruct their creases in the browser.
      if (!geo.hasAttribute("normal")) {
        m.geometry = toCreasedNormals(geo, 0.61);
        geo.dispose();
      }
      m.material.dispose();
    });
    return scene;
  }
  function texture(url: string) {
    const existing = textures.get(url);
    if (existing) return existing;
    const pending = textureLoader.loadAsync(url).then((t) => {
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.anisotropy = 4;
      return t;
    }).catch((error) => {
      textures.delete(url);
      throw error;
    });
    textures.set(url, pending);
    return pending;
  }
  function modelAsset(url: string) {
    if (!cache.has(url)) {
      cache.set(url, loadModel(url).catch(error => {
        cache.delete(url);
        throw error;
      }));
    }
    return cache.get(url)!;
  }
  async function show(parts: ResolvedLine[], lampOn: boolean, lines: Line[], lifted?: string, styling: readonly boolean[] = []) {
    const epoch = ++version;
    const activeModels = new Set(parts.map(({ p }) => p.model));
    const occupied = new Set(lines.map(line => line.mount?.tray));
    const activeExamples = new Set<string>();
    const boxModel = "/sets/56_Sirsnina.glb";
    const assets = await Promise.all(
      parts.map(async ({ p, f }, i) => {
        const url = "/sets/" + (f.texture === "plain" ? "grain" : f.texture) + ".png";
        const mounted = !!lines[i]?.mount;
        const role = styling[i] && exampleAvailable(p, occupied.has(i), mounted) ? exampleFor(p) : undefined;
        if (role === "lid") activeModels.add(boxModel);
        const print = role === "card" || role === "ringCard";
        const [model, t, mineral, box, photo] = await Promise.all([
          modelAsset(p.model), texture(url), texture(studioAsset("/sets/mineral.webp")),
          role === "lid" ? modelAsset(boxModel).catch(() => undefined) : undefined,
          print ? texture(printSource(p.id)).catch(() => undefined) : undefined,
        ]);
        if (photo) photo.colorSpace = T.SRGBColorSpace;
        return { model, t, mineral, box, photo, role, mounted };
      }),
    );
    if (dead || epoch !== version) return;
    scene.remove(root);
    disposeMaterials(root);
    // A long session can visit every preset. Keep only the current models and
    // a few recent ones resident, sharing geometry across repeated pieces.
    for (const [name, pending] of Array.from(cache)) {
      if (cache.size <= 10) break;
      if (!activeModels.has(name)) {
        cache.delete(name);
        releaseModel(pending);
      }
    }
    root = new T.Group();
    const objects = assets.map(({ model, t, mineral, box, photo, role, mounted }, i) => {
      const o = model.clone(),
        { f, p } = parts[i];
      if (i === 0 && lifted) o.getObjectByName("Trosheen_" + lifted)?.removeFromParent();
      if (box) {
        const base = box.clone();
        base.position.y = -23.45;
        o.add(base);
      }
      o.traverse((m) => {
        if (m instanceof T.Mesh)
          m.material =
            m.name === "shade"
              ? shadeMaterial(lampOn)
              : m.name === "insert"
                ? new T.MeshStandardMaterial({ color: 0xad8041, metalness: 0.72, roughness: 0.35 })
                : m.name === "carmine_detail"
                  ? castMaterial(carmineDetail, t, mineral, false)
                  : castMaterial(f, t, mineral, m.userData.trosheenVisibility === true && m.geometry.hasAttribute("color"));
      });
      if (styling[i] !== false || exampleFor(p) !== "wax") candles.addTo(o, parts[i]);
      if (role && role !== "wax" && role !== "lid") {
        const key = JSON.stringify([p.id, mounted, p.deck, p.seats[0], !!photo]);
        const model = examples.get(key) ?? buildExample(p, mounted, photo);
        if (model) {
          activeExamples.add(key);
          examples.set(key, model);
          o.add(model.clone());
        }
      }
      return o;
    });
    // Reuse the same small meshes across finish changes and duplicate lines.
    examples.forEach((o, key) => {
      if (activeExamples.has(key)) return;
      releaseExample(o);
      examples.delete(key);
    });
    const single = parts.length === 1 ? parts[0].p : undefined;
    const nextStudy = single && ["65_Vilnis", "75_Divseja", "76_Plivurs", "77_Flora", "80_Atbalss", "81_Domas", "82_Skaviens"].includes(single.id) &&
      single.model === "/sets/" + single.id + ".glb" ? single.id : undefined;
    // Look down into shallow pieces so the top engraving remains legible.
    const fromAbove = !!single && (single.id === "68_Celms" || (
      single.size[2] < .56 * single.size[1] &&
      new T.Box3().setFromObject(objects[0]).getSize(new T.Vector3()).y < .85 * single.size[1]
    ));
    // At the front of Orbīta a phone would otherwise conceal the pen holder.
    const phoneOnTray = parts.some(({ p }, i) => {
      const mount = lines[i]?.mount;
      return mount && p.id === "65_Vilnis" && parts[mount.tray].p.id === "62_Orbita";
    });
    const reframe = study !== nextStudy || overhead !== fromAbove || phoneOnTray !== deskSet ||
      (single && (loaded?.parts.length !== 1 || single.id !== loaded.parts[0].p.id));
    deskSet = phoneOnTray;
    study = nextStudy;
    overhead = fromAbove;
    const groups = arrange(objects, parts, lines);
    loaded = { parts, objects };
    groups.forEach(({ o }) => root.add(o));
    const b = new T.Box3().setFromObject(root);
    bounds = b.getSize(new T.Vector3());
    const radius = bounds.length() * 0.75;
    // Variance maps store half-float depth. Frame the set tightly so that
    // shallow relief and the wax line don't quantise into millimetre steps.
    const distance = sun.position.length();
    sun.shadow.bias = -.085 / radius;
    Object.assign(sun.shadow.camera, {
      top: radius,
      bottom: -radius,
      left: -radius,
      right: radius,
      near: Math.max(1, distance - radius),
      far: distance + radius,
    });
    sun.shadow.camera.updateProjectionMatrix();
    root.traverse((m) => {
      if (m instanceof T.Mesh) m.castShadow = m.receiveShadow = true;
    });
    // A finish change reuses both shadow maps unless it changes the geometry
    // (for example, adding the metallic stars to the surface of the wax).
    const shape = JSON.stringify([lifted, styling, parts.map(({ p }, i) => [
      p.model, p.deck, p.seats, p.waxLevel, p.waxRadius, lines[i]?.mount, objects[i].children.length,
    ])]);
    if (!shadow || shadow.addTo(root, b, shape)) renderer.shadowMap.needsUpdate = true;
    root.position.sub(b.getCenter(new T.Vector3()));
    scene.add(root);
    if (reframe) reset();
    else resize();
  }
  reset();
  return {
    show,
    reset,
    draw,
    orbit(horizontal: number, vertical: number) {
      const offset = camera.position.clone().sub(controls.target);
      const spherical = new T.Spherical().setFromVector3(offset);
      spherical.theta += horizontal * Math.PI / 12;
      spherical.phi = T.MathUtils.clamp(spherical.phi + vertical * Math.PI / 18, .001, controls.maxPolarAngle);
      camera.position.setFromSpherical(spherical).add(controls.target);
      controls.update();
    },
    zoom(n: number) {
      camera.zoom = T.MathUtils.clamp(camera.zoom * n, 0.65, 3);
      resize();
    },
    dispose() {
      dead = true;
      observer.disconnect();
      renderer.domElement.removeEventListener("pointerdown", down);
      renderer.domElement.removeEventListener("pointerup", up);
      controls.dispose();
      disposeMaterials(root);
      cache.forEach(releaseModel);
      examples.forEach(releaseExample);
      textures.forEach((p) => p.then((t) => t.dispose()).catch(() => {}));
      for (const item of [sun.shadow, shadow, map, candles, renderer]) item?.dispose();
      renderer.domElement.remove();
    },
  };
}
