import type { Finish, Studio } from "../../../../shared/setStudio";
import type { ViewSettings, Lighting } from "../../../../shared/studioDisplay";
import type { Subject } from "../shop/atelier";
import { antiqueBronze, graphite } from "../shop/castFinish";
import { editorialPhotoOf } from "../shop/catalogueImages";
import { Choice, ColorField, FineTune, MediaField, Reset, ShortLabels, Toggle } from "./StudioFields";

type Presentation = NonNullable<Studio["presentation"]>;
type Surface = NonNullable<Finish["surface"]>;

export function PresentationFields({ s, update }: { s: Studio; update: (value: Presentation) => void }) {
  const values = s.presentation || {};
  const lighting = values.lighting || {};
  const patch = (change: Presentation) => update({ ...values, ...change });
  const light = (change: Lighting) => patch({ lighting: { ...lighting, ...change } });
  const collections = Array.from(new Set(s.pieces.flatMap((p) => (p.collection ? [p.collection] : []))));
  return (
    <>
      <div className="sc-box">
        <h2>Студийный свет</h2>
        <p className="sc-help">
          Для всех 3D-просмотров. Сохранённые обложки меняются отдельно на вкладке изделия или подборки.
        </p>
        {(
          [
            ["key", "Основной свет", 0, 200],
            ["fill", "Заполняющий свет", 0, 200],
            ["rim", "Контровой свет", 0, 200],
            ["softness", "Мягкость теней", 20, 180],
            ["exposure", "Экспозиция", 45, 155],
            ["grain", "Фактура камня", 0, 200],
          ] as const
        ).map(([field, label, min, max]) => (
          <FineTune
            key={field}
            label={label}
            min={min}
            max={max}
            value={lighting[field]}
            set={(v) => light({ [field]: v })}
          />
        ))}
        <ColorField label="Фон 3D" value={lighting.backdrop} set={(backdrop) => light({ backdrop })} />
        <Reset onClick={() => patch({ lighting: undefined })}>Вернуть студийный свет и фон</Reset>
      </div>
      <div className="sc-box">
        <h2>Показ изделий</h2>
        <Toggle
          label="Показывать аксессуары при открытии 3D"
          value={values.examplesOn ?? true}
          set={(examplesOn) => patch({ examplesOn })}
        />
        <Toggle
          label="Использовать порядок из каталога"
          value={!!values.catalogueOrder}
          set={(catalogueOrder) => patch({ catalogueOrder })}
        />
        <p className="sc-help">
          Изделия с указанным приоритетом идут первыми. Для остальных можно сохранить подборку студии или
          использовать порядок вкладки «Изделия».
        </p>
        <Toggle
          label="Показывать размеры на карточках магазина"
          value={values.showDimensions ?? true}
          set={(showDimensions) => patch({ showDimensions })}
        />
        <FineTune
          label="Размер изделий на обложках"
          min={65}
          max={110}
          value={values.thumbnailScale}
          set={(thumbnailScale) => patch({ thumbnailScale })}
        />
        <ColorField
          label="Фон карточек магазина"
          value={values.cardBackdrop}
          set={(cardBackdrop) => patch({ cardBackdrop })}
        />
        <Reset
          onClick={() => patch({ thumbnailScale: undefined, showDimensions: undefined, cardBackdrop: undefined })}
        >
          Вернуть стандартный вид карточек
        </Reset>
        <Choice
          label="Коллекция на главной"
          value={values.featuredCollection}
          set={(v) => patch({ featuredCollection: v || undefined })}
        >
          <option value="">По умолчанию · Veidoli</option>
          {collections.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </Choice>
        <p className="sc-help">На главную попадают изделия с отдельным студийным фото.</p>
        <div className="sc-tools">
          <a className="sc-link" href="/admin/content?q=v4.studio." target="_blank" rel="noreferrer">
            Тексты конструктора ↗
          </a>
          <a className="sc-link" href="/admin/content?q=v4.shop." target="_blank" rel="noreferrer">
            Тексты магазина ↗
          </a>
          <a className="sc-link" href="/admin/homepage-media" target="_blank" rel="noreferrer">
            Фото сайта ↗
          </a>
        </div>
      </div>
      <details className="sc-fold">
        <summary>Знак студии на 3D-просмотре</summary>
        <Toggle
          label="Показывать знак"
          value={values.seal !== null}
          set={(v) => patch({ seal: v ? undefined : null })}
        />
        {values.seal !== null && (
          <MediaField
            label="Знак на прозрачном фоне"
            optional
            src={values.seal}
            hint="Оставьте поле пустым, чтобы использовать знак Trosheen."
            set={(v) => patch({ seal: v || undefined })}
          />
        )}
      </details>
      <details className="sc-fold">
        <summary>Образцы бронзы и графита</summary>
        <p className="sc-help">
          Специальные покрытия в 3D-примерах свечей Plīvurs и Skāviens. Они не влияют на заказ.
        </p>
        {(["bronze", "graphite"] as const).map((key) => {
          const original = key === "bronze" ? antiqueBronze : graphite;
          const config = values[key];
          const data = config || { color: original.color, accent: original.accent };
          const apply = (entry: Presentation["bronze"]) => patch({ [key]: entry });
          return (
            <div key={key} className="sc-box">
              <Toggle label={original.name.ru} value={config !== null} set={(v) => apply(v ? undefined : null)} />
              {config !== null && (
                <>
                  <ColorField
                    label="Основа"
                    value={data.color}
                    optional={false}
                    set={(color) => apply({ ...data, color: color! })}
                  />
                  <ColorField
                    label="Блики"
                    value={data.accent}
                    optional={false}
                    set={(accent) => apply({ ...data, accent: accent! })}
                  />
                  <ShortLabels
                    label="Название образца"
                    value={config?.name}
                    placeholder={(l) => original.name[l]}
                    set={(name) => apply({ ...data, name })}
                  />
                  <Reset onClick={() => apply(undefined)} />
                </>
              )}
            </div>
          );
        })}
      </details>
    </>
  );
}

export function FinishFields({ finish, set }: { finish: Finish; set: (v?: Surface) => void }) {
  const surface = finish.surface || {};
  const patch = (v: Surface) => set({ ...surface, ...v });
  return (
    <section className="sc-box">
      <h2>Поверхность в 3D</h2>
      <FineTune
        label="Шероховатость"
        min={0.12}
        max={1}
        step={0.005}
        unit=""
        initial={finish.texture === "plain" ? 0.625 : 0.46}
        value={surface.roughness}
        set={(roughness) => patch({ roughness })}
      />
      <FineTune
        label="Металлический блеск"
        min={0}
        max={1}
        step={0.01}
        unit=""
        initial={0}
        value={surface.metalness}
        set={(metalness) => patch({ metalness })}
      />
      <FineTune label="Фактура камня" min={0} max={200} value={surface.grain} set={(grain) => patch({ grain })} />
      <FineTune
        label="Масштаб рисунка"
        min={25}
        max={400}
        value={surface.textureScale}
        set={(textureScale) => patch({ textureScale })}
      />
      <MediaField
        label="Карта рисунка"
        shelf="texture"
        optional
        src={surface.pattern}
        set={(v) => patch({ pattern: v || undefined })}
        hint="Бесшовное изображение. Светлые участки усиливают прожилки или осветляют однотонный камень."
      />
      <MediaField
        label="Образец на кнопке выбора цвета"
        shelf="texture"
        optional
        src={surface.swatch}
        set={(v) => patch({ swatch: v || undefined })}
        hint="Загрузите квадратное фото отделки или оставьте поле пустым для автоматического образца."
      />
      <Reset onClick={() => set()}>Вернуть стандартную поверхность</Reset>
    </section>
  );
}

export function ViewFields({ subject, patch }: { subject: Subject; patch: (v: ViewSettings) => void }) {
  const data = subject.display || {};
  const fallback = editorialPhotoOf({ ...subject, display: { ...subject.display, editorial: undefined } });
  return (
    <>
      <details className="sc-fold">
        <summary>Ракурс и фон</summary>
        <p className="sc-help">
          Пока ракурс не задан, камера выбирает угол по форме изделия. Его можно сохранить из окна 3D.
        </p>
        <FineTune
          label="Поворот"
          unit="°"
          min={-180}
          max={180}
          initial={0}
          value={data.yaw}
          set={(yaw) => patch({ yaw })}
        />
        <FineTune
          label="Угол сверху"
          unit="°"
          min={5}
          max={89}
          initial={32}
          value={data.elevation}
          set={(elevation) => patch({ elevation })}
        />
        <FineTune label="Приближение" min={65} max={180} value={data.zoom} set={(zoom) => patch({ zoom })} />
        <ColorField label="Фон карточки и 3D" value={data.backdrop} set={(backdrop) => patch({ backdrop })} />
        <Reset
          onClick={() => patch({ yaw: undefined, elevation: undefined, zoom: undefined, backdrop: undefined })}
        >
          Автоматический ракурс и фон
        </Reset>
      </details>
      <details className="sc-fold">
        <summary>Порядок и фото на главной</summary>
        <label className="sc-field">
          Приоритет показа
          <input
            type="number"
            min={1}
            max={999}
            placeholder="Автоматически"
            value={data.rank ?? ""}
            onChange={(e) => patch({ rank: e.target.value ? Number(e.target.value) : undefined })}
          />
        </label>
        <p className="sc-help">1 — в начале списка. Оставьте поле пустым для обычной сортировки.</p>
        <MediaField
          label="Студийное фото на главной"
          shelf="editorial"
          src={data.editorial || ""}
          fallback={data.editorial !== null && fallback ? fallback + ".webp" : undefined}
          set={(v) => patch({ editorial: v || undefined })}
          hint="Используйте кадр без аксессуаров. В магазине останется обложка изделия."
        />
        <div className="sc-tools">
          {data.editorial !== null ? (
            <button className="sc-btn" type="button" onClick={() => patch({ editorial: null })}>
              Скрыть фото
            </button>
          ) : (
            <span>Фото скрыто</span>
          )}
          {data.editorial !== undefined && <Reset onClick={() => patch({ editorial: undefined })} />}
        </div>
      </details>
    </>
  );
}
