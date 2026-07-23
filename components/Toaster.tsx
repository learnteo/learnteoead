"use client";

import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";

export type ToastKind = "success" | "error" | "info";

type ToastItem = {
  id: number;
  message: string;
  kind: ToastKind;
};

type Listener = () => void;

let nextId = 1;
let toasts: ToastItem[] = [];
const listeners = new Set<Listener>();
const timers = new Map<number, ReturnType<typeof setTimeout>>();

function emit() {
  for (const l of listeners) l();
}

function dismiss(id: number) {
  const t = timers.get(id);
  if (t) clearTimeout(t);
  timers.delete(id);
  const prev = toasts;
  toasts = toasts.filter((x) => x.id !== id);
  if (toasts !== prev) emit();
}

/** Mostra um toast. Duração padrão: 3.5s. */
export function toast(
  message: string,
  kind: ToastKind = "success",
  durationMs = 3500,
): void {
  const id = nextId++;
  toasts = [...toasts, { id, message, kind }];
  emit();
  if (durationMs > 0) {
    timers.set(
      id,
      setTimeout(() => dismiss(id), durationMs),
    );
  }
}

function subscribe(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return toasts;
}

function getServerSnapshot(): ToastItem[] {
  return [];
}

const KIND_STYLE: Record<
  ToastKind,
  { bg: string; color: string; border: string; icon: string }
> = {
  success: {
    bg: "var(--success-soft)",
    color: "var(--success)",
    border: "color-mix(in srgb, var(--success) 35%, transparent)",
    icon: "✓",
  },
  error: {
    bg: "color-mix(in srgb, var(--danger) 12%, var(--surface))",
    color: "var(--danger)",
    border: "color-mix(in srgb, var(--danger) 35%, transparent)",
    icon: "!",
  },
  info: {
    bg: "var(--primary-soft)",
    color: "var(--primary)",
    border: "color-mix(in srgb, var(--primary) 35%, transparent)",
    icon: "i",
  },
};

export default function Toaster() {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const regionRef = useRef<HTMLDivElement>(null);

  const onDismiss = useCallback((id: number) => dismiss(id), []);

  useEffect(() => {
    // noop — garante client mount
  }, []);

  if (!items.length) return null;

  return (
    <div
      ref={regionRef}
      className="toaster no-print"
      aria-live="polite"
      aria-relevant="additions"
      style={{
        position: "fixed",
        bottom: 24,
        right: 24,
        zIndex: 100,
        display: "flex",
        flexDirection: "column",
        gap: 10,
        maxWidth: "min(380px, calc(100vw - 32px))",
        pointerEvents: "none",
      }}
    >
      {items.map((t) => {
        const s = KIND_STYLE[t.kind];
        return (
          <div
            key={t.id}
            role="status"
            className="toast-item"
            style={{
              pointerEvents: "auto",
              display: "flex",
              alignItems: "flex-start",
              gap: 10,
              padding: "12px 14px",
              borderRadius: 12,
              background: s.bg,
              color: s.color,
              border: `1px solid ${s.border}`,
              boxShadow: "var(--shadow)",
              fontSize: "0.92rem",
              fontWeight: 600,
              lineHeight: 1.35,
            }}
          >
            <span
              aria-hidden
              style={{
                width: 22,
                height: 22,
                borderRadius: 999,
                background: "color-mix(in srgb, currentColor 15%, transparent)",
                display: "grid",
                placeItems: "center",
                fontSize: "0.75rem",
                flexShrink: 0,
                marginTop: 1,
              }}
            >
              {s.icon}
            </span>
            <span style={{ flex: 1 }}>{t.message}</span>
            <button
              type="button"
              aria-label="Fechar"
              onClick={() => onDismiss(t.id)}
              style={{
                background: "none",
                border: 0,
                color: "inherit",
                cursor: "pointer",
                opacity: 0.7,
                padding: 0,
                lineHeight: 1,
                fontSize: "1.1rem",
              }}
            >
              ×
            </button>
          </div>
        );
      })}
    </div>
  );
}
