import { lazy, Suspense, useMemo, useState, useRef, useEffect } from "react";
import { useLocation, Link } from "wouter";
import { Plus, Trash2, Copy, ArrowLeft, ArrowLeftRight, ArrowRight, ShoppingBag, Check, Box, Search, Move3d } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useLanguage } from "@/lib/LanguageContext";
import { useCartStore } from "@/lib/stores/cartStore";
import { useSetText } from "@/lib/setCopy";
import { useStudio, SetStories } from "./SetCollection";
import { editionPieces, matchesPiece } from "./pieceSearch";
import { workshopPhotos } from "./workshopPhotos";
import { previewFinishId, previewFinishes, swatch } from "./castFinish";
import { moveLine, replaceLine, trayLayout, withoutLine, occupant, mountLabel, type Mount } from "../../../../shared/trayPlacement";
import { TrayPoints, pieceDrag, type Placement } from "./TrayPoints";
import SpotPicker, { atPoint } from "./SpotPicker";
import { displayBase, geometryId } from "./displayBases";
import { lampLink, leaveLampLink, previewOf, shadesFor, studioAsset } from "./lampPreviews";
import {
  allowed,
  groups,
  describe,
  firstLine,
  resolveLine,
  describeSet,
  usableSet,
  arrangeSet,
  type Studio,
  type Line,
  type Piece,
  type ResolvedLine,
} from "../../../../shared/setStudio";

