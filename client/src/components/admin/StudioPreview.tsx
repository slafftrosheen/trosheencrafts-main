import { lazy, Suspense, useState, useEffect, useMemo, useRef } from "react";
import { Camera, Scan } from "lucide-react";
import {
  allowed,
  firstLine,
  resolveLine,
  usableSet,
  arrangeSet,
  type Studio,
  type ResolvedLine,
  type Line,
  type Piece,
  type Finish,
} from "../../../../shared/setStudio";
import type { ViewSettings } from "../../../../shared/studioDisplay";
import { exampleAvailable, exampleLabel } from "../shop/atelier";
import { previewFinishes, previewFinishId } from "../shop/castFinish";
import { shadesFor, previewOf, studioAsset } from "../shop/lampPreviews";
import { Choice, Toggle, useStudioUpload } from "./StudioFields";
import "../shop/sets.css";

const Viewer = lazy(() => import("../shop/CandlePreview3D"));
type Preset = Studio["presets"][number];
type CameraView = Required<Pick<ViewSettings, "yaw" | "elevation" | "zoom">>;

function sample(s: Studio, p: Piece, f: Finish, wax?: Studio["waxes"][number]): ResolvedLine {
  const match = firstLine(s, p);
  const w = wax || s.waxes.find((w) => w.id === match.wax);
  return { p, f, w, a: undefined, cents: 0 };
}

type Props = {
  s: Studio;
  piece?: Piece;
  preset?: Preset;
  finish?: Finish;
  wax?: Studio["waxes"][number];
  onImage?: (url: string) => void;
  onPose?: (view: CameraView) => void;
};

