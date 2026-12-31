import { useState } from "react";
import { ArrowLeftRight, Minus, Search } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useLanguage } from "@/lib/LanguageContext";
import { useSetText } from "@/lib/setCopy";
import { firstLine, type Line, type Piece, type Studio } from "../../../../shared/setStudio";
import { moveLine, occupant, samePoint, validLayout, type Mount } from "../../../../shared/trayPlacement";
import { matchesPiece } from "./pieceSearch";
import { ModelThumbnail } from "./ProductImage";
import { purpose } from "./atelier";
import type { Placement } from "./TrayPoints";

export function atPoint<T>(items: T[], index: number, item: T): T[] {
  return index < 0 ? [...items, item] : items.map((old, i) => i === index ? item : old);
}

export default function SpotPicker({ s, placement, at, close, choose, detach }: {
  s: Studio;
  placement: Placement;
  at: Mount;
  close: () => void;
  choose: (p: Piece, line: Line) => void;
  detach: (i: number) => void;
}) {
  const { language: l } = useLanguage();
  const t = useSetText();
  const [query, search] = useState("");
  const { parts, lines, selected } = placement;
  const tray = parts[at.tray];
  const taken = occupant(lines, at);
  const full = taken === -1 && lines.length >= s.max;
  const from = lines[taken]?.finish ?? lines[at.tray].finish;
  const existing = parts.map((p, i) => ({ p, i, move: moveLine(parts, lines, i, at) }))
    .filter(({ p, i, move }) => i !== taken && move && matchesPiece(p, query, l, t(p.group)))
    .sort((a, b) => Number(b.i === selected) - Number(a.i === selected));
  const options = s.pieces.flatMap((p) => {
    if (!p.active || p.group === "tray" || (full && !p.preview) || !matchesPiece(p, query, l, t(p.group))) return [];
    const line = { ...firstLine(s, p, from), mount: at };
    return validLayout(atPoint(parts, taken, p), atPoint(lines, taken, line)) ? [{ p, line }] : [];
  }).sort((a, b) =>
    Number(b.p.id === tray.fits[at.seat % tray.fits.length]) - Number(a.p.id === tray.fits[at.seat % tray.fits.length])
    || Number(a.p.preview) - Number(b.p.preview));
  return (
    <Dialog open onOpenChange={(open) => { if (!open) close(); }}>
      <DialogContent className="ts-picker ts-seat-picker" aria-describedby={undefined}>
        <DialogTitle>
          {tray.name[l].split(" · ")[0]} (#{at.tray + 1}) · {t("mountSpot")} {at.seat + 1}
        </DialogTitle>
        <label>
          <Search />
          <input aria-label={t("search")} placeholder={t("search")} value={query} onChange={(e) => search(e.target.value)} />
        </label>
        <div className="ts-spot-scroll">
          {taken >= 0 && (
            <div className="ts-seat-occupied">
              <ModelThumbnail subject={parts[taken]} sizes="78px" />
              <strong>#{taken + 1} · {parts[taken].name[l]}</strong>
              <button onClick={() => { placement.onSelect(taken); close(); }}>{t("edit")}</button>
              <button onClick={() => detach(taken)}><Minus size={16} />{t("beside")}</button>
            </div>
          )}
          {full && <p>{t("setFull")}</p>}
          {existing.length > 0 && (
            <>
              <h3>{t("inSet")}</h3>
              <div className="ts-grid">
                {existing.map(({ p, i, move }) => {
                  const before = lines[i].mount;
                  const swapped = taken >= 0 && before && samePoint(move![taken].mount, before);
                  return (
                    <button className="ts-tile" key={i} onClick={() => placement.onDrop(i, at)}>
                      <ModelThumbnail subject={p} sizes="180px" />
                      <strong>#{i + 1} · {p.name[l]}</strong>
                      <span>{s.finishes.find((f) => f.id === lines[i].finish)?.name[l]}</span>
                      {taken >= 0 && !swapped && <span>#{taken + 1} · {t("beside")}</span>}
                      <b><ArrowLeftRight size={14} /> {swapped ? t("swapSpots") : t("moveHere")}</b>
                    </button>
                  );
                })}
              </div>
            </>
          )}
          {options.length > 0 && (
            <>
              <h3>{t("fitsHere")}</h3>
              <div className="ts-grid">
                {options.map(({ p, line }) => (
                  <button key={p.id} className="ts-tile" onClick={() => choose(p, line)}>
                    <ModelThumbnail subject={p} sizes="180px" />
                    <strong>{p.name[l]}</strong>
                    <span>{purpose(p, l)} · {p.size.slice(0, 2).map(Math.round).join(" × ")} mm</span>
                    <b>{p.preview ? t("tryOn") : (taken >= 0 ? t("replace") : t("add")) + (s.zeroPrices ? "" : " · €" + (p.cents / 100).toFixed(2))}</b>
                  </button>
                ))}
              </div>
            </>
          )}
          {!options.length && !existing.length && !full && <p role="status">{t("none")}</p>}
        </div>
      </DialogContent>
    </Dialog>
  );
}
