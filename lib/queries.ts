import { db } from "./db";
import { TEACHERS, teacherSlug } from "./teachers";

// ---------- Tipos ----------

export type Subject = {
  id: number;
  slug: string;
  title: string;
  description: string | null;
  semester: number;
  area: string | null;
  hours: string | null;
  sort_order: number;
  course_id: number | null;
};

export type Course = {
  id: number;
  slug: string;
  title: string;
  description: string | null;
  kind: string; // faculdade | tematico | ebd
  emoji: string | null;
  sort_order: number;
  active: boolean;
};

export type CourseWithProgress = Course & {
  subjectCount: number;
  total: number;
  completed: number;
};

export type Module = {
  id: number;
  subject_id: number;
  slug: string;
  title: string;
  description: string | null;
  sort_order: number;
  active: boolean;
};

export type Lesson = {
  id: number;
  module_id: number;
  slug: string;
  title: string;
  summary: string | null;
  content: string | null;
  duration_min: number | null;
  sort_order: number;
  active: boolean;
};

export type Video = {
  id: number;
  lesson_id: number;
  title: string;
  teacher: string | null;
  url: string;
  youtube_id: string | null;
  kind: string;
  sort_order: number;
  active: boolean;
};

export type Resource = {
  id: number;
  lesson_id: number;
  title: string;
  url: string;
  type: string;
  sort_order: number;
};

export type CommentWithAuthor = {
  id: number;
  lesson_id: number;
  user_id: number;
  parent_id: number | null;
  body: string;
  created_at: string;
  author_name: string;
  author_avatar: string | null;
};

export type SubjectWithProgress = Subject & {
  total: number;
  completed: number;
};

// ---------- Progresso ----------

async function doneSlugs(userId: number): Promise<Set<string>> {
  const rows: Array<{ lesson_slug: string }> = await db("progress")
    .select("lesson_slug")
    .where({ user_id: userId, done: true });
  return new Set(rows.map((r) => r.lesson_slug));
}

export async function toggleProgress(
  userId: number,
  lessonSlug: string,
  done: boolean,
): Promise<void> {
  await db("progress")
    .insert({
      user_id: userId,
      lesson_slug: lessonSlug,
      done,
      updated_at: db.fn.now(),
    })
    .onConflict(["user_id", "lesson_slug"])
    .merge({ done, updated_at: db.fn.now() });
}

// Só conta aulas VISÍVEIS (aula, módulo e curso ativos).
function visibleLessonsQuery() {
  return db("lessons")
    .join("modules", "lessons.module_id", "modules.id")
    .join("subjects", "modules.subject_id", "subjects.id")
    .leftJoin("courses", "subjects.course_id", "courses.id")
    .where("lessons.active", true)
    .andWhere("modules.active", true)
    .andWhere((b) => b.where("courses.active", true).orWhereNull("courses.id"));
}

export async function getOverallProgress(
  userId: number | null,
): Promise<{ total: number; completed: number }> {
  const lessonSlugs: Array<{ slug: string }> = await visibleLessonsQuery().select(
    "lessons.slug as slug",
  );
  const total = lessonSlugs.length;
  if (!userId) return { total, completed: 0 };
  const done = await doneSlugs(userId);
  const completed = lessonSlugs.filter((l) => done.has(l.slug)).length;
  return { total, completed };
}

// ---------- Currículo (painel) ----------

export type Semester = {
  number: number;
  subjects: SubjectWithProgress[];
};

