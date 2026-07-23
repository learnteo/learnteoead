import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { getAdmin } from "@/lib/auth";
import { getCourseAdminTree } from "@/lib/queries";
import {
  createLesson,
  createModule,
  createSubject,
  deleteLesson,
  deleteModule,
  toggleCourseActive,
  toggleLessonActive,
  toggleModuleActive,
  updateCourse,
} from "@/lib/admin-actions";

export default async function AdminCurso({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const admin = await getAdmin();
  if (!admin) redirect("/entrar");

  const { slug } = await params;
  const data = await getCourseAdminTree(slug);
  if (!data) notFound();
  const { course, subjects } = data;

  const bySemester = new Map<number, typeof subjects>();
  for (const sub of subjects) {
    const list = bySemester.get(sub.semester) ?? [];
    list.push(sub);
    bySemester.set(sub.semester, list);
  }
  const semesters = [...bySemester.keys()].sort((a, b) => a - b);

  const totalLessons = subjects.reduce(
    (n, s) => n + s.modules.reduce((m, mod) => m + mod.lessons.length, 0),
    0,
  );

  return (
    <div className="container-page" style={{ padding: "32px 20px", maxWidth: 900 }}>
      <Link href="/admin" className="muted" style={{ fontSize: "0.9rem" }}>
        ← Voltar aos cursos
      </Link>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          margin: "14px 0 8px",
          flexWrap: "wrap",
          opacity: course.active ? 1 : 0.7,
        }}
      >
        <span style={{ fontSize: "1.6rem" }}>{course.emoji}</span>
        <h1 className="serif" style={{ fontSize: "1.7rem", margin: 0, flex: 1 }}>
          {course.title}
        </h1>
        {!course.active && (
          <span className="badge" style={{ background: "var(--surface-2)", color: "var(--danger)" }}>
            oculto
          </span>
        )}
        <form action={toggleCourseActive}>
          <input type="hidden" name="id" value={course.id} />
          <input type="hidden" name="active" value={(!course.active).toString()} />
          <input type="hidden" name="course_slug" value={course.slug} />
          <button
            className="btn btn-ghost btn-sm"
            style={course.active ? { color: "var(--danger)" } : { color: "var(--success)" }}
          >
            {course.active ? "Desativar curso" : "Ativar curso"}
          </button>
        </form>
      </div>
      <p className="muted" style={{ marginBottom: 24, fontSize: "0.9rem" }}>
        {subjects.length} matérias · {totalLessons} aulas. Expanda um módulo para
        ver e editar as aulas.
      </p>

      <details className="card" style={{ padding: 18, marginBottom: 16 }}>
        <summary style={{ cursor: "pointer", fontWeight: 600 }}>Editar curso</summary>
        <form action={updateCourse} style={{ display: "grid", gap: 12, marginTop: 14, maxWidth: 560 }}>
          <input type="hidden" name="id" value={course.id} />
          <div style={{ display: "flex", gap: 12 }}>
            <div style={{ flex: 3 }}>
              <label className="label">Título do curso</label>
              <input name="title" className="input" defaultValue={course.title} required />
            </div>
            <div style={{ width: 90 }}>
              <label className="label">Emoji</label>
              <input name="emoji" className="input" defaultValue={course.emoji ?? ""} />
            </div>
          </div>
          <div>
            <label className="label">Tipo</label>
            <select name="kind" className="input" defaultValue={course.kind}>
              <option value="faculdade">Graduação (faculdade)</option>
              <option value="tematico">Temático</option>
              <option value="ebd">EBD</option>
            </select>
          </div>
          <div>
            <label className="label">Descrição</label>
            <textarea
              name="description"
              className="input"
              rows={3}
              defaultValue={course.description ?? ""}
              style={{ resize: "vertical", fontFamily: "inherit" }}
            />
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <button className="btn btn-primary btn-sm">Salvar curso</button>
            <Link href={`/curso/${course.slug}`} className="btn btn-ghost btn-sm" target="_blank">
              Ver página pública ↗
            </Link>
          </div>
        </form>
      </details>

      <details className="card" style={{ padding: 18, marginBottom: 28 }}>
        <summary style={{ cursor: "pointer", fontWeight: 600 }}>+ Adicionar matéria neste curso</summary>
        <form action={createSubject} style={{ display: "grid", gap: 12, marginTop: 14, maxWidth: 560 }}>
          <input type="hidden" name="course_id" value={course.id} />
          <input type="hidden" name="course_slug" value={course.slug} />
          <div>
            <label className="label">Título</label>
            <input name="title" className="input" required />
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            <div style={{ flex: 1 }}>
              <label className="label">Semestre</label>
              <input name="semester" type="number" min={1} max={12} defaultValue={1} className="input" />
            </div>
            <div style={{ flex: 1 }}>
              <label className="label">Área/eixo</label>
              <input name="area" className="input" placeholder="Bíblico" />
            </div>
            <div style={{ flex: 1 }}>
              <label className="label">Carga horária</label>
              <input name="hours" className="input" placeholder="60h" />
            </div>
          </div>
          <div>
            <label className="label">Ementa</label>
            <textarea
              name="description"
              className="input"
              rows={2}
              style={{ resize: "vertical", fontFamily: "inherit" }}
            />
          </div>
          <div>
            <button className="btn btn-primary btn-sm">Criar matéria</button>
          </div>
        </form>
      </details>

      {subjects.length === 0 && (
        <p className="muted">Nenhuma matéria neste curso ainda.</p>
      )}

      {semesters.map((sem) => {
        const semSubjects = bySemester.get(sem) ?? [];
        return (
          <section key={sem} style={{ marginBottom: 36 }}>
            <h2
              style={{
                fontSize: "0.95rem",
                fontWeight: 600,
                letterSpacing: "0.04em",
                textTransform: "uppercase",
                color: "var(--muted)",
                marginBottom: 14,
                paddingBottom: 8,
                borderBottom: "1px solid var(--border)",
              }}
            >
              {sem}º semestre
            </h2>

            {semSubjects.map((sub) => {
              const lessonCount = sub.modules.reduce(
                (n, m) => n + m.lessons.length,
                0,
              );
              return (
                <div key={sub.id} style={{ marginBottom: 28 }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "baseline",
                      gap: 10,
                      marginBottom: 10,
                      flexWrap: "wrap",
                    }}
                  >
                    <h3 style={{ fontSize: "1.15rem", margin: 0, fontWeight: 600 }}>
                      {sub.title}
                    </h3>
                    <span className="muted" style={{ fontSize: "0.82rem" }}>
                      {sub.area ?? "—"} · {lessonCount} aulas · {sub.modules.length}{" "}
                      módulos
                    </span>
                    <Link
                      href={`/admin/materia/${sub.slug}`}
                      className="btn btn-ghost btn-sm"
                      style={{ marginLeft: "auto" }}
                    >
                      Editar matéria
                    </Link>
                  </div>

                  {sub.modules.map((mod) => (
                    <details
                      key={mod.id}
                      className="card"
                      style={{
                        padding: "12px 16px",
                        marginBottom: 10,
                        opacity: mod.active ? 1 : 0.6,
                      }}
                    >
                      <summary
                        style={{
                          cursor: "pointer",
                          fontWeight: 600,
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                          flexWrap: "wrap",
                          listStyle: "none",
                        }}
                      >
                        <span style={{ flex: 1 }}>{mod.title}</span>
                        {!mod.active && (
                          <span
                            className="badge"
                            style={{ background: "var(--surface-2)", color: "var(--danger)" }}
                          >
                            oculto
                          </span>
                        )}
                        <span className="muted" style={{ fontSize: "0.8rem", fontWeight: 400 }}>
                          {mod.lessons.length} aulas
                        </span>
                      </summary>

                      <div style={{ marginTop: 12 }}>
                        <div style={{ display: "flex", gap: 8, marginBottom: 10, flexWrap: "wrap" }}>
                          <form action={toggleModuleActive}>
                            <input type="hidden" name="id" value={mod.id} />
                            <input type="hidden" name="active" value={(!mod.active).toString()} />
                            <input type="hidden" name="subject_slug" value={sub.slug} />
                            <input type="hidden" name="course_slug" value={course.slug} />
                            <button
                              className="btn btn-ghost btn-sm"
                              style={
                                mod.active
                                  ? { color: "var(--danger)" }
                                  : { color: "var(--success)" }
                              }
                            >
                              {mod.active ? "Desativar módulo" : "Ativar módulo"}
                            </button>
                          </form>
                          <form action={deleteModule}>
                            <input type="hidden" name="id" value={mod.id} />
                            <input type="hidden" name="subject_slug" value={sub.slug} />
                            <input type="hidden" name="course_slug" value={course.slug} />
                            <button
                              className="btn btn-ghost btn-sm"
                              style={{ color: "var(--danger)" }}
                            >
                              Excluir módulo
                            </button>
                          </form>
                        </div>

                        <div style={{ display: "grid", gap: 6 }}>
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
                                flexWrap: "wrap",
                              }}
                            >
                              <span style={{ flex: 1, minWidth: 140, opacity: les.active ? 1 : 0.55 }}>
                                {les.title}
                                {!les.active && (
                                  <span
                                    className="badge"
                                    style={{
                                      marginLeft: 8,
                                      background: "var(--surface)",
                                      color: "var(--danger)",
                                    }}
                                  >
                                    oculto
                                  </span>
                                )}
                              </span>
                              <span className="muted" style={{ fontSize: "0.78rem" }}>
                                🎥 {les.video_count}
                              </span>
                              <Link
                                href={`/admin/aula/${les.slug}`}
                                className="btn btn-ghost btn-sm"
                              >
                                Editar
                              </Link>
                              <form action={toggleLessonActive}>
                                <input type="hidden" name="id" value={les.id} />
                                <input
                                  type="hidden"
                                  name="active"
                                  value={(!les.active).toString()}
                                />
                                <input type="hidden" name="subject_slug" value={sub.slug} />
                                <input type="hidden" name="lesson_slug" value={les.slug} />
                                <input type="hidden" name="course_slug" value={course.slug} />
                                <button
                                  className="btn btn-ghost btn-sm"
                                  style={
                                    les.active
                                      ? { color: "var(--danger)" }
                                      : { color: "var(--success)" }
                                  }
                                >
                                  {les.active ? "Desativar" : "Ativar"}
                                </button>
                              </form>
                              <form action={deleteLesson}>
                                <input type="hidden" name="id" value={les.id} />
                                <input type="hidden" name="subject_slug" value={sub.slug} />
                                <input type="hidden" name="course_slug" value={course.slug} />
                                <button
                                  className="btn btn-ghost btn-sm"
                                  style={{ color: "var(--danger)" }}
                                >
                                  Excluir
                                </button>
                              </form>
                            </div>
                          ))}

                          <form
                            action={createLesson}
                            style={{ display: "flex", gap: 8, marginTop: 4 }}
                          >
                            <input type="hidden" name="module_id" value={mod.id} />
                            <input type="hidden" name="subject_slug" value={sub.slug} />
                            <input type="hidden" name="course_slug" value={course.slug} />
                            <input
                              name="title"
                              className="input"
                              placeholder="Título da nova aula"
                              required
                            />
                            <button
                              className="btn btn-accent btn-sm"
                              style={{ whiteSpace: "nowrap" }}
                            >
                              + Aula
                            </button>
                          </form>
                        </div>
                      </div>
                    </details>
                  ))}

                  <form
                    action={createModule}
                    className="card"
                    style={{
                      padding: 12,
                      display: "flex",
                      gap: 8,
                      marginTop: 4,
                    }}
                  >
                    <input type="hidden" name="subject_id" value={sub.id} />
                    <input type="hidden" name="subject_slug" value={sub.slug} />
                    <input type="hidden" name="course_slug" value={course.slug} />
                    <input
                      name="title"
                      className="input"
                      placeholder="Título do novo módulo"
                      required
                    />
                    <button className="btn btn-primary btn-sm" style={{ whiteSpace: "nowrap" }}>
                      + Módulo
                    </button>
                  </form>
                </div>
              );
            })}
          </section>
        );
      })}
    </div>
  );
}
