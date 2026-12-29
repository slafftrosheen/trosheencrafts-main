import { useEffect, useRef, useState } from "react";
import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RotateCcw, Plus, Minus } from "lucide-react";
import { useSetText } from "@/lib/setCopy";
import { studioAsset } from "./lampPreviews";
import { TrayPoints, type Placement } from "./TrayPoints";
import type { Finish, Line, ResolvedLine } from "../../../../shared/setStudio";

function cast(f: Finish, texture: T.Texture, ambientVisibility: boolean) {
  const plain = f.texture === "plain";
  const mat = new T.MeshStandardMaterial({
    roughness: plain ? 0.76 : 0.36,
    metalness: plain ? 0 : 0.09,
    envMapIntensity: plain ? 0.24 : 0.42,
    vertexColors: ambientVisibility,
  });
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.pigment = { value: new T.Color(f.color) };
    shader.uniforms.metal = { value: new T.Color(f.accent) };
    shader.uniforms.surface = { value: texture };
    shader.vertexShader =
      "varying vec3 pointMM; varying vec3 axis;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\npointMM = position; axis = normal;",
      );
    shader.fragmentShader =
      "varying vec3 pointMM; varying vec3 axis; uniform vec3 pigment; uniform vec3 metal; uniform sampler2D surface;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `
 vec3 p=pointMM/140.;
 vec3 k=pow(abs(axis),vec3(5.)); k/=max(dot(k,vec3(1.)),0.00001);
 vec3 m=k.x*texture2D(surface,p.yz).rgb+k.y*texture2D(surface,p.xz).rgb+k.z*texture2D(surface,p.xy).rgb;
 diffuseColor.rgb=${plain ? "pigment*(.83+.34*m.r)" : "mix(pigment*(.95+.1*m.b),metal,clamp(m.r+.12*m.g,0.,1.))"};
 `,
      );
    if (ambientVisibility) {
      // The master stores local sky visibility. Keep direct light and changing
      // finishes independent of that signal as the customer orbits the piece.
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <aomap_fragment>",
        `#include <aomap_fragment>
         reflectedLight.indirectDiffuse *= vColor.r;
         reflectedLight.indirectSpecular *= vColor.r;`,
      );
    }
  };
  mat.customProgramCacheKey = () => (plain ? "stone" : "metal") + (ambientVisibility ? "-ao" : "");
  return mat;
}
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
function createViewer(el: HTMLDivElement, pins: HTMLDivElement, onSelect: (i: number) => void) {
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.toneMappingExposure = 0.52;
  // Keep fine lettering legible at fractional browser zoom and standard desktop DPI.
  renderer.setPixelRatio(T.MathUtils.clamp(window.devicePixelRatio, 1.5, 2));
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 8000);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enablePan = false;
  controls.minZoom = 0.65;
  controls.maxZoom = 3;
  controls.maxPolarAngle = Math.PI * 0.49;
  const env = new RoomEnvironment(),
    gen = new T.PMREMGenerator(renderer),
    map = gen.fromScene(env);
  scene.environment = map.texture;
  env.dispose();
  gen.dispose();
  const sun = new T.DirectionalLight(0xfff6e8, 2.35);
  sun.position.set(-1060, 1240, 590);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.VSMShadowMap;
  renderer.shadowMap.autoUpdate = false;
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.radius = 12;
  sun.shadow.blurSamples = 16;
  sun.shadow.bias = -0.00015;
  sun.shadow.normalBias = 0.34;
  const rim = new T.DirectionalLight(0xffefd8, 0.64);
  rim.position.set(6, 7, -8);
  scene.add(rim);
  scene.add(sun, new T.HemisphereLight(0xf6f8ff, 0x897561, 0.81));
  el.appendChild(renderer.domElement);
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),
    textureLoader = new T.TextureLoader();
  const cache = new Map<string, Promise<T.Group>>(),
    textures = new Map<string, Promise<T.Texture>>();
  let dead = false,
    version = 0,
    root = new T.Group(),
    bounds = new T.Vector3(100, 100, 100);
  let loaded: { parts: ResolvedLine[]; objects: T.Group[] } | undefined;
  const point = new T.Vector3();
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
    const span = Math.max(
      (Math.hypot(bounds.x, bounds.z * 0.73) * 1.21 * h) / w,
      (bounds.y * 0.87 + bounds.z * 0.58 + bounds.x * 0.09) * 1.1,
    );
    Object.assign(camera, {
      top: span / 2,
      bottom: -span / 2,
      left: (-span * w) / h / 2,
      right: (span * w) / h / 2,
    });
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    draw();
  }
  function reset() {
    camera.position.set(390, 1040, 1650);
    camera.zoom = 1;
    controls.target.set(0, 0, 0);
    controls.update();
    resize();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(el);
  controls.addEventListener("change", draw);
  const paper = document.createElement("canvas");
  paper.width = paper.height = 128;
  const ctx = paper.getContext("2d")!,
    g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "#35230acc");
  g.addColorStop(0.55, "#38220977");
  g.addColorStop(1, "#34221000");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const shadow = new T.CanvasTexture(paper);
  const plane = new T.PlaneGeometry(1, 1),
    cylinder = new T.CylinderGeometry(1, 1, 1, 160),
    box = new T.BoxGeometry();
  function disposeMaterials(o: T.Object3D) {
    o.traverse((m) => {
      if (m instanceof T.Mesh) m.material.dispose();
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
  async function show(parts: ResolvedLine[], lampOn: boolean, lines: Line[], lifted?: string) {
    const epoch = ++version;
    const assets = await Promise.all(
      parts.map(async ({ p, f }) => {
        const url = "/sets/" + (f.texture === "plain" ? "grain" : f.texture) + ".png";
        if (!cache.has(p.model))
          cache.set(
            p.model,
            loadModel(p.model).catch((error) => {
              cache.delete(p.model);
              throw error;
            }),
          );
        if (!textures.has(url))
          textures.set(
            url,
            textureLoader.loadAsync(url).then((t) => {
              t.wrapS = t.wrapT = T.RepeatWrapping;
              t.anisotropy = 4;
              return t;
            }),
          );
        return Promise.all([cache.get(p.model)!, textures.get(url)!]);
      }),
    );
    if (dead || epoch !== version) return;
    scene.remove(root);
    disposeMaterials(root);
    // A long session can visit every preset. Keep only the current models and
    // a few recent ones resident, sharing geometry across repeated pieces.
    const activeModels = new Set(parts.map(({ p }) => p.model));
    for (const [name, pending] of Array.from(cache)) {
      if (cache.size <= 10) break;
      if (!activeModels.has(name)) {
        cache.delete(name);
        releaseModel(pending);
      }
    }
    root = new T.Group();
    const objects = assets.map(([model, t], i) => {
      const o = model.clone(),
        { f, p, w } = parts[i];
      if (i === 0 && lifted) o.getObjectByName("Trosheen_" + lifted)?.removeFromParent();
      o.traverse((m) => {
        if (m instanceof T.Mesh)
          m.material =
            m.name === "shade"
              ? shadeMaterial(lampOn)
              : m.name === "insert"
                ? new T.MeshStandardMaterial({ color: 0xad8041, metalness: 0.72, roughness: 0.35 })
                : m.name === "carmine_detail"
                  ? new T.MeshStandardMaterial({ color: 0x922d40, roughness: 0.72 })
                  : cast(f, t, m.userData.trosheenVisibility === true && m.geometry.hasAttribute("color"));
      });
      if (w) {
        const wax = new T.Mesh(cylinder, new T.MeshStandardMaterial({ color: w.color }));
        wax.scale.set(p.waxRadius, 4, p.waxRadius);
        wax.position.y = p.waxLevel - 2;
        const wick = new T.Mesh(box, new T.MeshStandardMaterial({ color: 0x784022 }));
        wick.scale.set(11, 7, 1);
        wick.position.y = p.waxLevel + 3;
        o.add(wax, wick);
      }
      return o;
    });
    const groups = arrange(objects, parts, lines);
    loaded = { parts, objects };
    groups.forEach(({ o }) => root.add(o));
    const b = new T.Box3().setFromObject(root);
    bounds = b.getSize(new T.Vector3());
    const radius = bounds.length() * 0.75;
    Object.assign(sun.shadow.camera, {
      top: radius,
      bottom: -radius,
      left: -radius,
      right: radius,
      near: 1,
      far: 3200,
    });
    sun.shadow.camera.updateProjectionMatrix();
    renderer.shadowMap.needsUpdate = true;
    root.traverse((m) => {
      if (m instanceof T.Mesh) m.castShadow = m.receiveShadow = true;
    });
    const floor = new T.Mesh(
      plane,
      new T.ShadowMaterial({ opacity: 0.105, color: 0x301e12, depthWrite: false }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.scale.setScalar(radius * 5);
    floor.receiveShadow = true;
    floor.position.copy(b.getCenter(new T.Vector3()));
    floor.position.y = -0.42;
    root.add(floor);
    groups.forEach(({ o, size }) => {
      const s = new T.Mesh(
        plane,
        new T.MeshBasicMaterial({ map: shadow, transparent: true, opacity: 0.49, depthWrite: false }),
      );
      s.rotation.x = -Math.PI / 2;
      s.scale.set(size.x * 1.52, size.z * 1.53, 1);
      s.position.copy(new T.Box3().setFromObject(o).getCenter(new T.Vector3()));
      s.position.y = -0.3;
      root.add(s);
    });
    root.position.sub(b.getCenter(new T.Vector3()));
    scene.add(root);
    resize();
  }
  reset();
  return {
    show,
    reset,
    draw,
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
      textures.forEach((p) => p.then((t) => t.dispose()).catch(() => {}));
      for (const item of [sun.shadow, shadow, map, cylinder, box, plane, renderer]) item.dispose();
      renderer.domElement.remove();
    },
  };
}

const noLines: Line[] = [];
export default function Viewer({ parts, lampOn = false, lines = noLines, placement, lifted, pin }: {
  parts: ResolvedLine[]; lampOn?: boolean; lines?: Line[]; placement?: Placement; lifted?: string;
  pin?: { label: string; filled: boolean; open: () => void };
}) {
  const overlay = useRef<HTMLDivElement>(null);
  const select = useRef(placement?.onSelect);
  select.current = placement?.onSelect;
  const holder = useRef<HTMLDivElement>(null),
    view = useRef<ReturnType<typeof createViewer> | null>(null);
  const [failed, fail] = useState(false),
    [busy, wait] = useState(true),
    t = useSetText();
  useEffect(() => {
    try {
      view.current = createViewer(holder.current!, overlay.current!, (i) => select.current?.(i));
    } catch {
      fail(true);
    }
    return () => view.current?.dispose();
  }, []);
  useEffect(() => {
    let live = true;
    wait(true);
    view.current
      ?.show(parts, lampOn, lines, lifted)
      .then(() => {
        if (live) {
          wait(false);
          fail(false);
        }
      })
      .catch(() => {
        if (live) fail(true);
      });
    return () => {
      live = false;
    };
  }, [parts, lampOn, lines, lifted]);
  useEffect(() => { if (!failed && !busy) view.current?.draw(); }, [placement?.visible, failed, busy]);
  return (
    <>
      <div className="ts-canvas" hidden={failed}>
        <div className="ts-render" ref={holder} />
        <div className="ts-overlay" ref={overlay} hidden={busy || (!placement?.visible && !pin)}>
          {placement?.visible && <TrayPoints layout={placement} pins />}
          {pin && <button className="ts-pin" type="button" aria-label={pin.label} title={pin.label}
            data-tray="0" data-seat="0" data-filled={pin.filled} onClick={pin.open}>
            <b>1</b>{!pin.filled && <Plus size={12} aria-hidden />}
          </button>}
        </div>
      </div>
      {failed ? (
        <div className="ts-fallback">
          {parts.map((r, i) => (
            <img
              key={i}
              src={studioAsset(lampOn ? r.p.model.replace(/\.glb$/, "_lit.webp") : r.p.image)}
              alt={r.p.name.en}
            />
          ))}
          <small>{t("fallback")}</small>
        </div>
      ) : (
        <>
          <div className="ts-tools">
            <button aria-label="+" onClick={() => view.current?.zoom(1.2)}>
              <Plus />
            </button>
            <button aria-label="−" onClick={() => view.current?.zoom(0.83)}>
              <Minus />
            </button>
            <button aria-label={t("reset")} onClick={() => view.current?.reset()}>
              <RotateCcw />
            </button>
          </div>
          <small className="ts-hint">{busy ? "···" : t("rotate")}</small>
        </>
      )}
    </>
  );
}
