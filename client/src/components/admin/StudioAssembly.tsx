import type { Piece, Studio, Line } from "../../../../shared/setStudio";
import type { PieceDisplay } from "../../../../shared/studioDisplay";
import { moveLine, trayLayout, withDefaults } from "../../../../shared/trayPlacement";
import { shadesFor } from "../shop/lampPreviews";
import { displayBase, geometryId } from "../shop/displayBases";
import { Choice, MediaField, Reset, Toggle } from "./StudioFields";

type Props = { p: Piece; s: Studio; patch: (v: PieceDisplay) => void };
type Shade = NonNullable<PieceDisplay["shades"]>[number];

function Dimensions({
  values,
  labels,
  set,
}: {
  values: number[];
  labels: string[];
  set: (index: number, v: number) => void;
}) {
  return (
    <div className="sc-dim">
      {values.map((v, i) => (
        <label key={i} className="sc-field">
          {labels[i]}, мм
          <input type="number" step={0.01} value={v} onChange={(e) => set(i, Number(e.target.value))} />
        </label>
      ))}
    </div>
  );
}

export function AssemblyFields({ p, s, patch }: Props) {
  const options = shadesFor(p);
  const base = displayBase(p);
  const pieces = s.pieces.filter((o, i, all) => all.findIndex((item) => geometryId(o) === geometryId(item)) === i);
  const update = (index: number, changes: Partial<Shade>) => {
    patch({ shades: options.map((o, i) => (i === index ? { ...o, ...changes } : o)) });
  };
  return (
    <>
      <details className="sc-fold">
        <summary>Варианты абажура · {options.length}</summary>
        <p className="sc-help">
          Для подсветки у модели должна быть отдельная деталь с именем shade. Код используется в ссылке на
          светильник.
        </p>
        {options.map((shade, i) => (
          <details className="sc-labels" key={i}>
            <summary>{shade.name || "Новый вариант"}</summary>
            <label className="sc-field">
              Название
              <input
                type="text"
                value={shade.name}
                maxLength={65}
                onChange={(e) => update(i, { name: e.target.value })}
              />
            </label>
            <label className="sc-field">
              Код абажура
              <input
                type="text"
                value={shade.id}
                maxLength={70}
                onChange={(e) => update(i, { id: e.target.value })}
              />
            </label>
            <Choice label="Серия" value={shade.style} set={(v) => update(i, { style: v as Shade["style"] })}>
              <option value="classicShade">Классика</option>
              <option value="modernShade">Модерн</option>
            </Choice>
            <Dimensions
              values={shade.size}
              labels={["Ширина", "Глубина", "Высота"]}
              set={(j, v) => {
                const size: Piece["size"] = [...shade.size];
                size[j] = v;
                update(i, { size });
              }}
            />
            <MediaField glb label="Светильник в сборе" src={shade.model} set={(model) => update(i, { model })} />
            <MediaField shelf="shade" label="Обложка варианта" src={shade.image} set={(image) => update(i, { image })} />
            <MediaField
              label="Фото с подсветкой"
              shelf="lit"
              optional
              src={shade.litImage}
              set={(v) => update(i, { litImage: v || undefined })}
            />
            <button
              type="button"
              className="sc-link"
              onClick={() => patch({ shades: options.filter((_, n) => n !== i) })}
            >
              Удалить вариант
            </button>
          </details>
        ))}
        <div className="sc-tools">
          <button
            className="sc-btn"
            disabled={options.length >= 12}
            type="button"
            onClick={() =>
              patch({
                shades: [
                  ...options,
                  {
                    id: "shade-" + Date.now(),
                    name: "Новый абажур",
                    style: "classicShade",
                    model: p.model,
                    image: p.image,
                    size: p.size,
                  },
                ],
              })
            }
          >
            Добавить вариант
          </button>
          {p.display?.shades && <Reset onClick={() => patch({ shades: undefined })} />}
        </div>
      </details>
      <details className="sc-fold">
        <summary>Основание со сменной вставкой</summary>
        <p className="sc-help">Только для примерки. Добавляйте вставки, которые подходят к модели по размерам.</p>
        <Toggle
          label="Разрешить примерку"
          value={!!base}
          set={(v) => patch({ base: v ? { at: [0, 0, p.deck], choices: [] } : null })}
        />
        {base && (
          <>
            <Dimensions
              values={base.at}
              labels={["X", "Y", "Высота"]}
              set={(j, v) => {
                const at: Piece["size"] = [...base.at];
                at[j] = v;
                patch({ base: { ...base, at } });
              }}
            />
            <Choice
              label="Установленная вставка"
              value={base.supplied}
              set={(v) => patch({ base: { ...base, supplied: v || undefined } })}
            >
              <option value="">Нет</option>
              {pieces.map((item) => (
                <option value={geometryId(item)} key={item.id}>
                  {item.name.ru}
                </option>
              ))}
            </Choice>
            <div className="sc-list" role="group" aria-label="Подходящие вставки">
              {pieces.map((item) => {
                const id = geometryId(item);
                return (
                  <Toggle
                    key={item.id}
                    label={item.name.ru}
                    value={base.choices.includes(id)}
                    set={(v) =>
                      patch({
                        base: {
                          ...base,
                          choices: v ? [...base.choices, id] : base.choices.filter((o) => o !== id),
                        },
                      })
                    }
                  />
                );
              })}
            </div>
          </>
        )}
        {p.display?.base !== undefined && <Reset onClick={() => patch({ base: undefined })} />}
      </details>
    </>
  );
}

export function PresetLocation({
  s,
  lines,
  index,
  set,
}: {
  s: Studio;
  lines: Line[];
  index: number;
  set: (v: Line[]) => void;
}) {
  const list = lines.map((l) => s.pieces.find((o) => o.id === l.piece));
  if (list.some((o) => !o) || list[index]?.group === "tray") return null;
  const pieces = list as Piece[];
  const resolved = withDefaults(pieces, lines);
  const at = resolved[index].mount;
  const choices = pieces.flatMap((p, tray) =>
    trayLayout(p)
      ? p.seats.flatMap((_, seat) => {
          const next = moveLine(pieces, resolved, index, { tray, seat });
          return next ? [{ key: tray + "/" + seat, label: p.name.ru + " · " + (seat + 1), next }] : [];
        })
      : [],
  );
  if (!at && !choices.length) return null;
  return (
    <Choice
      label="Положение"
      value={at ? at.tray + "/" + at.seat : ""}
      set={(key) =>
        set(
          choices.find((o) => o.key === key)?.next ??
            resolved.map((l, i) => (i === index ? { ...l, mount: null } : l)),
        )
      }
    >
      <option value="">Рядом с подносом</option>
      {choices.map((o) => (
        <option value={o.key} key={o.key}>
          {o.label}
        </option>
      ))}
    </Choice>
  );
}
