import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Check, X } from "lucide-react";
import type { Studio } from "../../../../shared/setStudio";
import { originalCasts } from "../shop/atelier";
import { featuredPieces, featuredSets, smallThumbnail } from "../shop/catalogueImages";
import { studioAsset } from "../shop/lampPreviews";
import lamps from "../shop/lampViews.json";
import { workshopPhotographs } from "../shop/workshopPhotos";

export type LibraryShelf = "model" | "cover" | "shade" | "lit" | "photo" | "editorial" | "print" | "texture";
type Asset = { name: string; url: string; image: string };

// The public catalogue can change. Restore files by the studio's original paths,
// including renamed pieces, rather than by a previously published media URL.
export function studioFiles(shelf: LibraryShelf, studio?: Studio): Asset[] {
  const names = new Map([...(studio?.pieces ?? []), ...(studio?.presets ?? [])].map((p) => [p.id, p.name.ru]));
  const name = (id: string) => names.get(id) || id.replaceAll("_", " ");
  const files: Asset[] = [];
  function add(name: string, url: string, image = url) {
    files.push({ name, url, image });
  }
  if (shelf === "model" || shelf === "cover") {
    for (const { id, stem } of originalCasts()) {
      if (!Object.hasOwn(lamps, id)) add(name(id), stem + (shelf === "model" ? ".glb" : ".webp"), stem + ".webp");
    }
    if (shelf === "cover") {
      for (const id of ["raksti", "valentine", "daugavpils", "orbita", "bloom", "dusk", "river"]) {
        add("Набор · " + name(id), "/sets/" + id + ".webp");
      }
    }
  }
  if (["model", "cover", "shade", "lit"].includes(shelf)) {
    for (const [id, variants] of Object.entries(lamps)) {
      for (const variant of variants) {
        const image = shelf === "lit" ? variant.image.replace(".webp", "_lit.webp") : variant.image;
        add(name(id) + " · " + variant.name, shelf === "model" ? variant.model : image, image);
      }
    }
  }
  if (shelf === "photo") {
    const finishes: Record<string, string> = { ivory: "молочный", graphite: "графит", bronze: "бронза" };
    for (const [id, list] of Object.entries(workshopPhotographs)) {
      for (const { src, finish } of list) {
        const tone = src.split("-").pop()!.split(".")[0];
        add(name(id) + " · " + (finishes[tone] || finish), src);
      }
    }
  }
  if (shelf === "photo" || shelf === "editorial") {
    for (const id of [...featuredPieces, ...featuredSets, "care"]) {
      add(id === "care" ? "Уход" : name(id), "/editorial/" + id + ".webp", "/editorial/" + id + "-sm.webp");
    }
  }
  if (shelf === "print") {
    add("Лес", "/atelier/card-forest.webp");
    add("Река", "/atelier/card-river.webp");
    add("Море", "/atelier/card-sea.webp");
  }
  if (shelf === "texture") {
    add("Мелкое зерно", "/sets/grain.png");
    add("Золото", "/sets/gold.png");
    add("Серебро", "/sets/silver.png");
    add("Шампань", "/sets/champagne.png");
    add("Камень", "/sets/mineral.webp");
    add("Образец", "/sets/swatch.webp");
  }
  return files;
}

const normalize = (v: string) => v.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replaceAll("_", " ");

export function StudioLibrary({ shelf, label, current, set, close }: {
  shelf: LibraryShelf;
  label: string;
  current?: string;
  set: (url: string) => void;
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, search] = useState("");
  const studio = useQueryClient().getQueryData<Studio>(["adminStudio"]);
  const all = studioFiles(shelf, studio);
  const files = all.filter((o) => normalize(o.name + " " + o.url).includes(normalize(query.trim())))
    .sort((a, b) => Number(b.url === current) - Number(a.url === current));
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  return (
    <dialog className="sc-library" ref={dialog} onClose={close} aria-label={label}>
      <header>
        <h3>{label}</h3>
        <button type="button" className="sc-btn" aria-label="Закрыть" onClick={() => dialog.current?.close()}>
          <X size={18} />
        </button>
      </header>
      {all.length > 8 && (
        <label className="sc-field">
          <input type="search" aria-label="Поиск по каталогу" placeholder="Название или код"
            value={query} onChange={(e) => search(e.target.value)} />
        </label>
      )}
      <div className="sc-stock">
        {files.map(({ name, url, image }) => (
          <button type="button" key={url} aria-pressed={current === url} title={url} onClick={() => {
            if (url !== current) set(url);
            dialog.current?.close();
          }}>
            <img src={studioAsset((import.meta.env.PROD && smallThumbnail(image)) || image)} alt=""
              loading="lazy" decoding="async" />
            <span>{name}</span>
            {current === url && <Check size={18} />}
          </button>
        ))}
        {!files.length && <p className="sc-help">Нет совпадений</p>}
      </div>
    </dialog>
  );
}
