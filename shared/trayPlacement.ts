import plans from "./trayMounts.json";
import type { Language, Line, Piece } from "./setStudio";

export type Mount = NonNullable<Line["mount"]>;
type Layout = {
  deck: number;
  seats: number[][];
  options: string[][];
  conflicts: Record<string, string[]>;
};
const library: Record<string, Layout> = plans;
// A few workshop names differ from the original shop IDs. Use the actual
// geometry for fitting, while an order always retains the shop piece ID.
function master(p: Piece) {
  return /^\/sets\/([\w-]+)\.glb$/.exec(p.model)?.[1] ?? "";
}
export function trayLayout(p: Piece | undefined) {
  if (!p || p.group !== "tray" || !p.seats.length) return;
  const name = master(p);
  const plan = Object.hasOwn(library, name) ? library[name] : undefined;
  if (!plan || plan.deck !== p.deck || plan.seats.length !== p.seats.length) return;
  if (p.seats.every(([x, y], i) => plan.seats[i][0] === x && plan.seats[i][1] === y)) return plan;
}
export function samePoint(a: Line["mount"], b: Mount) {
  return a?.tray === b.tray && a.seat === b.seat;
}
export const occupant = (lines: Line[], at: Mount) => lines.findIndex((l) => samePoint(l.mount, at));

// All coordinates and all allowed model combinations come from the server's
// checked STL library. Never accept a deck height or transform from a basket.
export function validLayout(parts: Piece[], lines: Line[]) {
  if (lines.length !== parts.length) return false;
  for (const [i, line] of Array.from(lines.entries())) {
    const m = line.mount;
    if (m == null) continue;
    if (!Number.isInteger(m.tray) || !Number.isInteger(m.seat) || i === m.tray) return false;
    const plan = trayLayout(parts[m.tray]);
    if (!plan || parts[i].group === "tray" || parts[i].seats.length) return false;
    const key = master(parts[i]);
    if (!plan.options[m.seat]?.includes(key)) return false;
    for (let j = 0; j < i; j++) {
      const other = lines[j].mount;
      if (!other || other.tray !== m.tray) continue;
      if (m.seat === other.seat) return false;
      const left = m.seat < other.seat;
      const a = left ? key : master(parts[j]);
      const b = left ? master(parts[j]) : key;
      if (plan.conflicts[[Math.min(m.seat, other.seat), a, Math.max(m.seat, other.seat)].join("/")]?.includes(b))
        return false;
    }
  }
  return true;
}

// Old presets have no placement field. Resolve those once. Explicit null
// keeps a piece beside the tray, even after editing or reopening a basket.
export function withDefaults(parts: Piece[], input: Line[]): Line[] {
  const lines = input.map((line) => ({ ...line }));
  for (const [i, line] of Array.from(lines.entries())) {
    if (line.mount !== undefined) continue;
    line.mount = null;
    if (parts[i].group === "tray") continue;
    for (const [tray, p] of Array.from(parts.entries())) {
      if (!trayLayout(p)) continue;
      const index = p.fits.indexOf(line.piece);
      if (index < 0) continue;
      for (let seat = 0; seat < p.seats.length; seat++) {
        if (p.fits.length === p.seats.length && seat !== index) continue;
        line.mount = { tray, seat };
        if (validLayout(parts, lines)) break;
        line.mount = null;
      }
      if (line.mount) break;
    }
  }
  return lines;
}

export function withoutLine(lines: Line[], index: number): Line[] {
  return lines.filter((_, i) => i !== index).map((l) => {
    if (!l.mount || l.mount.tray < index) return l;
    if (l.mount.tray === index) return { ...l, mount: null };
    return { ...l, mount: { ...l.mount, tray: l.mount.tray - 1 } };
  });
}

// A move never adds an item or changes the price. Swap where possible. If the
// displaced piece cannot use the old spot, keep it in the set alongside.
export function moveLine(parts: Piece[], lines: Line[], index: number, at: Mount) {
  if (!lines[index] || !parts[index] || parts[index].group === "tray") return;
  const old = lines[index].mount;
  const other = occupant(lines, at);
  if (other === index) return lines;
  const moved = lines.map((l, i) => i === index ? { ...l, mount: at } : i === other ? { ...l, mount: old ?? null } : l);
  if (validLayout(parts, moved)) return moved;
  if (other >= 0 && old) {
    moved[other] = { ...moved[other], mount: null };
    if (validLayout(parts, moved)) return moved;
  }
}

// A different tray can have fewer places or a different footprint. Preserve
// compatible placements in order, and leave the other pieces on the table.
export function replaceLine(parts: Piece[], lines: Line[], index: number, p: Piece, line: Line) {
  const next = parts.map((q, i) => (i === index ? p : q));
  const result = lines.map((l, i) =>
    i === index ? { ...line, mount: null } : l.mount?.tray === index ? { ...l, mount: null } : l,
  );
  for (const [i, { mount }] of Array.from(lines.entries())) {
    if (!mount || (i !== index && mount.tray !== index)) continue;
    result[i] = { ...result[i], mount };
    if (!validLayout(next, result)) result[i] = { ...result[i], mount: null };
  }
  return result;
}

const spotWord = { en: "Spot", lv: "Vieta", ru: "Место", pl: "Miejsce", uk: "Місце" };
export function mountLabel(parts: Piece[], m: Line["mount"], lang: Language) {
  if (!m) return "";
  const tray = parts[m.tray];
  return " → " + tray.name[lang].split(" · ")[0] + " (#" + (m.tray + 1) + ") · " + spotWord[lang] + " " + (m.seat + 1);
}
