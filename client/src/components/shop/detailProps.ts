import * as T from "three";
import { Props, brass, steel, surface } from "./propTools";

const pearl = () => surface(0xfff6e5, .235, .09, "pearl");

export function ring(b: Props, x: number, y: number, z: number, stone = false) {
  const seat = b.group(b.root, x, y, z), gold = stone ? brass() : steel();
  b.lathe(seat, gold, [[8.46, 0], [9.15, 0], [9.6, .1], [9.94, .46], [10.04, 1.29],
    [9.96, 2.1], [9.78, 2.52], [9.51, 2.68], [8.54, 2.68], [8.19, 2.49],
    [8.04, 1.65], [8.07, .64], [8.23, .19], [8.46, 0]], 96);
  if (stone) {
    b.cylinder(seat, gold, -6.45, 3.05, -6.45, 1.7, 1.43, 2.81);
    b.hoop(seat, gold, -6.45, 3.72, -6.45, 2.71, .24);
    b.oval(seat, pearl(), -6.45, 5.81, -6.45, 3.42, 3.4, 3.42, 40);
    for (const sign of [-1,1]) {
      const x = -6.45 + sign*2.83, z = -6.45 - sign*2.83;
      b.oval(seat, gold, x, 2.38, z, .92, .86, .92, 18);
    }
  } else {
    b.hoop(seat, brass(), 0, 2.63, 0, 9.05, .2);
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
    ? [[-36, 15.6, 1], [-24, 17, 1], [-12, 34, 0], [-5, 45, 1], [-1, 60, 6],
      [2, 62.9, 14], [4, 61, 20], [5, 54, 23.2], [6, 41, 24.4], [6, 25, 24.4]]
    : [[-11, 13, -3], [-5, 13, -9], [6, 13, -7], [9, 15, 3], [6, 24, 13],
      [1, 38, 21], [0, 62, 25], [0, 66, 31], [0, 65, 36], [0, 56, 39.3], [0, 29, 39.3]];
  const cord = new T.CatmullRomCurve3(path.map(([x, y, z]) => new T.Vector3(x, y, z)));
  b.mesh(b.root, new T.TubeGeometry(cord, 54, .62, 6), gold, 0, 0, 0);
  const n = Math.round(cord.getLength() / 6.37);
  cord.getSpacedPoints(n).forEach(({ x, y, z }, i) => {
    b.oval(b.root, i === n - 1 || i === n - 4 ? gold : finish, x, y, z, 3.13, 3.13, 3.13, 22);
  });
  const end = cord.getPoint(1);
  b.hoop(b.root, gold, end.x, end.y - 4.65, end.z, 1.77, .44).rotation.x = .33;
  b.oval(b.root, gold, end.x, end.y - 7.61, end.z, 1.15, 1.95, .97);
}

export function nuts(b: Props) {
  const colors = [0x81401e, 0xa66431, 0x934729, 0xb0713a].map(c => surface(c, .52, .02, "shell"));
  const scar = surface(0xc69b69, .79, 0, "fibre");
  for (let layer = 0; layer < 2; layer++) {
    for (let i = 0; i < 6; i++) {
      const a = (i + layer * .5) * Math.PI / 3;
      const nut = b.group(b.root, 20 * Math.sin(a), 19 + layer * 16.8, 20 * Math.cos(a));
      nut.rotation.set(i * .21, i * .8, a);
      const shell = b.lathe(nut, colors[(layer + i) % 4], [[0,-8.25], [5.51,-8.23], [7.6,-6.98],
        [8.98,-4.78], [9.56,-2.14], [9.41,1.3], [8.19,4.76], [5.72,7.23], [2.4,9.21], [.9,10.43], [0,10.74]], 36);
      shell.scale.z = .89;
      b.oval(nut, scar, 0, -8.14, 0, 5.89, 1.4, 5.24);
    }
    b.oval(b.root, colors[layer], 0, 20 + 20 * layer, 0, 10, 11.6, 10);
  }
}

export function books(b: Props) {
  // The sculpture has a flat foot and no opening.
  for (const i of [0, 1]) {
    const book = b.group(b.root, 0, -11 - i * 22);
    book.rotation.y = i ? .094 : -.067;
    const cover = surface(i ? 0x596956 : 0xb48c5c, .73, 0, "fibre"), w = i ? 157 : 144, d = i ? 111 : 100;
    b.box(book, surface(0xede1ca, .84, 0, "paper"), 0, 0, 0, w - 5, 18.4, d - 4, .75);
    for (const y of [-10.05, 10.05]) b.box(book, cover, 0, y, 0, w, 1.9, d, .86);
    b.box(book, cover, -w / 2 + 1, 0, 0, 5, 21.9, d, 2.4);
    const trim = brass();
    for (const z of [-1, 1]) for (const offset of [7, 9])
      b.box(book, trim, -w / 2 - 1.54, 0, z * (d / 2 - offset), .2, 17, .63, .09);
    if (!i) {
      const ribbon = surface(0x884433, .67, 0, "fibre");
      b.box(book, ribbon, 24, .3, d / 2 + 3.6, 8, .45, 13, .2).rotation.y = .12;
    }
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
    const alloy = i ? steel() : gold;
    b.hoop(key, alloy, 0, 0, 0, 8.65, 1.86);
    b.box(key, alloy, 25, 0, 0, 34, 3, 5.3, .7);
    b.box(key, alloy, 13, 0, 0, 6, 3.45, 10.77, .65);
    b.box(key, alloy, 40, 0, 4.1, 4, 3.1, 8, .54);
    b.box(key, alloy, 34, 0, 3.4, 3.5, 3.1, 6.2, .5);
    b.box(key, alloy, 28, 0, 3.8, 3, 3.1, 6.7, .54);
  }
  const leather = b.group(g, -28, 1.6, 9);
  leather.rotation.y = .34;
  b.box(leather, surface(0x754028, .63, 0, "leather"), 0, 0, 0, 35, 3, 19, 1.5);
  for (const side of [-1,1]) for (let j = 0; j < 11; j++)
    b.box(leather, 0xc89359, -14 + j*2.78, 1.53, 7*side, 1.78, .18, .35, .08);
  b.cylinder(leather, gold, 11.5, 1.59, -.2, 2.4, .94);
}

export function perfume(b: Props, y: number) {
  const g = b.group(b.root, -44, y, 0);
  g.scale.setScalar(1.2);
  const gold = brass(), amber = new T.MeshStandardMaterial({ color: 0x793c14, roughness: .23, metalness: .21 });
  b.lathe(g, amber, [[0, 0], [13, 0], [14, 1], [14.5, 2.75], [14.5, 25],
    [13.7, 28], [10, 30], [7, 30.8], [7, 34], [0, 34]]);
  b.cylinder(g, gold, 0, 38.5, 0, 8.6, 13);
  b.cylinder(g, 0xf3ebd7, 0, 15, 0, 14.56, 13);
  for (const h of [9.35, 20.65]) b.hoop(g, gold, 0, h, 0, 14.62, .18);
  b.hoop(g, gold, 0, 32.4, 0, 8.64, .5);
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
