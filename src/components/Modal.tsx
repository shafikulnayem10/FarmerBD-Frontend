"use client";

import { useId, useLayoutEffect, useRef } from "react";

interface ModalProps {
  open: boolean;
  title: string;
  busy?: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

export function Modal({ open, title, busy = false, onClose, children }: Readonly<ModalProps>) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog || !open) return;
    dialog.showModal();
    return () => dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={() => {
        if (!ref.current?.open) onClose();
      }}
      onCancel={(event) => {
        if (busy) event.preventDefault();
      }}
      className="m-0 mt-auto w-full max-w-full bg-white p-4 text-text backdrop:bg-scrim/55 md:m-auto md:w-[480px] md:max-w-[calc(100%-2rem)] md:rounded-card"
    >
      <h2 id={titleId} className="text-xl font-bold">
        {title}
      </h2>
      <div className="mt-3 flex flex-col gap-3">{children}</div>
    </dialog>
  );
}
