import { useMemo, useState } from "react";
import type { Line, Piece, ResolvedLine } from "../../../../shared/setStudio";
import { exampleAvailable } from "./atelier";

type Scene = { parts: ResolvedLine[]; lines?: Line[] };

// Preview state never enters a Line, the order, a quote or a saved edit.
// Resolve against original rows so solo mode, a test fit and duplicates each
// target the correct object regardless of the arrangement on the canvas.
export function useStyling(scene: Scene, rows: ResolvedLine[], selected: number, preview?: Piece) {
  const [hidden, hide] = useState<ReadonlyMap<number | string, string>>(() => new Map());
  const slots = useMemo(() => {
    const occupied = new Set(scene.lines?.map(line => line.mount?.tray));
    return scene.parts.map((row, i) => {
      const index = rows.indexOf(row);
      const key = index < 0 ? row.p.id : index;
      const available = exampleAvailable(row.p, occupied.has(i), !!scene.lines?.[i].mount);
      return { key, id: row.p.id, available, checked: available && hidden.get(key) !== row.p.id };
    });
  }, [scene, rows, hidden]);
  const styling = useMemo(() => slots.map(slot => slot.checked), [slots]);
  const slot = slots.find(s => s.key === (preview?.id ?? selected));
  // A filled tray is displayed through its contents. From that row the
  // switch controls all examples, while each child keeps a separate switch.
  const withInsert = preview && scene.parts[0].p.id === preview.id && scene.lines?.[1]?.mount?.tray === 0;
  const aggregate = scene.parts.length > 1 && (!!withInsert || (!preview && !slot?.available));
  const targets = aggregate ? slots.filter(item => item.available) : slot?.available ? [slot] : [];
  const checked = targets.every(item => item.checked);
  function toggle() {
    hide(prev => {
      const next = new Map(prev);
      for (const { key, id } of targets) {
        if (checked) next.set(key, id);
        else next.delete(key);
      }
      return next;
    });
  }
  function remove(index: number) {
    hide(prev => {
      const next = new Map<number | string, string>();
      prev.forEach((v, k) => {
        if (k !== index) next.set(typeof k === "number" && k > index ? k - 1 : k, v);
      });
      return next;
    });
  }
  function duplicate() {
    if (slot?.available && !slot.checked) hide(prev => new Map(prev).set(rows.length, slot.id));
  }
  return { styling, aggregate, available: targets.length > 0, checked, toggle, remove, duplicate, reset: () => hide(new Map()) };
}
