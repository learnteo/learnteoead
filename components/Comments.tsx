"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  addCommentAction,
  deleteCommentAction,
  type FormState,
} from "@/lib/actions";
import type { CommentWithAuthor } from "@/lib/queries";
import { toast } from "@/components/Toaster";

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

function initials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() ?? "")
    .join("");
}

function Avatar({
  name,
  url,
  size = 38,
}: {
  name: string;
  url: string | null;
  size?: number;
}) {
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element
    return (
      <img
        src={url}
        alt={name}
        width={size}
        height={size}
        style={{ width: size, height: size, minWidth: size, borderRadius: "50%", objectFit: "cover" }}
      />
    );
  }
  return (
    <div
      aria-hidden
      style={{
        width: size,
        height: size,
        minWidth: size,
        borderRadius: "50%",
        background: "var(--primary-soft)",
        color: "var(--primary)",
        display: "grid",
        placeItems: "center",
        fontWeight: 700,
        fontSize: size * 0.34,
      }}
    >
      {initials(name)}
    </div>
  );
}

export default function Comments({
  comments,
  lessonId,
  lessonSlug,
  currentUserId,
  isAdmin,
  loggedIn,
}: {
  comments: CommentWithAuthor[];
  lessonId: number;
  lessonSlug: string;
  currentUserId: number | null;
  isAdmin: boolean;
  loggedIn: boolean;
}) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    addCommentAction,
    {},
  );
  const formRef = useRef<HTMLFormElement>(null);
  const [replyingTo, setReplyingTo] = useState<number | null>(null);
  const wasPending = useRef(false);

  useEffect(() => {
    if (wasPending.current && !pending) {
      if (state.error) toast(state.error, "error");
      else {
        toast("Comentário publicado.", "success");
        formRef.current?.reset();
        setReplyingTo(null);
      }
    }
    wasPending.current = pending;
  }, [pending, state]);

  const topLevel = comments.filter((c) => !c.parent_id);
  const repliesOf = (id: number) =>
    comments.filter((c) => c.parent_id === id);

  function CommentCard({
    c,
    isReply,
  }: {
    c: CommentWithAuthor;
    isReply?: boolean;
  }) {
    const canDelete = isAdmin || c.user_id === currentUserId;
    return (
      <div style={{ display: "flex", gap: 12 }}>
        <Avatar name={c.author_name} url={c.author_avatar} size={isReply ? 30 : 38} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="card" style={{ padding: "10px 14px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4, gap: 8 }}>
              <strong style={{ fontSize: "0.9rem" }}>{c.author_name}</strong>
              <span className="muted" style={{ fontSize: "0.75rem" }}>{formatDate(c.created_at)}</span>
            </div>
            <p style={{ margin: 0, whiteSpace: "pre-wrap", fontSize: "0.95rem", lineHeight: 1.55 }}>
              {c.body}
            </p>
          </div>
          <div style={{ display: "flex", gap: 12, marginTop: 4, paddingLeft: 2 }}>
            {loggedIn && !isReply && (
              <button
                onClick={() => setReplyingTo(replyingTo === c.id ? null : c.id)}
                className="muted"
                style={{ background: "none", border: "none", cursor: "pointer", fontSize: "0.8rem", padding: 0, fontWeight: 600 }}
              >
                Responder
              </button>
            )}
            {canDelete && (
              <button
                onClick={() => {
                  void deleteCommentAction(c.id, lessonSlug).then(() => {
                    toast("Comentário excluído.", "info");
                  });
                }}
                className="muted"
                style={{ background: "none", border: "none", cursor: "pointer", fontSize: "0.8rem", padding: 0 }}
              >
                Excluir
              </button>
            )}
          </div>

          {/* form de resposta */}
          {replyingTo === c.id && loggedIn && (
            <form
              action={formAction}
              style={{ marginTop: 8 }}
            >
              <input type="hidden" name="lesson_id" value={lessonId} />
              <input type="hidden" name="lesson_slug" value={lessonSlug} />
              <input type="hidden" name="parent_id" value={c.id} />
              <textarea
                name="body"
                className="input"
                rows={2}
                placeholder={`Responder a ${c.author_name.split(" ")[0]}…`}
                required
                style={{ resize: "vertical", fontFamily: "inherit" }}
              />
              <div style={{ marginTop: 6, display: "flex", gap: 8 }}>
                <button className="btn btn-primary btn-sm" disabled={pending}>
                  {pending ? "Enviando…" : "Responder"}
                </button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setReplyingTo(null)}>
                  Cancelar
                </button>
              </div>
            </form>
          )}

          {/* respostas */}
          {!isReply && repliesOf(c.id).length > 0 && (
            <div style={{ display: "grid", gap: 10, marginTop: 10, paddingLeft: 8, borderLeft: "2px solid var(--border)" }}>
              {repliesOf(c.id).map((r) => (
                <CommentCard key={r.id} c={r} isReply />
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <section style={{ marginTop: 40 }}>
      <h2 style={{ fontSize: "1.3rem", marginBottom: 16 }}>
        Comentários {comments.length > 0 && `(${comments.length})`}
      </h2>

      {loggedIn ? (
        <form
          ref={formRef}
          action={formAction}
          style={{ marginBottom: 24 }}
        >
          <input type="hidden" name="lesson_id" value={lessonId} />
          <input type="hidden" name="lesson_slug" value={lessonSlug} />
          <textarea
            name="body"
            className="input"
            rows={3}
            placeholder="Compartilhe uma dúvida ou reflexão sobre esta aula…"
            required
            style={{ resize: "vertical", fontFamily: "inherit" }}
          />
          {state.error && (
            <p style={{ color: "var(--danger)", fontSize: "0.85rem", marginTop: 6 }}>{state.error}</p>
          )}
          <div style={{ marginTop: 10 }}>
            <button className="btn btn-primary btn-sm" disabled={pending}>
              {pending ? "Enviando…" : "Comentar"}
            </button>
          </div>
        </form>
      ) : (
        <div className="card" style={{ padding: 16, marginBottom: 24 }}>
          <span className="text-soft">
            <Link href="/entrar" style={{ color: "var(--primary)", fontWeight: 600 }}>Entre</Link>{" "}
            para participar dos comentários.
          </span>
        </div>
      )}

      <div style={{ display: "grid", gap: 16 }}>
        {topLevel.length === 0 && <p className="muted">Seja o primeiro a comentar.</p>}
        {topLevel.map((c) => (
          <CommentCard key={c.id} c={c} />
        ))}
      </div>
    </section>
  );
}
