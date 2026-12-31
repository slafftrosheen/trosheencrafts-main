import type { Piece } from "../../../../shared/setStudio";

export type DisplayBase = {
  at: [number, number, number];
  choices: string[];
  supplied?: string;
};

// Factory-matched assemblies and measured alternatives. These bases are
// preview-only. A customer can lift the original insert to see its seat.
const led = ["78_Sapnis", "79_Puskis"];
const bases: Record<string, DisplayBase> = {
  "68_Celms": {
    at: [0, 0, 10.215],
    choices: ["52_Loki", "55_Vestule", "42_Sils_Gift", "44_Tilts_Gift", "45_Majup_Gift"],
  },
  "74_Miers": {
    at: [-30, 0, 8.615],
    supplied: "74_Miers",
    choices: ["74_Miers", "59_Mals", "60_Vainags", "49_Dinaburga", "54_Roze", "56_Sirsnina", "57_Zieds",
      "47_Kopa_Gift", "71_Meness", "72_Sauja", "73_Pumpurs", "75_Divseja"],
  },
  "78_Sapnis": { at: [31, -13, 17.555], supplied: led[0], choices: led },
  "79_Puskis": { at: [31, -13, 17.555], supplied: led[1], choices: led },
};
export const geometryId = (p: Piece) => p.model.split("/").pop()!.replace(/\.glb$/, "");
export function displayBase(p?: Piece) {
  if (p?.preview && p.display?.base !== undefined) return p.display.base ?? undefined;
  if (!p?.preview || p.model !== "/sets/" + p.id + ".glb") return;
  return Object.hasOwn(bases, p.id) ? bases[p.id] : undefined;
}