export async function getCurriculum(
  userId: number | null,
  includeInactive = false,
): Promise<Semester[]> {
  const subjects: Subject[] = await db("subjects")
    .select("*")
    .orderBy([
      { column: "semester", order: "asc" },
      { column: "sort_order", order: "asc" },
    ]);

  // lições por subject (via módulos) — só conta aulas/módulos ativos no público
  const q = db("lessons")
    .join("modules", "lessons.module_id", "modules.id")
    .select("lessons.slug as slug", "modules.subject_id as subject_id");
  if (!includeInactive)
    q.where("lessons.active", true).andWhere("modules.active", true);
  const lessonRows: Array<{ slug: string; subject_id: number }> = await q;

  const done = userId ? await doneSlugs(userId) : new Set<string>();

  const totals = new Map<number, { total: number; completed: number }>();
  for (const row of lessonRows) {
    const acc = totals.get(row.subject_id) ?? { total: 0, completed: 0 };
    acc.total += 1;
    if (done.has(row.slug)) acc.completed += 1;
    totals.set(row.subject_id, acc);
  }

  const withProgress: SubjectWithProgress[] = subjects.map((s) => ({
    ...s,
    total: totals.get(s.id)?.total ?? 0,
    completed: totals.get(s.id)?.completed ?? 0,
  }));

  const bySemester = new Map<number, SubjectWithProgress[]>();
  for (const s of withProgress) {
    const arr = bySemester.get(s.semester) ?? [];
    arr.push(s);
    bySemester.set(s.semester, arr);
  }

  return [...bySemester.keys()]
    .sort((a, b) => a - b)
    .map((number) => ({ number, subjects: bySemester.get(number)! }));
}

// ---------- Cursos ----------

export async function getCourses(
  userId: number | null,
  includeInactive = false,
): Promise<CourseWithProgress[]> {
  const cq = db("courses").select("*").orderBy("sort_order");
  if (!includeInactive) cq.where("active", true);
  const courses: Course[] = await cq;

  const lq = db("lessons")
    .join("modules", "lessons.module_id", "modules.id")
    .join("subjects", "modules.subject_id", "subjects.id")
    .select("lessons.slug as slug", "subjects.course_id as course_id");
  if (!includeInactive)
    lq.where("lessons.active", true).andWhere("modules.active", true);
  const lessonRows: Array<{ slug: string; course_id: number | null }> = await lq;

  const subjRows: Array<{ course_id: number | null }> = await db(
    "subjects",
  ).select("course_id");

  const done = userId ? await doneSlugs(userId) : new Set<string>();

  return courses.map((c) => {
    const ls = lessonRows.filter((l) => l.course_id === c.id);
    return {
      ...c,
      subjectCount: subjRows.filter((s) => s.course_id === c.id).length,
      total: ls.length,
      completed: ls.filter((l) => done.has(l.slug)).length,
    };
  });
}

export async function getCourse(
  slug: string,
  includeInactive = false,
): Promise<Course | null> {
  const c = await db("courses").where({ slug }).first();
  if (!c) return null;
  if (!includeInactive && !c.active) return null;
  return c as Course;
}

export type CertificateData = {
  course: Course;
  studentName: string;
  totalHours: number;
  completedAt: string; // ISO date
  totalLessons: number;
};

/** Soma horas de strings tipo "60h", "40h"; ignora "—", vazios e não-numéricos. */
export function parseHours(hours: string | null | undefined): number {
  if (!hours) return 0;
  const m = String(hours).match(/(\d+)/);
  return m ? Number(m[1]) : 0;
}

/**
 * Dados do certificado. Retorna null se o curso não existir / estiver inativo
 * ou se o aluno não concluiu 100% das aulas visíveis.
 */
export async function getCertificateData(
  userId: number,
  courseSlug: string,
  studentName: string,
): Promise<CertificateData | null> {
  const course = await getCourse(courseSlug);
  if (!course) return null;

  const lessonRows: Array<{ slug: string }> = await db("lessons")
    .join("modules", "lessons.module_id", "modules.id")
    .join("subjects", "modules.subject_id", "subjects.id")
    .where("subjects.course_id", course.id)
    .andWhere("lessons.active", true)
    .andWhere("modules.active", true)
    .select("lessons.slug as slug");

  const totalLessons = lessonRows.length;
  if (totalLessons === 0) return null;

  const done = await doneSlugs(userId);
  const completed = lessonRows.filter((l) => done.has(l.slug)).length;
  if (completed < totalLessons) return null;

  const subjects: Array<{ hours: string | null }> = await db("subjects")
    .where({ course_id: course.id })
    .select("hours");
  const totalHours = subjects.reduce((n, s) => n + parseHours(s.hours), 0);

  const slugs = lessonRows.map((l) => l.slug);
  const last: { updated_at: string } | undefined = await db("progress")
    .where({ user_id: userId, done: true })
    .whereIn("lesson_slug", slugs)
    .orderBy("updated_at", "desc")
    .select("updated_at")
    .first();

  return {
    course,
    studentName,
    totalHours,
    completedAt: last?.updated_at
      ? new Date(last.updated_at).toISOString()
      : new Date().toISOString(),
    totalLessons,
  };
}

