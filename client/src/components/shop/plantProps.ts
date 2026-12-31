import * as T from "three";
import { Props, type Point } from "./propTools";
import type { Piece } from "../../../../shared/setStudio";
import { originalExample, type Use } from "./atelier";

const tau = Math.PI * 2;

// A slightly cupped, pointed blade with a raised midrib. Length runs along +Y.
function leaf(b: Props, parent: T.Group, colour: number, length: number, width: number, plump: number) {
  const shape = new T.SphereGeometry(1, 14, 12);
  const pos = shape.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), t = (1 + y) / 2;
    const edge = (1 - .27 * y) * (1 - .49 * y * y);
    const bend = .11 * t * t + .1 * Math.abs(x) - .024 * Math.exp(-34 * x * x);
    pos.setXYZ(i, x * width * edge, length * t, z * plump * edge - width * bend + .096 * length * Math.sin(t * Math.PI));
  }
  shape.computeVertexNormals();
  b.mesh(parent, shape, b.leaf(colour), 0, 0, 0);
}

function rosette(b: Props, wide: boolean, pointed: boolean) {
  const g = b.group(b.root, 0, wide ? 93 : 62, 0);
  const soil = 0x594637;
  if (wide) b.box(g, soil, 0, -4, 0, 111.5, 9.5, 111.5, 4.7);
  else b.cylinder(g, soil, 0, -3, 0, 23.65, 8, 24.3);
  const r = wide ? 52 : 22;
  for (let i = 0; i < 44; i++) {
    const a = i * 2.4, radius = Math.sqrt(i / 44) * r;
    b.oval(g, [0x917456, 0x594537, 0xc5ac85][i % 3], radius * Math.cos(a), .99, radius * Math.sin(a),
      r * .1, r * .052, r * .091, 8);
  }
  const colors = pointed ? [0x36563a, 0x476841, 0x548043, 0x78914c]
    : [0x52766a, 0x729265, 0x6b8d73, 0x8caa7a, 0x91a575];
  for (let i = 0; i < 32; i++) {
    const a = i * 2.4, fraction = i / 32, ring = b.group(g, 0, r * (.038 + fraction * .23), 0);
    ring.rotation.y = a;
    const petal = b.group(ring);
    petal.rotation.x = (1 - fraction) * (pointed ? .65 : .955) + .072 * Math.cos(i * 42);
    leaf(b, petal, colors[i % colors.length], r * (pointed ? 2.42 : 1.42) * (1 - fraction * .76),
      r * (pointed ? .24 : .345) * (1 - fraction * .73), r * .131 * (1 - fraction * .68));
  }
}

export function plant(b: Props, id: string) {
  if (id !== "28_Mals_Classic") return rosette(b, id === "29_Suna_Modern", id === "05_Asns_Modern");
  const g = b.group(b.root, 0, 108);
  b.cylinder(g, 0x493927, 0, -5, 0, 56.9, 10.1, 58.2);
  for (let i = 0; i < 44; i++) {
    const a = i * 2.4, radius = Math.sqrt(i / 44) * 55;
    b.oval(g, [0x58432f, 0x392c1d, 0x75634a][i % 3], radius * Math.cos(a), .19, radius * Math.sin(a), 4, 2, 3.4, 8);
  }
  b.tube(g, 0x556132, [[0, -4, 0], [1, 22, 2], [-3, 48, 0], [-4, 78, 3], [0, 113, 0]], 2);
  for (let i = 0; i < 8; i++) {
    const h = 20 + i * 13, angle = i * 2.4 + .91;
    const twig = b.group(g, -2, h, 1);
    twig.rotation.y = angle;
    b.tube(twig, 0x5b6d38, [[0, 0, 0], [0, 5, 7], [0, 9, 16]], 1.07, 8);
    const blade = b.group(twig, 0, 8, 14);
    blade.rotation.x = 1.46 - .18 * i;
    leaf(b, blade, [0x385839, 0x305030, 0x44633c, 0x536e3c][i % 4], 68 - i * 3, 21 - i, 1.1);
  }
}

function bloom(b: Props, parent: T.Group, size: number, i: number) {
  const flower = b.group(parent);
  flower.rotation.set(.63 + .28 * Math.sin(i * 2), i * 2.34, .6 * Math.sin(i));
  flower.scale.setScalar(size);
  const c = i % 4 === 3 ? 0xdeb66f : 0xf2e5c4;
  for (let j = 0; j < 11; j++) {
    const a = j / 11 * tau, radius = 5.2 + .52 * Math.cos(j * 3.63);
    const petal = b.oval(flower, c, Math.sin(a) * radius, 0, Math.cos(a) * radius, 1.75, .83, 3.85 + .49 * Math.sin(j), 10);
    petal.rotation.set((j % 2 - .38) * .32, a, .115, "YXZ");
  }
  b.oval(flower, 0xcb8626, 0, .93, 0, 3.24, 1.9, 3.24);
  for (let k=0; k<19; k++) {
    const a=2.4*k, r=2.8*Math.sqrt(k/19);
    b.oval(flower, k%2 ? 0xd39929 : 0xdda735, Math.sin(a)*r, 2.81 - r*r*.125, Math.cos(a)*r, .54, .52, .54, 8);
  }
}

