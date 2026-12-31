import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/lib/LanguageContext";
import { RotateCcw, Plus, Minus } from "lucide-react";
import { useSetText } from "@/lib/setCopy";
import { studioAsset } from "./lampPreviews";
import { TrayPoints, type Placement } from "./TrayPoints";
import type { Line, ResolvedLine } from "../../../../shared/setStudio";
import { createViewer } from "./castViewer";
import { AtelierPhoto } from "./AtelierPhoto";
import { exampleLabel, photographOf } from "./atelier";

const noLines: Line[] = [];
export default function Viewer({ parts, lampOn = false, lines = noLines, placement, lifted, pin, styling }: {
  parts: ResolvedLine[]; lampOn?: boolean; lines?: Line[]; placement?: Placement; lifted?: string;
  styling?: readonly boolean[];
  pin?: { label: string; filled: boolean; open: () => void };
}) {
  const { language } = useLanguage();
  const overlay = useRef<HTMLDivElement>(null);
  const select = useRef(placement?.onSelect);
  select.current = placement?.onSelect;
  const holder = useRef<HTMLDivElement>(null),
    view = useRef<ReturnType<typeof createViewer> | null>(null);
  const [failed, fail] = useState(false),
    [busy, wait] = useState(true),
    [ready, setReady] = useState(false),
    t = useSetText();
  useEffect(() => {
    try {
      view.current = createViewer(holder.current!, overlay.current!, (i) => select.current?.(i));
    } catch {
      fail(true);
    }
    return () => view.current?.dispose();
  }, []);
  useEffect(() => {
    let live = true;
    wait(true);
    view.current
      ?.show(parts, lampOn, lines, lifted, styling)
      .then(() => {
        if (live) {
          wait(false);
          setReady(true);
          fail(false);
        }
      })
      .catch(() => {
        if (live) fail(true);
      });
    return () => {
      live = false;
    };
  }, [parts, lampOn, lines, lifted, styling]);
  const showPin = !!pin;
  useEffect(() => { if (!failed && !busy) view.current?.draw(); }, [placement?.visible, showPin, failed, busy]);
  return (
    <>
      {busy && !ready && !failed && parts.length === 1 && (
        <div className="ts-poster"><img src={studioAsset(parts[0].p.image)} alt="" /></div>
      )}
      <div className="ts-canvas" hidden={failed} aria-busy={busy}>
        <div className="ts-render" ref={holder} role="group" tabIndex={0}
          aria-label={parts.map((r, i) => [r.p.name[language], styling?.[i] && exampleLabel(r.p, language)].filter(Boolean).join(" · ")).join(", ") + ". " + t("keys")}
          onKeyDown={event => {
            if (event.altKey || event.ctrlKey || event.metaKey || !view.current) return;
            switch (event.key) {
              case "ArrowLeft": view.current.orbit(-1, 0); break;
              case "ArrowRight": view.current.orbit(1, 0); break;
              case "ArrowUp": view.current.orbit(0, -1); break;
              case "ArrowDown": view.current.orbit(0, 1); break;
              case "+": case "=": view.current.zoom(1.2); break;
              case "-": view.current.zoom(1 / 1.2); break;
              case "Home": view.current.reset(); break;
              default: return;
            }
            event.preventDefault();
          }} />
        <div className="ts-overlay" ref={overlay} hidden={busy || (!placement?.visible && !pin)}>
          {placement?.visible && <TrayPoints layout={placement} pins />}
          {pin && <button className="ts-pin" type="button" aria-label={pin.label} title={pin.label}
            data-tray="0" data-seat="0" data-filled={pin.filled} onClick={pin.open}>
            <b>1</b>{!pin.filled && <Plus size={12} aria-hidden />}
          </button>}
        </div>
      </div>
      {failed ? (
        <div className="ts-fallback">
          {parts.map((r, i) => styling?.[i] && photographOf(r.p) ? (
            <AtelierPhoto subject={r.p} key={i} alt={r.p.name[language]} eager />
          ) : (
            <img
              key={i}
              src={studioAsset(lampOn ? r.p.model.replace(/\.glb$/, "_lit.webp") : r.p.image)}
              alt={r.p.name[language]}
            />
          ))}
          <small>{t("fallback")}</small>
        </div>
      ) : (
        <>
          <div className="ts-tools">
            <button type="button" aria-label={t("zoomIn")} title={t("zoomIn")} onClick={() => view.current?.zoom(1.2)}>
              <Plus />
            </button>
            <button type="button" aria-label={t("zoomOut")} title={t("zoomOut")} onClick={() => view.current?.zoom(1 / 1.2)}>
              <Minus />
            </button>
            <button type="button" aria-label={t("reset")} title={t("reset")} onClick={() => view.current?.reset()}>
              <RotateCcw />
            </button>
          </div>
          <small className="ts-hint">{busy ? "···" : t("rotate")}</small>
        </>
      )}
    </>
  );
}