export type ResumeInfo = {
  lesson_slug: string;
  lesson_title: string;
  subject_title: string;
  course_slug: string | null;
  course_title: string | null;
} | null;

// Última aula com atividade do usuário (usa progress.updated_at).
// Se courseId for informado, restringe àquele curso.
export async function getResume(
  userId: number,
  courseId?: number,
): Promise<ResumeInfo> {
  let q = db("progress")
    .join("lessons", "lessons.slug", "progress.lesson_slug")
    .join("modules", "lessons.module_id", "modules.id")
    .join("subjects", "modules.subject_id", "subjects.id")
    .leftJoin("courses", "subjects.course_id", "courses.id")
    .where("progress.user_id", userId)
    .andWhere("lessons.active", true)
    .andWhere("modules.active", true)
    .andWhere((b) => b.where("courses.active", true).orWhereNull("courses.id"))
    .orderBy("progress.updated_at", "desc")
    .select(
      "lessons.slug as lesson_slug",
      "lessons.title as lesson_title",
      "subjects.title as subject_title",
      "courses.slug as course_slug",
      "courses.title as course_title",
    );
  if (courseId != null) q = q.where("subjects.course_id", courseId);
  const row = await q.first();
  return (row as ResumeInfo) ?? null;
}

// ---------- Catálogo com filtros ----------

export type CatalogSubject = SubjectWithProgress & { teachers: string[] };

// Matérias com progresso + professores (para a tela com filtros).
// Se courseId for informado, retorna só as matérias daquele curso.
export async function getCatalog(
  userId: number | null,
  courseId?: number,
  includeInactive = false,
): Promise<CatalogSubject[]> {
  const semesters = await getCurriculum(userId, includeInactive);
  let subjects = semesters.flatMap((s) => s.subjects);
  if (courseId != null)
    subjects = subjects.filter((s) => s.course_id === courseId);

  const rows: Array<{ subject_id: number; teacher: string }> = await db(
    "videos",
  )
    .join("lessons", "videos.lesson_id", "lessons.id")
    .join("modules", "lessons.module_id", "modules.id")
    .whereNotNull("videos.teacher")
    .distinct("modules.subject_id as subject_id", "videos.teacher as teacher");

  const map = new Map<number, Set<string>>();
  for (const r of rows) {
    const set = map.get(r.subject_id) ?? new Set<string>();
    set.add(r.teacher);
    map.set(r.subject_id, set);
  }

  return subjects.map((s) => ({
    ...s,
    teachers: [...(map.get(s.id) ?? new Set<string>())].sort(),
  }));
}

export type TeacherLesson = {
  slug: string;
  lesson_title: string;
  module_title: string;
  subject_title: string;
  subject_slug: string;
  semester: number;
};

// Aulas que têm vídeo de um professor específico (para a página do professor).
export async function getLessonsByTeacher(
  teacher: string,
): Promise<TeacherLesson[]> {
  const rows: Array<TeacherLesson & { sort: number }> = await db("videos")
    .join("lessons", "videos.lesson_id", "lessons.id")
    .join("modules", "lessons.module_id", "modules.id")
    .join("subjects", "modules.subject_id", "subjects.id")
    .where("videos.teacher", teacher)
    .andWhere("videos.active", true)
    .andWhere("lessons.active", true)
    .andWhere("modules.active", true)
    .orderBy("subjects.sort_order")
    .orderBy("modules.sort_order")
    .orderBy("lessons.sort_order")
    .select(
      "lessons.slug as slug",
      "lessons.title as lesson_title",
      "modules.title as module_title",
      "subjects.title as subject_title",
      "subjects.slug as subject_slug",
      "subjects.semester as semester",
    );
  // dedupe por slug preservando ordem
  const seen = new Set<string>();
  const out: TeacherLesson[] = [];
  for (const r of rows) {
    if (seen.has(r.slug)) continue;
    seen.add(r.slug);
    out.push(r);
  }
  return out;
}

