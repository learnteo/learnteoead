"use client";

import { useState, useTransition } from "react";
import { toggleProgressAction } from "@/lib/actions";

// Checkbox de "aula concluída". Otimista: atualiza a UI e persiste em background.
export default function LessonCheckbox({
  lessonSlug,
  initialDone,
  revalidate,
  size = 22,
}: {
  lessonSlug: string;
  initialDone: boolean;
  revalidate?: string;
  size?: number;
}) {
  const [done, setDone] = useState(initialDone);
  const [pending, startTransition] = useTransition();

  function toggle(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const next = !done;
    setDone(next);
    startTransition(async () => {
      const res = await toggleProgressAction(lessonSlug, next, revalidate);
      if (!res.ok) setDone(!next); // reverte em caso de falha (ex.: sem sessão)
    });
  }

  return (
    <button
      onClick={toggle}
      aria-pressed={done}
      aria-label={done ? "Marcar como não concluída" : "Marcar como concluída"}
      title={done ? "Concluída" : "Marcar como concluída"}
      style={{
        width: size,
        height: size,
        minWidth: size,
        borderRadius: 7,
        border: `2px solid ${done ? "var(--success)" : "var(--border)"}`,
        background: done ? "var(--success)" : "transparent",
        color: "#fff",
        display: "grid",
        placeItems: "center",
        cursor: "pointer",
        fontSize: size * 0.6,
        opacity: pending ? 0.6 : 1,
        transition: "all .15s ease",
      }}
    >
      {done ? "✓" : ""}
    </button>
  );
}
