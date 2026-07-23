import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { getAdmin } from "@/lib/auth";
import { getLesson } from "@/lib/queries";
import {
  createResource,
  createVideo,
  deleteResource,
  deleteVideo,
  updateLesson,
  toggleLessonActive,
  toggleVideoActive,
} from "@/lib/admin-actions";

export default async function AdminAula({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const admin = await getAdmin();
  if (!admin) redirect("/entrar");

  const { slug } = await params;
  const data = await getLesson(slug, null, true);
  if (!data) notFound();
  const { lesson, module, subject, course, videos, resources } = data;

  return (
    <div className="container-page" style={{ padding: "32px 20px", maxWidth: 820 }}>
      {course ? (
        <Link href={`/admin/curso/${course.slug}`} className="muted" style={{ fontSize: "0.9rem" }}>
          ← {course.title}
        </Link>
      ) : (
        <Link href={`/admin/materia/${subject.slug}`} className="muted" style={{ fontSize: "0.9rem" }}>
          ← {subject.title}
        </Link>
      )}
      <div className="muted" style={{ fontSize: "0.85rem", margin: "6px 0 14px" }}>
        <Link href={`/admin/materia/${subject.slug}`} className="muted">
          {subject.title}
        </Link>
        {" › "}
        {module.title}
      </div>

      {/* Editar aula */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
        <h1 style={{ fontSize: "1.5rem" }}>Editar aula</h1>
        {!lesson.active && (
          <span className="badge" style={{ background: "var(--surface-2)", color: "var(--danger)" }}>
            oculta do público
          </span>
        )}
        <form action={toggleLessonActive} style={{ marginLeft: "auto" }}>
          <input type="hidden" name="id" value={lesson.id} />
          <input type="hidden" name="active" value={(!lesson.active).toString()} />
          <input type="hidden" name="subject_slug" value={subject.slug} />
          <input type="hidden" name="lesson_slug" value={lesson.slug} />
          <button className="btn btn-ghost btn-sm" style={lesson.active ? { color: "var(--danger)" } : { color: "var(--success)" }}>
            {lesson.active ? "Desativar aula" : "Ativar aula"}
          </button>
        </form>
      </div>
      <form action={updateLesson} className="card" style={{ padding: 20, display: "grid", gap: 12 }}>
        <input type="hidden" name="id" value={lesson.id} />
        <input type="hidden" name="slug" value={lesson.slug} />
        <div>
          <label className="label">Título</label>
          <input name="title" className="input" defaultValue={lesson.title} required />
        </div>
        <div>
          <label className="label">Resumo (aparece na lista)</label>
          <input name="summary" className="input" defaultValue={lesson.summary ?? ""} />
        </div>
        <div>
          <label className="label">Conteúdo / artigo da aula</label>
          <textarea name="content" className="input" rows={8} defaultValue={lesson.content ?? ""} style={{ resize: "vertical", fontFamily: "inherit" }} placeholder="Texto da aula. Separe parágrafos com linha em branco." />
        </div>
        <div style={{ maxWidth: 200 }}>
          <label className="label">Duração (min)</label>
          <input name="duration_min" type="number" min={0} className="input" defaultValue={lesson.duration_min ?? ""} />
        </div>
        <div>
          <button className="btn btn-primary btn-sm">Salvar aula</button>
          <Link href={`/aula/${lesson.slug}`} target="_blank" className="btn btn-ghost btn-sm" style={{ marginLeft: 8 }}>
            Ver página pública ↗
          </Link>
        </div>
      </form>

      {/* Vídeos */}
      <h2 style={{ fontSize: "1.25rem", margin: "30px 0 12px" }}>🎥 Vídeos</h2>
      <div style={{ display: "grid", gap: 8, marginBottom: 14 }}>
        {videos.length === 0 && <p className="muted">Nenhum vídeo ainda.</p>}
        {videos.map((v) => (
          <div key={v.id} className="card" style={{ padding: "10px 14px", display: "flex", alignItems: "center", gap: 10, opacity: v.active ? 1 : 0.55 }}>
            <span className="chip">{v.kind}</span>
            <span style={{ flex: 1, minWidth: 0 }}>
              <span style={{ fontWeight: 600, display: "block" }}>
                {v.title}
                {!v.active && (
                  <span className="badge" style={{ marginLeft: 8, background: "var(--surface-2)", color: "var(--danger)" }}>oculto</span>
                )}
              </span>
              <a href={v.url} target="_blank" rel="noreferrer" className="muted" style={{ fontSize: "0.78rem", wordBreak: "break-all" }}>
                {v.teacher ? `${v.teacher} · ` : ""}{v.url}
              </a>
            </span>
            <form action={toggleVideoActive}>
              <input type="hidden" name="id" value={v.id} />
              <input type="hidden" name="active" value={(!v.active).toString()} />
              <input type="hidden" name="lesson_slug" value={lesson.slug} />
              <button className="btn btn-ghost btn-sm" style={v.active ? { color: "var(--danger)" } : { color: "var(--success)" }}>
                {v.active ? "Desativar" : "Ativar"}
              </button>
            </form>
            <form action={deleteVideo}>
              <input type="hidden" name="id" value={v.id} />
              <input type="hidden" name="lesson_slug" value={lesson.slug} />
              <button className="btn btn-ghost btn-sm" style={{ color: "var(--danger)" }}>Excluir</button>
            </form>
          </div>
        ))}
      </div>

      <form action={createVideo} className="card" style={{ padding: 16, display: "grid", gap: 10 }}>
        <strong style={{ fontSize: "0.9rem" }}>Adicionar vídeo</strong>
        <input type="hidden" name="lesson_id" value={lesson.id} />
        <input type="hidden" name="lesson_slug" value={lesson.slug} />
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input name="title" className="input" placeholder="Título do vídeo" required style={{ flex: 2, minWidth: 180 }} />
          <input name="teacher" className="input" placeholder="Professor" style={{ flex: 1, minWidth: 120 }} />
          <select name="kind" className="input" defaultValue="video" style={{ flex: 1, minWidth: 120 }}>
            <option value="video">Vídeo (embutir)</option>
            <option value="search">Busca no YouTube</option>
            <option value="channel">Canal</option>
            <option value="playlist">Playlist</option>
          </select>
        </div>
        <input name="url" className="input" placeholder="https://www.youtube.com/watch?v=..." required />
        <div>
          <button className="btn btn-accent btn-sm">+ Adicionar vídeo</button>
          <span className="muted" style={{ fontSize: "0.78rem", marginLeft: 10 }}>
            Para embutir, use o link do vídeo (o ID é extraído automaticamente).
          </span>
        </div>
      </form>

      {/* Recursos / artigos */}
      <h2 style={{ fontSize: "1.25rem", margin: "30px 0 12px" }}>📚 Materiais / artigos</h2>
      <div style={{ display: "grid", gap: 8, marginBottom: 14 }}>
        {resources.length === 0 && <p className="muted">Nenhum material ainda.</p>}
        {resources.map((r) => (
          <div key={r.id} className="card" style={{ padding: "10px 14px", display: "flex", alignItems: "center", gap: 10 }}>
            <span className="chip">{r.type}</span>
            <span style={{ flex: 1, minWidth: 0 }}>
              <span style={{ fontWeight: 600, display: "block" }}>{r.title}</span>
              <a href={r.url} target="_blank" rel="noreferrer" className="muted" style={{ fontSize: "0.78rem", wordBreak: "break-all" }}>{r.url}</a>
            </span>
            <form action={deleteResource}>
              <input type="hidden" name="id" value={r.id} />
              <input type="hidden" name="lesson_slug" value={lesson.slug} />
              <button className="btn btn-ghost btn-sm" style={{ color: "var(--danger)" }}>Excluir</button>
            </form>
          </div>
        ))}
      </div>

      <form action={createResource} className="card" style={{ padding: 16, display: "grid", gap: 10 }}>
        <strong style={{ fontSize: "0.9rem" }}>Adicionar material</strong>
        <input type="hidden" name="lesson_id" value={lesson.id} />
        <input type="hidden" name="lesson_slug" value={lesson.slug} />
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input name="title" className="input" placeholder="Título do material" required style={{ flex: 2, minWidth: 180 }} />
          <select name="type" className="input" defaultValue="artigo" style={{ flex: 1, minWidth: 120 }}>
            <option value="artigo">Artigo</option>
            <option value="pdf">PDF</option>
            <option value="livro">Livro</option>
            <option value="link">Link</option>
          </select>
        </div>
        <input name="url" className="input" placeholder="https://..." required />
        <div>
          <button className="btn btn-accent btn-sm">+ Adicionar material</button>
        </div>
      </form>
    </div>
  );
}
