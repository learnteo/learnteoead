"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { saveNoteAction } from "@/lib/actions";
import { toast } from "@/components/Toaster";

export default function LessonNotes({
  lessonSlug,
  initialBody,
}: {
  lessonSlug: string;
  initialBody: string;
}) {
  const [body, setBody] = useState(initialBody);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">(
    "idle",
  );
  const [, startTransition] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef(body);
  latest.current = body;

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  function onChange(value: string) {
    setBody(value);
    setStatus("idle");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setStatus("saving");
      startTransition(async () => {
        const res = await saveNoteAction(lessonSlug, latest.current);
        if (res.ok) {
          setStatus("saved");
          toast("Anotação salva.", "success", 2200);
        } else {
          setStatus("error");
          toast("Erro ao salvar anotação.", "error");
        }
      });
    }, 800);
  }

  return (
    <div style={{ marginTop: 32 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          marginBottom: 10,
        }}
      >
        <h2 style={{ fontSize: "1.2rem" }}>📝 Minhas anotações</h2>
        <span className="muted" style={{ fontSize: "0.8rem" }}>
          {status === "saving" && "Salvando…"}
          {status === "saved" && "Salvo"}
          {status === "error" && "Erro ao salvar"}
          {status === "idle" && "Autosave"}
        </span>
      </div>
      <textarea
        className="input"
        rows={5}
        value={body}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Escreva suas anotações desta aula…"
        style={{ resize: "vertical", fontFamily: "inherit", lineHeight: 1.55 }}
      />
    </div>
  );
}