// ---------- Detalhe da matéria ----------

export type ModuleWithLessons = Module & {
  lessons: Array<Lesson & { done: boolean; video_count: number }>;
};

export type SubjectDetail = {
  subject: Subject;
  modules: ModuleWithLessons[];
  total: number;
  completed: number;
  course: Course | null;
};

export type CourseAdminSubject = Subject & {
  modules: ModuleWithLessons[];
};

export type CourseAdminTree = {
  course: Course;
  subjects: CourseAdminSubject[];
};

async function modulesWithLessonsForSubjects(
  subjectIds: number[],
  userId: number | null,
  includeInactive: boolean,
): Promise<Map<number, ModuleWithLessons[]>> {
  const result = new Map<number, ModuleWithLessons[]>();
  if (subjectIds.length === 0) return result;

  const modQ = db("modules")
    .whereIn("subject_id", subjectIds)
    .orderBy("sort_order");
  if (!includeInactive) modQ.andWhere("active", true);
  const modules: Module[] = await modQ;

  const moduleIds = modules.map((m) => m.id);
  const lessQ =
    moduleIds.length > 0
      ? db("lessons").whereIn("module_id", moduleIds).orderBy("sort_order")
      : null;
  if (lessQ && !includeInactive) lessQ.andWhere("active", true);
  const lessons: Lesson[] = lessQ ? await lessQ : [];

  const lessonIds = lessons.map((l) => l.id);
  const videoCounts: Array<{ lesson_id: number; count: string }> =
    lessonIds.length
      ? await db("videos")
          .whereIn("lesson_id", lessonIds)
          .select("lesson_id")
          .count("* as count")
          .groupBy("lesson_id")
      : [];
  const videoCountMap = new Map(
    videoCounts.map((v) => [v.lesson_id, Number(v.count)]),
  );

  const done = userId ? await doneSlugs(userId) : new Set<string>();

  for (const sid of subjectIds) {
    const subjectMods = modules.filter((m) => m.subject_id === sid);
    const withLessons: ModuleWithLessons[] = subjectMods.map((m) => ({
      ...m,
      lessons: lessons
        .filter((l) => l.module_id === m.id)
        .map((l) => ({
          ...l,
          done: done.has(l.slug),
          video_count: videoCountMap.get(l.id) ?? 0,
        })),
    }));
    result.set(sid, withLessons);
  }
  return result;
}

export async function getSubject(
  slug: string,
  userId: number | null,
  includeInactive = false,
): Promise<SubjectDetail | null> {
  const subject: Subject | undefined = await db("subjects")
    .where({ slug })
    .first();
  if (!subject) return null;

  const course: Course | null = subject.course_id
    ? ((await db("courses").where({ id: subject.course_id }).first()) as
        | Course
        | undefined) ?? null
    : null;

  const bySubject = await modulesWithLessonsForSubjects(
    [subject.id],
    userId,
    includeInactive,
  );
  const modules = bySubject.get(subject.id) ?? [];
  let total = 0;
  let completed = 0;
  for (const m of modules) {
    for (const l of m.lessons) {
      total += 1;
      if (l.done) completed += 1;
    }
  }

  return { subject, modules, total, completed, course };
}

