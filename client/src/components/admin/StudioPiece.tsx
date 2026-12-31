import { allowed, type Piece, type Studio } from "../../../../shared/setStudio";
import { examples, type PieceDisplay, type PropSettings } from "../../../../shared/studioDisplay";
import { exampleFor, exampleLabel, pieceSubtitle, originalExample } from "../shop/atelier";
import { previewFinishes } from "../shop/castFinish";
import { workshopPhotos } from "../shop/workshopPhotos";
import { Choice, ColorField, FineTune, MediaField, Reset, ShortLabels, ThreeWay } from "./StudioFields";

type Props = { p: Piece; s: Studio; patch: (v: PieceDisplay) => void };

export function AccessoryFields({ p, s, patch }: Props) {
  const prop = p.display?.prop || {};
  const role = exampleFor(p);
  const automatic = { ...p, display: undefined };
  const named = { ...p, display: { prop: { kind: prop.kind } } };
  const update = (v: PropSettings) => patch({ prop: { ...prop, ...v } });
  const kinds = examples
    .filter((k) => k !== "wax" || p.candle)
    .map((kind) => {
      const custom = { model: "Своя модель GLB", twin: "Два букета", stem: "Одна ветка", leaf: "Кольца на листе" };
      const label = Object.hasOwn(custom, kind)
        ? custom[kind as keyof typeof custom]
        : exampleLabel({ ...p, display: { prop: { kind } } }, "ru");
      return { kind, label };
    })
    .sort((a, b) => a.label.localeCompare(b.label, "ru"));
  return (
    <details className="sc-fold" open>
      <summary>Аксессуар в 3D</summary>
      <p className="sc-help">Покупатель может убрать пример. Он не добавляется в корзину и на обложку.</p>
      <Choice
        label="Что показать"
        value={prop.kind}
        set={(value) => {
          const kind = value ? (value as PropSettings["kind"]) : undefined;
          // A replacement should not inherit the previous prop's offset, colour or name.
          patch({ prop: { kind, visible: prop.visible, print: prop.print, model: prop.model } });
        }}
      >
        <option value="">
          Авто ·{" "}
          {exampleLabel(automatic, "ru") || (originalExample(automatic) === "lamp" ? "Абажур" : "Без примера")}
        </option>
        <option value="none">Без аксессуара</option>
        {kinds.map(({ kind, label }) => (
          <option key={kind} value={kind}>
            {label}
          </option>
        ))}
      </Choice>
      {role && role !== "lamp" && (
        <>
          <ThreeWay
            label="При открытии"
            inherit={"Общая настройка · " + (s.presentation?.examplesOn === false ? "скрывать" : "показывать")}
            value={prop.visible}
            set={(visible) => update({ visible })}
          />
          {role === "model" && (
            <MediaField
              glb
              label="Модель аксессуара, GLB"
              src={prop.model}
              set={(v) => update({ model: v || undefined })}
              hint="Размеры в миллиметрах, ось Y вверх. Модель получит выбранный цвет."
            />
          )}
          {(role === "card" || role === "ringCard") && (
            <MediaField
              label="Снимок для карточки"
              shelf="print"
              optional
              src={prop.print}
              set={(v) => update({ print: v || undefined })}
              hint="Изображение видно только внутри 3D-примера."
            />
          )}
          {role === "wax" ? (
            <>
              <p className="sc-help">Диаметр и уровень заливки задаются в параметрах свечи.</p>
              {p.waxRadius >= 31 && (
                <ThreeWay label="Звёзды на воске" value={p.display?.stars} set={(stars) => patch({ stars })} />
              )}
            </>
          ) : (
            <>
              <FineTune
                label="Размер аксессуара"
                value={prop.scale}
                min={20}
                max={250}
                set={(scale) => update({ scale })}
              />
              <FineTune
                label="Поворот аксессуара"
                unit="°"
                value={prop.angle}
                min={-180}
                max={180}
                initial={0}
                set={(angle) => update({ angle })}
              />
              {role !== "lid" && (
                <ColorField
                  label="Оттенок аксессуара"
                  fallback="#bd915c"
                  value={prop.color}
                  set={(color) => update({ color })}
                />
              )}
              <details className="sc-labels">
                <summary>Положение в миллиметрах</summary>
                {(
                  [
                    ["x", "Вправо · X"],
                    ["y", "Вверх · Y"],
                    ["z", "Вперёд · Z"],
                  ] as const
                ).map(([field, label]) => (
                  <FineTune
                    key={field}
                    label={label}
                    min={-500}
                    max={500}
                    step={0.1}
                    unit="мм"
                    initial={0}
                    value={prop[field]}
                    set={(v) => update({ [field]: v })}
                  />
                ))}
              </details>
              <Reset
                onClick={() =>
                  update({
                    scale: undefined,
                    angle: undefined,
                    x: undefined,
                    y: undefined,
                    z: undefined,
                    color: undefined,
                  })
                }
              >
                Вернуть размер, положение и цвет
              </Reset>
            </>
          )}
          <ShortLabels
            label="Подпись переключателя"
            value={prop.label}
            set={(label) => update({ label })}
            placeholder={(l) => exampleLabel(named, l)}
          />
        </>
      )}
    </details>
  );
}

