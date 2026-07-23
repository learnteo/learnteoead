import Link from "next/link";
import { getCourses } from "@/lib/queries";
import { getUser } from "@/lib/auth";
import { TEACHERS } from "@/lib/teachers";

function pct(done: number, total: number) {
  return total === 0 ? 0 : Math.round((done / total) * 100);
}

export default async function Home() {
  const [user, courses] = await Promise.all([getUser(), getCourses(null)]);
  const subjectCount = courses.reduce((n, c) => n + c.subjectCount, 0);
  const lessonCount = courses.reduce((n, c) => n + c.total, 0);
  const teacherNames = Object.keys(TEACHERS).slice(0, 12);

  return (
    <div>
      {/* Hero */}
      <section className="container-page" style={{ padding: "72px 20px 32px" }}>
        <div style={{ maxWidth: 760 }}>
          <span className="badge badge-accent">100% gratuito · sem mensalidade</span>
          <h1
            style={{
              fontSize: "clamp(2.2rem, 5vw, 3.4rem)",
              lineHeight: 1.08,
              margin: "18px 0 16px",
            }}
          >
            Uma escola de Teologia aberta a todos.
          </h1>
          <p className="text-soft" style={{ fontSize: "1.15rem", lineHeight: 1.6, marginBottom: 28 }}>
            {courses.length} cursos, {subjectCount} matérias e {lessonCount} aulas
            em vídeo com os melhores professores evangélicos e pentecostais do
            Brasil. Estude no seu ritmo, marque seu progresso e debata cada aula.
          </p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Link href={user ? "/painel" : "/cadastro"} className="btn btn-primary" style={{ padding: "13px 24px", fontSize: "1rem" }}>
              {user ? "Ir para o meu painel" : "Começar agora — é grátis"}
            </Link>
            <Link href="#cursos" className="btn btn-ghost" style={{ padding: "13px 24px", fontSize: "1rem" }}>
              Ver os cursos
            </Link>
          </div>
        </div>
      </section>

      {/* Cursos */}
      <section id="cursos" className="container-page" style={{ padding: "24px 20px 8px" }}>
        <h2 style={{ fontSize: "1.8rem", marginBottom: 6 }}>Nossos cursos</h2>
        <p className="text-soft" style={{ marginBottom: 24 }}>
          Escolha por onde começar.
        </p>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
            gap: 18,
          }}
        >
          {courses.map((c) => {
            const p = pct(c.completed, c.total);
            return (
              <Link key={c.id} href={`/curso/${c.slug}`} className="card" style={{ padding: 22, display: "block" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
                  <span style={{ fontSize: "2rem" }}>{c.emoji ?? "📚"}</span>
                  <span className="chip">
                    {c.kind === "faculdade" ? "Graduação" : c.kind === "ebd" ? "EBD" : "Temático"}
                  </span>
                </div>
                <h3 style={{ fontSize: "1.2rem", marginBottom: 6 }}>{c.title}</h3>
                <p className="text-soft" style={{ fontSize: "0.92rem", margin: "0 0 14px", minHeight: 40 }}>
                  {c.description}
                </p>
                {user && c.total > 0 ? (
                  <>
                    <div className="progress"><span style={{ width: `${p}%` }} /></div>
                    <div className="muted" style={{ marginTop: 8, fontSize: "0.82rem", display: "flex", justifyContent: "space-between" }}>
                      <span>{c.subjectCount} matérias · {c.total} aulas</span>
                      <span>{p}%</span>
                    </div>
                  </>
                ) : (
                  <div className="muted" style={{ fontSize: "0.82rem" }}>
                    {c.subjectCount} matérias · {c.total} aulas
                  </div>
                )}
              </Link>
            );
          })}
        </div>
      </section>

      {/* Professores */}
      <section className="container-page" style={{ padding: "40px 20px 8px" }}>
        <h2 style={{ fontSize: "1.6rem", marginBottom: 6 }}>Aprenda com quem é referência</h2>
        <p className="text-soft" style={{ marginBottom: 18 }}>
          Vídeos selecionados de professores conhecidos e confiáveis.
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          {teacherNames.map((name) => (
            <span key={name} className="chip">🎓 {name}</span>
          ))}
          <span className="chip">e outros…</span>
        </div>
      </section>

      {/* CTA */}
      <section className="container-page" style={{ padding: "40px 20px 72px" }}>
        <div
          className="card"
          style={{
            padding: "40px 28px",
            textAlign: "center",
            background: "linear-gradient(135deg, var(--primary-soft), var(--accent-soft))",
          }}
        >
          <h2 style={{ fontSize: "1.9rem", marginBottom: 10 }}>Comece seus estudos hoje</h2>
          <p className="text-soft" style={{ marginBottom: 20 }}>
            Crie sua conta gratuita e tenha acesso a todos os cursos.
          </p>
          <Link href={user ? "/painel" : "/cadastro"} className="btn btn-primary" style={{ padding: "13px 28px", fontSize: "1rem" }}>
            {user ? "Continuar estudando" : "Criar conta grátis"}
          </Link>
        </div>
      </section>
    </div>
  );
}