/** Árvore completa do curso para o painel admin (matérias → módulos → aulas). */
export async function getCourseAdminTree(
  slug: string,
): Promise<CourseAdminTree | null> {
  const course = await getCourse(slug, true);
  if (!course) return null;

  const subjects: Subject[] = await db("subjects")
    .where({ course_id: course.id })
    .orderBy("semester")
    .orderBy("sort_order");

  const bySubject = await modulesWithLessonsForSubjects(
    subjects.map((s) => s.id),
    null,
    true,
  );

  return {
    course,
    subjects: subjects.map((s) => ({
      ...s,
      modules: bySubject.get(s.id) ?? [],
    })),
  };
}

// Professores de referência de uma matéria (distintos, a partir dos vídeos).
export async function getSubjectTeachers(
  subjectId: number,
): Promise<string[]> {
  const rows: Array<{ teacher: string | null }> = await db("videos")
    .join("lessons", "videos.lesson_id", "lessons.id")
    .join("modules", "lessons.module_id", "modules.id")
    .where("modules.subject_id", subjectId)
    .whereNotNull("videos.teacher")
    .distinct("videos.teacher");
  return rows.map((r) => r.teacher!).filter(Boolean);
}

// ---------- Detalhe da aula ----------

export type LessonNav = { slug: string; title: string } | null;

export type LessonDetail = {
  lesson: Lesson;
  module: Module;
  subject: Subject;
  course: Course | null;
  videos: Video[];
  resources: Resource[];
  done: boolean;
  prev: LessonNav;
  next: LessonNav;
};

export async function getLesson(
  slug: string,
  userId: number | null,
  includeInactive = false,
): Promise<LessonDetail | null> {
  const lesson: Lesson | undefined = await db("lessons")
    .where({ slug })
    .first();
  if (!lesson) return null;

  const module: Module = await db("modules")
    .where({ id: lesson.module_id })
    .first();
  const subject: Subject = await db("subjects")
    .where({ id: module.subject_id })
    .first();
  const course = subject.course_id
    ? await db("courses").where({ id: subject.course_id }).first()
    : null;

  // No público, aula/módulo/curso inativos ficam ocultos (404).
  if (
    !includeInactive &&
    (!lesson.active || !module.active || (course && !course.active))
  ) {
    return null;
  }

  const videoQ = db("videos")
    .where({ lesson_id: lesson.id })
    .orderBy("sort_order");
  if (!includeInactive) videoQ.andWhere("active", true);
  const videos: Video[] = await videoQ;
  const resources: Resource[] = await db("resources")
    .where({ lesson_id: lesson.id })
    .orderBy("sort_order");

  // navegação prev/next dentro da mesma matéria (só itens ativos no público)
  const modQ = db("modules")
    .where({ subject_id: subject.id })
    .orderBy("sort_order");
  if (!includeInactive) modQ.andWhere("active", true);
  const modules: Module[] = await modQ;
  const moduleIds = modules.map((m) => m.id);
  const sibQ = db("lessons").whereIn("module_id", moduleIds).orderBy("sort_order");
  if (!includeInactive) sibQ.andWhere("active", true);
  const siblingLessons: Lesson[] = await sibQ;
  // ordena por (ordem do módulo, ordem da aula)
  const moduleOrder = new Map(modules.map((m, i) => [m.id, i]));
  const ordered = siblingLessons.sort((a, b) => {
    const ma = moduleOrder.get(a.module_id) ?? 0;
    const mb = moduleOrder.get(b.module_id) ?? 0;
    if (ma !== mb) return ma - mb;
    return a.sort_order - b.sort_order;
  });
  const idx = ordered.findIndex((l) => l.id === lesson.id);
  const prev = idx > 0 ? ordered[idx - 1] : null;
  const next = idx < ordered.length - 1 ? ordered[idx + 1] : null;

  const done = userId
    ? !!(await db("progress")
        .where({ user_id: userId, lesson_slug: slug, done: true })
        .first())
    : false;

  return {
    lesson,
    module,
    subject,
    course: (course as Course | null) ?? null,
    videos,
    resources,
    done,
    prev: prev ? { slug: prev.slug, title: prev.title } : null,
    next: next ? { slug: next.slug, title: next.title } : null,
  };
}

