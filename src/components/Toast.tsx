"use client";

import { Slide, toast, ToastContainer } from "react-toastify";
import "./toast.css";

const KINDS = {
  success: { mark: "✓", look: "bg-primary-soft text-primary" },
  error: { mark: "!", look: "bg-danger-soft text-danger" },
  info: { mark: "i", look: "bg-info-soft text-info" },
};

export interface ToastMessage {
  kind?: keyof typeof KINDS;
  title: string;
  message?: string;
}

export function showToast({ kind = "success", title, message }: ToastMessage) {
  toast(
    <div className="flex min-w-0 items-center gap-3">
      <span
        aria-hidden
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold ${KINDS[kind].look}`}
      >
        {KINDS[kind].mark}
      </span>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-text">{title}</p>
        {message && <p className="text-[13px] text-muted">{message}</p>}
      </div>
    </div>,
    { toastId: `${kind}:${title}`, role: kind === "error" ? "alert" : "status" },
  );
}

export function AppToaster() {
  return (
    <ToastContainer
      className="app-toasts"
      position="bottom-right"
      transition={Slide}
      autoClose={4000}
      limit={3}
      icon={false}
      closeButton={false}
      hideProgressBar
      closeOnClick
      newestOnTop
    />
  );
}
