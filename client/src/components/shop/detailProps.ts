import * as T from "three";
import { Props, brass } from "./propTools";

const pearl = () => new T.MeshStandardMaterial({ color: 0xfff3d9, roughness: .295, metalness: .15 });

export function ring(b: Props, x: number, y: number, z: number, stone = false) {
  const seat = b.group(b.root, x, y, z), gold = brass();
  b.lathe(seat, gold, [[8.47, 0], [9.47, 0], [9.99, .3], [10.1, 1.24], [9.88, 2.45],
    [9.44, 2.8], [8.44, 2.8], [8.1, 2.45], [8.1, .32], [8.47, 0]]);
  if (stone) {
    b.cylinder(seat, gold, -7, 3.2, -6.5, 2.65, 1.4);
    b.oval(seat, pearl(), -7, 5.55, -6.5, 3.1, 3.1, 3.1, 22);
  }
  return seat;
}

export function tray(b: Props, x: number, deck: number, z: number) {
  // A bangle, its clasp and a small band on one of the tray's flat seats.
  const metal = brass();
  b.hoop(b.root, metal, x, deck + 2.1, z, 30, 2.1);
  b.box(b.root, metal, x, deck + 2.1, z + 30, 8, 4.7, 5, 1.6);
  b.box(b.root, 0x865637, x - 1, deck + 2.1, z + 30, .65, 4.8, 5.15, .31);
  ring(b, x + 7, deck, z - 10, true);
}

export function studs(b: Props) {
  const metal = brass(), lustre = pearl();
  for (const d of [-1, 1]) {
    const seat = b.group(b.root, d * 6.5, 7, 1.7 * d);
    seat.rotation.y = .3 + d * .73;
    b.oval(seat, lustre, 0, 3.29, 1, 3.3, 3.3, 3.3, 22);
    b.tube(seat, metal, [[0, 3.3, 1], [0, 2.4, -4.5], [0, 1, -9]], .5);
    b.hoop(seat, metal, 0, 2.5, -6.35, 1.8, .63).rotation.x = .27;
  }
}

export function strand(b: Props, bow: boolean) {
  const finish = pearl(), gold = brass();
  // A continuous strand lies over the front dip, with the loose end in the bowl.
  const path = bow
    ? [[-35, 13, 2], [-23, 16, 1], [-12, 32, 0], [-4, 45, 1], [1, 60, 6],
      [3, 62.6, 14], [6, 61, 20], [7, 54, 24], [8, 41, 24], [8, 30, 24]]
    : [[-13, 14, -3], [-5, 13, -9], [6, 13, -7], [9, 15, 3], [6, 24, 13],
      [1, 38, 21], [0, 62, 25], [0, 66, 31], [0, 65, 36], [0, 56, 40], [0, 36, 40]];
  const cord = new T.CatmullRomCurve3(path.map(([x, y, z]) => new T.Vector3(x, y, z)));
  b.mesh(b.root, new T.TubeGeometry(cord, 54, .62, 6), gold, 0, 0, 0);
  const n = Math.round(cord.getLength() / 6.37);
  cord.getSpacedPoints(n).forEach(({ x, y, z }, i) => {
    b.oval(b.root, i === n - 1 || i === n - 3 ? gold : finish, x, y, z, 3.14, 3.14, 3.14, 18);
  });
}

export function nuts(b: Props) {
  const colors = [0x9d542c, 0xb57740, 0x92512c, 0xb9834d];
  for (let layer = 0; layer < 2; layer++) {
    for (let i = 0; i < 6; i++) {
      const a = (i + layer * .5) * Math.PI / 3;
      const nut = b.group(b.root, 20 * Math.sin(a), 19 + layer * 16.8, 20 * Math.cos(a));
      nut.rotation.set(i * .21, i * .8, a);
      b.oval(nut, colors[(layer + i) % 4], 0, 0, 0, 9.5, 10.1, 9.2, 20);
      b.oval(nut, 0xd4a774, 0, -8.5, 0, 5.65, 1.94, 5.65);
      b.oval(nut, colors[(layer + i) % 4], 0, 9, 0, 2.6, 2.48, 2.66);
    }
    b.oval(b.root, colors[layer], 0, 20 + 20 * layer, 0, 10, 11.6, 10);
  }
}

