import { useState, createContext, useContext, type ReactNode } from "react";
import { toast } from "sonner";
import { Upload, LibraryBig, RotateCcw, Images } from "lucide-react";
import { apiClient } from "@/lib/apiClient";
import { R2MediaPicker } from "./R2MediaPicker";
import { languages, type Language } from "../../../../shared/setStudio";
import { studioAsset } from "../shop/lampPreviews";
import { StudioLibrary, type LibraryShelf } from "./StudioLibrary";

export const UploadStatus = createContext<(working: boolean) => void>(() => {});

export function useStudioUpload() {
  const setBusy = useContext(UploadStatus);
  return async (getFile: () => Promise<File>, glb: boolean, apply: (url: string) => void) => {
    setBusy(true);
    try {
      const file = await getFile();
      const { url } = await apiClient.uploadFile(glb ? "/upload/gallery" : "/upload/image", file);
      apply(url);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Не удалось загрузить файл");
    } finally {
      setBusy(false);
    }
  };
}

export function MediaField({
  label,
  src,
  set,
  glb = false,
  shelf = glb ? "model" : undefined,
  hint,
  fallback,
  optional = false,
}: {
  label: string;
  src?: string;
  set: (url: string) => void;
  glb?: boolean;
  shelf?: LibraryShelf;
  optional?: boolean;
  hint?: string;
  fallback?: string;
}) {
  const [open, show] = useState(false);
  const [picked, browse] = useState(false);
  const upload = useStudioUpload();
  const url = src || fallback;
  return (
    <div className="sc-media">
      <label className="sc-field">
        {label}
        <input
          type="text"
          value={src ?? ""}
          placeholder={fallback || (glb ? "/sets/…glb" : "/sets/…webp")}
          onChange={(e) => set(e.target.value.trim())}
          spellCheck={false}
        />
      </label>
      <div className="sc-tools">
        {!glb && url && /\.(?:png|webp|jpe?g)$/i.test(url) && <img alt="" src={studioAsset(url)} loading="lazy" />}
        {shelf && (
          <button type="button" className="sc-btn" aria-haspopup="dialog" onClick={() => browse(true)}>
            <Images size={16} />
            Из каталога
          </button>
        )}
        <button type="button" className="sc-btn" onClick={() => show(true)}>
          <LibraryBig size={16} />
          Из R2
        </button>
        <label className="sc-btn sc-upload">
          <Upload size={15} />
          Загрузить
          <input
            type="file"
            aria-label={"Загрузить · " + label}
            accept={glb ? ".glb" : "image/jpeg,image/webp,image/png"}
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void upload(async () => file, glb, set);
            }}
          />
        </label>
        {optional && src && (
          <button className="sc-link" type="button" onClick={() => set("")}>
            Очистить
          </button>
        )}
      </div>
      {hint && <p className="sc-help">{hint}</p>}
      {shelf && picked && (
        <StudioLibrary shelf={shelf} label={label} current={url} set={set} close={() => browse(false)} />
      )}
      {open && (
        <R2MediaPicker
          open
          onOpenChange={show}
          kind={glb ? "3d" : "image"}
          onSelect={(url) => {
            if (!(glb ? /\.glb$/i : /\.(webp|jpe?g|png)$/i).test(url)) {
              toast.error(glb ? "Нужна модель GLB" : "Поддерживаются WebP, JPEG и PNG");
              return;
            }
            set(url);
          }}
        />
      )}
    </div>
  );
}

export function Reset({ onClick, children = "Сбросить" }: { onClick: () => void; children?: ReactNode }) {
  return (
    <button className="sc-link" type="button" onClick={onClick}>
      <RotateCcw size={14} />
      {children}
    </button>
  );
}

export function FineTune({
  label,
  value,
  set,
  min,
  max,
  initial = 100,
  step = 1,
  unit = "%",
}: {
  label: string;
  value?: number;
  initial?: number;
  step?: number;
  unit?: string;
  min: number;
  max: number;
  set: (value: number | undefined) => void;
}) {
  const [draft, type] = useState<string>();
  const number = value ?? initial;
  const inputLabel = label + (unit ? ", " + unit : "");
  return (
    <div className="sc-fine">
      <label>
        <span>
          {label}
          {unit && <small> · {unit}</small>}
        </span>
        <input
          type="number"
          step={step}
          min={min}
          max={max}
          aria-label={inputLabel}
          value={draft ?? number}
          onChange={(e) => {
            type(e.target.value);
            const n = e.target.valueAsNumber;
            if (n >= min && n <= max) set(n);
          }}
          onBlur={(e) => {
            const n = e.target.valueAsNumber;
            if (Number.isFinite(n)) {
              if (n < min || n > max) set(Math.min(max, Math.max(min, n)));
            } else set(undefined);
            type(undefined);
          }}
        />
      </label>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={number}
        aria-label={"Регулятор · " + inputLabel}
        onChange={(e) => set(e.target.valueAsNumber)}
      />
    </div>
  );
}

export function ColorField({
  label,
  value,
  set,
  fallback = "#e7dfd1",
  optional = true,
}: {
  label: string;
  value?: string;
  fallback?: string;
  set: (value: string | undefined) => void;
  optional?: boolean;
}) {
  return (
    <div className="sc-tools">
      <label className="sc-color">
        <input type="color" value={value || fallback} onChange={(e) => set(e.target.value)} />
        {label}
      </label>
      <small>{value || (optional ? "Авто" : fallback)}</small>
      {optional && value && <Reset onClick={() => set(undefined)} />}
    </div>
  );
}

export function Toggle({ label, value, set }: { label: string; value: boolean; set: (v: boolean) => void }) {
  return (
    <label className="sc-toggle">
      <input type="checkbox" checked={value} onChange={(e) => set(e.target.checked)} />
      {label}
    </label>
  );
}

export function Choice({
  label,
  value,
  set,
  children,
}: {
  label: string;
  value?: string;
  set: (v: string) => void;
  children: ReactNode;
}) {
  return (
    <label className="sc-field">
      {label}
      <select aria-label={label} value={value ?? ""} onChange={(e) => set(e.target.value)}>
        {children}
      </select>
    </label>
  );
}

export function ThreeWay({
  label,
  value,
  set,
  inherit = "Автоматически",
}: {
  label: string;
  value?: boolean;
  set: (v?: boolean) => void;
  inherit?: string;
}) {
  return (
    <Choice label={label} value={value?.toString()} set={(v) => set(v ? v === "true" : undefined)}>
      <option value="">{inherit}</option>
      <option value="true">Показывать</option>
      <option value="false">Скрывать</option>
    </Choice>
  );
}

type Translated = Partial<Record<Language, string>>;
export function ShortLabels({
  label,
  value = {},
  set,
  placeholder,
}: {
  label: string;
  value?: Translated;
  set: (v: Translated) => void;
  placeholder?: (l: Language) => string;
}) {
  return (
    <details className="sc-labels">
      <summary>{label}</summary>
      {languages.map((l) => (
        <label key={l}>
          {l.toUpperCase()}
          <input
            type="text"
            value={value[l] || ""}
            aria-label={label + " · " + l}
            maxLength={100}
            onChange={(e) => set({ ...value, [l]: e.target.value || undefined })}
            placeholder={placeholder?.(l) || "По умолчанию"}
          />
        </label>
      ))}
    </details>
  );
}
