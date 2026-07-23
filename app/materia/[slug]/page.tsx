import Link from "next/link";
import { notFound } from "next/navigation";
import { getUser } from "@/lib/auth";
import {
  getSubject,
  getSubjectTeachers,
  getModuleQuiz,
  getBestQuizAttempt,
} from "@/lib/queries";
import { teacherSlug } from "@/lib/teachers";
import LessonCheckbox from "@/components/LessonCheckbox";
import ModuleQuiz from "@/components/ModuleQuiz";

function pct(done: number, total: number) {
  return total === 0 ? 0 : Math.round((done / total) * 100);
}

export default async function MateriaPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const user = await getUser();
  const data = await getSubject(slug, user?.id ?? null);
  if (!data) notFound();

  const { subject, modules, total, completed } = data;
  const teachers = await getSubjectTeachers(subject.id);
  const p = pct(completed, total);

  const quizzes = await Promise.all(
    modules.map(async (mod) => {
      const questions = await getModuleQuiz(mod.id);
      const best = user
        ? await getBestQuizAttempt(user.id, mod.id)
        : null;
      return { moduleId: mod.id, questions, bestScore: best?.score ?? null };
    }),
  );
  const quizByModule = new Map(quizzes.map((q) => [q.moduleId, q]));

  return (
    <div className="container-page" style={{ padding: "32px 20px", maxWidth: 900 }}>
      <Link href="/painel" className="muted" style={{ fontSize: "0.9rem" }}>
        ← Voltar ao painel
      </Link>

      <div style={{ margin: "16px 0 8px", display: "flex", gap: 8, flexWrap: "wrap" }}>
        <span className="chip">{subject.semester}º semestre</span>
        <span className="chip">{subject.area}</span>
        {subject.hours && <span className="chip">{subject.hours}</span>}
      </div>

      <h1 style={{ fontSize: "2rem", marginBottom: 10 }}>{subject.title}</h1>
      {subject.description && (
        <p className="text-soft" style={{ fontSize: "1.05rem", lineHeight: 1.6 }}>
          {subject.description}
        </p>
      )}

      <div className="card" style={{ padding: 18, margin: "22px 0" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginBottom: 8,
          }}
        >
          <strong style={{ fontSize: "0.95rem" }}>Seu progresso</strong>
          <span style={{ fontWeight: 700, color: "var(--primary)" }}>{p}%</span>
        </div>
        <div className="progress">
          <span style={{ width: `${p}%` }} />
        </div>
        <p className="muted" style={{ marginTop: 8, fontSize: "0.85rem" }}>
          {completed} de {total} aulas concluídas
          {!user && " — entre para salvar seu progresso"}
        </p>
      </div>

      {teachers.length > 0 && (
        <div style={{ marginBottom: 26 }}>
          <h3 style={{ fontSize: "0.95rem", marginBottom: 10 }}>
            Professores de referência nesta matéria
          </h3>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {teachers.map((t) => (
              <Link
                key={t}
                href={`/professor/${teacherSlug(t)}`}
                className="chip"
                style={{ cursor: "pointer" }}
              >
                🎓 {t}
              </Link>
            ))}
          </div>
        </div>
      )}

      {modules.map((mod, mi) => {
        const quiz = quizByModule.get(mod.id);
        return (
          <section key={mod.id} style={{ marginBottom: 26 }}>
            <div style={{ marginBottom: 12 }}>
              <h2 className="serif" style={{ fontSize: "1.2rem" }}>
                Módulo {mi + 1} · {mod.title}
              </h2>
              {mod.description && (
                <p className="muted" style={{ fontSize: "0.9rem", marginTop: 2 }}>
                  {mod.description}
                </p>
              )}
            </div>

            <div className="card" style={{ overflow: "hidden" }}>
              {mod.lessons.map((les, li) => (
                <div
                  key={les.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                    padding: "14px 16px",
                    borderBottom:
                      li < mod.lessons.length - 1
                        ? "1px solid var(--border)"
                        : "none",
                  }}
                >
                  {user ? (
                    <LessonCheckbox
                      lessonSlug={les.slug}
                      initialDone={les.done}
                      revalidate={`/materia/${subject.slug}`}
                    />
                  ) : (
                    <span
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: 7,
                        border: "2px solid var(--border)",
                        display: "inline-block",
                      }}
                    />
                  )}

                  <Link
                    href={`/aula/${les.slug}`}
                    style={{ flex: 1, minWidth: 0 }}
                  >
                    <div
                      style={{
                        fontWeight: 600,
                        marginBottom: 2,
                        color: les.done ? "var(--muted)" : "var(--text)",
                        textDecoration: les.done ? "line-through" : "none",
                      }}
                    >
                      {les.title}
                    </div>
                    {les.summary && (
                      <div
                        className="muted"
                        style={{
                          fontSize: "0.85rem",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {les.summary}
                      </div>
                    )}
                  </Link>

                  <span
                    className="muted"
                    style={{ fontSize: "0.8rem", whiteSpace: "nowrap" }}
                  >
                    {les.video_count > 0 && `🎥 ${les.video_count}`}
                    {les.duration_min ? `  ·  ${les.duration_min} min` : ""}
                  </span>
                </div>
              ))}
            </div>

            {quiz && quiz.questions.length > 0 && (
              <ModuleQuiz
                moduleId={mod.id}
                moduleTitle={mod.title}
                subjectSlug={subject.slug}
                questions={quiz.questions}
                bestScore={quiz.bestScore}
                loggedIn={!!user}
              />
            )}
          </section>
        );
      })}
    </div>
  );
}
