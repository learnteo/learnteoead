"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "./db";
import {
  clearSession,
  getUser,
  hashPassword,
  setSession,
  verifyPassword,
} from "./auth";
import { addComment, deleteComment, toggleProgress, upsertNote, toggleBookmark, submitQuizAttempt } from "./queries";
import { moderateComment } from "./moderation";

export type FormState = { error?: string; success?: string };

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// ---------- Cadastro ----------
export async function registerAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (name.length < 2) return { error: "Informe seu nome." };
  if (!isValidEmail(email)) return { error: "E-mail inválido." };
  if (password.length < 6)
    return { error: "A senha deve ter ao menos 6 caracteres." };

  const existing = await db("users").where({ email }).first();
  if (existing) return { error: "Já existe uma conta com este e-mail." };

  const password_hash = await hashPassword(password);
  const [user] = await db("users")
    .insert({ name, email, password_hash, role: "student" })
    .returning(["id", "name", "email", "role"]);

  await setSession(user);
  redirect("/painel");
}

// ---------- Login ----------
export async function loginAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!isValidEmail(email) || !password)
    return { error: "Informe e-mail e senha." };

  const user = await db("users").where({ email }).first();
  if (!user || !(await verifyPassword(password, user.password_hash)))
    return { error: "E-mail ou senha incorretos." };

  await setSession(user);
  redirect("/painel");
}

// ---------- Logout ----------
export async function logoutAction(): Promise<void> {
  await clearSession();
  redirect("/");
}

// ---------- Progresso ----------
export async function toggleProgressAction(
  lessonSlug: string,
  done: boolean,
  revalidate?: string,
): Promise<{ ok: boolean }> {
  const user = await getUser();
  if (!user) return { ok: false };
  await toggleProgress(user.id, lessonSlug, done);
  if (revalidate) revalidatePath(revalidate);
  revalidatePath("/painel");
  return { ok: true };
}

// ---------- Comentários ----------
export async function addCommentAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await getUser();
  if (!user) return { error: "Você precisa entrar para comentar." };

  const lessonId = Number(formData.get("lesson_id"));
  const lessonSlug = String(formData.get("lesson_slug") ?? "");
  const body = String(formData.get("body") ?? "").trim();
  const parentId = formData.get("parent_id")
    ? Number(formData.get("parent_id"))
    : null;

  if (!lessonId) return { error: "Aula inválida." };
  if (body.length < 2) return { error: "Escreva um comentário." };
  if (body.length > 4000) return { error: "Comentário muito longo." };

  // moderação: bloqueia links, palavrões e spam (admins passam livremente)
  if (user.role !== "admin") {
    const mod = moderateComment(body);
    if (!mod.ok) return { error: mod.reason };
  }

  await addComment(user.id, lessonId, body, parentId);
  revalidatePath(`/aula/${lessonSlug}`);
  return {};
}

export async function deleteCommentAction(
  commentId: number,
  lessonSlug: string,
): Promise<void> {
  const user = await getUser();
  if (!user) return;
  await deleteComment(commentId, user.id, user.role === "admin");
  revalidatePath(`/aula/${lessonSlug}`);
}

// ---------- Anotações & favoritos ----------
export async function saveNoteAction(
  lessonSlug: string,
  body: string,
): Promise<{ ok: boolean }> {
  const user = await getUser();
  if (!user) return { ok: false };
  if (body.length > 20000) return { ok: false };
  await upsertNote(user.id, lessonSlug, body);
  revalidatePath(`/aula/${lessonSlug}`);
  revalidatePath("/painel");
  return { ok: true };
}

export async function toggleBookmarkAction(
  lessonSlug: string,
): Promise<{ ok: boolean; bookmarked: boolean }> {
  const user = await getUser();
  if (!user) return { ok: false, bookmarked: false };
  const bookmarked = await toggleBookmark(user.id, lessonSlug);
  revalidatePath(`/aula/${lessonSlug}`);
  revalidatePath("/painel");
  return { ok: true, bookmarked };
}

// ---------- Quiz ----------
export async function submitQuizAction(
  moduleId: number,
  subjectSlug: string,
  answersJson: string,
): Promise<{
  ok: boolean;
  error?: string;
  score?: number;
  total?: number;
  results?: Array<{
    questionId: number;
    correct: boolean;
    correctIndex: number;
    explanation: string | null;
  }>;
}> {
  const user = await getUser();
  if (!user) return { ok: false, error: "Faça login para responder o quiz." };

  let answers: Record<number, number>;
  try {
    answers = JSON.parse(answersJson) as Record<number, number>;
  } catch {
    return { ok: false, error: "Respostas inválidas." };
  }

  const result = await submitQuizAttempt(user.id, moduleId, answers);
  revalidatePath(`/materia/${subjectSlug}`);
  return {
    ok: true,
    score: result.score,
    total: result.total,
    results: result.results,
  };
}

// ---------- Perfil ----------
export async function updateProfileAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await getUser();
  if (!user) return { error: "Faça login para editar o perfil." };

  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const avatarRaw = String(formData.get("avatar_url") ?? "").trim();
  const avatar_url = avatarRaw || null;

  if (name.length < 2) return { error: "Informe seu nome (mín. 2 caracteres)." };
  if (name.length > 120) return { error: "Nome muito longo." };
  if (!isValidEmail(email)) return { error: "E-mail inválido." };
  if (avatar_url) {
    try {
      const u = new URL(avatar_url);
      if (u.protocol !== "http:" && u.protocol !== "https:") {
        return { error: "URL do avatar inválida." };
      }
    } catch {
      return { error: "URL do avatar inválida." };
    }
    if (avatar_url.length > 500) return { error: "URL do avatar muito longa." };
  }

  if (email !== user.email) {
    const existing = await db("users").where({ email }).first();
    if (existing && existing.id !== user.id) {
      return { error: "Já existe uma conta com este e-mail." };
    }
  }

  const [updated] = await db("users")
    .where({ id: user.id })
    .update({ name, email, avatar_url })
    .returning(["id", "name", "email", "role"]);

  await setSession(updated);
  revalidatePath("/perfil");
  revalidatePath("/painel");
  return { success: "Perfil atualizado." };
}

export async function changePasswordAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await getUser();
  if (!user) return { error: "Faça login para alterar a senha." };

  const currentPassword = String(formData.get("current_password") ?? "");
  const newPassword = String(formData.get("new_password") ?? "");
  const confirmPassword = String(formData.get("confirm_password") ?? "");

  if (!currentPassword || !newPassword || !confirmPassword) {
    return { error: "Preencha todos os campos de senha." };
  }
  if (newPassword.length < 6) {
    return { error: "A nova senha deve ter ao menos 6 caracteres." };
  }
  if (newPassword !== confirmPassword) {
    return { error: "A confirmação não confere com a nova senha." };
  }

  const row = await db("users")
    .where({ id: user.id })
    .select("password_hash")
    .first();
  if (!row || !(await verifyPassword(currentPassword, row.password_hash))) {
    return { error: "Senha atual incorreta." };
  }

  const password_hash = await hashPassword(newPassword);
  await db("users").where({ id: user.id }).update({ password_hash });
  revalidatePath("/perfil");
  return { success: "Senha alterada com sucesso." };
}