// ---------- Comentários ----------

export async function getComments(
  lessonId: number,
): Promise<CommentWithAuthor[]> {
  const rows: CommentWithAuthor[] = await db("comments")
    .join("users", "comments.user_id", "users.id")
    .where({ lesson_id: lessonId })
    .orderBy("comments.created_at", "asc")
    .select(
      "comments.id",
      "comments.lesson_id",
      "comments.user_id",
      "comments.parent_id",
      "comments.body",
      "comments.created_at",
      "users.name as author_name",
      "users.avatar_url as author_avatar",
    );
  return rows;
}

export async function addComment(
  userId: number,
  lessonId: number,
  body: string,
  parentId: number | null = null,
): Promise<void> {
  await db("comments").insert({
    user_id: userId,
    lesson_id: lessonId,
    parent_id: parentId,
    body,
  });
}

export async function deleteComment(
  commentId: number,
  userId: number,
  isAdmin: boolean,
): Promise<void> {
  const q = db("comments").where({ id: commentId });
  if (!isAdmin) q.andWhere({ user_id: userId });
  await q.del();
}

// ---------- Anotações & favoritos ----------

export type NoteRow = {
  lesson_slug: string;
  body: string;
  updated_at: string;
  lesson_title?: string;
};

export type BookmarkRow = {
  lesson_slug: string;
  created_at: string;
  lesson_title?: string;
};

export async function getNote(
  userId: number,
  lessonSlug: string,
): Promise<string> {
  const row = await db("notes")
    .where({ user_id: userId, lesson_slug: lessonSlug })
    .first();
  return (row?.body as string) ?? "";
}

export async function upsertNote(
  userId: number,
  lessonSlug: string,
  body: string,
): Promise<void> {
  await db("notes")
    .insert({
      user_id: userId,
      lesson_slug: lessonSlug,
      body,
      updated_at: db.fn.now(),
    })
    .onConflict(["user_id", "lesson_slug"])
    .merge({ body, updated_at: db.fn.now() });
}

export async function isBookmarked(
  userId: number,
  lessonSlug: string,
): Promise<boolean> {
  const row = await db("bookmarks")
    .where({ user_id: userId, lesson_slug: lessonSlug })
    .first();
  return !!row;
}

export async function toggleBookmark(
  userId: number,
  lessonSlug: string,
): Promise<boolean> {
  const existing = await db("bookmarks")
    .where({ user_id: userId, lesson_slug: lessonSlug })
    .first();
  if (existing) {
    await db("bookmarks")
      .where({ user_id: userId, lesson_slug: lessonSlug })
      .del();
    return false;
  }
  await db("bookmarks").insert({
    user_id: userId,
    lesson_slug: lessonSlug,
  });
  return true;
}

export async function listNotes(userId: number): Promise<NoteRow[]> {
  const rows: NoteRow[] = await db("notes")
    .leftJoin("lessons", "notes.lesson_slug", "lessons.slug")
    .where("notes.user_id", userId)
    .andWhere("notes.body", "!=", "")
    .orderBy("notes.updated_at", "desc")
    .select(
      "notes.lesson_slug",
      "notes.body",
      "notes.updated_at",
      "lessons.title as lesson_title",
    );
  return rows;
}

export async function listBookmarks(userId: number): Promise<BookmarkRow[]> {
  const rows: BookmarkRow[] = await db("bookmarks")
    .leftJoin("lessons", "bookmarks.lesson_slug", "lessons.slug")
    .where("bookmarks.user_id", userId)
    .orderBy("bookmarks.created_at", "desc")
    .select(
      "bookmarks.lesson_slug",
      "bookmarks.created_at",
      "lessons.title as lesson_title",
    );
  return rows;
}

// ---------- Busca global ----------

export type SearchResults = {
  courses: Array<{ slug: string; title: string; description: string | null; emoji: string | null }>;
  subjects: Array<{ slug: string; title: string; description: string | null }>;
  lessons: Array<{ slug: string; title: string; summary: string | null }>;
  teachers: Array<{ name: string; slug: string; tradition: string }>;
};

