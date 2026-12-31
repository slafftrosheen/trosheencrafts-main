import * as T from "three";
import { Props, brass, steel } from "./propTools";

export function teaLight(b: Props, id: string, led: boolean) {
  const offset = id.startsWith("12_");
  const heights: Record<string, number> = {
    "41_Saule_Gift": 6.6, "43_Bastions_Gift": 7, "51_Valnis": 8, "78_Sapnis": 7, "79_Puskis": 7,
  };
  const heart = id === "78_Sapnis" || id === "79_Puskis";
  const g = b.group(b.root, heart ? -31 : offset ? -6 : 0, heights[id] ?? (offset ? 9.5 : 24.5),
    heart ? 13 : offset ? -2 : 0);
  const wax = new T.MeshStandardMaterial({ color: 0xfff0cc, roughness: .39 });
  if (led) {
    // The amber lens is a solid, moulded diffuser. These sockets are LED only.
    b.lathe(g, 0xf6f1e4, [[0, 0], [17.6, 0], [18.1, .6], [18.1, 16.8], [17.9, 17.4],
      [17.3, 17.65], [16, 17.52], [14, 16.8], [11, 16.35], [5, 16.1], [3, 16], [0, 15.9]]);
    const tip = new T.MeshStandardMaterial({
      color: 0xffd987, roughness: .4, emissive: 0xff9f28, emissiveIntensity: 1.15,
    });
    b.lathe(g, tip, [[0, 15.9], [2.4, 15.9], [4.1, 18.4], [4.5, 20], [4.25, 21.8], [3.1, 24.3], [1.25, 27.1], [.55, 28.1], [0, 28.25]]);
    return;
  }
  const metal = id.endsWith("Classic") ? steel() : brass();
  b.lathe(g, metal, [[0, 0], [18.2, 0], [18.8, .25], [19, 1], [19.25, 16.05],
    [19.45, 16.2], [19.45, 16.6], [19.05, 16.68], [18.82, 16.5], [18.6, 14.6], [0, 14.6]]);
  b.lathe(g, wax, [[18.8, 14.45], [18.82, 15.6], [18.5, 15.7], [18, 15.5],
    [16, 15.42], [6.8, 15.35], [2, 15.2], [.9, 15], [0, 14.9]]);
  b.tube(g, 0x785538, [[0, 14.7, 0], [.2, 17, 0], [.7, 19.8, .1], [.5, 20.7, 0]], .74, 10);
}

export function soap(b: Props, modern: boolean) {
  const bar = b.group(b.root, -2, 25.45);
  bar.rotation.z = -.056;
  bar.rotation.y = modern ? -.06 : -.22;
  const soap = new T.MeshStandardMaterial({ color: modern ? 0xdda86b : 0xa2ae85, roughness: .48 });
  soap.onBeforeCompile = shader => {
    shader.vertexShader = "varying vec3 soapMM;\n" + shader.vertexShader.replace(
      "#include <begin_vertex>", "#include <begin_vertex>\nsoapMM = position;",
    );
    shader.fragmentShader = "varying vec3 soapMM;\n" + shader.fragmentShader.replace(
      "#include <color_fragment>",
      `#include <color_fragment>
       vec3 p = soapMM;
       float barley = sin(p.x*.62 + .9*sin(p.z*.49)) * sin(p.z*.38 + p.y*.31);
       vec3 grit = fract(p*.553);
       float grain = fract(587.254 * dot(grit, fract(p.zxy*.81)));
       float spot = smoothstep(.89, 1., grain);
       diffuseColor.rgb *= 1. + .03*barley + .054*(grain-.5) - .07*spot;`,
    );
  };
  // Stand the oval on a broad, softly bevelled foot. The modern bar has
  // squarer corners but keeps the same profile through its thickness.
  const path = [[0, -11.9], [.53, -11.9], [.71, -11.72], [.83, -10.97], [.91, -9.32],
    [.966, -6.68], [.994, -3.4], [1, -.25], [.997, 2.2], [.98, 5.7],
    [.945, 8.2], [.895, 9.89], [.81, 11.11], [.65, 12], [.48, 12.45], [.23, 12.82], [0, 12.94]];
  const mesh = b.lathe(bar, soap, path, 96);
  const pos = mesh.geometry.getAttribute("position");
  const exponent = modern ? .47 : .95;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i), r = Math.hypot(x, z);
    const edge = (v: number) => r ? Math.sign(v) * Math.pow(Math.abs(v / r), exponent) * r : 0;
    pos.setXYZ(i, edge(x) * 42.6, pos.getY(i), edge(z) * (modern ? 24.55 : 26));
  }
  mesh.geometry.computeVertexNormals();
  // Deterministic inclusions so the pattern stays fixed as the finish changes.
  for (let i = 0; i < 53; i++) {
    const a = i * 2.4, r = Math.sqrt((i + 1) / 53) * .79;
    const x = Math.sin(a) * r * 42.6, z = Math.cos(a) * r * 26;
    const rho = (Math.abs(x / 42.6) ** (2 / exponent) + Math.abs(z / (modern ? 24.55 : 26)) ** (2 / exponent)) ** (exponent / 2);
    const y = 12.96 - rho ** 2 * 1.98 - rho ** 6 * 1.63;
    const flake = modern && i % 5 === 0;
    const c = flake ? 0xf1d1a2 : modern ? 0xac7740 : i % 3 ? 0x747c52 : 0xc3ca9b;
    const seed = b.oval(bar, c, x, y, z, flake ? 1.69 : .18 + (i % 5) * .128, flake ? .38 : .146, flake ? .89 : .26, 10);
    seed.rotation.y = i * 4.719;
  }
}

