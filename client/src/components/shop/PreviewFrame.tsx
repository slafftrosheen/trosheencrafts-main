import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Maximize2, X } from "lucide-react";
import { useSetText } from "@/lib/setCopy";

// The same WebGL canvas and controls stay mounted when the preview grows.
// This preserves the viewing angle and avoids a second GL context on phones.
export function PreviewFrame({ children, name }: { children: ReactNode; name: string }) {
  const t = useSetText();
  const slot = useRef<HTMLDivElement>(null);
  const modal = useRef<HTMLDialogElement>(null);
  const expanded = useRef<HTMLDivElement>(null);
  const [canvas] = useState(() => document.createElement("div"));
  useLayoutEffect(() => {
    slot.current!.appendChild(canvas);
    return () => {
      canvas.remove();
    };
  }, [canvas]);
  function enlarge() {
    const frame = slot.current!;
    frame.style.height = frame.offsetHeight + "px";
    expanded.current!.appendChild(canvas);
    modal.current!.showModal();
  }
  function restore() {
    if (!slot.current) return;
    slot.current.appendChild(canvas);
    slot.current.style.removeProperty("height");
  }
  return (
    <div className="ts-display">
      <div className="ts-inline" ref={slot}>
        <button
          type="button"
          className="ts-enlarge"
          onClick={enlarge}
          title={t("enlarge")}
          aria-haspopup="dialog"
          aria-label={t("enlarge")}
        >
          <Maximize2 size={18} />
        </button>
      </div>
      <dialog ref={modal} className="ts-focus" onClose={restore} aria-label={name}>
        <div className="ts-focus-head">
          <strong>{name}</strong>
          <button type="button" onClick={() => modal.current?.close()} aria-label={t("closeView")}>
            <X size={21} />
          </button>
        </div>
        <div className="ts-focus-body" ref={expanded} />
      </dialog>
      {createPortal(children, canvas)}
    </div>
  );
}