export function StudioPreview({ s, piece, preset, finish, wax, onImage, onPose }: Props) {
  const [selected, choose] = useState("");
  const [colour, change] = useState("");
  const [shade, lamp] = useState("");
  const [lit, light] = useState(false);
  const [visible, show] = useState<boolean>();
  const [ready, loaded] = useState(false);
  const [cover, remember] = useState<{ id: string; url: string; previous: string }>();
  const camera = useRef<(() => CameraView) | null>(null);
  const available = s.pieces.filter((o) => !wax || (o.candle && allowed(o.waxes, wax.id)));
  const p =
    piece ||
    available.find((o) => o.id === selected) ||
    available.find((o) => o.id === "76_Plivurs") ||
    available[0];
  const options = useMemo(() => (p ? previewFinishes(s, p) : []), [s, p]);
  const f =
    finish ||
    options.find((o) => o.id === colour) ||
    options.find((o) => o.id === previewFinishId(s, p)) ||
    options[0] ||
    s.finishes[0];
  const shades = shadesFor(p);
  const active = shades.find((o) => o.id === shade) ?? shades.find((o) => o.model === p?.model) ?? shades[0];
  const lighting = s.presentation?.lighting;
  const view = preset ? preset.display : p?.display;
  const defaults = p?.display?.prop?.visible ?? s.presentation?.examplesOn ?? true;
  useEffect(() => {
    show(undefined);
  }, [defaults, p?.id, p?.display?.prop?.kind]);
  useEffect(() => {
    change("");
    lamp("");
    light(false);
  }, [piece?.id, piece?.display?.finish]);
  const next = useMemo(() => {
    let parts: ResolvedLine[] = [],
      lines: Line[] = [];
    if (preset) {
      if (usableSet(s, preset.lines)) {
        lines = arrangeSet(s, preset.lines);
        parts = lines.map((l) => resolveLine(s, l)!);
      }
    } else if (p && f) {
      parts = [sample(s, previewOf(p, active?.id)!, f, wax)];
    }
    const occupied = new Set(lines.map((l) => l.mount?.tray));
    const valid = parts.map(({ p }, i) => exampleAvailable(p, occupied.has(i), !!lines[i]?.mount));
    const styling = parts.map(
      ({ p }, i) => valid[i] && (visible ?? p.display?.prop?.visible ?? s.presentation?.examplesOn ?? true),
    );
    return {
      parts,
      lines,
      styling,
      lit: !preset && !!active && lit,
      lighting,
      view,
      hasExamples: valid.some(Boolean),
      checked: valid.every((value, i) => !value || styling[i]),
    };
  }, [s, p, f, preset, wax, active, visible, lit, lighting, view]);
  const [scene, draw] = useState(next);
  useEffect(() => {
    const delay = window.setTimeout(() => draw(next), 115);
    return () => window.clearTimeout(delay);
  }, [next]);
  const upload = useStudioUpload();
  const subject = piece || preset;
  const canCapture = !!scene.parts.length && ready && scene === next;
  return (
    <section className="sc-preview" aria-label="Предпросмотр 3D">
      <div className="sc-tools sc-caption">
        <strong>Предпросмотр 3D</strong>
        <small>До публикации</small>
      </div>
      {!piece && !preset && p && (
        <Choice
          label="Изделие для примера"
          value={p.id}
          set={(v) => {
            choose(v);
            change("");
            lamp("");
            light(false);
          }}
        >
          {available.map((o) => (
            <option key={o.id} value={o.id}>
              {o.name.ru}
            </option>
          ))}
        </Choice>
      )}
      <div className="ts-stage" style={{ background: scene.view?.backdrop || scene.lighting?.backdrop }}>
        {s.presentation?.seal !== null && (
          <img className="ts-seal" src={s.presentation?.seal || "/brand/trosheen-seal-spruce.svg"} alt="Trosheen" />
        )}
        {scene.parts.length ? (
          <Suspense fallback={<p role="status">Загрузка 3D…</p>}>
            <Viewer
              parts={scene.parts}
              lines={scene.lines}
              styling={scene.styling}
              lighting={scene.lighting}
              viewSettings={scene.view}
              lampOn={scene.lit}
              camera={camera}
              onReady={loaded}
            />
          </Suspense>
        ) : (
          <p>
            {preset
              ? "Проверьте состав подборки, отделку и совместимость изделий."
              : "Нет подходящих изделий для примера."}
          </p>
        )}
      </div>
      {!preset && !finish && !!options.length && (
        <Choice label="Отделка для примера" value={f.id} set={change}>
          {options.map((o) => (
            <option key={o.id} value={o.id}>
              {o.name.ru}
            </option>
          ))}
        </Choice>
      )}
      {next.hasExamples && (
        <Toggle
          label={(preset ? "Аксессуары" : exampleLabel(p, "ru")) + " · только в 3D"}
          value={next.checked}
          set={show}
        />
      )}
      {!subject && !finish && !wax && p && (
        <div className="sc-card-preview">
          <div style={{ backgroundColor: p.display?.backdrop ?? s.presentation?.cardBackdrop }}>
            <img
              alt=""
              src={studioAsset(p.image)}
              style={{ scale: String((s.presentation?.thumbnailScale ?? 100) / 100) }}
            />
          </div>
          <div>
            <small>Карточка магазина</small>
            <p>{p.name.ru}</p>
            {s.presentation?.showDimensions !== false && <small>{p.size.map(Math.round).join(" × ")} мм</small>}
          </div>
        </div>
      )}
      {!preset && active && (
        <>
          <Choice label="Абажур" value={active.id} set={lamp}>
            {shades.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name}
              </option>
            ))}
          </Choice>
          <Toggle label="Включить лампу" value={lit} set={light} />
        </>
      )}
      {subject && onImage && onPose && (
        <>
          <div className="sc-tools">
            <button
              type="button"
              className="sc-btn"
              disabled={!canCapture}
              onClick={() => {
                if (camera.current) onPose(camera.current());
              }}
            >
              <Scan size={16} />
              Применить ракурс
            </button>
            <button
              type="button"
              disabled={!canCapture}
              className="sc-btn"
              onClick={() =>
                void upload(
                  async () => {
                    const { makeCover } = await import("./studioCover");
                    return makeCover(scene.parts, scene.lines, {
                      lighting: scene.lighting,
                      view: camera.current?.() || scene.view,
                    });
                  },
                  false,
                  (url) => {
                    remember({ id: subject.id, url, previous: subject.image });
                    onImage(url);
                  },
                )
              }
            >
              <Camera size={16} />
              Создать обложку
            </button>
          </div>
          {cover && cover.id === subject.id && cover.url === subject.image ? (
            <div className="sc-tools" role="status">
              <img alt="Новая обложка" src={studioAsset(cover.url)} />
              <span>Обложка загружена в R2</span>
              <button
                type="button"
                className="sc-link"
                onClick={() => {
                  onImage(cover.previous);
                  remember(undefined);
                }}
              >
                Вернуть прежнюю
              </button>
            </div>
          ) : (
            <p className="sc-help">
              Ракурс задаёт начальный вид в 3D. Обложка сохранится в R2 с текущего угла без аксессуаров и заменит
              изображение в черновике.
            </p>
          )}
        </>
      )}
    </section>
  );
}