function seedHead(b: Props, parent: T.Group, size: number, i: number) {
  const g = b.group(parent);
  g.scale.setScalar(size);
  g.rotation.z = Math.sin(i * 42.57 + .4) * .68;
  b.cylinder(g, 0xb59454, 0, 10, 0, .51, 24, .06, 10);
  for (let j = 0; j < 11; j++) {
    const k = b.group(g, 0, j * 1.72, 0), direction = j * 2.49;
    k.rotation.y = direction;
    const oat = b.oval(k, j % 3 ? 0xd7b473 : 0xc39956, 0, 3, 1.53, 1.32, 4.5, 1.2, 10);
    oat.rotation.x = .55 - .026 * j;
  }
}

// Stem origin, floor and throat height, then the spread above the rim.
// A narrow neck constrains all stems until they have cleared the opening.
const bouquets: Record<string, number[]> = {
  "26_Lilija_Classic": [0, 11, 184, 90, 51, 9],
  "27_Loks_Modern": [36, 10, 166, 78, 40, 5],
  "60_Cirulis": [0, 12, 79, 45, 11, 1],
  "69_Adijums": [0, 9, 101, 70, 45, 7],
  "71_Meness": [0, 10, 78, 57, 26, 6],
  "73_Pumpurs": [0, 9.4, 110, 63, 26, 5],
  "75_Divseja": [0, 9.4, 87, 47, 29, 6],
  "80_Atbalss": [0, 63, 106, 52, 33, 6],
  "81_Domas": [0, 60, 96, 27, 21, 5],
};

export function stems(b: Props, piece: Piece, kind: Use) {
  const measured = originalExample(piece) === kind;
  const id = measured ? piece.id : "";
  function bunch(x: number, floor: number, rim: number, height: number, spread: number, count: number) {
    const eucalyptus = kind === "leaves";
    const g = b.group(b.root, x, rim, 0);
    for (let i = 0; i < count; i++) {
      const t = (i + .35) / count, angle = i * 2.4 + (x < 0 ? 2.81 : .42);
      const h = height * (1 - .41 * t);
      const rx = spread * Math.sqrt(t) * Math.cos(angle), rz = spread * Math.sqrt(t) * .72 * Math.sin(angle);
      const stem = b.group(g, Math.cos(angle) * 2.3, 0, 2 * Math.sin(angle));
      const path: Point[] = [[rx * -.11, floor - rim, 0], [0, -8, 0],
        [rx * .27, h * .44, rz * .45], [rx, h, rz]];
      const color = eucalyptus ? 0x7d8261 : 0xb3985c;
      b.tube(stem, color, path, eucalyptus ? .79 : .5);
      const tip = b.group(stem, rx, h, rz);
      if (eucalyptus) {
        const curve = new T.CatmullRomCurve3(path.map(p => new T.Vector3(...p)));
        for (let j = 0; j < 5; j++) {
          const center = curve.getPoint(.61 + j * .097);
          const joint = b.group(stem, center.x, center.y, center.z);
          joint.rotation.y = j * 2.4 + angle;
          joint.rotation.x = .84;
          leaf(b, joint, [0x81916f, 0x617b69, 0x6a8566][j % 3], 25 - j, 9.5, .47);
        }
      } else if (kind === "grasses" || id === "04_Aka_Modern" || id === "60_Cirulis" || i % 4 === 2) {
        seedHead(b, tip, id === "81_Domas" ? .46 : .84, i);
      } else {
        bloom(b, tip, id.startsWith("04_") ? 1.45 : id === "47_Kopa_Gift" ? .82 : 1.05 + .21 * Math.cos(i * 3), i);
        const sprig = b.group(stem, rx * .27, h * .44, rz * .45);
        sprig.rotation.set(.83, angle, .47);
        leaf(b, sprig, 0x958957, h * .36, 2.6, .29);
      }
    }
  }
  if (!measured) {
    const [width, depth, rim] = piece.size;
    const spread = Math.max(12, Math.min(46, Math.min(width, depth) * .45));
    const length = Math.max(34, rim * .58);
    if (kind === "twin") {
      for (const sign of [-1, 1]) bunch(width * .21 * sign, rim * .25, rim, length, spread * .6, 2);
    } else {
      bunch(0, rim * .25, rim, length, spread, kind === "stem" ? 1 : 6);
    }
    return;
  }
  if (id === "47_Kopa_Gift") {
    bunch(-14, 28, 53, 56, 20, 1);
    bunch(14, 15, 40, 50, 16, 1);
    return;
  }
  const [x, floor, rim, height, spread, count] = bouquets[id] ?? [-34, 6, 29, 119, 30, 1];
  bunch(x, floor, rim, height, spread, count);
}
