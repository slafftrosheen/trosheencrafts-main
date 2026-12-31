import * as T from "three";
import { Props, brass, steel, type Point } from "./propTools";

export function print(b: Props, texture: T.Texture, id: string, mounted: boolean) {
  const ring = id.startsWith("06_");
  // Upright print, including the part hidden down inside the open slot.
  const [foot, z] = ring ? [21, -24.55] : id === "50_Varti" ? [48.5, -1.2]
    : id === "55_Apskaviens" ? [23.7, -.85] : [10, -1.2];
  const frame = b.group(b.root, 0, foot, z);
  const w = mounted ? 74 : ring ? 84 : id === "50_Varti" ? 91 : 96, h = (w - 8) * 2 / 3;
  const border = id === "45_Majup_Gift" || ring ? 10 : 6;
  b.box(frame, 0xfffcf6, 0, (h + border + 4) / 2, 0, w, h + border + 4, .45, .2);
  const image = new T.MeshStandardMaterial({ map: texture, roughness: .55 });
  const page = new T.PlaneGeometry(w - 8, h);
  const source = texture.image as { width: number; height: number } | null;
  if (source?.width && source?.height) {
    // Fit a portrait or panoramic upload to the opening without stretching it.
    const ratio = (source.width / source.height) / ((w - 8) / h);
    const uv = page.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, .5 + (uv.getX(i) - .5) / Math.max(1, ratio),
        .5 + (uv.getY(i) - .5) * Math.min(1, ratio));
    }
  }
  b.mesh(frame, page, image, 0, border + h / 2, .26);
}

export function phone(b: Props, cable: boolean) {
  const phone = b.group(b.root, 0, cable ? 35 : 15.1, cable ? 9.6 : 5.4);
  phone.scale.set(.94, .91, 1);
  phone.rotation.x = cable ? -.268 : -.214;
  const metal = steel();
  const glass = new T.MeshStandardMaterial({ color: 0x171b21, metalness: .32, roughness: .175 });
  b.box(phone, metal, 0, 72, 0, 70, 144, 8.6, 4.3);
  b.box(phone, 0x25282b, 0, 72, .12, 69.8, 143.8, 8.55, 4.2);
  const screen = new T.Shape();
  screen.moveTo(-26, 2).lineTo(26, 2).quadraticCurveTo(33, 2, 33, 9)
    .lineTo(33, 135).quadraticCurveTo(33, 142, 26, 142)
    .lineTo(-26, 142).quadraticCurveTo(-33, 142, -33, 135)
    .lineTo(-33, 9).quadraticCurveTo(-33, 2, -26, 2);
  // The orthographic camera gives a flat screen a single reflection sample.
  // Project a soft window across its glass, shifting with the viewing angle.
  const display = glass.clone();
  display.onBeforeCompile = shader => {
    shader.vertexShader = "varying vec2 screenMM;\n" + shader.vertexShader.replace(
      "#include <begin_vertex>", "#include <begin_vertex>\nscreenMM = uv;",
    );
    shader.fragmentShader = "varying vec2 screenMM;\n" + shader.fragmentShader.replace(
      "#include <emissivemap_fragment>",
      `#include <emissivemap_fragment>
       float pane = screenMM.y - .59 * screenMM.x + 45. * normal.x - 26. * normal.y;
       float light = smoothstep(44., 90., pane) * (1. - smoothstep(130., 170., pane));
       light *= .46 + .54 * smoothstep(1.5, 6., abs(pane - 104.));
       totalEmissiveRadiance += vec3(.076, .081, .085) * light;`,
    );
  };
  display.customProgramCacheKey = () => "phone-window";
  b.mesh(phone, new T.ShapeGeometry(screen), display, 0, 0, 4.45);
  b.box(phone, 0x09090a, 0, 138.5, 4.52, 14, 2.5, .2, .1);
  b.cylinder(phone, 0x33404a, 5.2, 138.5, 4.64, .8, .15).rotation.x = Math.PI / 2;
  b.box(phone, 0xdcdad0, 0, 5.7, 4.53, 19, .62, .1, .05);
  b.box(phone, metal, 35, 91, -.33, 1, 16, 3.2, .47);
  b.box(phone, metal, -35, 100, -.33, 1, 21, 3.2, .47);
  b.box(phone, 0x42464a, 18, 123, -5.3, 26, 29, 2.8, 1.4);
  for (const y of [117, 129]) {
    b.cylinder(phone, metal, 23, y, -7, 5.4, 2).rotation.x = Math.PI / 2;
    b.cylinder(phone, glass, 23, y, -8, 4.4, .3).rotation.x = Math.PI / 2;
  }
  if (cable) {
    b.box(phone, 0xf0ebdf, 0, -5, 0, 10, 13, 5.1, 2);
    b.tube(b.root, 0xe7ded1, [[0, 24.9, 12.35], [0, 17, 15], [.2, 5, 32], [7, 2, 44], [36, 1.8, 53], [58, 1.8, 48]], 1.7);
  }
}

