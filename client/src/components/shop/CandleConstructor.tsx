import { lazy, Suspense, useMemo, useState, useRef } from "react";
import { useLocation, Link } from "wouter";
import { Plus, Trash2, Copy, ArrowLeftRight, ShoppingBag, Check, Box, Search } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useLanguage } from "@/lib/LanguageContext";
import { useCartStore } from "@/lib/stores/cartStore";
import { useSetText } from "@/lib/setCopy";
import { useStudio, SetStories } from "./SetCollection";
import { lampLink, leaveLampLink, previewOf, shadesFor, studioAsset } from "./lampPreviews";
import {
  allowed,
  groups,
  describe,
  firstLine,
  resolveLine,
  type Studio,
  type Line,
  type Piece,
  type Finish,
  type ResolvedLine,
} from "../../../../shared/setStudio";

const Viewer = lazy(() => import("./CandlePreview3D"));
const euro = (c: number) => "€" + (c / 100).toFixed(2);
export function swatch(f: Finish) {
  return f.texture === "plain"
    ? f.color
    : "linear-gradient(124deg," +
        f.color +
        " 26%," +
        f.accent +
        " 29%," +
        f.color +
        " 34% 55%," +
        f.accent +
        " 58%," +
        f.color +
        " 62% 74%," +
        f.accent +
        " 76%," +
        f.color +
        " 82%)";
}
export function CandleConstructor() {
  const { data: s, isLoading, isError, refetch } = useStudio(),
    t = useSetText(),
    { t: tr } = useLanguage();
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
  return <Builder s={s} key={s.revision} />;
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
    edit?.set && (edit.set.lines.length > s.max || !edit.set.lines.every((o) => resolveLine(s, o)));
  const [lines, set] = useState<Line[]>(() => {
    if (edit?.set && edit.set.lines.length <= s.max && edit.set.lines.every((o) => resolveLine(s, o)))
      return edit.set.lines;
    if (start && !start.preview) return [firstLine(s, start)];
    return (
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
  const [sample, sampleFinish] = useState(s.finishes[0].id);
  const [peek, inspect] = useState<Piece | undefined>(start?.preview ? start : undefined);
  const [shade, selectShade] = useState(() => params.get("shade"));
  const [lit, setLit] = useState(() => params.get("light") === "1" && !!shadesFor(start).length);
  const shown = useMemo(() => previewOf(peek, shade), [peek, shade]);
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
    const url = leaveLampLink(location.href, peek);
    if (url) history.replaceState(history.state, "", url);
    inspect(undefined);
  }
  const [picker, open] = useState<"add" | "swap" | null>(null),
    [filter, category] = useState(""),
    [query, search] = useState("");
  const top = useRef<HTMLDivElement>(null);
  const rows = useMemo(() => lines.map((line) => resolveLine(s, line)!), [lines, s]);
  const current = rows[idx],
    { p, f } = current;
  const view = useMemo<ResolvedLine[]>(
    () =>
      peek && shown
        ? [
            {
              p: shown,
              f:
                s.finishes.find((c) => allowed(peek.finishes, c.id) && c.id === sample) ||
                s.finishes.find((c) => allowed(peek.finishes, c.id)) ||
                s.finishes[0],
              w: undefined,
              a: undefined,
              cents: 0,
            },
          ]
        : solo
          ? [current]
          : rows,
    [sample, peek, shown, s, solo, current, rows],
  );
  const cents = rows.reduce((n, r) => n + r.cents, 0);
  const max = lines.length >= s.max;
  function patch(change: Partial<Line>) {
    set(lines.map((o, i) => (idx === i ? { ...o, ...change } : o)));
  }
  function choose(item: Piece) {
    if (item.preview) {
      selectShade(null);
      inspect(item);
      return;
    }
    const line = firstLine(s, item, f.id);
    if (picker === "swap") patch({ ...line, wax: line.wax, scent: line.scent });
    else {
      set([...lines, line]);
      select(lines.length);
    }
    focus(false);
    leavePreview();
    open(null);
    search("");
    category("");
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
      variant: rows.map((r) => describe(r, l)).join("\n") + (note ? "\n✎ " + note : ""),
      set: { revision: s.revision, lines, note, cents },
    };
    cart.addItem(data);
    if (edit) cart.updateQuantity(data.id, edit.quantity, data.variant);
    go("/cart");
  }
  const options = s.pieces.filter(
    (o) =>
      (!filter || filter === o.group) &&
      (o.name[l] + " " + o.detail[l]).toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <div className="ts" ref={top}>
      <div className="ts-head">
        <div>
          <p className="ts-label">
            <Link href="/shop">{tr("v4.nav.shop")}</Link> &nbsp; / &nbsp; Trosheen · Baltic Relief
          </p>
          <h1>{s.title[l]}</h1>
        </div>
        <p>{s.intro[l]}</p>
      </div>
      {replaced && <p role="status">{t("stale")}</p>}
      <div className="ts-layout">
        <div className="ts-left">
          <div className="ts-stage">
            <img className="ts-seal" src="/brand/trosheen-seal-spruce.svg" alt="Trosheen" />
            <div className="ts-switch">
              {[false, true].map((v) => (
                <button
                  key={String(v)}
                  aria-pressed={peek ? v : solo === v}
                  onClick={() => {
                    leavePreview();
                    focus(v);
                  }}
                >
                  {t(v ? "item" : "whole")}
                </button>
              ))}
            </div>
            <Suspense fallback={<div className="ts-hint">Trosheen ···</div>}>
              <Viewer parts={view} lampOn={!!selectedShade && lit} />
            </Suspense>
          </div>
          {peek ? (
            <div className="ts-row">
              <p>
                {peek.name[l]} · {selectedShade?.name || peek.detail[l]}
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
                  set([firstLine(s, p)]);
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
            <small>TROSHEEN · {t("preview")}</small>
            <h2>{peek.name[l]}</h2>
            <p>
              {peek.detail[l]}
              <br />
              <span aria-live="polite">
                {selectedShade && selectedShade.name + " · "}
                {shown.size.join(" × ")} mm
              </span>
            </p>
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
            <strong>{view[0].f.name[l]}</strong>
            <div className="ts-colors">
              {s.finishes
                .filter((c) => allowed(peek.finishes, c.id))
                .map((c) => (
                  <button
                    key={c.id}
                    aria-pressed={view[0].f.id === c.id}
                    aria-label={c.name[l]}
                    title={c.name[l]}
                    style={{ background: swatch(c) }}
                    onClick={() => sampleFinish(c.id)}
                  >
                    {view[0].f === c && <Check />}
                  </button>
                ))}
            </div>
            <button className="btn mt-6" onClick={() => open("swap")}>
              {t("replace")}
            </button>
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
                  onClick={() => {
                    select(i);
                    leavePreview();
                  }}
                >
                  <img src={studioAsset(r.p.image)} alt="" />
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
            <div className="ts-actions">
              <button onClick={() => open("swap")}>
                <ArrowLeftRight />
                {t("replace")}
              </button>
              <button
                disabled={max}
                onClick={() => {
                  set([...lines, lines[idx]]);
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
                  set(lines.filter((_, i) => i !== idx));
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
                    {describe(r, l)} · {euro(r.cents)}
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
          set(s.presets[i].lines);
          select(0);
          leavePreview();
          focus(false);
          top.current?.scrollIntoView({ block: "start" });
        }}
      />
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
            <input placeholder={t("search")} value={query} onChange={(e) => search(e.target.value)} />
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
                <small>TROSHEEN</small>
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
