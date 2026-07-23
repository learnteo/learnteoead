import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { getAdmin } from "@/lib/auth";
import { getSubject, getModuleQuiz } from "@/lib/queries";
import {
  createLesson,
  createModule,
  deleteLesson,
  deleteModule,
  deleteSubject,
  updateModule,
  updateSubject,
  toggleModuleActive,
  toggleLessonActive,
  createQuizQuestionAction,
  deleteQuizQuestionAction,
} from "@/lib/admin-actions";

export default async function AdminMateria({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const admin = await getAdmin();
  if (!admin) redirect("/entrar");

  const { slug } = await params;
  const data = await getSubject(slug, null, true);
  if (!data) notFound();
  const { subject, modules, course } = data;

  const quizMap = new Map(
    await Promise.all(
      modules.map(async (m) => [m.id, await getModuleQuiz(m.id)] as const),
    ),
  );

  return (
    <div className="container-page" style={{ padding: "32px 20px", maxWidth: 860 }}>
      {course ? (
        <Link href={`/admin/curso/${course.slug}`} className="muted" style={{ fontSize: "0.9rem" }}>
          ← {course.title}
        </Link>
      ) : (
        <Link href="/admin" className="muted" style={{ fontSize: "0.9rem" }}>
          ← Voltar ao painel admin
        </Link>
      )}

      <h1 style={{ fontSize: "1.6rem", margin: "14px 0 16px" }}>
        Editar matéria
      </h1>
      <form action={updateSubject} className="card" style={{ padding: 20, display: "grid", gap: 12 }}>
        <input type="hidden" name="id" value={subject.id} />
        <div>
          <label className="label">Título</label>
          <input name="title" className="input" defaultValue={subject.title} required />
        </div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <div style={{ flex: 1, minWidth: 100 }}>
            <label className="label">Semestre</label>
            <input name="semester" type="number" min={1} max={12} defaultValue={subject.semester} className="input" />
          </div>
          <div style={{ flex: 1, minWidth: 120 }}>
            <label className="label">Área</label>
            <input name="area" className="input" defaultValue={subject.area ?? ""} />
          </div>
          <div style={{ flex: 1, minWidth: 120 }}>
            <label className="label">Carga horária</label>
            <input name="hours" className="input" defaultValue={subject.hours ?? ""} />
          </div>
        </div>
        <div>
          <label className="label">Ementa</label>
          <textarea name="description" className="input" rows={3} defaultValue={subject.description ?? ""} style={{ resize: "vertical", fontFamily: "inherit" }} />
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center", justifyContent: "space-between" }}>
          <button className="btn btn-primary btn-sm">Salvar matéria</button>
          <Link href={`/materia/${subject.slug}`} className="btn btn-ghost btn-sm" target="_blank">
            Ver página pública ↗
          </Link>
        </div>
      </form>

      <h2 style={{ fontSize: "1.3rem", margin: "32px 0 12px" }}>Módulos e aulas</h2>

      {modules.map((mod, mi) => {
        const questions = quizMap.get(mod.id) ?? [];
        return (
          <div key={mod.id} className="card" style={{ padding: 18, marginBottom: 16, opacity: mod.active ? 1 : 0.6 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
              {!mod.active && (
                <span className="badge" style={{ background: "var(--surface-2)", color: "var(--danger)" }}>oculto</span>
              )}
              <form action={toggleModuleActive} style={{ marginLeft: "auto" }}>
                <input type="hidden" name="id" value={mod.id} />
                <input type="hidden" name="active" value={(!mod.active).toString()} />
                <input type="hidden" name="subject_slug" value={subject.slug} />
                <button className="btn btn-ghost btn-sm" style={mod.active ? { color: "var(--danger)" } : { color: "var(--success)" }}>
                  {mod.active ? "Desativar módulo" : "Ativar módulo"}
                </button>
              </form>
            </div>
            <form action={updateModule} style={{ display: "flex", gap: 8, alignItems: "flex-end", flexWrap: "wrap" }}>
              <input type="hidden" name="id" value={mod.id} />
              <input type="hidden" name="subject_slug" value={subject.slug} />
              <div style={{ flex: 1, minWidth: 200 }}>
                <label className="label">Módulo {mi + 1}</label>
                <input name="title" className="input" defaultValue={mod.title} required />
              </div>
              <div style={{ flex: 2, minWidth: 200 }}>
                <label className="label">Descrição</label>
                <input name="description" className="input" defaultValue={mod.description ?? ""} />
              </div>
              <button className="btn btn-ghost btn-sm">Salvar</button>
            </form>

            <div style={{ marginTop: 14, display: "grid", gap: 6 }}>
              {mod.lessons.map((les) => (
                <div
                  key={les.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "8px 12px",
                    background: "var(--surface-2)",
                    borderRadius: 8,
                  }}
                >
                  <span style={{ flex: 1, opacity: les.active ? 1 : 0.55 }}>
                    {les.title}
                    {!les.active && (
                      <span className="badge" style={{ marginLeft: 8, background: "var(--surface)", color: "var(--danger)" }}>
                        oculto
                      </span>
                    )}
                  </span>
                  <span className="muted" style={{ fontSize: "0.78rem" }}>
                    🎥 {les.video_count}
                  </span>
                  <Link href={`/admin/aula/${les.slug}`} className="btn btn-ghost btn-sm">
                    Editar
                  </Link>
                  <form action={toggleLessonActive}>
                    <input type="hidden" name="id" value={les.id} />
                    <input type="hidden" name="active" value={(!les.active).toString()} />
                    <input type="hidden" name="subject_slug" value={subject.slug} />
                    <input type="hidden" name="lesson_slug" value={les.slug} />
                    <button className="btn btn-ghost btn-sm" title={les.active ? "Desativar aula" : "Ativar aula"} style={les.active ? { color: "var(--danger)" } : { color: "var(--success)" }}>
                      {les.active ? "Desativar" : "Ativar"}
                    </button>
                  </form>
                  <form action={deleteLesson}>
                    <input type="hidden" name="id" value={les.id} />
                    <input type="hidden" name="subject_slug" value={subject.slug} />
                    <button className="btn btn-ghost btn-sm" style={{ color: "var(--danger)" }}>
                      Excluir
                    </button>
                  </form>
                </div>
              ))}

              <form action={createLesson} style={{ display: "flex", gap: 8, marginTop: 6 }}>
                <input type="hidden" name="module_id" value={mod.id} />
                <input type="hidden" name="subject_slug" value={subject.slug} />
                <input name="title" className="input" placeholder="Título da nova aula" required />
                <button className="btn btn-accent btn-sm" style={{ whiteSpace: "nowrap" }}>
                  + Aula
                </button>
              </form>
            </div>

            {/* Quiz do módulo */}
            <div style={{ marginTop: 18, paddingTop: 14, borderTop: "1px solid var(--border)" }}>
              <h3 style={{ fontSize: "0.95rem", marginBottom: 10 }}>
                Quiz do módulo ({questions.length})
              </h3>
              {questions.map((q) => (
                <div
                  key={q.id}
                  style={{
                    display: "flex",
                    gap: 8,
                    alignItems: "flex-start",
                    padding: "8px 10px",
                    background: "var(--bg-soft)",
                    borderRadius: 8,
                    marginBottom: 6,
                  }}
                >
                  <div style={{ flex: 1, fontSize: "0.9rem" }}>
                    <strong>{q.question}</strong>
                    <div className="muted" style={{ fontSize: "0.8rem", marginTop: 4 }}>
                      {q.options.map((o, i) => (
                        <span key={i}>
                          {i === q.correct_index ? "✓ " : ""}
                          {o}
                          {i < q.options.length - 1 ? " · " : ""}
                        </span>
                      ))}
                    </div>
                  </div>
                  <form action={deleteQuizQuestionAction}>
                    <input type="hidden" name="id" value={q.id} />
                    <input type="hidden" name="subject_slug" value={subject.slug} />
                    <button className="btn btn-ghost btn-sm" style={{ color: "var(--danger)" }}>
                      Excluir
                    </button>
                  </form>
                </div>
              ))}

              <form
                action={createQuizQuestionAction}
                style={{ display: "grid", gap: 8, marginTop: 10 }}
              >
                <input type="hidden" name="module_id" value={mod.id} />
                <input type="hidden" name="subject_slug" value={subject.slug} />
                <input name="question" className="input" placeholder="Pergunta" required />
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  <input name="opt1" className="input" placeholder="Opção A" required />
                  <input name="opt2" className="input" placeholder="Opção B" required />
                  <input name="opt3" className="input" placeholder="Opção C (opcional)" />
                  <input name="opt4" className="input" placeholder="Opção D (opcional)" />
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                  <label className="label" style={{ margin: 0 }}>
                    Índice da correta (0–3)
                  </label>
                  <input
                    name="correct_index"
                    type="number"
                    min={0}
                    max={3}
                    defaultValue={0}
                    className="input"
                    style={{ width: 80 }}
                    required
                  />
                </div>
                <input name="explanation" className="input" placeholder="Explicação (opcional)" />
                <button className="btn btn-primary btn-sm" style={{ justifySelf: "start" }}>
                  + Pergunta
                </button>
              </form>
            </div>

            <form action={deleteModule} style={{ marginTop: 12 }}>
              <input type="hidden" name="id" value={mod.id} />
              <input type="hidden" name="subject_slug" value={subject.slug} />
              <button className="muted" style={{ background: "none", border: "none", cursor: "pointer", fontSize: "0.8rem" }}>
                Excluir módulo
              </button>
            </form>
          </div>
        );
      })}

      <form action={createModule} className="card" style={{ padding: 16, display: "flex", gap: 8, marginBottom: 32 }}>
        <input type="hidden" name="subject_id" value={subject.id} />
        <input type="hidden" name="subject_slug" value={subject.slug} />
        <input name="title" className="input" placeholder="Título do novo módulo" required />
        <button className="btn btn-primary btn-sm" style={{ whiteSpace: "nowrap" }}>
          + Módulo
        </button>
      </form>

      <form action={deleteSubject}>
        <input type="hidden" name="id" value={subject.id} />
        {course && <input type="hidden" name="course_slug" value={course.slug} />}
        <button className="btn btn-ghost btn-sm" style={{ color: "var(--danger)", borderColor: "var(--danger)" }}>
          Excluir matéria inteira
        </button>
      </form>
    </div>
  );
}
