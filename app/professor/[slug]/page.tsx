import Link from "next/link";
import { notFound } from "next/navigation";
import { getLessonsByTeacher } from "@/lib/queries";
import { teacherBySlug, channelFor } from "@/lib/teachers";

export default async function ProfessorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const teacher = teacherBySlug(slug);
  if (!teacher) notFound();

  const lessons = await getLessonsByTeacher(teacher.name);

  // agrupa por matéria
  const bySubject = new Map<string, typeof lessons>();
  for (const l of lessons) {
    const arr = bySubject.get(l.subject_title) ?? [];
    arr.push(l);
    bySubject.set(l.subject_title, arr);
  }

  return (
    <div className="container-page" style={{ padding: "32px 20px", maxWidth: 820 }}>
      <Link href="/painel" className="muted" style={{ fontSize: "0.9rem" }}>
        ← Voltar ao painel
      </Link>

      <div className="card" style={{ padding: 24, margin: "16px 0 24px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div
            aria-hidden
            style={{
              width: 56,
              height: 56,
              minWidth: 56,
              borderRadius: "50%",
              background: "linear-gradient(135deg, var(--primary), var(--accent))",
              display: "grid",
              placeItems: "center",
              color: "#fff",
              fontWeight: 800,
              fontSize: "1.3rem",
              fontFamily: "var(--font-serif)",
            }}
          >
            {teacher.name.split(" ").slice(0, 2).map((n) => n[0]).join("")}
          </div>
          <div style={{ flex: 1 }}>
            <h1 style={{ fontSize: "1.6rem" }}>{teacher.name}</h1>
            <p className="muted" style={{ fontSize: "0.9rem" }}>{teacher.tradition}</p>
          </div>
          <a
            href={channelFor(teacher.name)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary btn-sm"
          >
            Canal no YouTube ↗
          </a>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 14 }}>
          {teacher.areas.map((a) => (
            <span key={a} className="chip">{a}</span>
          ))}
        </div>
      </div>

      <h2 style={{ fontSize: "1.3rem", marginBottom: 14 }}>
        Aulas com participação de {teacher.name} ({lessons.length})
      </h2>

      {[...bySubject.entries()].map(([subject, ls]) => (
        <section key={subject} style={{ marginBottom: 20 }}>
          <h3 className="serif" style={{ fontSize: "1.05rem", marginBottom: 8 }}>
            {subject}
          </h3>
          <div className="card" style={{ overflow: "hidden" }}>
            {ls.map((l, i) => (
              <Link
                key={l.slug}
                href={`/aula/${l.slug}`}
                style={{
                  display: "flex",
                  gap: 10,
                  padding: "12px 16px",
                  borderBottom: i < ls.length - 1 ? "1px solid var(--border)" : "none",
                }}
              >
                <span style={{ flex: 1 }}>{l.lesson_title}</span>
                <span className="muted" style={{ fontSize: "0.8rem" }}>{l.module_title}</span>
              </Link>
            ))}
          </div>
        </section>
      ))}

      {lessons.length === 0 && (
        <p className="muted">Nenhuma aula encontrada para este professor.</p>
      )}
    </div>
  );
}
