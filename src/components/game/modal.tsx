"use client";

import { useEffect, useRef } from "react";

export function Modal({
  labelledBy,
  onClose,
  children,
}: {
  labelledBy: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      role="alertdialog"
      aria-labelledby={labelledBy}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="animate-modal m-auto w-[calc(100%-2rem)] max-w-md rounded-[2rem] border border-white/15 bg-slate-900 p-0 text-white shadow-2xl backdrop:bg-slate-950/75 backdrop:backdrop-blur-md"
    >
      <div className="p-6 sm:p-7">{children}</div>
    </dialog>
  );
}
