import type * as T from "three";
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
    case "stem": stems(b, id); break;
    case "clips": clips(b); break;
    case "cables": cable(b, id === "52_Loki", mounted); break;
    case "glasses": glasses(b); break;
    case "phone":
    case "charger": phone(b, kind === "charger"); break;
    case "remotes": remote(b, true); remote(b, false); break;
    case "pencils":
    case "trough": stationery(b, kind === "pencils"); break;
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
      ring(b, -11.2, floor, -5, true);
      ring(b, 10.1, floor, -1.5);
      break;
    }
    case "box": ring(b, 0, 7, -2, true); break;
    case "studs": studs(b); break;
    case "leaf": ring(b, 34, 11.6, 8, true).rotation.z = .125; break;
    case "bowl": nuts(b); break;
    case "pearls": strand(b, id === "70_Bante"); break;
    case "bust": books(b); break;
    case "lid": // Matched GLB, attached by the viewer.
    case "lamp":
    case "wax":
    case undefined: return;
    default: kind satisfies never;
  }
  return b.bake();
}
