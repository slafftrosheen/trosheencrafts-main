import { useEffect, useMemo, useState } from "react";
import { hashKey, useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/apiClient";
import { toast } from "sonner";
import {
  languages,
  studioSchema,
  groups,
  textures,
  firstLine,
  availablePresets,
  local,
  allowed,
  type Studio,
  type Language,
  type Line,
} from "../../../../shared/setStudio";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowUp, ArrowDown, Plus, Trash2 } from "lucide-react";

import type { PieceDisplay } from "../../../../shared/studioDisplay";
import { withoutLine, replaceLine, withDefaults } from "../../../../shared/trayPlacement";
import { MediaField, UploadStatus } from "@/components/admin/StudioFields";
import { StudioPreview } from "@/components/admin/StudioPreview";
import { AssemblyFields, PresetLocation } from "@/components/admin/StudioAssembly";
import { AccessoryFields, PieceOptions } from "@/components/admin/StudioPiece";
import { FinishFields, PresentationFields, ViewFields } from "@/components/admin/StudioAppearance";
import { studioAsset } from "@/components/shop/lampPreviews";
import { editorialPhotoOf } from "@/components/shop/catalogueImages";
import "@/components/admin/studio.css";

const sections = {
  settings: "Витрина",
  presentation: "Свет и показ",
  pieces: "Изделия",
  finishes: "Отделка",
  waxes: "Воск",
  scents: "Ароматы",
  presets: "Подборки",
};
const names = {
  light: "Свет",
  tray: "Подносы",
  gift: "Сувениры",
  green: "Вазы",
  home: "Для дома",
  desk: "Для стола",
};
const path = "/constructor-options/admin";
export default function ConstructorConfig() {
  const { data, isError } = useQuery({
    queryKey: ["adminStudio"],
    queryFn: () => apiClient.get<Studio>(path),
    refetchOnWindowFocus: false,
  });
  if (!data) return <p>{isError ? "Не удалось открыть каталог" : "Загрузка…"}</p>;
  return <Editor source={data} />;
}
function Editor({ source }: { source: Studio }) {
  const [entry] = useState(() => {
    const url = new URLSearchParams(location.search);
    const piece = source.pieces.findIndex((o) => o.id === url.get("piece"));
    const preset = source.presets.findIndex((o) => o.id === url.get("set"));
    if (piece >= 0) return { tab: "pieces", index: piece } as const;
    if (preset >= 0) return { tab: "presets", index: preset } as const;
    return { tab: url.get("tab") === "presentation" ? "presentation" : "settings", index: 0 } as const;
  });
  const [s, set] = useState(source),
    [tab, choose] = useState<keyof typeof sections>(entry.tab),
    [i, index] = useState<number>(entry.index),
    [filter, search] = useState("");
  const qc = useQueryClient();
  const save = useMutation({
    mutationFn: (value: Studio) => apiClient.put<Studio>(path, value),
    onSuccess: (value) => {
      set(qc.setQueryData<Studio>(["adminStudio"], value) ?? value);
      qc.invalidateQueries({ queryKey: ["setStudio"] });
      qc.invalidateQueries({ queryKey: ["products"] });
      toast.success("Изменения опубликованы");
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const single = tab === "settings" || tab === "presentation";
  const list = single ? [] : s[tab],
    row = list[i];
  const change = (fn: (d: Studio) => void) => {
    set((current) => {
      const d = structuredClone(current);
      fn(d);
      return d;
    });
  };
  function patch(data: object) {
    change((d) => {
      if (single) Object.assign(d, data);
      else Object.assign(d[tab][i], data);
    });
  }
  const [uploading, setUploading] = useState(false);
  // PostgreSQL JSONB and the query cache can return the same fields in a
  // different order. Array order still matters for presets and the shop.
  const saved = useMemo(() => hashKey([source]), [source]);
  const dirty = useMemo(() => s !== source && hashKey([s]) !== saved, [s, source, saved]);
  useEffect(() => {
    if (!dirty && !uploading) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = true;
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, uploading]);
  function discard() {
    if (!confirm("Отменить все неопубликованные изменения?")) return;
    set(source);
    if (!single)
      index(
        Math.max(
          0,
          source[tab].findIndex((o) => o.id === row?.id),
        ),
      );
  }
  function text(label: string, value: string, setter: (v: string) => void) {
    return (
      <label className="block text-sm">
        {label}
        <Input value={value} onChange={(e) => setter(e.target.value)} />
      </label>
    );
  }
  function number(label: string, value: number, setter: (v: number) => void, step = 1) {
    return (
      <label className="block text-sm">
        {label}
        <Input type="number" step={step} value={value} onChange={(e) => setter(Number(e.target.value))} />
      </label>
    );
  }
  function flag(label: string, value: boolean, setter: (v: boolean) => void) {
    return (
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={value} onChange={(e) => setter(e.target.checked)} />
        {label}
      </label>
    );
  }
  function translate(label: string, value: Record<Language, string>, key: string, long = false) {
    return (
      <fieldset className="space-y-2">
        <legend className="font-semibold">{label}</legend>
        {languages.map((l) => (
          <label key={l} className="flex items-center gap-2 text-xs uppercase">
            {l}
            <textarea
              rows={long ? 3 : 1}
              className="w-full rounded-md border p-2 text-sm"
              value={value[l]}
              onChange={(e) => patch({ [key]: { ...value, [l]: e.target.value } })}
            />
          </label>
        ))}
      </fieldset>
    );
  }
  function add() {
    if (single) return;
    const base = structuredClone(row || list[0] || source[tab][0]);
    if (!base) {
      const entry = {
        id: tab + "-" + Date.now(),
        name: local("New", "Jauns", "Новый", "Nowy", "Новий"),
        active: false,
        cents: 0,
      };
      change((d) => {
        if (tab === "waxes") d.waxes.push({ ...entry, color: "#fff7dd" });
        if (tab === "scents") d.scents.push(entry);
        if (tab === "presets") {
          const piece = d.pieces.find((o) => !o.preview && o.active) ?? d.pieces[0];
          d.presets.push({
            id: entry.id,
            name: entry.name,
            active: false,
            image: piece.image,
            lines: [firstLine(d, piece)],
          });
        }
      });
      return;
    }
    base.id = tab + "-" + crypto.getRandomValues(new Uint32Array(2)).join("-");
    base.active = false;
    for (const l of languages) base.name[l] += " *";
    change((d) => {
      (d[tab] as (typeof base)[]).push(base);
    });
    index(list.length);
    search("");
  }
  function move(step: number) {
    if (single) return;
    change((d) => {
      const a = d[tab];
      [a[i], a[i + step]] = [a[i + step], a[i]];
    });
    index(i + step);
  }
  function remove() {
    if (!row || single || !confirm("Удалить " + row.name.ru + "?")) return;
    change((d) => {
      d[tab].splice(i, 1);
    });
    index(Math.max(0, i - 1));
  }
  const result = useMemo(() => studioSchema.safeParse(s), [s]);
  const p = s.pieces[i],
    k = s.presets[i];
  function lines(arr: Line[]) {
    patch({ lines: arr });
  }
  function updateLine(j: number, line: Line) {
    lines(k.lines.map((l, n) => (n === j ? line : l)));
  }
  function changePiece(j: number, id: string) {
    const next = s.pieces.find((o) => o.id === id)!;
    const parts = k.lines.map((l) => s.pieces.find((o) => o.id === l.piece) ?? next);
    const resolved = withDefaults(parts, k.lines);
    lines(replaceLine(parts, resolved, j, next, firstLine(s, next)));
  }
  const visible = availablePresets(s);
  const invalid = s.presets.filter((k) => k.active && !visible.includes(k));
  const subject = tab === "pieces" ? p : tab === "presets" ? k : undefined;
  const previewURL =
    !subject || !subject.active
      ? "/constructor"
      : "/constructor?" + (tab === "pieces" ? "piece" : "set") + "=" + encodeURIComponent(subject.id);
  const display = (v: PieceDisplay) => patch({ display: { ...subject?.display, ...v } });
  const image = (url: string) => {
    // Updating a shop plate must not remove a separate photo from the homepage.
    const original = subject && subject.display?.editorial === undefined && editorialPhotoOf(subject);
    if (original) patch({ image: url, display: { ...subject.display, editorial: original + ".webp" } });
    else patch({ image: url });
  };
  const hasPreview = tab !== "scents";
  const matched = (o: (typeof list)[number]) =>
    [...Object.values(o.name), o.id, "collection" in o ? o.collection : ""]
      .join(" ")
      .toLowerCase()
      .includes(filter.trim().toLowerCase());
  return (
    <div className="sc-admin space-y-5">
      <div className="sc-heading flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Trosheen · Конструктор наборов</h1>
          <p className="text-sm text-muted-foreground" role="status">
            Версия {s.revision} ·{" "}
            {uploading
              ? "Загрузка файла…"
              : dirty
                ? "Есть неопубликованные изменения"
                : "Все изменения опубликованы"}{" "}
            {s.revision === 0 && "Проверьте стартовые цены, воск и ароматы."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {dirty && (
            <Button variant="outline" disabled={save.isPending || uploading} onClick={discard}>
              Отменить
            </Button>
          )}
          <Button className="sc-store" variant="outline" asChild>
            <a href={previewURL} target="_blank" rel="noreferrer">
              Открыть витрину ↗
            </a>
          </Button>
          {result.success ? (
            <Button onClick={() => save.mutate(s)} disabled={!dirty || save.isPending || uploading}>
              {save.isPending ? "Сохранение…" : "Опубликовать"}
            </Button>
          ) : (
            <Button
              variant="outline"
              aria-describedby="studio-error"
              onClick={() => document.getElementById("studio-error")?.focus()}
            >
              Проверить поля
            </Button>
          )}
        </div>
      </div>
      {!result.success && (
        <p role="alert" id="studio-error" tabIndex={-1} className="text-red-700">
          {result.error.issues
            .slice(0, 4)
            .map((e) => {
              const [group, pos, ...fields] = e.path;
              if (
                typeof pos !== "number" ||
                (group !== "pieces" &&
                  group !== "presets" &&
                  group !== "finishes" &&
                  group !== "waxes" &&
                  group !== "scents")
              )
                return [e.path.join("."), e.message].filter(Boolean).join(" ");
              const name = s[group][pos]?.name.ru || "№ " + (pos + 1);
              const media = fields.some((field) =>
                ["image", "model", "editorial", "src", "litImage", "pattern", "print"].includes(String(field)),
              );
              const message = media ? "Проверьте путь к файлу и его формат" : e.message;
              return [sections[group], name, fields.join("."), message].filter(Boolean).join(" · ");
            })
            .join(" · ")}
        </p>
      )}
      {!!invalid.length && (
        <p role="status">Недоступные подборки автоматически скрыты — {invalid.map((a) => a.name.ru).join(", ")}</p>
      )}
      <UploadStatus.Provider value={setUploading}>
        <fieldset disabled={save.isPending || uploading} className="space-y-5">
          <div className="sc-tabs flex flex-wrap gap-2" role="group" aria-label="Разделы конструктора">
            {(Object.keys(sections) as (keyof typeof sections)[]).map((key) => (
              <Button
                key={key}
                aria-pressed={tab === key}
                variant={tab === key ? "default" : "outline"}
                onClick={() => {
                  choose(key);
                  index(0);
                  search("");
                }}
              >
                {sections[key]} {key !== "settings" && key !== "presentation" && s[key].length}
              </Button>
            ))}
          </div>
          {tab === "presentation" ? (
            <div className="sc-edit sc-global">
              <StudioPreview s={s} />
              <div className="sc-fields">
                <PresentationFields s={s} update={(presentation) => patch({ presentation })} />
              </div>
            </div>
          ) : tab === "settings" ? (
            <div className="grid gap-6 rounded-xl border bg-card p-5 xl:grid-cols-2">
              <div className="space-y-4">
                {flag("Конструктор открыт", s.enabled, (enabled) => patch({ enabled }))}
                {flag("Временно установить все цены в магазине на €0.00", !!s.zeroPrices, (zeroPrices) =>
                  patch({ zeroPrices }),
                )}
                <p className="text-sm text-muted-foreground">
                  Заявки будут поступать с нулевой суммой. Чтобы вернуть исходные цены и доплаты, снимите галочку и
                  сохраните настройки.
                </p>
                {flag("Показывать на главной, в магазине и в меню", s.promote, (promote) => patch({ promote }))}
                <div className="flex gap-3">
                  {number("Минимум изделий", s.min, (min) => patch({ min }))}
                  {number("Максимум (до 8)", s.max, (max) => patch({ max }))}
                </div>
                {translate("Заголовок", s.title, "title")}
                {translate("Краткое описание", s.intro, "intro", true)}
              </div>
              {translate("Состав, уход и условия", s.info, "info", true)}
            </div>
          ) : (
            <div className="sc-catalogue">
              <div className="sc-rail space-y-2">
                <Input
                  aria-label="Поиск по названию или коду"
                  placeholder="Название или код"
                  value={filter}
                  onChange={(e) => search(e.target.value)}
                />
                <Button className="w-full" variant="outline" onClick={add}>
                  <Plus size={16} />
                  Добавить по образцу
                </Button>
                <div className="sc-list sc-picker">
                  {!list.some(matched) && <p className="sc-help">Ничего не найдено</p>}
                  {list.map(
                    (o, n) =>
                      matched(o) && (
                        <button
                          key={o.id}
                          aria-pressed={i === n}
                          onClick={() => index(n)}
                          className="flex w-full items-center gap-2 rounded-md p-2 text-left text-sm aria-pressed:bg-secondary"
                        >
                          {"image" in o && (
                            <img src={studioAsset(o.image)} loading="lazy" className="w-12" alt="" />
                          )}
                          {"color" in o && (
                            <i className="size-5 rounded-full border" style={{ background: String(o.color) }} />
                          )}
                          <span>
                            {o.name.ru} {!o.active ? "· скрыто" : ""}
                          </span>
                        </button>
                      ),
                  )}
                </div>
              </div>
              {row && (
                <div className={hasPreview ? "sc-edit" : ""}>
                  {hasPreview && (
                    <StudioPreview
                      key={tab}
                      s={s}
                      piece={tab === "pieces" ? p : undefined}
                      preset={tab === "presets" ? k : undefined}
                      finish={tab === "finishes" ? s.finishes[i] : undefined}
                      wax={tab === "waxes" ? s.waxes[i] : undefined}
                      onPose={subject ? display : undefined}
                      onImage={subject ? image : undefined}
                    />
                  )}
                  <div key={row.id} className="sc-fields">
                    <div className="sc-box">
                      <h2>{row.name.ru}</h2>
                      <div className="flex flex-wrap items-center gap-2">
                        <code className="mr-auto text-sm">{row.id}</code>
                        <Button aria-label="Выше" variant="outline" disabled={!i} onClick={() => move(-1)}>
                          <ArrowUp />
                        </Button>
                        <Button
                          aria-label="Ниже"
                          variant="outline"
                          disabled={i === list.length - 1}
                          onClick={() => move(1)}
                        >
                          <ArrowDown />
                        </Button>
                        <Button
                          aria-label="Удалить"
                          variant="outline"
                          disabled={list.length === 1 && (tab === "pieces" || tab === "finishes")}
                          onClick={remove}
                        >
                          <Trash2 />
                        </Button>
                      </div>
                      {flag("Показывать", row.active, (active) => patch({ active }))}
                    </div>
                    {tab === "pieces" && <AccessoryFields p={p} s={s} patch={display} />}
                    {subject && <ViewFields subject={subject} patch={display} />}
                    {tab === "pieces" && <PieceOptions p={p} s={s} patch={display} />}
                    <section className="sc-box">
                      {"cents" in row &&
                        number(
                          "Цена или доплата, €",
                          row.cents / 100,
                          (v) => patch({ cents: Math.round(v * 100) }),
                          0.01,
                        )}
                      {"color" in row && (
                        <label>
                          Цвет{" "}
                          <input
                            type="color"
                            value={String(row.color)}
                            onChange={(e) => patch({ color: e.target.value })}
                          />
                        </label>
                      )}
                      {tab === "finishes" && (
                        <div className="flex items-center gap-4">
                          <label>
                            Прожилки{" "}
                            <input
                              type="color"
                              value={s.finishes[i].accent}
                              onChange={(e) => patch({ accent: e.target.value })}
                            />
                          </label>
                          <select
                            aria-label="Тип отделки"
                            value={s.finishes[i].texture}
                            onChange={(e) => patch({ texture: e.target.value })}
                          >
                            {textures.map((v) => (
                              <option key={v} value={v}>
                                {{ plain: "Камень", champagne: "Шампань", silver: "Серебро", gold: "Золото" }[v]}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    </section>
                    {tab === "finishes" && (
                      <FinishFields finish={s.finishes[i]} set={(surface) => patch({ surface })} />
                    )}
                    <details className="sc-fold" open={!subject}>
                      <summary>Название на пяти языках</summary>
                      {translate("Название", row.name, "name")}
                    </details>
                    {subject && (
                      <details className="sc-fold">
                        <summary>Обложка магазина{tab === "pieces" ? " и модель" : ""}</summary>
                        <MediaField shelf="cover" label="Обложка без аксессуаров" src={subject.image} set={image} />
                        {tab === "pieces" && (
                          <MediaField
                            glb
                            label="Модель изделия, GLB"
                            src={p.model}
                            set={(model) => patch({ model })}
                            hint="Размеры в миллиметрах, ось Y вверх."
                          />
                        )}
                      </details>
                    )}
                    {tab === "pieces" && (
                      <>
                        <details className="sc-fold">
                          <summary>Группа, размеры и комплектация</summary>
                          {text("Название коллекции", p.collection || "", (v) =>
                            patch({ collection: v || undefined }),
                          )}
                          <select
                            className="w-full rounded border p-2"
                            aria-label="Группа изделия"
                            value={p.group}
                            onChange={(e) => patch({ group: e.target.value })}
                          >
                            {groups.map((v) => (
                              <option key={v} value={v}>
                                {names[v]}
                              </option>
                            ))}
                          </select>
                          {flag("Только просмотр", p.preview, (preview) => patch({ preview }))}
                          {flag("Свеча с воском", p.candle, (candle) => patch({ candle }))}
                          {p.candle && (
                            <div className="flex gap-2">
                              {number("Радиус воска, мм", p.waxRadius, (waxRadius) => patch({ waxRadius }), 0.1)}
                              {number("Уровень воска, мм", p.waxLevel, (waxLevel) => patch({ waxLevel }), 0.1)}
                            </div>
                          )}
                          {(["finishes", "waxes", "scents", "fits"] as const).map(
                            (key) =>
                              (key === "finishes" ||
                                (key === "fits" && p.seats.length > 0) ||
                                (p.candle && key !== "fits")) && (
                                <details key={key}>
                                  <summary>
                                    {key === "fits"
                                      ? "Совместимость подноса"
                                      : sections[key] + " · без отметок доступны все"}
                                  </summary>
                                  {(key === "fits" ? s.pieces : s[key]).map((o) => (
                                    <div key={o.id}>
                                      {flag(o.name.ru, p[key].includes(o.id), (on) =>
                                        patch({
                                          [key]: on ? [...p[key], o.id] : p[key].filter((id) => id !== o.id),
                                        }),
                                      )}
                                    </div>
                                  ))}
                                </details>
                              ),
                          )}
                          <div className="flex gap-2">
                            {p.size.map((v, n) => (
                              <div key={n}>
                                {number(
                                  ["Ширина", "Глубина", "Высота"][n] + ", мм",
                                  v,
                                  (x) => patch({ size: p.size.map((a, b) => (b === n ? x : a)) }),
                                  0.01,
                                )}
                              </div>
                            ))}
                          </div>
                          <details>
                            <summary>Посадочные места подноса</summary>
                            {number("Высота площадки, мм", p.deck, (deck) => patch({ deck }), 0.1)}
                            {p.seats.map(([x, y], j) => (
                              <div className="flex items-end gap-2" key={j}>
                                {number("X", x, (v) =>
                                  change((d) => {
                                    d.pieces[i].seats[j][0] = v;
                                  }),
                                )}
                                {number("Y", y, (v) =>
                                  change((d) => {
                                    d.pieces[i].seats[j][1] = v;
                                  }),
                                )}
                                <Button onClick={() => patch({ seats: p.seats.filter((_, n) => n !== j) })}>
                                  −
                                </Button>
                              </div>
                            ))}
                            <Button onClick={() => patch({ seats: [...p.seats, [0, 0]] })}>+</Button>
                          </details>
                        </details>
                        {p.preview && <AssemblyFields s={s} p={p} patch={display} />}
                        <details className="sc-fold">
                          <summary>Описание на пяти языках</summary>
                          {translate("Описание", p.detail, "detail", true)}
                        </details>
                      </>
                    )}
                    {tab === "presets" && (
                      <>
                        {k.lines.map((line, j) => {
                          const item = s.pieces.find((o) => o.id === line.piece);
                          return (
                            <div className="flex flex-wrap items-center gap-2 rounded-md bg-muted p-3" key={j}>
                              <select
                                value={line.piece}
                                aria-label={"Изделие " + (j + 1)}
                                onChange={(e) => changePiece(j, e.target.value)}
                              >
                                {!item && <option value={line.piece}>—</option>}
                                {s.pieces
                                  .filter((o) => !o.preview)
                                  .map((o) => (
                                    <option key={o.id} value={o.id}>
                                      {o.name.ru}
                                    </option>
                                  ))}
                              </select>
                              {item &&
                                (["finish", "wax", "scent"] as const).map((field) => {
                                  const key =
                                    field === "finish" ? "finishes" : field === "wax" ? "waxes" : "scents";
                                  return (
                                    (item.candle || field === "finish") && (
                                      <select
                                        key={key}
                                        aria-label={sections[key] + " " + (j + 1)}
                                        value={line[field] || ""}
                                        onChange={(e) => updateLine(j, { ...line, [field]: e.target.value })}
                                      >
                                        <option disabled value="">
                                          —
                                        </option>
                                        {s[key]
                                          .filter((o) => allowed(item[key], o.id))
                                          .map((o) => (
                                            <option key={o.id} value={o.id}>
                                              {o.name.ru}
                                            </option>
                                          ))}
                                      </select>
                                    )
                                  );
                                })}
                              <PresetLocation s={s} lines={k.lines} index={j} set={lines} />
                              <Button
                                variant="outline"
                                aria-label={"Убрать изделие " + (j + 1)}
                                disabled={k.lines.length === 1}
                                onClick={() => lines(withoutLine(k.lines, j))}
                              >
                                −
                              </Button>
                            </div>
                          );
                        })}
                        <Button
                          disabled={k.lines.length >= s.max}
                          onClick={() => lines([...k.lines, { ...k.lines[0], mount: null }])}
                        >
                          Добавить изделие
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </fieldset>
      </UploadStatus.Provider>
    </div>
  );
}