export function books(b: Props) {
  // The sculpture has a flat foot and no opening.
  for (const i of [0, 1]) {
    const book = b.group(b.root, 0, -11 - i * 22);
    book.rotation.y = i ? .094 : -.067;
    const cover = i ? 0x757360 : 0xb49165, w = i ? 157 : 144, d = i ? 111 : 100;
    b.box(book, 0xe7d9bb, 0, 0, 0, w - 5, 18.4, d - 4, .75);
    for (const y of [-10.05, 10.05]) b.box(book, cover, 0, y, 0, w, 1.9, d, .86);
    b.box(book, cover, -w / 2 + 1, 0, 0, 5, 21.9, d, 2.4);
    for (let j = 0; j < 5; j++) b.box(book, 0xcfbfa2, 0, j * 3 - 6, d / 2 - 2, w - 5, .2, .15);
  }
}

// Entryway key ring, cut brass keys and a small leather fob, laid flat.
export function keys(b: Props, x: number, y: number, z: number) {
  const g = b.group(b.root, x, y, z), gold = brass();
  b.hoop(g, gold, 0, 3.2, 0, 14, 1.48);
  b.hoop(g, gold, 0, 5, 0, 13.78, 1.15);
  for (const [i, angle] of [[0, .6], [1, -.25]]) {
    const key = b.group(g, 14 * Math.cos(angle), 1.75, -14 * Math.sin(angle));
    key.rotation.y = angle;
    const alloy = i ? brass() : gold;
    b.hoop(key, alloy, 0, 0, 0, 8.65, 1.86);
    b.box(key, alloy, 25, 0, 0, 34, 3, 5.3, .7);
    b.box(key, alloy, 13, 0, 0, 6, 3.45, 10.77, .65);
    b.box(key, alloy, 40, 0, 4.1, 4, 3.1, 8, .54);
    b.box(key, alloy, 34, 0, 3.4, 3.5, 3.1, 6.2, .5);
    b.box(key, alloy, 28, 0, 3.8, 3, 3.1, 6.7, .54);
  }
  const leather = b.group(g, -28, 1.6, 9);
  leather.rotation.y = .34;
  b.box(leather, 0x794123, 0, 0, 0, 35, 3, 19, 1.5);
  b.cylinder(leather, gold, 11.5, 1.59, -.2, 2.4, .94);
}

export function perfume(b: Props, y: number) {
  const g = b.group(b.root, -51, y, 0);
  const gold = brass(), amber = new T.MeshStandardMaterial({ color: 0x793c14, roughness: .23, metalness: .21 });
  b.lathe(g, amber, [[0, 0], [13, 0], [14, 1], [14.5, 2.75], [14.5, 25],
    [13.7, 28], [10, 30], [7, 30.8], [7, 34], [0, 34]]);
  b.cylinder(g, gold, 0, 38.5, 0, 8.6, 13);
  b.hoop(g, gold, 0, 44.65, 0, 8.3, .45);
  ring(b, 47, y, 7, true);
}

export function pens(b: Props, deck: number, offset = 0) {
  const group = b.group(b.root, -5, deck + 4.4, offset);
  group.rotation.y = offset ? .02 : .19;
  const gold = brass();
  b.cylinder(group, gold, 2, 0, 0, 4.4, 110).rotation.z = Math.PI / 2;
  b.cylinder(group, gold, -59, 0, 0, 4.45, 12, 1.05).rotation.z = Math.PI / 2;
  b.cylinder(group, 0x3e463f, 51, 0, 0, 4.6, 4).rotation.z = Math.PI / 2;
  b.box(group, gold, 43, 4.9, 0, 27, 1.6, 3.87, .65);
  if (!offset) {
    b.cylinder(group, 0x415444, 7, -.3, 17, 3.9, 109, 3.9, 6).rotation.z = Math.PI / 2;
    b.cylinder(group, 0xc29870, -54.4, -.3, 17, 3.95, 14, .75).rotation.z = Math.PI / 2;
    b.cylinder(group, 0x444444, -63, -.3, 17, .78, 3, .05).rotation.z = Math.PI / 2;
  }
}
