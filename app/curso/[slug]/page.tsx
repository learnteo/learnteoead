import Link from "next/link";
import { notFound } from "next/navigation";
import { getUser } from "@/lib/auth";
import { getCourse, getCatalog, getResume } from "@/lib/queries";
import Catalog from "@/components/Catalog";

function pct(done: number, total: number) {
  return total === 0 ? 0 : Math.round((done / total) * 100);
}

export default async function CursoPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [user, course] = await Promise.all([getUser(), getCourse(slug)]);
  if (!course) notFound();

  const subjects = await getCatalog(user?.id ?? null, course.id);
  const resume = user ? await getResume(user.id, course.id) : null;
  const total = subjects.reduce((n, s) => n + s.total, 0);
  const completed = subjects.reduce((n, s) => n + s.completed, 0);
  const p = pct(completed, total);

  return (
    <div className="container-page" style={{ padding: "36px 20px" }}>
      <Link href="/" className="muted" style={{ fontSize: "0.9rem" }}>
        ← Todos os cursos
      </Link>

      <div style={{ display: "flex", alignItems: "center", gap: 14, margin: "14px 0 6px" }}>
        <span style={{ fontSize: "2.4rem" }}>{course.emoji ?? "📚"}</span>
        <div>
          <h1 style={{ fontSize: "2rem", lineHeight: 1.1 }}>{course.title}</h1>
          <span className="chip" style={{ marginTop: 6 }}>
            {course.kind === "faculdade"
              ? "Curso de graduação"
              : course.kind === "ebd"
                ? "Escola Bíblica Dominical"
                : "Curso temático"}
          </span>
        </div>
      </div>
      {course.description && (
        <p className="text-soft" style={{ fontSize: "1.05rem", maxWidth: 760, marginBottom: 18 }}>
          {course.description}
        </p>
      )}

      {user && total > 0 && (
        <div className="card" style={{ padding: 18, marginBottom: 26, maxWidth: 520 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
            <strong style={{ fontSize: "0.95rem" }}>Seu progresso neste curso</strong>
            <span style={{ fontWeight: 700, color: "var(--primary)" }}>{p}%</span>
          </div>
          <div className="progress"><span style={{ width: `${p}%` }} /></div>
          <p className="muted" style={{ marginTop: 8, fontSize: "0.85rem" }}>
            {completed} de {total} aulas concluídas
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
            {resume && (
              <Link
                href={`/aula/${resume.lesson_slug}`}
                className="btn btn-primary btn-sm"
              >
                ▶️ Continuar: {resume.lesson_title}
              </Link>
            )}
            {completed === total && total > 0 && (
              <Link href={`/certificado/${course.slug}`} className="btn btn-accent btn-sm">
                Emitir certificado
              </Link>
            )}
          </div>
        </div>
      )}

      <Catalog subjects={subjects} loggedIn={!!user} />
    </div>
  );
}
