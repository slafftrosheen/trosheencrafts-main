import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/apiClient";
import { toast } from "sonner";
import {
  languages,
  studioSchema,
  groups,
  textures,
  firstLine,
  resolveLine,
  allowed,
  type Studio,
  type Language,
  type Line,
} from "../../../../shared/setStudio";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowUp, ArrowDown, Plus, Trash2 } from "lucide-react";

const sections = {
  settings: "Витрина",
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
  });
  if (!data) return <p>{isError ? "Не удалось открыть каталог" : "Загрузка…"}</p>;
  return <Editor source={data} />;
}
function Editor({ source }: { source: Studio }) {
  const [s, set] = useState(source),
    [tab, choose] = useState<keyof typeof sections>("settings"),
    [i, index] = useState(0),
    [filter, search] = useState("");
  const qc = useQueryClient();
  const save = useMutation({
    mutationFn: (value: Studio) => apiClient.put<Studio>(path, value),
    onSuccess: (value) => {
      set(value);
      qc.setQueryData(["adminStudio"], value);
      qc.invalidateQueries({ queryKey: ["setStudio"] });
      qc.invalidateQueries({ queryKey: ["products"] });
      toast.success("Изменения опубликованы");
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const list = tab === "settings" ? [] : s[tab],
    row = list[i];
  const change = (fn: (d: Studio) => void) => {
    const d = structuredClone(s);
    fn(d);
    set(d);
  };
  function patch(data: object) {
    change((d) => {
      if (tab === "settings") Object.assign(d, data);
      else Object.assign(d[tab][i], data);
    });
  }
  const [uploading, setUploading] = useState(false);
  function media(field: "model" | "image") {
    const model = field === "model";
    return (
      <label className="block rounded border border-dashed p-3 text-sm">
        {uploading ? "Загрузка…" : model ? "Загрузить модель GLB · R2" : "Загрузить изображение · R2"}
        <input
          className="mt-1 block w-full"
          type="file"
          accept={model ? ".glb" : "image/jpeg,image/webp,image/png"}
          onChange={async (event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (!file) return;
            setUploading(true);
            try {
              const uploaded = await apiClient.uploadFile(model ? "/upload/gallery" : "/upload/image", file);
              patch({ [field]: uploaded.url });
            } catch (e) {
              toast.error(e instanceof Error ? e.message : "Не удалось загрузить файл");
            } finally {
              setUploading(false);
            }
          }}
        />
      </label>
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
    if (tab === "settings") return;
    const base = structuredClone(row || list[0] || source[tab][0]);
    if (!base) return;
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
    if (tab === "settings") return;
    change((d) => {
      const a = d[tab];
      [a[i], a[i + step]] = [a[i + step], a[i]];
    });
    index(i + step);
  }
  function remove() {
    if (!row || tab === "settings" || !confirm("Удалить " + row.name.ru + "?")) return;
    change((d) => {
      d[tab].splice(i, 1);
    });
    index(Math.max(0, i - 1));
  }
  const result = studioSchema.safeParse(s);
  const p = s.pieces[i],
    k = s.presets[i];
  function lines(arr: Line[]) {
    patch({ lines: arr });
  }
  function updateLine(j: number, line: Line) {
    lines(k.lines.map((l, n) => (n === j ? line : l)));
  }
  const invalid = s.presets.filter(
    (k) =>
      k.active &&
      (k.lines.length < s.min || k.lines.length > s.max || k.lines.some((l) => !resolveLine(s, l))),
  );
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Trosheen · Конструктор наборов</h1>
          <p className="text-sm text-muted-foreground">
            Версия {s.revision} · Заказы без онлайн-оплаты.{" "}
            {s.revision === 0 && "Проверьте стартовые цены, воск и ароматы."}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <a href="/constructor" target="_blank" rel="noreferrer">
              Открыть витрину ↗
            </a>
          </Button>
          <Button onClick={() => save.mutate(s)} disabled={!result.success || save.isPending || uploading}>
            {save.isPending ? "Сохранение…" : "Опубликовать"}
          </Button>
        </div>
      </div>
      {!result.success && (
        <p role="alert" className="text-red-700">
          {result.error.issues
            .slice(0, 4)
            .map((e) => e.path.join(".") + " " + e.message)
            .join(" · ")}
        </p>
      )}
      {!!invalid.length && (
        <p role="status">
          Недоступные подборки автоматически скрыты — {invalid.map((a) => a.name.ru).join(", ")}
        </p>
      )}
      <fieldset disabled={save.isPending || uploading} className="space-y-5">
        <div className="flex flex-wrap gap-2">
          {(Object.keys(sections) as (keyof typeof sections)[]).map((key) => (
            <Button
              key={key}
              variant={tab === key ? "default" : "outline"}
              onClick={() => {
                choose(key);
                index(0);
                search("");
              }}
            >
              {sections[key]} {key !== "settings" && s[key].length}
            </Button>
          ))}
        </div>
        {tab === "settings" ? (
          <div className="grid gap-6 rounded-xl border bg-card p-5 xl:grid-cols-2">
            <div className="space-y-4">
              {flag("Конструктор открыт", s.enabled, (enabled) => patch({ enabled }))}
              {flag("Временно установить все цены в магазине на €0.00", !!s.zeroPrices, (zeroPrices) => patch({ zeroPrices }))}
              <p className="text-sm text-muted-foreground">
                Заявки будут поступать с нулевой суммой. Чтобы вернуть исходные цены и доплаты,
                снимите галочку и сохраните настройки.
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
          <div className="grid items-start gap-5 lg:grid-cols-[270px_minmax(0,1fr)]">
            <div className="space-y-2">
              <Input
                placeholder="Поиск по названию или коду"
                value={filter}
                onChange={(e) => search(e.target.value)}
              />
              <Button className="w-full" variant="outline" onClick={add}>
                <Plus size={16} />
                Добавить по образцу
              </Button>
              <div className="max-h-64 overflow-auto lg:max-h-[65vh]">
                {list.map(
                  (o, n) =>
                    (o.name.ru + o.id).toLowerCase().includes(filter.toLowerCase()) && (
                      <button
                        key={o.id}
                        aria-pressed={i === n}
                        onClick={() => index(n)}
                        className="flex w-full items-center gap-2 rounded-md p-2 text-left text-sm aria-pressed:bg-secondary"
                      >
                        {"image" in o && <img src={o.image} className="w-12" alt="" />}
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
              <div className="space-y-4 rounded-xl border bg-card p-5">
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
                    disabled={list.length === 1}
                    onClick={remove}
                  >
                    <Trash2 />
                  </Button>
                </div>
                {flag("Показывать", row.active, (active) => patch({ active }))}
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
                      value={s.finishes[i].texture}
                      onChange={(e) => patch({ texture: e.target.value })}
                    >
                      {textures.map((v) => (
                        <option key={v}>{v}</option>
                      ))}
                    </select>
                  </div>
                )}
                {translate("Название", row.name, "name")}
                {"image" in row && (
                  <>
                    <img className="max-h-40 rounded-md" src={row.image} alt="" />
                    {media("image")}
                    {text("Изображение · /sets/ или R2", row.image, (image) => patch({ image }))}
                  </>
                )}
                {tab === "pieces" && (
                  <>
                    {media("model")}
                    {text("3D · путь к GLB", p.model, (model) => patch({ model }))}
                    <select
                      className="w-full rounded border p-2"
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
                    {translate("Описание", p.detail, "detail", true)}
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
                            onChange={(e) =>
                              updateLine(
                                j,
                                firstLine(
                                  s,
                                  s.pieces.find((o) => o.id === e.target.value)!,
                                ),
                              )
                            }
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
                          <Button
                            variant="outline"
                            disabled={k.lines.length === 1}
                            onClick={() => lines(k.lines.filter((_, n) => n !== j))}
                          >
                            −
                          </Button>
                        </div>
                      );
                    })}
                    <Button
                      disabled={k.lines.length >= s.max}
                      onClick={() => lines([...k.lines, k.lines[0]])}
                    >
                      Добавить изделие
                    </Button>
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </fieldset>
    </div>
  );
}