export async function searchAll(q: string): Promise<SearchResults> {
  const term = q.trim();
  const empty: SearchResults = {
    courses: [],
    subjects: [],
    lessons: [],
    teachers: [],
  };
  if (term.length < 2) return empty;

  const like = `%${term}%`;

  const [courses, subjects, lessons] = await Promise.all([
    db("courses")
      .where("active", true)
      .andWhere((b) =>
        b.whereILike("title", like).orWhereILike("description", like),
      )
      .orderBy("sort_order")
      .limit(12)
      .select("slug", "title", "description", "emoji"),
    db("subjects")
      .leftJoin("courses", "subjects.course_id", "courses.id")
      .where((b) =>
        b.where("courses.active", true).orWhereNull("courses.id"),
      )
      .andWhere((b) =>
        b
          .whereILike("subjects.title", like)
          .orWhereILike("subjects.description", like),
      )
      .orderBy("subjects.sort_order")
      .limit(16)
      .select(
        "subjects.slug",
        "subjects.title",
        "subjects.description",
      ),
    db("lessons")
      .join("modules", "lessons.module_id", "modules.id")
      .join("subjects", "modules.subject_id", "subjects.id")
      .leftJoin("courses", "subjects.course_id", "courses.id")
      .where("lessons.active", true)
      .andWhere("modules.active", true)
      .andWhere((b) =>
        b.where("courses.active", true).orWhereNull("courses.id"),
      )
      .andWhere((b) =>
        b
          .whereILike("lessons.title", like)
          .orWhereILike("lessons.summary", like)
          .orWhereILike("lessons.content", like),
      )
      .orderBy("lessons.sort_order")
      .limit(24)
      .select("lessons.slug", "lessons.title", "lessons.summary"),
  ]);

  // professores: filtro em memória (whitelist)
  const qLower = term.toLowerCase();
  const teachers = Object.values(TEACHERS)
    .filter(
      (t) =>
        t.name.toLowerCase().includes(qLower) ||
        t.tradition.toLowerCase().includes(qLower) ||
        t.areas.some((a) => a.toLowerCase().includes(qLower)),
    )
    .slice(0, 12)
    .map((t) => ({
      name: t.name,
      slug: teacherSlug(t.name),
      tradition: t.tradition,
    }));

  return {
    courses: courses as SearchResults["courses"],
    subjects: subjects as SearchResults["subjects"],
    lessons: lessons as SearchResults["lessons"],
    teachers,
  };
}

// ---------- Gamificação ----------

export type Milestone = {
  threshold: number;
  label: string;
  unlocked: boolean;
};

export type Gamification = {
  streak: number;
  completedLessons: number;
  milestones: Milestone[];
};

const MILESTONES: Array<{ threshold: number; label: string }> = [
  { threshold: 1, label: "Primeira aula" },
  { threshold: 5, label: "Em ritmo" },
  { threshold: 10, label: "Estudante dedicado" },
  { threshold: 25, label: "Discípulo perseverante" },
  { threshold: 50, label: "Teólogo em formação" },
  { threshold: 100, label: "Centurião dos estudos" },
];

function dateKeySaoPaulo(d: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

function addDaysKey(key: string, delta: number): string {
  const [y, m, d] = key.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + delta);
  return dt.toISOString().slice(0, 10);
}

export async function getGamification(userId: number): Promise<Gamification> {
  const rows: Array<{ updated_at: string; done: boolean }> = await db(
    "progress",
  )
    .where({ user_id: userId })
    .select("updated_at", "done");

  const daySet = new Set<string>();
  for (const r of rows) {
    daySet.add(dateKeySaoPaulo(new Date(r.updated_at)));
  }

  const today = dateKeySaoPaulo(new Date());
  let streak = 0;
  let cursor = today;
  if (!daySet.has(today)) {
    cursor = addDaysKey(today, -1);
  }
  while (daySet.has(cursor)) {
    streak += 1;
    cursor = addDaysKey(cursor, -1);
  }

  const done = await doneSlugs(userId);
  const completedLessons = done.size;
  const milestones = MILESTONES.map((m) => ({
    ...m,
    unlocked: completedLessons >= m.threshold,
  }));

  return { streak, completedLessons, milestones };
}

