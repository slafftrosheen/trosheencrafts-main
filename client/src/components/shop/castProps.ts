import * as T from "three";
import type { Piece } from "../../../../shared/setStudio";
import { exampleFor } from "./atelier";
import { Props } from "./propTools";
import { cable, clips, glasses, phone, print, remote, stationery } from "./deskProps";
import { books, keys, nuts, pens, perfume, ring, strand, studs, tray } from "./detailProps";
import { brushes, cup, napkins, pads, soap, spoon, teaLight } from "./homeProps";
import { plant, stems } from "./plantProps";

export function printSource(id: string) {
  const motif = ["06_Sakta_Classic", "42_Sils_Gift"].includes(id) ? "forest"
    : ["44_Tilts_Gift", "50_Varti"].includes(id) ? "river" : "sea";
  return "/atelier/card-" + motif + ".webp";
}

export function buildExample(piece: Piece, mounted: boolean, photo?: T.Texture) {
  const b = new Props(), id = piece.id, modern = id.endsWith("_Modern");
  const kind = exampleFor(piece);
  switch (kind) {
    case "card":
    case "ringCard":
      if (photo) print(b, photo, id, mounted);
      if (kind === "ringCard") ring(b, 1, 8.9, 10, true);
      break;
    case "led":
    case "teaLight": teaLight(b, id, kind === "led"); break;
    case "coaster":
    case "tea": cup(b, kind === "tea"); break;
    case "soap": soap(b, modern); break;
    case "brushes": brushes(b); break;
    case "cotton": pads(b); break;
    case "spoon": spoon(b); break;
    case "napkins": napkins(b, modern); break;
    case "plant": plant(b, id); break;
    case "twin":
    case "vase":
    case "leaves":
    case "grasses":
    case "stem": stems(b, piece, kind); break;
    case "clips": clips(b); break;
    case "cables": cable(b, id === "52_Loki", mounted); break;
    case "glasses": glasses(b); break;
    case "phone":
    case "charger": phone(b, kind === "charger"); break;
    case "remotes": remote(b, true); remote(b, false); break;
    case "pencils":
    case "trough": stationery(b, kind === "pencils"); break;
    case "keys": keys(b, -22, piece.deck, 24); break;
    case "perfume": perfume(b, piece.deck); break;
    case "bangle": tray(b, 0, piece.deck, 0); break;
    case "glassesPen": glasses(b, piece.deck + 2.4, -26); pens(b, piece.deck, 43); break;
    case "pen": pens(b, piece.deck); break;
    case "tray": {
      const [x, y] = piece.seats[0] ?? [0, 0];
      switch (id) {
        case "36_Sturis_Modern":
        case "48_Daugavpils": keys(b, -22, piece.deck, 24); break;
        case "31_Mala_Modern": keys(b, -21, piece.deck, 6); break;
        case "30_Ovala_Classic": perfume(b, piece.deck); break;
        case "38_Rezgis_Modern":
          glasses(b, piece.deck + 2.4, -26);
          pens(b, piece.deck, 43);
          break;
        case "62_Orbita": pens(b, piece.deck); break;
        default: tray(b, x, piece.deck, -y);
      }
      break;
    }
    case "rings": {
      const floor = id === "46_Sirds_Gift" ? 6.6 : 8.6;
      ring(b, -10.6, floor, -6, true);
      ring(b, 10.3, floor, 2.4);
      break;
    }
    case "box": ring(b, 0, 7, -2, true); break;
    case "studs": studs(b); break;
    case "leaf":
      // The dish rises from 10 to 16 mm toward the tip.
      ring(b, 32, 11.43, 7, true).rotation.z = .162;
      ring(b, 43, 13.66, -13).rotation.z = .278;
      break;
    case "bowl": nuts(b); break;
    case "pearls": strand(b, id === "70_Bante"); break;
    case "bust": books(b); break;
    case "lid": // Matched GLB, attached by the viewer.
    case "model": // Accessory from the workshop's media library.
    case "lamp":
    case "wax":
    case undefined: return;
    default: kind satisfies never;
  }
  const object = b.bake();
  if (kind === "led") {
    // Keep the pool of warm light attached to the diffuser. It scales and
    // moves with the insert, and disappears with the buyer's preview switch.
    const tip = object.children.find(m => m instanceof T.Mesh && m.material.emissiveIntensity > 1);
    if (tip) {
      const glow = new T.PointLight(0xffbf73, 226, 43, 2);
      new T.Box3().setFromObject(tip).getCenter(glow.position);
      tip.add(glow);
    }
  }
  const tint = piece.display?.prop?.color;
  if (tint) {
    // Keep detail materials and the photographic print intact.
    let largest = 0;
    let body: T.MeshStandardMaterial | undefined;
    for (const mesh of object.children) {
      if (!("geometry" in mesh) || !("material" in mesh)) continue;
      const { material, geometry } = mesh as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
      geometry.computeBoundingBox();
      const { x, y, z } = geometry.boundingBox!.getSize(new T.Vector3());
      const area = x * y + x * z + y * z;
      if (!material.map && area > largest) {
        largest = area;
        body = material;
      }
    }
    body?.color.set(tint);
  }
  return object;
}
