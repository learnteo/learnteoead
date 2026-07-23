import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/auth";
import { getCourses } from "@/lib/queries";
import { createCourse, createSubject, toggleCourseActive } from "@/lib/admin-actions";

export default async function AdminHome() {
  const admin = await getAdmin();
  if (!admin) redirect("/entrar");

  const courses = await getCourses(null, true);
  const totalSubjects = courses.reduce((n, c) => n + c.subjectCount, 0);

  return (
    <div className="container-page" style={{ padding: "40px 20px" }}>
      <span className="badge badge-accent">Painel administrativo</span>
      <h1 style={{ fontSize: "1.9rem", margin: "12px 0 4px" }}>Gerenciar</h1>
      <p className="text-soft" style={{ marginBottom: 28 }}>
        {courses.length} cursos · {totalSubjects} matérias. Abra um curso para
        editar matérias, módulos e aulas.
      </p>

      {/* Novo curso */}
      <details className="card" style={{ padding: 20, marginBottom: 18 }}>
        <summary style={{ cursor: "pointer", fontWeight: 600 }}>+ Adicionar novo curso</summary>
        <form action={createCourse} style={{ display: "grid", gap: 12, marginTop: 16, maxWidth: 560 }}>
          <div style={{ display: "flex", gap: 12 }}>
            <div style={{ flex: 3 }}>
              <label className="label">Título do curso</label>
              <input name="title" className="input" required />
            </div>
            <div style={{ width: 90 }}>
              <label className="label">Emoji</label>
              <input name="emoji" className="input" defaultValue="📚" />
            </div>
          </div>
          <div>
            <label className="label">Tipo</label>
            <select name="kind" className="input" defaultValue="tematico">
              <option value="faculdade">Graduação (faculdade)</option>
              <option value="tematico">Temático</option>
              <option value="ebd">EBD</option>
            </select>
          </div>
          <div>
            <label className="label">Descrição</label>
            <textarea name="description" className="input" rows={2} style={{ resize: "vertical", fontFamily: "inherit" }} />
          </div>
          <div><button className="btn btn-primary btn-sm">Criar curso</button></div>
        </form>
      </details>

      {/* Nova matéria */}
      <details className="card" style={{ padding: 20, marginBottom: 32 }}>
        <summary style={{ cursor: "pointer", fontWeight: 600 }}>+ Adicionar nova matéria</summary>
        <form action={createSubject} style={{ display: "grid", gap: 12, marginTop: 16, maxWidth: 560 }}>
          <div>
            <label className="label">Título</label>
            <input name="title" className="input" required />
          </div>
          <div>
            <label className="label">Curso</label>
            <select name="course_id" className="input" defaultValue={courses[0]?.id}>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>{c.title}</option>
              ))}
            </select>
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
            <textarea name="description" className="input" rows={3} style={{ resize: "vertical", fontFamily: "inherit" }} />
          </div>
          <div><button className="btn btn-primary btn-sm">Criar matéria</button></div>
        </form>
      </details>

      <h2 style={{ fontSize: "1.15rem", marginBottom: 12 }}>Cursos</h2>
      <div style={{ display: "grid", gap: 10 }}>
        {courses.map((course) => (
          <div
            key={course.id}
            className="card"
            style={{
              padding: "14px 16px",
              display: "flex",
              alignItems: "center",
              gap: 12,
              flexWrap: "wrap",
              opacity: course.active ? 1 : 0.65,
            }}
          >
            <Link
              href={`/admin/curso/${course.slug}`}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                flex: 1,
                minWidth: 200,
                textDecoration: "none",
                color: "inherit",
              }}
            >
              <span style={{ fontSize: "1.4rem" }}>{course.emoji}</span>
              <div>
                <div style={{ fontWeight: 600, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  {course.title}
                  {!course.active && (
                    <span className="badge" style={{ background: "var(--surface-2)", color: "var(--danger)" }}>
                      oculto
                    </span>
                  )}
                </div>
                <div className="muted" style={{ fontSize: "0.82rem", marginTop: 2 }}>
                  {course.subjectCount} matérias · {course.total} aulas
                </div>
              </div>
            </Link>
            <form action={toggleCourseActive}>
              <input type="hidden" name="id" value={course.id} />
              <input type="hidden" name="active" value={(!course.active).toString()} />
              <input type="hidden" name="course_slug" value={course.slug} />
              <button
                className="btn btn-ghost btn-sm"
                style={course.active ? { color: "var(--danger)" } : { color: "var(--success)" }}
              >
                {course.active ? "Desativar" : "Ativar"}
              </button>
            </form>
          </div>
        ))}
      </div>
    </div>
  );
}