// ---------- Quiz ----------

export type QuizQuestion = {
  id: number;
  module_id: number;
  question: string;
  options: string[];
  correct_index: number;
  explanation: string | null;
  sort_order: number;
};

export type QuizAttempt = {
  id: number;
  user_id: number;
  module_id: number;
  score: number;
  answers: number[];
  created_at: string;
};

function parseOptions(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw.map(String);
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.map(String) : [];
    } catch {
      return [];
    }
  }
  return [];
}

export async function getModuleQuiz(
  moduleId: number,
): Promise<QuizQuestion[]> {
  const rows = await db("quiz_questions")
    .where({ module_id: moduleId })
    .orderBy("sort_order")
    .orderBy("id");
  return rows.map((r: Record<string, unknown>) => ({
    id: r.id as number,
    module_id: r.module_id as number,
    question: r.question as string,
    options: parseOptions(r.options),
    correct_index: r.correct_index as number,
    explanation: (r.explanation as string | null) ?? null,
    sort_order: r.sort_order as number,
  }));
}

export async function getBestQuizAttempt(
  userId: number,
  moduleId: number,
): Promise<QuizAttempt | null> {
  const row = await db("quiz_attempts")
    .where({ user_id: userId, module_id: moduleId })
    .orderBy("score", "desc")
    .orderBy("created_at", "desc")
    .first();
  if (!row) return null;
  return {
    id: row.id,
    user_id: row.user_id,
    module_id: row.module_id,
    score: row.score,
    answers: parseOptions(row.answers).map(Number),
    created_at: row.created_at,
  };
}

export type QuizSubmitResult = {
  score: number;
  total: number;
  results: Array<{
    questionId: number;
    correct: boolean;
    correctIndex: number;
    explanation: string | null;
  }>;
};

export async function submitQuizAttempt(
  userId: number,
  moduleId: number,
  answers: Record<number, number>,
): Promise<QuizSubmitResult> {
  const questions = await getModuleQuiz(moduleId);
  const results = questions.map((q) => {
    const chosen = answers[q.id];
    const correct = chosen === q.correct_index;
    return {
      questionId: q.id,
      correct,
      correctIndex: q.correct_index,
      explanation: q.explanation,
    };
  });
  const score = results.filter((r) => r.correct).length;
  const answerArr = questions.map((q) =>
    answers[q.id] !== undefined ? answers[q.id] : -1,
  );

  await db("quiz_attempts").insert({
    user_id: userId,
    module_id: moduleId,
    score,
    answers: JSON.stringify(answerArr),
  });

  return { score, total: questions.length, results };
}

export async function createQuizQuestion(data: {
  module_id: number;
  question: string;
  options: string[];
  correct_index: number;
  explanation?: string | null;
  sort_order?: number;
}): Promise<void> {
  const max = await db("quiz_questions")
    .where({ module_id: data.module_id })
    .max("sort_order as m")
    .first();
  await db("quiz_questions").insert({
    module_id: data.module_id,
    question: data.question,
    options: JSON.stringify(data.options),
    correct_index: data.correct_index,
    explanation: data.explanation ?? null,
    sort_order: data.sort_order ?? (Number(max?.m) || 0) + 1,
  });
}

export async function updateQuizQuestion(
  id: number,
  data: {
    question: string;
    options: string[];
    correct_index: number;
    explanation?: string | null;
  },
): Promise<void> {
  await db("quiz_questions")
    .where({ id })
    .update({
      question: data.question,
      options: JSON.stringify(data.options),
      correct_index: data.correct_index,
      explanation: data.explanation ?? null,
    });
}

export async function deleteQuizQuestion(id: number): Promise<void> {
  await db("quiz_questions").where({ id }).del();
}
