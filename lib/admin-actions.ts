"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "./db";
import { getAdmin } from "./auth";

async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) throw new Error("Acesso restrito a administradores.");
  return admin;
}

function adminRedirectTarget(formData: FormData, subjectSlug: string): string {
  const courseSlug = String(formData.get("course_slug") ?? "").trim();
  if (courseSlug) return `/admin/curso/${courseSlug}`;
  const redirectTo = String(formData.get("redirect_to") ?? "").trim();
  if (redirectTo.startsWith("/admin/")) return redirectTo;
  return `/admin/materia/${subjectSlug}`;
}

function revalidateAdminTree(formData: FormData, subjectSlug: string) {
  const courseSlug = String(formData.get("course_slug") ?? "").trim();
  revalidatePath(`/admin/materia/${subjectSlug}`);
  revalidatePath(`/materia/${subjectSlug}`);
  if (courseSlug) revalidatePath(`/admin/curso/${courseSlug}`);
  revalidatePath("/admin");
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 60);
}

async function uniqueSlug(
  table: string,
  base: string,
  ignoreId?: number,
): Promise<string> {
  const root = slugify(base) || "item";
  let slug = root;
  let n = 1;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const q = db(table).where({ slug });
    if (ignoreId) q.andWhereNot({ id: ignoreId });
    const existing = await q.first();
    if (!existing) return slug;
    n += 1;
    slug = `${root}-${n}`;
  }
}

// ---------------- Cursos ----------------

export async function createCourse(formData: FormData): Promise<void> {
  await requireAdmin();
  const title = String(formData.get("title") ?? "").trim();
  if (!title) return;
  const slug = await uniqueSlug("courses", title);
  const [max] = await db("courses").max("sort_order as m");
  await db("courses").insert({
    slug,
    title,
    description: String(formData.get("description") ?? "").trim() || null,
    kind: String(formData.get("kind") ?? "tematico"),
    emoji: String(formData.get("emoji") ?? "📚").trim() || "📚",
    sort_order: (Number(max?.m) || 0) + 1,
  });
  revalidatePath("/admin");
  revalidatePath("/");
}

export async function updateCourse(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const title = String(formData.get("title") ?? "").trim();
  if (!id || !title) return;
  await db("courses")
    .where({ id })
    .update({
      title,
      description: String(formData.get("description") ?? "").trim() || null,
      kind: String(formData.get("kind") ?? "tematico"),
      emoji: String(formData.get("emoji") ?? "📚").trim() || "📚",
    });
  const course = await db("courses").where({ id }).first();
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/painel");
  if (course?.slug) {
    revalidatePath(`/admin/curso/${course.slug}`);
    revalidatePath(`/curso/${course.slug}`);
  }
}

// ---------------- Ativar / desativar ----------------

export async function toggleCourseActive(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const active = formData.get("active") === "true";
  if (!id) return;
  await db("courses").where({ id }).update({ active });
  const courseSlug = String(formData.get("course_slug") ?? "").trim();
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/painel");
  if (courseSlug) revalidatePath(`/admin/curso/${courseSlug}`);
}

export async function toggleModuleActive(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const active = formData.get("active") === "true";
  const subjectSlug = String(formData.get("subject_slug") ?? "");
  if (!id) return;
  await db("modules").where({ id }).update({ active });
  revalidateAdminTree(formData, subjectSlug);
}

export async function toggleLessonActive(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const active = formData.get("active") === "true";
  const subjectSlug = String(formData.get("subject_slug") ?? "");
  const lessonSlug = String(formData.get("lesson_slug") ?? "");
  if (!id) return;
  await db("lessons").where({ id }).update({ active });
  revalidateAdminTree(formData, subjectSlug);
  if (lessonSlug) {
    revalidatePath(`/admin/aula/${lessonSlug}`);
    revalidatePath(`/aula/${lessonSlug}`);
  }
}

export async function toggleVideoActive(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const active = formData.get("active") === "true";
  const lessonSlug = String(formData.get("lesson_slug") ?? "");
  if (!id) return;
  await db("videos").where({ id }).update({ active });
  revalidatePath(`/admin/aula/${lessonSlug}`);
  revalidatePath(`/aula/${lessonSlug}`);
}

// ---------------- Matérias ----------------

