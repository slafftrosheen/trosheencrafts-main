import { lazy, Suspense, useMemo, useState, useRef, useEffect } from "react";
import { useLocation, Link } from "wouter";
import { Plus, Trash2, Copy, ArrowLeft, ArrowLeftRight, ArrowRight, ShoppingBag, Check, Box, Search, Move3d, X } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useLanguage } from "@/lib/LanguageContext";
import { useCartStore } from "@/lib/stores/cartStore";
import { useSetText } from "@/lib/setCopy";
import { useStudio, SetStories } from "./SetCollection";
import { editionPieces, matchesPiece } from "./pieceSearch";
import { ModelThumbnail } from "./ProductImage";
import { PreviewFrame } from "./PreviewFrame";
import { exampleLabel, pieceSubtitle } from "./atelier";
import { useStyling } from "./useStyling";
import { SavePiece } from "./SavePiece";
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

function showSelection(key: "piece" | "set", id: string) {
  const url = new URL(location.href);
  if (url.searchParams.has("edit")) return;
  for (const name of ["piece", "shade", "light", "set"]) url.searchParams.delete(name);
  url.searchParams.set(key, id);
  if (url.href !== location.href) history.replaceState(history.state, "", url.href);
}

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
  const [markers, showMarkers] = useState(false);
  const [status, announce] = useState("");
  const [picked, pick] = useState<number>();
  const [photo, setPhoto] = useState<number>();
  const [unavailable, setUnavailable] = useState(false);
  const [sampleWax, setSampleWax] = useState<string>();
  const [sample, sampleFinish] = useState(() => previewFinishId(s, start));
  const [peek, inspect] = useState<Piece | undefined>(start?.preview ? start : undefined);
  // A direct preview has a default set waiting behind it for "Build a set".
  // A preview opened from a working set must keep that customer's own rows.
  const fromShelf = useRef(!!start?.preview && !edit && !params.has("set"));
  const [shade, selectShade] = useState(() => params.get("shade"));
  const [lit, setLit] = useState(() => params.get("light") === "1" && !!shadesFor(start).length);
  const shown = useMemo(() => previewOf(peek, shade), [peek, shade]);
  const base = trial ? undefined : displayBase(peek);
  const pieceKey = lifted ?? base?.supplied;
  const insert = base && s.pieces.find((o) => o.active && geometryId(o) === pieceKey);
  const samples = useMemo(() => peek ? previewFinishes(s, peek) : [], [s, peek]);
  const photographs = trial ? [] : workshopPhotos(peek ?? (lines.length === 1 ? s.pieces.find(item => item.id === lines[0].piece) : undefined));
  const original = photo !== undefined ? photographs[photo] : undefined;
  const browsing = !!peek?.collection && !trial;
  const collection = useMemo(() => peek?.collection && !trial
    ? editionPieces(s.pieces, peek.collection, s.presentation?.catalogueOrder).filter(o => o.preview) : [], [s, peek, trial]);
  const position = collection.findIndex(o => o.id === peek?.id);
  const waxes = useMemo(() => peek?.candle ? s.waxes.filter(w => w.active && allowed(peek.waxes, w.id)) : [], [s, peek]);
  const shades = shadesFor(peek);
  const selectedShade = shades.find(o => o.id === shade) ?? shades.find(o => o.model === shown?.model);
  function showLamp(base: Piece, style: string, on: boolean) {
    const options = shadesFor(base);
    const next = options.find(o => o.id === style) ?? options.find(o => o.model === base.model) ?? options[0];
    if (!next) return;
    setPhoto(undefined);
    inspect(base);
    selectShade(next.id);
    setLit(on);
    const url = lampLink(location.href, base, next.id, on, peek);
    if (url && url !== location.href) history.replaceState(history.state, "", url);
  }
  function leavePreview() {
    fromShelf.current = false;
    setPhoto(undefined);
    setSampleWax(undefined);
    const url = leaveLampLink(location.href, peek);
    if (url) {
      if (lines.length === 1) showSelection("piece", lines[0].piece);
      else history.replaceState(history.state, "", url);
    }
    inspect(undefined);
    setTrial(undefined);
    chooseFit(undefined);
    soloTrial(false);
  }
  const [picker, open] = useState<"add" | "swap" | null>(null),
    [filter, category] = useState(""),
    [query, search] = useState(""),
    [orderable, setOrderable] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  function revealPreview() {
    // Let the picker close and the page settle before checking a sticky stage.
    requestAnimationFrame(() => {
      const box = top.current?.querySelector(".ts-stage")?.getBoundingClientRect();
      if (box && (box.top < 55 || box.top > window.innerHeight * .65))
        top.current?.scrollIntoView({ block: "start" });
    });
  }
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
              w: waxes.find(w => w.id === (sampleWax ?? peek.display?.wax)) ?? waxes[0],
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
      const wax = insert.candle ? s.waxes.find(w => w.active && allowed(insert.waxes, w.id)) : undefined;
      return { parts: [stand, { ...view[0], p: insert, w: wax }], lines, lifted: hide };
    }
    if (peek && trial && !singleTrial) {
      const i = occupant(lines, trial);
      return {
        parts: atPoint(rows, i, view[0]),
        lines: atPoint(lines, i, { piece: peek.id, finish: sample, mount: trial }),
      };
    }
    return { parts: view, lines: solo || peek ? undefined : lines };
  }, [peek, trial, lines, rows, view, solo, sample, base, pieceKey, insert, singleTrial, s.waxes]);
  const single = !peek && rows.length === 1;
  const detailPage = single || browsing || (!!peek && !trial);
  const selected = peek || p;
  const concise = single && !p.display?.subtitle?.[l] && p.detail[l].length <= 72 && !p.candle && !p.detail[l].includes(" · ");
  const style = /_(Classic|Modern)$/.test(p.id) ? p.name[l].split(" · ")[1] : "";
  const examples = useStyling(scene, rows, idx, peek, s.presentation?.examplesOn);
  const matchesLines = (k: Studio["presets"][number]) =>
    k.lines.length === lines.length && k.lines.every((line, i) => line.piece === lines[i].piece);
  const currentSet = !peek && !solo && !params.has("piece") && !edit && pre && matchesLines(pre)
    ? pre : scene.parts.length > 1 && !peek ? s.presets.find(matchesLines) : undefined;
  const viewSettings = currentSet?.display ?? (scene.parts.length === 1 || peek ? selected.display : undefined);
  const lighting = s.presentation?.lighting;
  const backdrop = viewSettings?.backdrop || lighting?.backdrop;
  const showingPhoto = !!original;
  const canShowExample = examples.available && !unavailable && !showingPhoto;
  const cents = rows.reduce((n, r) => n + r.cents, 0);
  const max = lines.length >= s.max;
  function patch(change: Partial<Line>) {
    setPhoto(undefined);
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
    setPhoto(undefined);
    if (!target) return;
    revealPreview();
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
    revealPreview();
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
      if (fromShelf.current || (rows.length === 1 && picker !== "add" && !params.has("set")))
        showSelection("piece", item.id);
      sampleFinish(previewFinishId(s, item));
      inspect(item);
      return;
    }
    const line = firstLine(s, item, f.id);
    const standalone = picker === "swap" && (fromShelf.current || rows.length === 1);
    if (fromShelf.current) {
      examples.reset();
      set([firstLine(s, item)]);
      select(0);
    } else if (picker === "swap") set(replaceLine(parts, lines, idx, item, line));
    else {
      set(arrangeSet(s, [...lines, line]));
      select(lines.length);
    }
    focus(false);
    leavePreview();
    if (standalone) showSelection("piece", item.id);
    open(null);
  }
  function buy() {
    if (edit) cart.removeItem(edit.id, edit.variant);
    const composition = rows.length > 1 ? s.presets.find(k =>
      k.lines.length === lines.length && k.lines.every((line, i) => line.piece === lines[i].piece)
    ) : undefined;
    const data = {
      id:
        edit?.id ||
        "custom-set-" +
          (crypto.randomUUID?.() || Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-")),
      price: cents / 100,
      image: (composition ?? rows[0].p).image,
      name: rows.length === 1 ? p.name[l] : "Trosheen · " + t("nav") + " / " + rows.length,
      variant: describeSet(s, lines, l) + (note ? "\n✎ " + note : ""),
      set: { revision: s.revision, lines, note, cents },
    };
    cart.addItem(data);
    if (edit) cart.updateQuantity(data.id, edit.quantity, data.variant);
    go("/cart");
  }
  const options = s.pieces.filter(
    (o) => o.active &&
      (!orderable || !o.preview) && (!filter || filter === o.group) &&
      matchesPiece(o, query, l, t(o.group)),
  );
  return (
    <div className={detailPage ? "ts ts-study" : "ts"} ref={top}>
      <div className="ts-head">
        <div>
          <p className="ts-label">
            <Link href="/shop">{tr("v4.nav.shop")}</Link>
            <span className="ts-family"> &nbsp; / &nbsp; Trosheen · {t("family")}</span>
            {peek?.collection && (
              <> &nbsp; / &nbsp; <Link href={"/shop?collection=" + encodeURIComponent(peek.collection)}>{peek.collection}</Link></>
            )}
            {single && <span className="ts-current"> &nbsp; / &nbsp; {p.name[l].split(" · ")[0]}</span>}
          </p>
          {!detailPage && <h1>{s.title[l]}</h1>}
        </div>
        {single ? (
          <button type="button" className="ts-return" onClick={() => open("swap")}>
            {t("otherPiece")} <ArrowLeftRight size={17} aria-hidden />
          </button>
        ) : detailPage ? (
          <button type="button" className="ts-return" onClick={leavePreview}>
            {fromShelf.current
              ? <>{t("build")} <ArrowRight size={17} aria-hidden /></>
              : <><ArrowLeft size={17} aria-hidden /> {t("returnSet")}</>}
          </button>
        ) : <p>{s.intro[l]}</p>}
      </div>
      {replaced && <p role="status">{t("stale")}</p>}
      <div className="ts-layout">
        <div className="ts-left">
          <PreviewFrame name={currentSet?.name[l] || (scene.parts.length > 1 && !peek ? s.title[l] : selected.name[l])}>
            <div className="ts-stage" data-photo={showingPhoto} style={!showingPhoto && backdrop ? { background: backdrop } : undefined}>
              {s.presentation?.seal !== null &&
                <img className="ts-seal" src={s.presentation?.seal || "/brand/trosheen-seal-spruce.svg"} alt="Trosheen" />}
              {!detailPage && <div className="ts-switch">
                {[false, true].map((v) => (
                  <button type="button"
                    key={String(v)}
                    aria-pressed={trial ? singleTrial === v : peek ? v : solo === v}
                    onClick={() => {
                      setPhoto(undefined);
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
              {original && (
                <img className="ts-original" src={original.src} alt={selected.name[l] + " · " + t("photography") + " " + (photo! + 1)} />
              )}
              <div className="ts-interactive" inert={showingPhoto} aria-hidden={showingPhoto || undefined}>
                <Suspense fallback={<div className="ts-poster"><ModelThumbnail subject={scene.parts[0].p} eager /></div>}>
                  <Viewer parts={scene.parts} lines={scene.lines} lifted={scene.lifted} styling={examples.styling}
                    lighting={lighting} viewSettings={viewSettings}
                    litImage={selectedShade?.litImage}
                    onUnavailable={setUnavailable}
                    pin={base && markers ? { label: t("mountSpot") + " 1 · " + t("tryOn"), filled: !!insert, open: () => showDisplay(true) } : undefined}
                    placement={!peek && !solo ? placement : undefined} lampOn={!!selectedShade && lit} />
                </Suspense>
              </div>
            </div>
            {(photographs.length > 0 || canShowExample) && (
              <div className="ts-viewbar" data-photos={photographs.length > 0 || undefined} data-gallery={photographs.length > 2 || undefined}>
                <div className="ts-views" role="group" aria-label={t("displayOptions")}>
                  {photographs.length > 0 && (
                    <button type="button" aria-pressed={!showingPhoto} aria-label={unavailable ? selected.name[l] : t("view3d")}
                      onClick={() => setPhoto(undefined)}>
                      {unavailable ? <ModelThumbnail subject={selected} /> : <><Move3d size={18} aria-hidden /> 3D</>}
                    </button>
                  )}
                  {photographs.map(({ src, finish }, i) => {
                    const match = (peek ? samples : s.finishes.filter(f => allowed(p.finishes, f.id))).find(f => f.id === finish);
                    const label = t("photography") + " · " + (match?.name[l] || i + 1);
                    return (
                      <button key={i} type="button" aria-pressed={i === photo}
                        aria-label={label} title={label} onClick={() => {
                          if (match && peek) sampleFinish(match.id);
                          setPhoto(i);
                        }}>
                        <img src={src} alt="" loading="lazy" />
                      </button>
                    );
                  })}
                  {canShowExample && (
                    <button type="button" className="ts-usage" role="switch" aria-checked={examples.checked}
                      aria-label={examples.aggregate ? t("inUse") : [t("inUse"), selected.name[l], exampleLabel(selected, l)].join(" · ")}
                      aria-describedby="ts-use-note" onClick={examples.toggle}>
                      <i aria-hidden />{examples.aggregate ? t("inUse") : exampleLabel(selected, l)}
                    </button>
                  )}
                </div>
                <p id="ts-use-note" className="ts-use-note" aria-live="polite">
                  {showingPhoto ? t("photography")
                    : canShowExample ? t(selected.candle ? "waxVisibility" : "stylingNote") : null}
                </p>
              </div>
            )}
          </PreviewFrame>
          {(base || (!peek && !solo && hasTray)) && (
            <section className="ts-layout-editor" aria-label={t("trayLayout")}>
              <div className="ts-row">
                <strong>{base ? t("mountSpot") + " 1 · " + (insert?.name[l].split(" · ")[0] || t("emptyBase")) : t("trayLayout")}</strong>
                {base && <button className="quiet-link" onClick={() => showDisplay(true)}>{t("tryOn")}</button>}
                <label><input type="checkbox" checked={markers} onChange={(e) => { setPhoto(undefined); showMarkers(e.target.checked); }} />{t("spots")}</label>
              </div>
              {markers && !base && <>
                <p>{t("layoutHint")}</p>
                <TrayPoints layout={placement} />
              </>}
              <div role="status">{status}</div>
            </section>
          )}
          {detailPage ? null : peek ? (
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
                  examples.reset();
                  setPhoto(undefined);
                  set(arrangeSet(s, [firstLine(s, p)]));
                  showSelection("piece", p.id);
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
            {detailPage ? (
              <>
                <div className="ts-row ts-study-index">
                  <span>{t("preview")}</span>
                  <div className="ts-detail-tools">
                  <SavePiece piece={peek} />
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
                </div>
                <h1 aria-live="polite">
                  {peek.name[l].split(" · ")[0]}
                  <span>{peek.display?.subtitle?.[l] || (selectedShade ? pieceSubtitle(peek, l) : peek.name[l].split(" · ").slice(1).join(" · "))}</span>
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
                  {(["classicShade", "modernShade"] as const).filter(family => shades.some(o => o.style === family)).map((family) => (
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
            {single ? (
              <>
                <div className="ts-row ts-study-index">
                  <span>{t(p.group)}{concise && style ? " · " + style : ""}</span>
                  <SavePiece piece={p} />
                </div>
                <h1>{p.name[l].split(" · ")[0]}<span>{p.display?.subtitle?.[l] || (concise ? p.detail[l] : pieceSubtitle(p, l))}</span></h1>
              </>
            ) : <>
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
                    setPhoto(undefined);
                    showMarkers(true);
                    e.dataTransfer.effectAllowed = "move";
                    e.dataTransfer.setData(pieceDrag, String(i));
                  }}
                >
                  <ModelThumbnail subject={r.p} sizes="76px" />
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
              {current.cents > 0 && <strong>{euro(current.cents)}</strong>}
            </div>
            </>}
            {!concise && <p>{p.detail[l]}</p>}
            <div className="ts-row ts-measure">
              <strong>{t("dimensions")}</strong>
              <span>{p.size.map(Math.round).join(" × ")} mm</span>
            </div>
            {lines[idx].mount && (
              <div className="ts-line-mount">
                <span>{mountLabel(parts, lines[idx].mount, l)}</span>
                <button onClick={() => detach(idx)}>{t("beside")}</button>
              </div>
            )}
            <div className="ts-row">
              <strong>{t("finish")}</strong>
              <span>
                {f.name[l]} {f.cents > 0 && " +" + euro(f.cents)}
              </span>
            </div>
            <div className="ts-colors" role="group" aria-label={t("finish")}>
              {s.finishes
                .filter((c) => allowed(p.finishes, c.id))
                .map((c) => (
                  <button
                    key={c.id}
                    aria-pressed={f.id === c.id}
                    aria-label={c.name[l]}
                    title={c.name[l] + (c.cents ? " · +" + euro(c.cents) : "")}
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
            <div className="ts-actions">
              {single ? <button disabled={max} onClick={() => open("add")}><Plus />{t("add")}</button> :
                <button onClick={() => open("swap")}><ArrowLeftRight />{t("replace")}</button>}
              <button
                disabled={max}
                onClick={() => {
                  examples.duplicate();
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
              {!single && <button
                onClick={() => {
                  examples.remove(idx);
                  set(withoutLine(lines, idx));
                  pick(undefined);
                  announce("");
                  select(Math.max(0, idx - 1));
                  leavePreview();
                }}
              >
                <Trash2 />
                {t("remove")}
              </button>}
            </div>
            <details>
              <summary>{t("setInfo")}</summary>
              <p>{s.info[l]}</p>
              <ol>
                {rows.map((r, i) => (
                  <li key={i}>
                    {describe(r, l)}{mountLabel(parts, lines[i].mount, l)}{r.cents > 0 && " · " + euro(r.cents)}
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
              <span>{t(single ? "pricePiece" : "total")}</span>
              <strong aria-live="polite">{s.zeroPrices ? t("onRequest") : euro(cents)}</strong>
            </div>
            {lines.length < s.min && (
              <p>
                {t("size")} · {s.min}–{s.max}
              </p>
            )}
            <button className="btn" disabled={lines.length < s.min || !!peek} onClick={buy}>
              <ShoppingBag size={18} />
              {t(single ? "addPiece" : "addSet")}
            </button>
            <small>{t("manual")}</small>
          </div>
        )}
      </div>
      <SetStories
        s={s}
        pick={(i) => {
          examples.reset();
          set(arrangeSet(s, s.presets[i].lines));
          pick(undefined);
          announce("");
          select(0);
          leavePreview();
          showSelection("set", s.presets[i].id);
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
              <button onClick={() => { setPhoto(undefined); chooseFit(""); showDisplay(false); }}>{t("emptyBase")}</button>
            </div>
            <div className="ts-spot-scroll">
              <div className="ts-grid">
                {base.choices.map((key) => {
                  const part = s.pieces.find((o) => o.active && geometryId(o) === key);
                  return part && (
                    <button className="ts-tile" key={key} aria-pressed={key === pieceKey} onClick={() => {
                      setPhoto(undefined);
                      if (key !== peek.id && displayBase(part)) choose(part);
                      else chooseFit(key);
                      showDisplay(false);
                    }}>
                      <ModelThumbnail subject={part} sizes="180px" />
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
        <DialogContent className="ts-picker ts-browse" aria-describedby={undefined}>
          <DialogTitle>{picker === "add" ? t("add") : t("changeModel")}</DialogTitle>
          <label>
            <Search />
            <input aria-label={t("search")} placeholder={t("search")} value={query} onChange={(e) => search(e.target.value)} />
            {query && <button type="button" onClick={() => search("")} aria-label={t("clearSearch")}><X size={17} /></button>}
          </label>
          <div className="ts-filter" role="group" aria-label={t("chooseUse")}>
            {(["", ...groups] as const).map((k) => (
              <button key={k} aria-pressed={filter === k} onClick={() => category(k)}>
                {t(k || "all")}
              </button>
            ))}
          </div>
          <div className="ts-picker-row">
            <span role="status">{t("pieces")} · {options.length}</span>
            <label>
              <input type="checkbox" checked={orderable} onChange={(e) => setOrderable(e.target.checked)} />
              {t("orderable")}
            </label>
          </div>
          <div className="ts-grid" key={[filter, query, orderable].join("/")}>
            {options.map((o) => (
              <button
                key={o.id}
                className="ts-tile"
                onClick={() => {
                  choose(o);
                  open(null);
                }}
              >
                <ModelThumbnail subject={o} sizes="(max-width: 700px) 42vw, 218px" />
                <strong>{o.name[l].split(" · ")[0]}</strong>
                <span>{pieceSubtitle(o, l)}</span>
                <b>{o.preview ? t("preview") : s.zeroPrices ? t("onRequest") : euro(o.cents)}</b>
              </button>
            ))}
            {!options.length && <div className="ts-no-items">
              <p>{t("none")}</p>
              <button type="button" onClick={() => { search(""); category(""); setOrderable(false); }}>{t("resetFilters")}</button>
            </div>}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