export function pads(b: Props) {
  for (let i = 0; i < 19; i++) {
    const g = b.group(b.root, .7 * Math.sin(i * .46), 6.6 + i * 3.62, .68 * Math.cos(i * 1.76));
    b.lathe(g, i % 2 ? 0xfdfbf5 : 0xf4f3ef, [[0, 0], [27, 0], [29.5, .47], [30, 1.38],
      [29.91, 2.45], [29.38, 3.11], [28.45, 3.12], [27.9, 2.94], [27.1, 3.36], [25.9, 3.6], [0, 3.65]], 44);
  }
}

export function brushes(b: Props) {
  for (const d of [-1, 1]) {
    const g = b.group(b.root, d * 21, d > 0 ? 30 : 12, -5 * d);
    g.rotation.z = -d * .072;
    g.rotation.y = d * .72;
    const bamboo = d < 0 ? 0xc89260 : 0xdbb57b;
    b.box(g, bamboo, 0, 53, 0, 10, 106, 6, 3);
    b.box(g, bamboo, 0, 123, 0, 7.4, 54, 4.65, 2.32);
    b.box(g, bamboo, 0, 157, 0, 12, 32, 5, 2.45);
    for (let row = 0; row < 9; row++) {
      for (let col = -1; col <= 1; col++) {
        const tuft = b.cylinder(g, d > 0 ? 0x353934 : 0xfff0db, col * 3, 146 + row * 2.93, 7.5,
          1.06, 10.5 + Math.cos(row * .7), 1.38, 10);
        tuft.rotation.x = Math.PI / 2;
      }
    }
  }
}

export function cup(b: Props, tea: boolean) {
  const g = b.group(b.root, tea ? -22 : 0, tea ? 6.8 : 10.4);
  const china = new T.MeshStandardMaterial({ color: 0xf0e3c9, roughness: .23 });
  b.lathe(g, china, [[0, 0], [20, 0], [21, .5], [21, 2], [24, 3.2], [27, 6], [29, 10],
    [31, 16], [33, 25], [34.5, 40], [35, 51], [34.5, 52.3], [33, 52.5], [32, 51.8],
    [31, 41], [30, 34], [0, 33]]);
  b.lathe(g, new T.MeshStandardMaterial({ color: tea ? 0x963c0d : 0x432517, roughness: .18 }),
    [[31.5, 41], [31.5, 45], [30.9, 44.65], [29.5, 44.5], [0, 44.5]]);
  b.tube(g, china, [[-33, 43, 0], [-48, 44, 0], [-53, 34, 0], [-47, 21, 0], [-29, 13, 0]], 3.4);
  if (!tea) return;
  const bag = b.group(b.root, 48, 11.6, 1);
  bag.rotation.y = -.38;
  b.box(bag, 0xab7844, 0, 0, 0, 22, 8, 25, 3.6);
  b.box(bag, 0xceab7a, 0, 1, -11, 21, 1.8, 5, .55);
  b.tube(bag, 0xf5ebd6, [[0, 1, -10], [-12, 4, -7], [-8, 5, 4], [5, 5, 2], [18, 7, -5]], .47);
  b.box(bag, 0x6a764a, 16, 7, -6, 11, 1, 13, .45).rotation.z = .3;
}