export async function createSubject(formData: FormData): Promise<void> {
  await requireAdmin();
  const title = String(formData.get("title") ?? "").trim();
  if (!title) return;
  const slug = await uniqueSlug("subjects", title);
  const [max] = await db("subjects").max("sort_order as m");
  const courseId = Number(formData.get("course_id")) || null;
  await db("subjects").insert({
    slug,
    title,
    description: String(formData.get("description") ?? "").trim() || null,
    semester: Number(formData.get("semester")) || 1,
    area: String(formData.get("area") ?? "").trim() || null,
    hours: String(formData.get("hours") ?? "").trim() || null,
    course_id: courseId,
    sort_order: (Number(max?.m) || 0) + 1,
  });
  revalidatePath("/admin");
  const courseSlugField = String(formData.get("course_slug") ?? "").trim();
  if (courseSlugField) {
    revalidatePath(`/admin/curso/${courseSlugField}`);
    redirect(`/admin/curso/${courseSlugField}`);
  }
  if (courseId) {
    const course = await db("courses").where({ id: courseId }).first();
    if (course?.slug) {
      revalidatePath(`/admin/curso/${course.slug}`);
      redirect(`/admin/curso/${course.slug}`);
    }
  }
  redirect(`/admin/materia/${slug}`);
}

// muda a matéria de curso
export async function setSubjectCourse(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const courseId = Number(formData.get("course_id")) || null;
  if (!id) return;
  await db("subjects").where({ id }).update({ course_id: courseId });
  revalidatePath("/admin");
}

export async function updateSubject(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const title = String(formData.get("title") ?? "").trim();
  if (!id || !title) return;
  await db("subjects")
    .where({ id })
    .update({
      title,
      description: String(formData.get("description") ?? "").trim() || null,
      semester: Number(formData.get("semester")) || 1,
      area: String(formData.get("area") ?? "").trim() || null,
      hours: String(formData.get("hours") ?? "").trim() || null,
    });
  const subj = await db("subjects").where({ id }).first();
  revalidatePath("/admin");
  revalidatePath(`/admin/materia/${subj.slug}`);
  revalidatePath(`/materia/${subj.slug}`);
  if (subj?.course_id) {
    const course = await db("courses").where({ id: subj.course_id }).first();
    if (course?.slug) revalidatePath(`/admin/curso/${course.slug}`);
  }
}

export async function deleteSubject(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!id) return;
  const subj = await db("subjects").where({ id }).first();
  const courseSlug = String(formData.get("course_slug") ?? "").trim();
  await db("subjects").where({ id }).del();
  revalidatePath("/admin");
  if (courseSlug) {
    revalidatePath(`/admin/curso/${courseSlug}`);
    redirect(`/admin/curso/${courseSlug}`);
  }
  if (subj?.course_id) {
    const course = await db("courses").where({ id: subj.course_id }).first();
    if (course?.slug) {
      revalidatePath(`/admin/curso/${course.slug}`);
      redirect(`/admin/curso/${course.slug}`);
    }
  }
  redirect("/admin");
}

// ---------------- Módulos ----------------

export async function createModule(formData: FormData): Promise<void> {
  await requireAdmin();
  const subjectId = Number(formData.get("subject_id"));
  const subjectSlug = String(formData.get("subject_slug") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  if (!subjectId || !title) return;
  const slug = await uniqueSlug("modules", `${subjectSlug}-${title}`);
  const [max] = await db("modules")
    .where({ subject_id: subjectId })
    .max("sort_order as m");
  await db("modules").insert({
    subject_id: subjectId,
    slug,
    title,
    description: String(formData.get("description") ?? "").trim() || null,
    sort_order: (Number(max?.m) || 0) + 1,
  });
  revalidateAdminTree(formData, subjectSlug);
}

export async function updateModule(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const subjectSlug = String(formData.get("subject_slug") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  if (!id || !title) return;
  await db("modules")
    .where({ id })
    .update({
      title,
      description: String(formData.get("description") ?? "").trim() || null,
    });
  revalidateAdminTree(formData, subjectSlug);
}

export async function deleteModule(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const subjectSlug = String(formData.get("subject_slug") ?? "");
  if (!id) return;
  await db("modules").where({ id }).del();
  revalidateAdminTree(formData, subjectSlug);
}

// ---------------- Aulas ----------------

export async function createLesson(formData: FormData): Promise<void> {
  await requireAdmin();
  const moduleId = Number(formData.get("module_id"));
  const subjectSlug = String(formData.get("subject_slug") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  if (!moduleId || !title) return;
  const slug = await uniqueSlug("lessons", `${subjectSlug}-${title}`);
  const [max] = await db("lessons")
    .where({ module_id: moduleId })
    .max("sort_order as m");
  await db("lessons").insert({
    module_id: moduleId,
    slug,
    title,
    summary: String(formData.get("summary") ?? "").trim() || null,
    sort_order: (Number(max?.m) || 0) + 1,
  });
  revalidateAdminTree(formData, subjectSlug);
}

export async function updateLesson(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const slug = String(formData.get("slug") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  if (!id || !title) return;
  await db("lessons")
    .where({ id })
    .update({
      title,
      summary: String(formData.get("summary") ?? "").trim() || null,
      content: String(formData.get("content") ?? "").trim() || null,
      duration_min: Number(formData.get("duration_min")) || null,
    });
  revalidatePath(`/admin/aula/${slug}`);
  revalidatePath(`/aula/${slug}`);
  const subjectSlug = String(formData.get("subject_slug") ?? "");
  if (subjectSlug) revalidateAdminTree(formData, subjectSlug);
}

export async function deleteLesson(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const subjectSlug = String(formData.get("subject_slug") ?? "");
  if (!id) return;
  await db("lessons").where({ id }).del();
  revalidateAdminTree(formData, subjectSlug);
  redirect(adminRedirectTarget(formData, subjectSlug));
}

// ---------------- Vídeos ----------------

function extractYouTubeId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{11})/,
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m) return m[1];
  }
  return null;
}

