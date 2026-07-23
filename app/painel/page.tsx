import Link from "next/link";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import {
  getCourses,
  getOverallProgress,
  getResume,
  listBookmarks,
  listNotes,
  getGamification,
} from "@/lib/queries";

function pct(done: number, total: number) {
  return total === 0 ? 0 : Math.round((done / total) * 100);
}

export default async function PainelPage() {
  const user = await getUser();
  if (!user) redirect("/entrar");

  const [courses, overall, resume, bookmarks, notes, gamification] =
    await Promise.all([
      getCourses(user.id),
      getOverallProgress(user.id),
      getResume(user.id),
      listBookmarks(user.id),
      listNotes(user.id),
      getGamification(user.id),
    ]);
  const overallPct = pct(overall.completed, overall.total);

  return (
    <div className="container-page" style={{ padding: "40px 20px" }}>
      <h1 style={{ fontSize: "1.9rem", marginBottom: 4 }}>
        Olá, {user.name.split(" ")[0]} 👋
      </h1>
      <p className="text-soft" style={{ marginBottom: 24 }}>
        Escolha um curso e continue seus estudos.
      </p>

      {resume && (
        <Link
          href={`/aula/${resume.lesson_slug}`}
          className="card"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            padding: "16px 20px",
            marginBottom: 20,
            background:
              "linear-gradient(135deg, var(--primary-soft), var(--accent-soft))",
          }}
        >
          <span style={{ fontSize: "1.6rem" }}>▶️</span>
          <span style={{ flex: 1, minWidth: 0 }}>
            <span
              className="muted"
              style={{ fontSize: "0.8rem", display: "block" }}
            >
              Continuar de onde parei
              {resume.course_title ? ` · ${resume.course_title}` : ""}
            </span>
            <strong style={{ fontSize: "1.05rem" }}>
              {resume.lesson_title}
            </strong>
          </span>
          <span className="btn btn-primary btn-sm">Continuar →</span>
        </Link>
      )}

      <div className="card" style={{ padding: 24, marginBottom: 20 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "baseline",
            marginBottom: 12,
          }}
        >
          <h2 style={{ fontSize: "1.1rem" }}>Progresso geral</h2>
          <span
            className="serif"
            style={{
              fontSize: "1.6rem",
              fontWeight: 700,
              color: "var(--primary)",
            }}
          >
            {overallPct}%
          </span>
        </div>
        <div className="progress">
          <span style={{ width: `${overallPct}%` }} />
        </div>
        <p className="muted" style={{ marginTop: 10, fontSize: "0.88rem" }}>
          {overall.completed} de {overall.total} aulas concluídas em todos os
          cursos
        </p>
      </div>

      {/* Gamificação */}
      <div className="card" style={{ padding: 24, marginBottom: 32 }}>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 20,
            alignItems: "center",
            marginBottom: 16,
          }}
        >
          <div>
            <p className="muted" style={{ fontSize: "0.78rem", marginBottom: 2 }}>
              Sequência
            </p>
            <p style={{ fontSize: "1.4rem", fontWeight: 700 }}>
              🔥 {gamification.streak}{" "}
              {gamification.streak === 1 ? "dia" : "dias"}
            </p>
          </div>
          <div>
            <p className="muted" style={{ fontSize: "0.78rem", marginBottom: 2 }}>
              Aulas concluídas
            </p>
            <p style={{ fontSize: "1.4rem", fontWeight: 700 }}>
              {gamification.completedLessons}
            </p>
          </div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {gamification.milestones.map((m) => (
            <span
              key={m.threshold}
              className="chip"
              style={{
                opacity: m.unlocked ? 1 : 0.45,
                background: m.unlocked
                  ? "var(--success-soft)"
                  : "var(--surface-2)",
                color: m.unlocked ? "var(--success)" : "var(--muted)",
              }}
              title={
                m.unlocked
                  ? `Desbloqueado (${m.threshold} aulas)`
                  : `Faltam ${m.threshold - gamification.completedLessons} aulas`
              }
            >
              {m.unlocked ? "✓ " : ""}
              {m.label}
            </span>
          ))}
        </div>
      </div>

      <h2 className="serif" style={{ fontSize: "1.3rem", marginBottom: 14 }}>
        Meus cursos
      </h2>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
          gap: 18,
          marginBottom: 36,
        }}
      >
        {courses.map((c) => {
          const p = pct(c.completed, c.total);
          const done = c.total > 0 && c.completed === c.total;
          return (
            <div
              key={c.id}
              className="card"
              style={{
                padding: 22,
                display: "flex",
                flexDirection: "column",
                gap: 12,
              }}
            >
              <Link href={`/curso/${c.slug}`} style={{ display: "block" }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    marginBottom: 10,
                  }}
                >
                  <span style={{ fontSize: "2rem" }}>{c.emoji ?? "📚"}</span>
                  <span className="chip">
                    {c.kind === "faculdade"
                      ? "Graduação"
                      : c.kind === "ebd"
                        ? "EBD"
                        : "Temático"}
                  </span>
                </div>
                <h3 style={{ fontSize: "1.2rem", marginBottom: 12 }}>
                  {c.title}
                </h3>
                <div className="progress">
                  <span style={{ width: `${p}%` }} />
                </div>
                <div
                  className="muted"
                  style={{
                    marginTop: 8,
                    fontSize: "0.82rem",
                    display: "flex",
                    justifyContent: "space-between",
                  }}
                >
                  <span>
                    {c.completed}/{c.total} aulas
                  </span>
                  <span>{p}%</span>
                </div>
              </Link>
              {done && (
                <Link
                  href={`/certificado/${c.slug}`}
                  className="btn btn-accent btn-sm"
                  style={{ alignSelf: "flex-start" }}
                >
                  Emitir certificado
                </Link>
              )}
            </div>
          );
        })}
      </div>

      {bookmarks.length > 0 && (
        <section style={{ marginBottom: 32 }}>
          <h2 className="serif" style={{ fontSize: "1.3rem", marginBottom: 14 }}>
            Favoritos
          </h2>
          <div style={{ display: "grid", gap: 8 }}>
            {bookmarks.map((b) => (
              <Link
                key={b.lesson_slug}
                href={`/aula/${b.lesson_slug}`}
                className="card"
                style={{ padding: "12px 14px", display: "block" }}
              >
                ★ {b.lesson_title ?? b.lesson_slug}
              </Link>
            ))}
          </div>
        </section>
      )}

      {notes.length > 0 && (
        <section style={{ marginBottom: 32 }}>
          <h2 className="serif" style={{ fontSize: "1.3rem", marginBottom: 14 }}>
            Minhas anotações
          </h2>
          <div style={{ display: "grid", gap: 8 }}>
            {notes.slice(0, 12).map((n) => (
              <Link
                key={n.lesson_slug}
                href={`/aula/${n.lesson_slug}`}
                className="card"
                style={{ padding: "12px 14px", display: "block" }}
              >
                <strong style={{ display: "block", marginBottom: 4 }}>
                  {n.lesson_title ?? n.lesson_slug}
                </strong>
                <p className="muted" style={{ fontSize: "0.85rem" }}>
                  {n.body.slice(0, 160)}
                  {n.body.length > 160 ? "…" : ""}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
