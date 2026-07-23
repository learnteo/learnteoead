import Link from "next/link";
import { searchAll } from "@/lib/queries";

export default async function BuscarPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const query = q.trim();
  const results = query.length >= 2 ? await searchAll(query) : null;
  const total = results
    ? results.courses.length +
      results.subjects.length +
      results.lessons.length +
      results.teachers.length
    : 0;

  return (
    <div className="container-page" style={{ padding: "36px 20px", maxWidth: 820 }}>
      <h1 style={{ fontSize: "1.8rem", marginBottom: 8 }}>Buscar</h1>
      <p className="text-soft" style={{ marginBottom: 20 }}>
        Cursos, matérias, aulas e professores.
      </p>

      <form action="/buscar" method="get" style={{ marginBottom: 28 }}>
        <input
          className="input"
          type="search"
          name="q"
          defaultValue={query}
          placeholder="Ex.: hermenêutica, João, Augustus…"
          autoFocus
          style={{ fontSize: "1.05rem" }}
        />
      </form>

      {query.length > 0 && query.length < 2 && (
        <p className="muted">Digite ao menos 2 caracteres.</p>
      )}

      {results && total === 0 && (
        <p className="muted">Nenhum resultado para “{query}”.</p>
      )}

      {results && total > 0 && (
        <div style={{ display: "grid", gap: 28 }}>
          {results.courses.length > 0 && (
            <section>
              <h2 className="serif" style={{ fontSize: "1.15rem", marginBottom: 10 }}>
                Cursos
              </h2>
              <div style={{ display: "grid", gap: 8 }}>
                {results.courses.map((c) => (
                  <Link
                    key={c.slug}
                    href={`/curso/${c.slug}`}
                    className="card"
                    style={{ padding: "12px 14px", display: "block" }}
                  >
                    <strong>
                      {c.emoji ? `${c.emoji} ` : ""}
                      {c.title}
                    </strong>
                    {c.description && (
                      <p className="muted" style={{ fontSize: "0.85rem", marginTop: 4 }}>
                        {c.description.slice(0, 140)}
                        {c.description.length > 140 ? "…" : ""}
                      </p>
                    )}
                  </Link>
                ))}
              </div>
            </section>
          )}

          {results.subjects.length > 0 && (
            <section>
              <h2 className="serif" style={{ fontSize: "1.15rem", marginBottom: 10 }}>
                Matérias
              </h2>
              <div style={{ display: "grid", gap: 8 }}>
                {results.subjects.map((s) => (
                  <Link
                    key={s.slug}
                    href={`/materia/${s.slug}`}
                    className="card"
                    style={{ padding: "12px 14px", display: "block" }}
                  >
                    <strong>{s.title}</strong>
                    {s.description && (
                      <p className="muted" style={{ fontSize: "0.85rem", marginTop: 4 }}>
                        {s.description.slice(0, 140)}
                        {s.description.length > 140 ? "…" : ""}
                      </p>
                    )}
                  </Link>
                ))}
              </div>
            </section>
          )}

          {results.lessons.length > 0 && (
            <section>
              <h2 className="serif" style={{ fontSize: "1.15rem", marginBottom: 10 }}>
                Aulas
              </h2>
              <div style={{ display: "grid", gap: 8 }}>
                {results.lessons.map((l) => (
                  <Link
                    key={l.slug}
                    href={`/aula/${l.slug}`}
                    className="card"
                    style={{ padding: "12px 14px", display: "block" }}
                  >
                    <strong>{l.title}</strong>
                    {l.summary && (
                      <p className="muted" style={{ fontSize: "0.85rem", marginTop: 4 }}>
                        {l.summary.slice(0, 140)}
                        {l.summary.length > 140 ? "…" : ""}
                      </p>
                    )}
                  </Link>
                ))}
              </div>
            </section>
          )}

          {results.teachers.length > 0 && (
            <section>
              <h2 className="serif" style={{ fontSize: "1.15rem", marginBottom: 10 }}>
                Professores
              </h2>
              <div style={{ display: "grid", gap: 8 }}>
                {results.teachers.map((t) => (
                  <Link
                    key={t.slug}
                    href={`/professor/${t.slug}`}
                    className="card"
                    style={{ padding: "12px 14px", display: "block" }}
                  >
                    <strong>🎓 {t.name}</strong>
                    <p className="muted" style={{ fontSize: "0.85rem", marginTop: 4 }}>
                      {t.tradition}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