export function spoon(b: Props) {
  const g = b.group(b.root, -40, 6.8, 0), metal = brass();
  const scoop = b.lathe(g, metal, [[0, 0], [8, .8], [15, 2.4], [19, 5], [21, 7.6],
    [21.2, 8.3], [20.7, 8.75], [20.2, 8.3], [18, 5.85], [14, 3.35], [8, 2.15], [0, 1.5]]);
  scoop.scale.z = .705;
  const stem = b.tube(g, metal, [[20, 8, 0], [35, 10.3, 0], [70, 9.85, 0], [127, 6.6, 0], [146, 6.2, 0]], 1.85);
  stem.scale.z = 2;
  b.oval(g, metal, 139, 6.38, 0, 19, 1.9, 4.9, 24).rotation.z = -.056;
}

export function napkins(b: Props, modern: boolean) {
  // A folded edge rests on the 7 mm floor. Fan the tips above the slot
  // while keeping the stack within its 26 mm opening at the shoulders.
  const paper = new T.MeshStandardMaterial({ color: modern ? 0xa4b29a : 0xf8ebd1, roughness: .91 });
  paper.onBeforeCompile = shader => {
    shader.vertexShader = "varying vec2 paperMM;\n" + shader.vertexShader.replace(
      "#include <begin_vertex>", "#include <begin_vertex>\npaperMM = uv;",
    );
    shader.fragmentShader = "varying vec2 paperMM;\n" + shader.fragmentShader.replace(
      "#include <color_fragment>",
      `#include <color_fragment>
       float edge = paperMM.x;
       float hem = 1. - smoothstep(.48, .82, abs(edge-4.));
       float dotRow = 1. - smoothstep(.39, .87, length(vec2(edge-6.4, mod(paperMM.y, 3.2)-1.6)));
       float fleck = fract(dot(fract(paperMM*vec2(2.17, 1.34)), vec2(15.96,32.24)));
       diffuseColor.rgb *= 1. + .085*(fleck-.5) - .22*hem - .22*dotRow;`,
    );
  };
  for (let i = -4; i <= 4; i++) {
    const sheet = new T.BoxGeometry(2, 1, 1, 28, 16, 4);
    const pos = sheet.getAttribute("position"), uv = sheet.getAttribute("uv");
    const half = 76 + Math.sin(i * 2.2) * 1.65;
    for (let k = 0; k < pos.count; k++) {
      const u = pos.getX(k), v = pos.getY(k) + .5;
      const side = pos.getZ(k) * 2;
      const softEdge = .68 * (1 - side * side);
      const x = u * ((1 - v) * half + .36 + softEdge) + i * (1.15 + 1.55 * v) + 1.45 * Math.sin(i);
      const y = v * (half + 1.8 * Math.cos(i * 1.75) + softEdge);
      // The unsupported corners dip below the lip while the crease stays flat.
      const dip = Math.max(0, (Math.abs(x) - 53) / 28) ** 2 * 4.5;
      const bow = Math.sin(x * .103 + v * 3) + .42 * Math.cos(x * .194 - v * 2 + i * .8);
      const z = i * (2.37 + 1.18 * v ** 3) + (.44 + v * .88) * bow;
      pos.setXYZ(k, x, 7 + y - dip, z + side * (.9 - v * .24));
      uv.setXY(k, half * (1 - v) * (1 - Math.abs(u)) * .707, y * 1.414);
    }
    sheet.computeVertexNormals();
    b.mesh(b.root, sheet, paper, 0, 0, 0);
  }
}
