import type { DragEvent } from "react";
import { Plus } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";
import { useSetText } from "@/lib/setCopy";
import type { Line, Piece } from "../../../../shared/setStudio";
import { occupant, trayLayout, type Mount } from "../../../../shared/trayPlacement";

export const pieceDrag = "application/x-trosheen-set-piece";
export type Placement = {
  lines: Line[];
  parts: Piece[];
  selected: number;
  visible: boolean;
  onPoint: (at: Mount) => void;
  onDrop: (index: number, at: Mount) => void;
  onSelect: (index: number) => void;
};

function Spot({ layout, at, pin }: { layout: Placement; at: Mount; pin: boolean }) {
  const { language: l } = useLanguage();
  const t = useSetText();
  const { parts, lines, selected } = layout;
  const item = occupant(lines, at);
  const title = parts[at.tray].name[l].split(" · ")[0] + " (#" + (at.tray + 1) + ") · "
    + t("mountSpot") + " " + (at.seat + 1) + " · " + (parts[item]?.name[l] || t("add"));
  const active = selected === item;
  function allow(e: DragEvent) {
    if (e.dataTransfer.types.includes(pieceDrag)) {
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
      e.currentTarget.classList.add("is-over");
    }
  }
  return (
    <button
      type="button"
      className={pin ? "ts-pin" : "ts-position"}
      title={title}
      aria-label={title}
      data-tray={at.tray}
      data-seat={at.seat}
      data-filled={item >= 0}
      data-selected={active}
      onClick={() => layout.onPoint(at)}
      onDragOver={allow}
      onDragLeave={(e) => e.currentTarget.classList.remove("is-over")}
      onDrop={(e) => {
        e.preventDefault();
        e.currentTarget.classList.remove("is-over");
        const line = e.dataTransfer.getData(pieceDrag);
        if (/^[0-7]$/.test(line)) layout.onDrop(Number(line), at);
      }}
    >
      <b>{at.seat + 1}</b>
      {!pin && <span>{parts[item]?.name[l].split(" · ")[0] ?? t("add")}</span>}
      {item < 0 && <Plus size={pin ? 12 : 16} aria-hidden />}
    </button>
  );
}

export function TrayPoints({ layout, pins = false }: { layout: Placement; pins?: boolean }) {
  const { language: l } = useLanguage();
  const t = useSetText();
  return <>{layout.parts.map((p, tray) => {
    if (!trayLayout(p)) return null;
    const label = p.name[l].split(" · ")[0] + " (#" + (tray + 1) + ")";
    return (
      <div key={tray} className={pins ? "ts-dots" : "ts-mount-row"} role="group" aria-label={t("trayLayout") + " · " + label}>
        {!pins && <button className="ts-tray-name" onClick={() => layout.onSelect(tray)}>{label}</button>}
        {p.seats.map((_, seat) => <Spot key={seat} layout={layout} at={{ tray, seat }} pin={pins} />)}
      </div>
    );
  })}</>;
}