export async function createVideo(formData: FormData): Promise<void> {
  await requireAdmin();
  const lessonId = Number(formData.get("lesson_id"));
  const lessonSlug = String(formData.get("lesson_slug") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const url = String(formData.get("url") ?? "").trim();
  if (!lessonId || !title || !url) return;

  let kind = String(formData.get("kind") ?? "search");
  let youtubeId: string | null = null;
  if (kind === "video") {
    youtubeId = extractYouTubeId(url);
    if (!youtubeId) kind = "search"; // sem id embutível, vira link
  }

  const [max] = await db("videos")
    .where({ lesson_id: lessonId })
    .max("sort_order as m");
  await db("videos").insert({
    lesson_id: lessonId,
    title,
    teacher: String(formData.get("teacher") ?? "").trim() || null,
    url,
    youtube_id: youtubeId,
    kind,
    sort_order: (Number(max?.m) || 0) + 1,
  });
  revalidatePath(`/admin/aula/${lessonSlug}`);
  revalidatePath(`/aula/${lessonSlug}`);
}

export async function deleteVideo(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const lessonSlug = String(formData.get("lesson_slug") ?? "");
  if (!id) return;
  await db("videos").where({ id }).del();
  revalidatePath(`/admin/aula/${lessonSlug}`);
  revalidatePath(`/aula/${lessonSlug}`);
}

// ---------------- Recursos / artigos ----------------

export async function createResource(formData: FormData): Promise<void> {
  await requireAdmin();
  const lessonId = Number(formData.get("lesson_id"));
  const lessonSlug = String(formData.get("lesson_slug") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const url = String(formData.get("url") ?? "").trim();
  if (!lessonId || !title || !url) return;
  const [max] = await db("resources")
    .where({ lesson_id: lessonId })
    .max("sort_order as m");
  await db("resources").insert({
    lesson_id: lessonId,
    title,
    url,
    type: String(formData.get("type") ?? "artigo"),
    sort_order: (Number(max?.m) || 0) + 1,
  });
  revalidatePath(`/admin/aula/${lessonSlug}`);
  revalidatePath(`/aula/${lessonSlug}`);
}

export async function deleteResource(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const lessonSlug = String(formData.get("lesson_slug") ?? "");
  if (!id) return;
  await db("resources").where({ id }).del();
  revalidatePath(`/admin/aula/${lessonSlug}`);
  revalidatePath(`/aula/${lessonSlug}`);
}

// ---------- Quiz ----------

export async function createQuizQuestionAction(
  formData: FormData,
): Promise<void> {
  await requireAdmin();
  const moduleId = Number(formData.get("module_id"));
  const subjectSlug = String(formData.get("subject_slug") ?? "");
  const question = String(formData.get("question") ?? "").trim();
  const opt1 = String(formData.get("opt1") ?? "").trim();
  const opt2 = String(formData.get("opt2") ?? "").trim();
  const opt3 = String(formData.get("opt3") ?? "").trim();
  const opt4 = String(formData.get("opt4") ?? "").trim();
  const correct_index = Number(formData.get("correct_index") ?? 0);
  const explanation =
    String(formData.get("explanation") ?? "").trim() || null;

  const options = [opt1, opt2, opt3, opt4].filter(Boolean);
  if (!moduleId || !question || options.length < 2) return;
  if (correct_index < 0 || correct_index >= options.length) return;

  const { createQuizQuestion } = await import("./queries");
  await createQuizQuestion({
    module_id: moduleId,
    question,
    options,
    correct_index,
    explanation,
  });
  revalidatePath(`/admin/materia/${subjectSlug}`);
  revalidatePath(`/materia/${subjectSlug}`);
}

export async function deleteQuizQuestionAction(
  formData: FormData,
): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const subjectSlug = String(formData.get("subject_slug") ?? "");
  if (!id) return;
  const { deleteQuizQuestion } = await import("./queries");
  await deleteQuizQuestion(id);
  revalidatePath(`/admin/materia/${subjectSlug}`);
  revalidatePath(`/materia/${subjectSlug}`);
}
