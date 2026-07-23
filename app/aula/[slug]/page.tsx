import Link from "next/link";
import { notFound } from "next/navigation";
import { getUser } from "@/lib/auth";
import { getComments, getLesson, getNote, isBookmarked } from "@/lib/queries";
import LessonCheckbox from "@/components/LessonCheckbox";
import VideoList from "@/components/VideoList";
import Comments from "@/components/Comments";
import Markdown from "@/components/Markdown";
import LessonNotes from "@/components/LessonNotes";
import BookmarkButton from "@/components/BookmarkButton";

export default async function AulaPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const user = await getUser();
  const data = await getLesson(slug, user?.id ?? null);
  if (!data) notFound();

  const { lesson, module, subject, videos, resources, done, prev, next } = data;
  const comments = await getComments(lesson.id);
  const [noteBody, bookmarked] = user
    ? await Promise.all([
        getNote(user.id, lesson.slug),
        isBookmarked(user.id, lesson.slug),
      ])
    : ["", false];

  return (
    <div className="container-page" style={{ padding: "28px 20px", maxWidth: 820 }}>
      <div className="muted" style={{ fontSize: "0.85rem", marginBottom: 14 }}>
        <Link href="/painel">Painel</Link>
        {"  ›  "}
        <Link href={`/materia/${subject.slug}`}>{subject.title}</Link>
        {"  ›  "}
        <span>{module.title}</span>
      </div>

      <h1 style={{ fontSize: "1.9rem", marginBottom: 8 }}>{lesson.title}</h1>
      {lesson.summary && (
        <p className="text-soft" style={{ fontSize: "1.05rem", marginBottom: 16 }}>
          {lesson.summary}
        </p>
      )}

      {user ? (
        <div
          className="card"
          style={{
            padding: "12px 16px",
            display: "flex",
            alignItems: "center",
            gap: 12,
            marginBottom: 24,
            background: done ? "var(--success-soft)" : "var(--surface)",
            flexWrap: "wrap",
          }}
        >
          <LessonCheckbox
            lessonSlug={lesson.slug}
            initialDone={done}
            revalidate={`/aula/${lesson.slug}`}
          />
          <span style={{ fontWeight: 600, flex: 1 }}>
            {done ? "Aula concluída!" : "Marcar aula como concluída"}
          </span>
          <BookmarkButton
            lessonSlug={lesson.slug}
            initialBookmarked={bookmarked}
          />
        </div>
      ) : (
        <div className="card" style={{ padding: "12px 16px", marginBottom: 24 }}>
          <span className="text-soft">
            <Link
              href="/cadastro"
              style={{ color: "var(--primary)", fontWeight: 600 }}
            >
              Crie sua conta grátis
            </Link>{" "}
            para marcar seu progresso e comentar.
          </span>
        </div>
      )}

      <h2 style={{ fontSize: "1.2rem", marginBottom: 12 }}>🎥 Aulas em vídeo</h2>
      <VideoList
        videos={videos}
        lessonSlug={lesson.slug}
        canTrackProgress={!!user}
        revalidate={`/aula/${lesson.slug}`}
      />

      {lesson.content && (
        <div style={{ marginTop: 32 }}>
          <h2 style={{ fontSize: "1.2rem", marginBottom: 10 }}>
            📖 Conteúdo da aula
          </h2>
          <Markdown>{lesson.content}</Markdown>
        </div>
      )}

      {resources.length > 0 && (
        <div style={{ marginTop: 32 }}>
          <h2 style={{ fontSize: "1.2rem", marginBottom: 10 }}>
            📚 Materiais complementares
          </h2>
          <div style={{ display: "grid", gap: 8 }}>
            {resources.map((r) => (
              <a
                key={r.id}
                href={r.url}
                target="_blank"
                rel="noopener noreferrer"
                className="card"
                style={{ padding: "10px 14px", display: "flex", gap: 10 }}
              >
                <span>
                  {r.type === "pdf" ? "📄" : r.type === "livro" ? "📕" : "🔗"}
                </span>
                <span style={{ flex: 1 }}>{r.title}</span>
                <span className="muted">↗</span>
              </a>
            ))}
          </div>
        </div>
      )}

      {user && (
        <LessonNotes lessonSlug={lesson.slug} initialBody={noteBody} />
      )}

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: 12,
          marginTop: 40,
        }}
      >
        {prev ? (
          <Link href={`/aula/${prev.slug}`} className="btn btn-ghost btn-sm">
            ← {prev.title}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link href={`/aula/${next.slug}`} className="btn btn-primary btn-sm">
            {next.title} →
          </Link>
        ) : (
          <Link
            href={`/materia/${subject.slug}`}
            className="btn btn-primary btn-sm"
          >
            Concluir matéria →
          </Link>
        )}
      </div>

      <hr className="divider" style={{ marginTop: 40 }} />

      <Comments
        comments={comments}
        lessonId={lesson.id}
        lessonSlug={lesson.slug}
        currentUserId={user?.id ?? null}
        isAdmin={user?.role === "admin"}
        loggedIn={!!user}
      />
    </div>
  );
}