export function PieceOptions({ p, s, patch }: Props) {
  const display = p.display || {};
  const finishes = previewFinishes(s, p);
  const photos = workshopPhotos(p);
  type Photo = NonNullable<PieceDisplay["photos"]>[number];
  const savePhotos = (photos: Photo[]) => patch({ photos });
  function move(i: number, step: number) {
    const list = [...photos];
    [list[i], list[i + step]] = [list[i + step], list[i]];
    savePhotos(list);
  }
  return (
    <>
      <details className="sc-fold">
        <summary>Параметры при открытии</summary>
        {(["finish", "wax", "scent"] as const).map((key) => {
          if (key !== "finish" && (!p.candle || (key === "scent" && p.preview))) return null;
          const collection = key === "scent" ? "scents" : "waxes";
          const options =
            key === "finish" ? finishes : s[collection].filter((o) => o.active && allowed(p[collection], o.id));
          return (
            <Choice
              key={key}
              label={{ finish: "Отделка", wax: "Воск", scent: "Аромат" }[key]}
              value={display[key]}
              set={(v) => patch({ [key]: v || undefined })}
            >
              <option value="">Автоматически</option>
              {options.map((o) => (
                <option value={o.id} key={o.id}>
                  {o.name.ru}
                </option>
              ))}
            </Choice>
          );
        })}
        <ShortLabels
          label="Подзаголовок на витрине"
          value={display.subtitle}
          set={(subtitle) => patch({ subtitle })}
          placeholder={(l) => pieceSubtitle({ ...p, display: { ...p.display, subtitle: undefined } }, l)}
        />
      </details>
      <details className="sc-fold">
        <summary>Фото мастерской · {photos.length} из 8</summary>
        <p className="sc-help">
          Под моделью появятся кнопки для просмотра фотографий. Обложка магазина останется прежней.
        </p>
        {photos.map((image, i) => (
          <div key={i} className="sc-box">
            <MediaField
              label={"Фотография " + (i + 1)}
              shelf="photo"
              src={image.src}
              set={(src) => savePhotos(photos.map((o, n) => (n === i ? { ...o, src } : o)))}
            />
            <Choice
              label="Отделка на фото"
              value={image.finish}
              set={(finish) =>
                savePhotos(photos.map((o, n) => (n === i ? { ...o, finish: finish || undefined } : o)))
              }
            >
              <option value="">Не указана</option>
              {finishes.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name.ru}
                </option>
              ))}
            </Choice>
            <div className="sc-tools">
              <button className="sc-btn" disabled={!i} onClick={() => move(i, -1)}>
                Выше
              </button>
              <button className="sc-btn" disabled={i === photos.length - 1} onClick={() => move(i, 1)}>
                Ниже
              </button>
              <button className="sc-link" onClick={() => savePhotos(photos.filter((_, n) => n !== i))}>
                Удалить
              </button>
            </div>
          </div>
        ))}
        <div className="sc-tools">
          <button
            className="sc-btn"
            disabled={photos.length >= 8}
            onClick={() => savePhotos([...photos, { src: "" }])}
          >
            Добавить фото
          </button>
          {display.photos !== undefined && <Reset onClick={() => patch({ photos: undefined })} />}
        </div>
      </details>
    </>
  );
}
