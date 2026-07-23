"use client";

import { useState, useTransition } from "react";
import { toggleProgressAction } from "@/lib/actions";
import { toast } from "@/components/Toaster";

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
      if (!res.ok) {
        setDone(!next);
        toast("Não foi possível atualizar o progresso.", "error");
        return;
      }
      toast(
        next ? "Aula marcada como concluída." : "Aula desmarcada.",
        "success",
      );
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