const Viewer = lazy(() => import("./CandlePreview3D"));
const euro = (c: number) => "€" + (c / 100).toFixed(2);
export function CandleConstructor() {
  const { data: s, isLoading, isError, refetch } = useStudio(),
    t = useSetText(),
    { t: tr } = useLanguage();
  // Wouter can navigate to a different set, piece or basket edit without
  // changing the pathname. Our own preview changes use replaceState so they
  // keep the current layout, the note and the WebGL context alive.
  const [visit, setVisit] = useState(0);
  useEffect(() => {
    const selection = () => {
      const query = new URLSearchParams(location.search);
      return JSON.stringify(["piece", "edit", "set", "shade", "light"].map(key => query.get(key)));
    };
    let current = selection();
    const remember = () => { current = selection(); };
    const enter = () => {
      if (location.pathname !== "/constructor" || current === selection()) return;
      remember();
      setVisit(v => v + 1);
      window.scrollTo({ top: 0, behavior: "instant" });
    };
    window.addEventListener("replaceState", remember);
    window.addEventListener("pushState", enter);
    window.addEventListener("popstate", enter);
    return () => {
      window.removeEventListener("replaceState", remember);
      window.removeEventListener("pushState", enter);
      window.removeEventListener("popstate", enter);
    };
  }, []);
  if (isLoading) return <div role="status">Trosheen ···</div>;
  if (isError)
    return (
      <button className="btn" onClick={() => refetch()}>
        {tr("v4.shop.retry")}
      </button>
    );
  if (!s?.enabled)
    return (
      <p>
        {t("closed")} <Link href="/shop">{tr("v4.nav.shop")}</Link>
      </p>
    );
  return <Builder s={s} key={s.revision + "-" + visit} />;
}
function Builder({ s }: { s: Studio }) {
  const t = useSetText(),
    { language: l, t: tr } = useLanguage(),
    [, go] = useLocation();
  const cart = useCartStore(),
    params = new URLSearchParams(location.search);
  const edit = cart.items.find((i) => i.id === params.get("edit"));
  const start = s.pieces.find((p) => p.id === params.get("piece"));
  const pre = s.presets.find((k) => k.id === params.get("set")) || s.presets[0];
  const replaced =
    edit?.set && !usableSet(s, edit.set.lines);
  const [lines, set] = useState<Line[]>(() => {
    if (edit?.set && !replaced) return arrangeSet(s, edit.set.lines);
    if (start && !start.preview) return arrangeSet(s, [firstLine(s, start)]);
    return arrangeSet(s,
      pre?.lines || [
        firstLine(
          s,
          s.pieces.find((p) => !p.preview)!,
        ),
      ]
    );
  });
  const [idx, select] = useState(0),
    [solo, focus] = useState(false),
    [note, write] = useState(edit?.set?.note || "");
  const [target, setTarget] = useState<Mount>();
  const [trial, setTrial] = useState<Mount>();
  const [lifted, chooseFit] = useState<string>();
  const [displayOpen, showDisplay] = useState(false);
  const [singleTrial, soloTrial] = useState(false);
  const [markers, showMarkers] = useState(true);
  const [status, announce] = useState("");
  const [picked, pick] = useState<number>();
  const [photo, setPhoto] = useState<number>();
  const [sampleWax, setSampleWax] = useState<string>();
  const [sample, sampleFinish] = useState(() => previewFinishId(s, start));
  const [peek, inspect] = useState<Piece | undefined>(start?.preview ? start : undefined);
  const [shade, selectShade] = useState(() => params.get("shade"));
  const [lit, setLit] = useState(() => params.get("light") === "1" && !!shadesFor(start).length);
  const shown = useMemo(() => previewOf(peek, shade), [peek, shade]);
  const base = trial ? undefined : displayBase(peek);
  const pieceKey = lifted ?? base?.supplied;
  const insert = base && s.pieces.find((o) => o.active && geometryId(o) === pieceKey);
  const samples = useMemo(() => peek ? previewFinishes(s, peek) : [], [s, peek]);
  const photographs = trial ? [] : workshopPhotos(peek);
  const showingPhoto = photo !== undefined && !!photographs[photo];
  const browsing = !!peek?.collection && !trial;
  const collection = useMemo(() => peek?.collection && !trial
    ? editionPieces(s.pieces, peek.collection).filter(o => o.preview) : [], [s, peek, trial]);
  const position = collection.findIndex(o => o.id === peek?.id);
  const waxes = useMemo(() => peek?.candle ? s.waxes.filter(w => w.active && allowed(peek.waxes, w.id)) : [], [s, peek]);
  const shades = shadesFor(peek);
  const selectedShade = shades.find((option) => option.model === shown?.model);
  function showLamp(base: Piece, style: string, on: boolean) {
    inspect(base);
    selectShade(style);
    setLit(on);
    const url = lampLink(location.href, base, style, on);
    if (url && url !== location.href) history.replaceState(history.state, "", url);
  }
  function leavePreview() {
    setPhoto(undefined);
    setSampleWax(undefined);
    const url = leaveLampLink(location.href, peek);
    if (url) history.replaceState(history.state, "", url);
    inspect(undefined);
    setTrial(undefined);
    chooseFit(undefined);
    soloTrial(false);
  }
  const [picker, open] = useState<"add" | "swap" | null>(null),
    [filter, category] = useState(""),
    [query, search] = useState("");
  const top = useRef<HTMLDivElement>(null);
  const rows = useMemo(() => lines.map((line) => resolveLine(s, line)!), [lines, s]);
  const parts = useMemo(() => rows.map((r) => r.p), [rows]);
  const hasTray = parts.some(trayLayout);
  const current = rows[idx],
    { p, f } = current;
  const view = useMemo<ResolvedLine[]>(
    () =>
      peek && shown
        ? [
            {
              p: shown,
              f: samples.find((c) => c.id === sample) || samples[0] || s.finishes[0],
              w: waxes.find(w => w.id === sampleWax) ?? waxes[0],
              a: undefined,
              cents: 0,
            },
          ]
        : solo
          ? [current]
          : rows,
    [sample, samples, sampleWax, waxes, peek, shown, s, solo, current, rows],
  );
  // A test fit temporarily replaces just the preview mesh at this point.
  // The actual order, its sum and the original piece remain untouched.
  const scene = useMemo(() => {
    if (base && peek) {
      const [x, y, deck] = base.at;
      const stand = { ...view[0], p: { ...peek, seats: [[x, y]] as [number, number][], deck } };
      const hide = pieceKey === base.supplied ? undefined : base.supplied;
      if (!insert || insert.id === peek.id) return { parts: [stand], lines: undefined, lifted: hide };
      const lines: Line[] = [
        { piece: peek.id, finish: sample },
        { piece: insert.id, finish: sample, mount: { tray: 0, seat: 0 } },
      ];
      return { parts: [stand, { ...view[0], p: insert }], lines, lifted: hide };
    }
    if (peek && trial && !singleTrial) {
      const i = occupant(lines, trial);
      return {
        parts: atPoint(rows, i, view[0]),
        lines: atPoint(lines, i, { piece: peek.id, finish: sample, mount: trial }),
      };
    }
    return { parts: view, lines: solo || peek ? undefined : lines };
  }, [peek, trial, lines, rows, view, solo, sample, base, pieceKey, insert, singleTrial]);
  const cents = rows.reduce((n, r) => n + r.cents, 0);
  const max = lines.length >= s.max;
  function patch(change: Partial<Line>) {
    set(lines.map((o, i) => (idx === i ? { ...o, ...change } : o)));
  }
  function selectPiece(i: number) {
    if (!parts[i]) return;
    select(i);
    pick(parts[i].group === "tray" ? undefined : i);
    announce("");
    leavePreview();
  }
  function finishMove(next: Line[], i: number, message: string) {
    set(next);
    select(i);
    focus(false);
    pick(undefined);
    setTarget(undefined);
    leavePreview();
    announce(message);
  }
  function move(i: number, at: Mount) {
    const next = moveLine(parts, lines, i, at);
    if (!next) return announce(t("noFit"));
    const previous = occupant(lines, at);
    const aside = previous >= 0 && !next[previous].mount ? " · #" + (previous + 1) + " " + t("beside") : "";
    finishMove(next, i, parts[i].name[l] + mountLabel(parts, at, l) + aside);
  }
  function detach(i: number) {
    finishMove(lines.map((line, j) => i === j ? { ...line, mount: null } : line), i, parts[i].name[l] + " · " + t("beside"));
  }
  const placement: Placement = {
    lines,
    parts,
    selected: idx,
    visible: markers,
    onSelect: selectPiece,
    onDrop: move,
    onPoint(at) {
      if (picked !== undefined && occupant(lines, at) < 0 && moveLine(parts, lines, picked, at)) move(picked, at);
      else setTarget(at);
    },
  };
  function chooseAt(item: Piece, line: Line) {
    if (!target) return;
    const i = occupant(lines, target);
    if (item.preview) {
      sampleFinish(line.finish);
      setTrial(target);
      soloTrial(false);
      setTarget(undefined);
      inspect(item);
      setLit(false);
      selectShade(null);
      return;
    }
    if (i < 0 && max) return;
    finishMove(atPoint(lines, i, line), i < 0 ? lines.length : i, item.name[l] + mountLabel(parts, target, l));
  }
  function choose(item: Piece) {
    search("");
    category("");
    setPhoto(undefined);
    setSampleWax(undefined);
    setTrial(undefined);
    chooseFit(undefined);
    soloTrial(false);
    pick(undefined);
    announce("");
    if (item.preview) {
      selectShade(null);
      setLit(false);
      const url = new URL(location.href);
      if (peek && url.searchParams.get("piece") === peek.id && !url.searchParams.has("set") && !url.searchParams.has("edit")) {
        url.searchParams.set("piece", item.id);
        url.searchParams.delete("light");
        url.searchParams.delete("shade");
        history.replaceState(history.state, "", url.href);
      }
      sampleFinish(previewFinishId(s, item));
      inspect(item);
      return;
    }
    const line = firstLine(s, item, f.id);
    if (picker === "swap") set(replaceLine(parts, lines, idx, item, line));
    else {
      set(arrangeSet(s, [...lines, line]));
      select(lines.length);
    }
    focus(false);
    leavePreview();
    open(null);
  }
  function buy() {
    if (edit) cart.removeItem(edit.id, edit.variant);
    const data = {
      id:
        edit?.id ||
        "custom-set-" +
          (crypto.randomUUID?.() || Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-")),
      price: cents / 100,
      image: rows[0].p.image,
      name: "Trosheen · " + t("nav") + " / " + rows.length,
      variant: describeSet(s, lines, l) + (note ? "\n✎ " + note : ""),
      set: { revision: s.revision, lines, note, cents },
    };
    cart.addItem(data);
    if (edit) cart.updateQuantity(data.id, edit.quantity, data.variant);
    go("/cart");
  }
  const options = s.pieces.filter(
    (o) => o.active &&
      (!filter || filter === o.group) &&
      matchesPiece(o, query, l, t(o.group)),
  );
  return (
    <div className={browsing ? "ts ts-study" : "ts"} ref={top}>
      <div className="ts-head">
        <div>
          <p className="ts-label">
            <Link href="/shop">{tr("v4.nav.shop")}</Link>
            <span className="ts-family"> &nbsp; / &nbsp; Trosheen · Baltic Relief</span>
            {peek?.collection && (
              <> &nbsp; / &nbsp; <Link href={"/shop?collection=" + encodeURIComponent(peek.collection)}>{peek.collection}</Link></>
            )}
          </p>
          {!browsing && <h1>{s.title[l]}</h1>}
        </div>
        {browsing ? (
          <button type="button" className="ts-return" onClick={leavePreview}>
            {start?.preview && !edit && !params.has("set")
              ? <>{t("build")} <ArrowRight size={17} aria-hidden /></>
              : <><ArrowLeft size={17} aria-hidden /> {t("returnSet")}</>}
          </button>
        ) : <p>{s.intro[l]}</p>}
      </div>
      {replaced && <p role="status">{t("stale")}</p>}
      <div className="ts-layout">
        <div className="ts-left">
          <div className="ts-stage" data-photo={showingPhoto}>
            <img className="ts-seal" src="/brand/trosheen-seal-spruce.svg" alt="Trosheen" />
            {!browsing && <div className="ts-switch">
              {[false, true].map((v) => (
                <button
                  key={String(v)}
                  aria-pressed={trial ? singleTrial === v : peek ? v : solo === v}
                  onClick={() => {
                    if (trial) return soloTrial(v);
                    if (peek && v) return;
                    leavePreview();
                    focus(v);
                  }}
                >
                  {t(v ? "item" : "whole")}
                </button>
              ))}
            </div>}
            {showingPhoto && (
              <img className="ts-original" src={photographs[photo].src} alt={peek!.name[l] + " · " + t("photography") + " " + (photo + 1)} />
            )}
            <Suspense fallback={<div className="ts-poster"><img src={studioAsset(scene.parts[0].p.image)} alt="" /></div>}>
              <Viewer parts={scene.parts} lines={scene.lines} lifted={scene.lifted}
                pin={base ? { label: t("mountSpot") + " 1 · " + t("tryOn"), filled: !!insert, open: () => showDisplay(true) } : undefined}
                placement={!peek && !solo ? placement : undefined} lampOn={!!selectedShade && lit} />
            </Suspense>
          </div>
          {photographs.length > 0 && (
            <div className="ts-views" role="group" aria-label={t("photography")}>
              <button type="button" aria-pressed={!showingPhoto} aria-label={t("view3d")} onClick={() => setPhoto(undefined)}>
                <Move3d size={20} /> 3D
              </button>
              {photographs.map(({ src, finish }, i) => {
                const match = samples.find(f => f.id === finish);
                const label = t("photography") + " · " + (match?.name[l] || i + 1);
                return (
                  <button key={src} type="button" aria-pressed={i === photo}
                    aria-label={label} title={label} onClick={() => {
                      if (match) sampleFinish(match.id);
                      setPhoto(i);
                    }}>
                    <img src={src} alt="" />
                  </button>
                );
              })}
              <span>{t("photography")}</span>
            </div>
          )}
          {!peek && !solo && hasTray && (
            <section className="ts-layout-editor" aria-label={t("trayLayout")}>
              <div className="ts-row">
                <strong>{t("trayLayout")}</strong>
                <label><input type="checkbox" checked={markers} onChange={(e) => showMarkers(e.target.checked)} />{t("spots")}</label>
              </div>
              <p>{t("layoutHint")}</p>
              <TrayPoints layout={placement} />
              <div role="status">{status}</div>
            </section>
          )}
          {browsing ? null : peek ? (
            <div className="ts-row">
              <p>
                {peek.name[l]}{trial ? mountLabel(parts, trial, l) : " · " + (selectedShade?.name || peek.detail[l])}
              </p>
              <button className="btn" onClick={leavePreview}>
                {t("whole")}
              </button>
            </div>
          ) : (
            <div className="ts-row">
              <span>
                <Box size={17} /> {t("size")} &nbsp; {lines.length} / {s.max}
              </span>
              <button
                onClick={() => {
                  set(arrangeSet(s, [firstLine(s, p)]));
                  pick(undefined);
                  announce("");
                  select(0);
                  focus(false);
                  write("");
                }}
              >
                {t("start")}
              </button>
            </div>
          )}
        </div>
        {peek && shown ? (
          <div className="ts-panel">
            {browsing ? (
              <>
                <div className="ts-row ts-study-index">
                  <span>{t("preview")}</span>
                  {position !== -1 && collection.length > 1 && <div className="ts-turn">
                    <button type="button" aria-label={t("previous")} onClick={() => choose(collection[(position - 1 + collection.length) % collection.length])}>
                      <ArrowLeft size={17} />
                    </button>
                    <span>{position + 1} / {collection.length}</span>
                    <button type="button" aria-label={t("next")} onClick={() => choose(collection[(position + 1) % collection.length])}>
                      <ArrowRight size={17} />
                    </button>
                  </div>}
                </div>
                <h1 aria-live="polite">
                  {peek.name[l].split(" · ")[0]}
                  <span>{peek.name[l].split(" · ").slice(1).join(" · ")}</span>
                </h1>
              </>
            ) : <><small>TROSHEEN · {t("preview")}</small><h2>{peek.name[l]}</h2></>}
            <p>{peek.detail[l]}</p>
            <div className="ts-row ts-measure">
              <strong>{t(photographs.length ? "modelSize" : "dimensions")}</strong>
              <span aria-live="polite">
                {selectedShade && selectedShade.name + " · "}
                {photographs.length ? "≈ " + shown.size.map(Math.round).join(" × ") : shown.size.join(" × ")} mm
              </span>
            </div>
            {base && (
              <div className="ts-line-mount">
                <strong>{t("mountSpot")} 1 · {insert?.name[l].split(" · ")[0] || t("emptyBase")}</strong>
                <button onClick={() => showDisplay(true)}>{t("tryOn")}</button>
              </div>
            )}
            {selectedShade && (
              <div className="ts-light-picker">
                <div role="group" aria-label={t("lampBase")} className="ts-light-bases">
                  <strong>{t("lampBase")}</strong>
                  {s.pieces.filter((piece) => piece.active && shadesFor(piece).length).map((piece) => (
                    <button
                      type="button"
                      key={piece.id}
                      aria-pressed={piece.id === peek.id}
                      onClick={() => showLamp(piece, selectedShade.id, lit)}
                    >
                      {piece.name[l].split(" · ")[0]}
                    </button>
                  ))}
                </div>
                <div role="group" aria-label={t("lampShade")} className="ts-light-shades">
                  {(["classicShade", "modernShade"] as const).map((family) => (
                    <div key={family}>
                      <span>{t(family)}</span>
                      {shades.filter((option) => option.style === family).map((option) => (
                        <button
                          key={option.id}
                          type="button"
                          aria-pressed={selectedShade.id === option.id}
                          onClick={() => showLamp(peek, option.id, lit)}
                        >
                          <img src={studioAsset(option.image)} alt="" />
                          {option.name}
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
                <label className="ts-light-toggle">
                  <input type="checkbox" checked={lit} onChange={(e) => showLamp(peek, selectedShade.id, e.target.checked)} />
                  {t("lampLight")}
                </label>
              </div>
            )}
            <div className="ts-row">
              <strong>{t("finish")}</strong>
              <span aria-live="polite">{view[0].f.name[l]}</span>
            </div>
            <div className="ts-colors" role="group" aria-label={t("finish")}>
              {samples.map((c) => (
                <button
                  key={c.id}
                  aria-pressed={view[0].f.id === c.id}
                  aria-label={c.name[l]}
                  title={c.name[l]}
                  style={{ background: swatch(c) }}
                  onClick={() => { setPhoto(undefined); sampleFinish(c.id); }}
                >
                  {view[0].f === c && <Check />}
                </button>
              ))}
            </div>
            {waxes.length > 0 && (
              <label className="ts-row ts-wax">
                {t("wax")}
                <select value={view[0].w?.id} onChange={(e) => { setPhoto(undefined); setSampleWax(e.target.value); }}>
                  {waxes.map(w => <option key={w.id} value={w.id}>{w.name[l]}</option>)}
                </select>
              </label>
            )}
            <button className="btn ts-another" onClick={() => open("swap")}>
              {browsing ? t("otherPiece") : t("replace")} <ArrowLeftRight size={17} />
            </button>
            {browsing && <p className="ts-cast-note">{t("castNote")}</p>}
          </div>
        ) : (
          <div className="ts-panel">
            <div className="ts-row">
              <strong>
                {t("pieces")} · {lines.length}
              </strong>
              <button disabled={max} onClick={() => open("add")}>
                <Plus />
                {t("add")}
              </button>
            </div>
            <div className="ts-strip">
              {rows.map((r, i) => (
                <button
                  key={i}
                  title={describe(r, l)}
                  aria-label={r.p.name[l]}
                  aria-pressed={idx === i && !peek}
                  onClick={() => selectPiece(i)}
                  draggable={hasTray && !solo && !trayLayout(r.p)}
                  onDragStart={(e) => {
                    e.dataTransfer.effectAllowed = "move";
                    e.dataTransfer.setData(pieceDrag, String(i));
                  }}
                >
                  <img src={studioAsset(r.p.image)} draggable={false} alt="" />
                  <i style={{ background: swatch(r.f) }} />
                </button>
              ))}
              {!max && (
                <button className="ts-plus" aria-label={t("add")} onClick={() => open("add")}>
                  <Plus />
                </button>
              )}
            </div>
            <div className="ts-row ts-name">
              <h2>{p.name[l]}</h2>
              <strong>{euro(current.cents)}</strong>
            </div>
            <p>
              {p.detail[l]}
              <br />
              {p.size.map(Math.round).join(" × ")} mm
            </p>
            {lines[idx].mount && (
              <div className="ts-line-mount">
                <span>{mountLabel(parts, lines[idx].mount, l)}</span>
                <button onClick={() => detach(idx)}>{t("beside")}</button>
              </div>
            )}
            <div className="ts-actions">
              <button onClick={() => open("swap")}>
                <ArrowLeftRight />
                {t("replace")}
              </button>
              <button
                disabled={max}
                onClick={() => {
                  set(arrangeSet(s, [...lines, { ...lines[idx], mount: undefined }]));
                  pick(undefined);
                  announce("");
                  select(lines.length);
                  leavePreview();
                  focus(false);
                }}
              >
                <Copy />
                {t("duplicate")}
              </button>
              <button
                disabled={lines.length === 1}
                onClick={() => {
                  set(withoutLine(lines, idx));
                  pick(undefined);
                  announce("");
                  select(Math.max(0, idx - 1));
                  leavePreview();
                }}
              >
                <Trash2 />
                {t("remove")}
              </button>
            </div>
            <div className="ts-row">
              <strong>{t("finish")}</strong>
              <span>
                {f.name[l]} {f.cents > 0 && " +" + euro(f.cents)}
              </span>
            </div>
            <div className="ts-colors">
              {s.finishes
                .filter((c) => allowed(p.finishes, c.id))
                .map((c) => (
                  <button
                    key={c.id}
                    aria-pressed={f.id === c.id}
                    aria-label={c.name[l]}
                    title={c.name[l] + " · +" + euro(c.cents)}
                    style={{ background: swatch(c) }}
                    onClick={() => {
                      leavePreview();
                      patch({ finish: c.id });
                    }}
                  >
                    {f === c && <Check />}
                  </button>
                ))}
            </div>
            {lines.length > 1 && (
              <button
                className="ts-apply"
                onClick={() => {
                  leavePreview();
                  set(lines.map((o, i) => (allowed(rows[i].p.finishes, f.id) ? { ...o, finish: f.id } : o)));
                }}
              >
                {t("apply")}
              </button>
            )}
            {p.candle && (
              <div className="ts-selects">
                {(["wax", "scent"] as const).map((key) => (
                  <label key={key}>
                    {t(key)}
                    <select value={lines[idx][key]} onChange={(e) => patch({ [key]: e.target.value })}>
                      {(key === "wax" ? s.waxes : s.scents)
                        .filter((o) => allowed(key === "wax" ? p.waxes : p.scents, o.id))
                        .map((o) => (
                          <option key={o.id} value={o.id}>
                            {o.name[l]} {o.cents ? " +" + euro(o.cents) : ""}
                          </option>
                        ))}
                    </select>
                  </label>
                ))}
              </div>
            )}
            <details>
              <summary>{t("setInfo")}</summary>
              <p>{s.info[l]}</p>
              <ol>
                {rows.map((r, i) => (
                  <li key={i}>
                    {describe(r, l)}{mountLabel(parts, lines[i].mount, l)} · {euro(r.cents)}
                  </li>
                ))}
              </ol>
            </details>
            <input
              aria-label={t("note")}
              placeholder={t("note")}
              value={note}
              maxLength={250}
              onChange={(e) => write(e.target.value)}
            />
            <div className="ts-row ts-price">
              <span>{t("total")}</span>
              <strong aria-live="polite">{euro(cents)}</strong>
            </div>
            {lines.length < s.min && (
              <p>
                {t("size")} · {s.min}–{s.max}
              </p>
            )}
            <button className="btn" disabled={lines.length < s.min || !!peek} onClick={buy}>
              <ShoppingBag size={18} />
              {t("addSet")}
            </button>
            <small>{t("manual")}</small>
          </div>
        )}
      </div>
      <SetStories
        s={s}
        pick={(i) => {
          set(arrangeSet(s, s.presets[i].lines));
          pick(undefined);
          announce("");
          select(0);
          leavePreview();
          focus(false);
          top.current?.scrollIntoView({ block: "start" });
        }}
      />
      {base && peek && (
        <Dialog open={displayOpen} onOpenChange={showDisplay}>
          <DialogContent className="ts-picker ts-seat-picker" aria-describedby={undefined}>
            <DialogTitle>{peek.name[l].split(" · ")[0]} · {t("mountSpot")} 1</DialogTitle>
            <div className="ts-line-mount">
              <strong>{t("tryOn")}</strong>
              <button onClick={() => { chooseFit(""); showDisplay(false); }}>{t("emptyBase")}</button>
            </div>
            <div className="ts-spot-scroll">
              <div className="ts-grid">
                {base.choices.map((key) => {
                  const part = s.pieces.find((o) => o.active && geometryId(o) === key);
                  return part && (
                    <button className="ts-tile" key={key} aria-pressed={key === pieceKey} onClick={() => {
                      if (key !== peek.id && displayBase(part)) choose(part);
                      else chooseFit(key);
                      showDisplay(false);
                    }}>
                      <img src={studioAsset(part.image)} alt="" />
                      <strong>{part.name[l]}</strong>
                    </button>
                  );
                })}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
      {target && <SpotPicker s={s} at={target} placement={placement} close={() => setTarget(undefined)} choose={chooseAt} detach={detach} />}
      <Dialog
        open={!!picker}
        onOpenChange={(v) => {
          if (!v) open(null);
        }}
      >
        <DialogContent className="ts-picker" aria-describedby={undefined}>
          <DialogTitle>{picker === "add" ? t("add") : t("replace")}</DialogTitle>
          <label>
            <Search />
            <input aria-label={t("search")} placeholder={t("search")} value={query} onChange={(e) => search(e.target.value)} />
          </label>
          <div className="ts-filter">
            {(["", ...groups] as const).map((k) => (
              <button key={k} aria-pressed={filter === k} onClick={() => category(k)}>
                {t(k || "all")}
              </button>
            ))}
          </div>
          <div className="ts-grid">
            {options.map((o) => (
              <button
                key={o.id}
                className="ts-tile"
                onClick={() => {
                  choose(o);
                  open(null);
                }}
              >
                <img src={studioAsset(o.image)} alt="" loading="lazy" />
                <small>TROSHEEN{o.collection && " · " + o.collection}</small>
                <strong>{o.name[l]}</strong>
                <span>{o.detail[l]}</span>
                <b>{o.preview ? t("preview") : euro(o.cents)}</b>
              </button>
            ))}
            {!options.length && <p>{t("none")}</p>}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