export function cable(b: Props, bridge: boolean, mounted: boolean) {
  const y = bridge ? 26.9 : 12.05, x = bridge ? -13 : 0;
  const g = b.group(b.root, x, 0, 0);
  const metal = steel(), jacket = bridge ? 0x9a7850 : 0x34463b;
  const end = mounted ? 26 : 48;
  const points: Point[] = [[0, y - 2, mounted ? -24 : -39], [0, y, -14], [0, y, 4], [.2, y - .5, 13],
    [1, y - 1.2, end - 4], [1, y - 1.2, end]];
  b.tube(g, jacket, points, 1.9);
  b.box(g, jacket, 1, y - 1.2, end + 5.8, 11, 5.6, 14, 1.8);
  b.box(g, metal, 1, y - 1.2, end + 15.6, 8.5, 2.7, 6.7, 1.25);
  b.box(g, 0x383531, 1, y - 1.2, end + 19, 7.4, 1.7, .2, .08);
}

export function remote(b: Props, silver: boolean) {
  const g = b.group(b.root, silver ? 30 : -30, 7.4, silver ? -2.6 : 6);
  g.rotation.x = -.105;
  const body = silver ? steel() : 0x262724, h = silver ? 141 : 118;
  const rubber = new T.MeshStandardMaterial({ color: 0x424644, roughness: .61 });
  b.box(g, body, 0, h / 2, 0, 36, h, 13, 6);
  b.cylinder(g, rubber, 0, h - 24, 6.7, 13, 1.6).rotation.x = Math.PI / 2;
  b.cylinder(g, 0x131516, 0, h - 24, 7.6, 6.8, 1.4).rotation.x = Math.PI / 2;
  for (let i=0; i<4; i++) {
    const arrow = b.group(g, 0, h-24, 7.56);
    arrow.rotation.z = Math.PI * .5 * i;
    b.mesh(arrow, new T.CircleGeometry(1.55,3,Math.PI*.5),0xd6d2c8,0,9.7,.015);
  }
  for (const x of [-10, 10]) {
    b.box(g, 0xbeb9ac, x, h-45, 7.88, 3, .48, .17);
    if (x > 0) b.box(g, 0xbeb9ac, x, h-45, 7.88, .48, 3, .17);
  }
  b.cylinder(g, silver ? 0x333333 : 0xb44d38, -9, h - 6, 6.6, 2.45, 1.4).rotation.x = Math.PI / 2;
  for (const x of [-10, 0, 10]) {
    for (let i = 0; i < (silver ? 2 : 5); i++) b.box(g, rubber, x, h - 45 - 8 * i, 6.6, 7.7, 4.5, 2.4, 1.2);
  }
  if (silver) b.box(g, rubber, 0, h - 67, 6.5, 26, 10, 1.8, .8);
}

