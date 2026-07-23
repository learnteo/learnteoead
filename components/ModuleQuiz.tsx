"use client";

import { useState, useTransition } from "react";
import type { QuizQuestion } from "@/lib/queries";
import { submitQuizAction } from "@/lib/actions";
import { toast } from "@/components/Toaster";

type Result = {
  score: number;
  total: number;
  results: Array<{
    questionId: number;
    correct: boolean;
    correctIndex: number;
    explanation: string | null;
  }>;
};

export default function ModuleQuiz({
  moduleId,
  moduleTitle,
  subjectSlug,
  questions,
  bestScore,
  loggedIn,
}: {
  moduleId: number;
  moduleTitle: string;
  subjectSlug: string;
  questions: QuizQuestion[];
  bestScore: number | null;
  loggedIn: boolean;
}) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (!questions.length) return null;

  function submit() {
    setError(null);
    if (!loggedIn) {
      setError("Faça login para responder o quiz.");
      return;
    }
    if (Object.keys(answers).length < questions.length) {
      setError("Responda todas as perguntas.");
      return;
    }
    startTransition(async () => {
      const res = await submitQuizAction(
        moduleId,
        subjectSlug,
        JSON.stringify(answers),
      );
      if (!res.ok) {
        const msg = res.error ?? "Erro ao enviar.";
        setError(msg);
        toast(msg, "error");
        return;
      }
      setResult({
        score: res.score!,
        total: res.total!,
        results: res.results!,
      });
      toast(
        `Quiz enviado: ${res.score}/${res.total} (${Math.round((res.score! / res.total!) * 100)}%).`,
        "success",
      );
    });
  }

  return (
    <div
      className="card"
      style={{ padding: 18, marginTop: 14, background: "var(--surface-2)" }}
    >
      <h3 style={{ fontSize: "1.05rem", marginBottom: 4 }}>
        Quiz · {moduleTitle}
      </h3>
      {bestScore != null && !result && (
        <p className="muted" style={{ fontSize: "0.85rem", marginBottom: 12 }}>
          Melhor nota: {bestScore}/{questions.length}
        </p>
      )}

      {result ? (
        <div>
          <p style={{ fontWeight: 700, fontSize: "1.1rem", marginBottom: 12 }}>
            Nota: {result.score}/{result.total} (
            {Math.round((result.score / result.total) * 100)}%)
          </p>
          <div style={{ display: "grid", gap: 14 }}>
            {questions.map((q, i) => {
              const r = result.results.find((x) => x.questionId === q.id);
              return (
                <div key={q.id}>
                  <p style={{ fontWeight: 600, marginBottom: 4 }}>
                    {i + 1}. {q.question}{" "}
                    <span style={{ color: r?.correct ? "var(--success)" : "var(--danger)" }}>
                      {r?.correct ? "✓" : "✗"}
                    </span>
                  </p>
                  <p className="muted" style={{ fontSize: "0.88rem" }}>
                    Resposta correta: {q.options[r?.correctIndex ?? q.correct_index]}
                  </p>
                  {r?.explanation && (
                    <p className="text-soft" style={{ fontSize: "0.88rem", marginTop: 4 }}>
                      {r.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ marginTop: 14 }}
            onClick={() => {
              setResult(null);
              setAnswers({});
            }}
          >
            Tentar novamente
          </button>
        </div>
      ) : (
        <div style={{ display: "grid", gap: 18 }}>
          {questions.map((q, i) => (
            <fieldset key={q.id} style={{ border: 0, padding: 0, margin: 0 }}>
              <legend style={{ fontWeight: 600, marginBottom: 8 }}>
                {i + 1}. {q.question}
              </legend>
              <div style={{ display: "grid", gap: 6 }}>
                {q.options.map((opt, oi) => (
                  <label
                    key={oi}
                    style={{
                      display: "flex",
                      gap: 8,
                      alignItems: "flex-start",
                      cursor: "pointer",
                      fontSize: "0.95rem",
                    }}
                  >
                    <input
                      type="radio"
                      name={`q-${q.id}`}
                      checked={answers[q.id] === oi}
                      onChange={() =>
                        setAnswers((prev) => ({ ...prev, [q.id]: oi }))
                      }
                      style={{ marginTop: 4 }}
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
          {error && (
            <p style={{ color: "var(--danger)", fontSize: "0.9rem" }}>{error}</p>
          )}
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={submit}
            disabled={pending}
            style={{ justifySelf: "start" }}
          >
            {pending ? "Enviando…" : "Enviar respostas"}
          </button>
        </div>
      )}
    </div>
  );
}
