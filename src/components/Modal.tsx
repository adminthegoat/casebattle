"use client";
import { useRef, useEffect, useState } from "react";
import { X } from "lucide-react";
export default function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: React.ReactNode;
}) {
  const latest = useRef(close);
  latest.current = close;
  const [leaving, leave] = useState(false);
  const dismiss = () => {
    if (!leaving) leave(true);
  };
  useEffect(() => {
    if (!leaving) return;
    const id = setTimeout(
      () => latest.current(),
      matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 200,
    );
    return () => clearTimeout(id);
  }, [leaving]);
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    const trigger = document.activeElement as HTMLElement | null;
    d.showModal();
    return () => {
      d.close();
      trigger?.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      className={leaving ? "closing" : ""}
      onCancel={(e) => {
        e.preventDefault();
        dismiss();
      }}
      onClick={(e) => {
        if (e.target === ref.current) dismiss();
      }}
    >
      <div className="sheet">
        <div className="between mb-5">
          <h2>{title}</h2>
          <button aria-label="Закрыть" className="icon" onClick={dismiss}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