export function clips(b: Props) {
  const metal = brass();
  for (const [x, z, angle] of [[-16, -9, .42], [6, -12, -.46], [11, 14, .2], [-10, 10, 1.4]]) {
    const clip = b.group(b.root, x, 31.7, z);
    clip.rotation.y = angle;
    b.tube(clip, metal, [[2, 0, 7], [2, 0, -5], [0, 0, -7], [-2, 0, -5],
      [-2, 0, 8], [1, 0, 11], [4, 0, 8], [4, 0, -8], [0, 0, -12], [-4, 0, -8], [-4, 0, 5]], .67, 48);
  }
}

export function glasses(b: Props, y = 8.5, z = 0) {
  const g = b.group(b.root, 0, y, z);
  const metal = brass();
  const lenses = new T.MeshStandardMaterial({ color: 0xc2c5bd, transparent: true, opacity: .24, roughness: .09, depthWrite: false });
  for (const d of [-1, 1]) {
    const rim = b.group(g, d * 31, 8, 0);
    rim.scale.z = .83;
    b.hoop(rim, metal, 0, 0, 0, 24, 1.38);
    b.cylinder(rim, lenses, 0, 0, 0, 23.8, 1, 23.8, 64);
    b.box(g, metal, d * 56, 8, -8, 6, 4, 2, .8);
    b.tube(g, metal, [[d * 58, 8, -8], [d * 59, d === 1 ? 3 : 1, -8], [d * 15, 1.7 + d, 0],
      [-d * 35, 1.7 + d, 9], [-d * 60, 1.7 + d, 11]], 1.05);
    b.tube(g, 0x543a2d, [[-d * 42, 1.7 + d, 10], [-d * 60, 1.7 + d, 11], [-d * 69, 1.7 + d, 7]], 1.73);
  }
  b.tube(g, metal, [[-9, 8, -7], [0, 9, -10], [9, 8, -7]], 1.21);
}

function pencil(b: Props, parent: T.Group, length: number, colour: number) {
  b.cylinder(parent, colour, 0, (length - 17) / 2, 0, 3.8, length - 17, 3.8, 6);
  b.cylinder(parent, 0xd7ae7d, 0, length - 10.1, 0, 3.7, 14, .82, 12);
  b.cylinder(parent, 0x383633, 0, length - 1.65, 0, .86, 3.3, .04, 12);
  b.cylinder(parent, brass(), 0, 4, 0, 3.95, 8);
  b.cylinder(parent, 0xc98e73, 0, 1, 0, 3.95, 2.4);
}

export function stationery(b: Props, upright: boolean) {
  if (upright) {
    const cedar = b.group(b.root, -17.5, 9.5, -10.5);
    cedar.rotation.z = .068;
    pencil(b, cedar, 131, 0xa97749);
    const brush = b.group(b.root, 10.5, 10, -13);
    brush.rotation.z = -.043;
    b.cylinder(brush, 0x343d31, 0, 65, 0, 2.2, 130, 3.7);
    b.cylinder(brush, steel(), 0, 137, 0, 3.8, 18, 3.95);
    b.lathe(brush, 0x6a4830, [[3.9, 146], [4.1, 150], [3.7, 154], [2.4, 159], [.2, 166], [0, 166]]);
    const pen = b.group(b.root, 0, 10, 13);
    pen.rotation.x = .085;
    b.cylinder(pen, brass(), 0, 48, 0, 4, 96);
    b.cylinder(pen, 0x3e463f, 0, 21, 0, 4.1, 40);
    b.cylinder(pen, 0x3e463f, 0, 97, 0, 2, 4);
    b.box(pen, brass(), 0, 81, 4.6, 2.7, 25, 2, .8);
  } else {
    // The recess is 124 mm long. Long pencils lean on the end wall.
    [0xac7442, 0x424e42, 0xd3a66d].forEach((colour, i) => {
      const row = b.group(b.root, -54 + i * 6, 14.3, i * 10 - 10);
      row.rotation.z = -Math.PI / 2 + [.424, .447, .475][i];
      pencil(b, row, 170 - i * 9, colour);
    });
  }
}
