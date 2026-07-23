import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { getUser } from "@/lib/auth";
import { getCertificateData, getCourse } from "@/lib/queries";
import PrintButton from "@/components/PrintButton";

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "America/Sao_Paulo",
  });
}

export default async function CertificadoPage({
  params,
}: {
  params: Promise<{ courseSlug: string }>;
}) {
  const { courseSlug } = await params;
  const user = await getUser();
  if (!user) redirect(`/entrar?next=/certificado/${courseSlug}`);

  const course = await getCourse(courseSlug);
  if (!course) notFound();

  const data = await getCertificateData(user.id, courseSlug, user.name);
  if (!data) redirect(`/curso/${courseSlug}`);

  const hoursLabel =
    data.totalHours > 0
      ? `${data.totalHours} horas`
      : `${data.totalLessons} aulas`;

  return (
    <div className="container-page" style={{ padding: "40px 20px" }}>
      <div className="no-print" style={{ marginBottom: 24, display: "flex", gap: 12, flexWrap: "wrap" }}>
        <Link href={`/curso/${course.slug}`} className="btn btn-ghost btn-sm">
          ← Voltar ao curso
        </Link>
        <PrintButton />
      </div>

      <article
        className="certificate"
        style={{
          maxWidth: 820,
          margin: "0 auto",
          padding: "48px 40px",
          border: "3px double var(--accent)",
          borderRadius: 4,
          background: "var(--surface)",
          textAlign: "center",
          position: "relative",
        }}
      >
        <p
          className="serif"
          style={{
            fontSize: "0.95rem",
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: "var(--accent)",
            marginBottom: 8,
          }}
        >
          LearnTeo
        </p>
        <h1
          className="serif"
          style={{
            fontSize: "2rem",
            marginBottom: 28,
            color: "var(--text)",
          }}
        >
          Certificado de Conclusão
        </h1>

        <p className="text-soft" style={{ fontSize: "1.05rem", marginBottom: 8 }}>
          Certificamos que
        </p>
        <p
          className="serif"
          style={{
            fontSize: "1.85rem",
            fontWeight: 700,
            marginBottom: 20,
            color: "var(--primary)",
          }}
        >
          {data.studentName}
        </p>
        <p className="text-soft" style={{ fontSize: "1.05rem", lineHeight: 1.7, maxWidth: 560, margin: "0 auto 28px" }}>
          concluiu com êxito o curso{" "}
          <strong style={{ color: "var(--text)" }}>{data.course.title}</strong>
          {data.course.emoji ? ` ${data.course.emoji}` : ""}, com carga horária
          de <strong style={{ color: "var(--text)" }}>{hoursLabel}</strong>, em{" "}
          {formatDate(data.completedAt)}.
        </p>

        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: 48,
            flexWrap: "wrap",
            marginTop: 36,
            paddingTop: 28,
            borderTop: "1px solid var(--border)",
          }}
        >
          <div>
            <p className="muted" style={{ fontSize: "0.75rem", marginBottom: 4 }}>
              Data de conclusão
            </p>
            <p style={{ fontWeight: 600 }}>{formatDate(data.completedAt)}</p>
          </div>
          <div>
            <p className="muted" style={{ fontSize: "0.75rem", marginBottom: 4 }}>
              Aulas concluídas
            </p>
            <p style={{ fontWeight: 600 }}>{data.totalLessons}</p>
          </div>
          {data.totalHours > 0 && (
            <div>
              <p className="muted" style={{ fontSize: "0.75rem", marginBottom: 4 }}>
                Carga horária
              </p>
              <p style={{ fontWeight: 600 }}>{data.totalHours}h</p>
            </div>
          )}
        </div>

        <p className="muted" style={{ fontSize: "0.78rem", marginTop: 36 }}>
          Curso gratuito de Teologia · perspectiva evangélica pentecostal
        </p>
      </article>
    </div>
  );
}
