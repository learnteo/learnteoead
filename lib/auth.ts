import "server-only";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { db } from "./db";
import {
  COOKIE_NAME,
  SESSION_MAX_AGE,
  createToken,
  verifyToken,
} from "./session";

// Este módulo usa APIs de node (next/headers, knex, bcrypt) — NÃO importar no
// middleware (edge) nem em Client Components.

export type User = {
  id: number;
  name: string;
  email: string;
  role: string;
  avatar_url: string | null;
};

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(
  password: string,
  hash: string,
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function setSession(user: {
  id: number;
  name: string;
  email: string;
  role: string;
}): Promise<void> {
  const token = await createToken({
    userId: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  });
  const jar = await cookies();
  jar.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export async function clearSession(): Promise<void> {
  const jar = await cookies();
  jar.delete(COOKIE_NAME);
}

export async function getUser(): Promise<User | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE_NAME)?.value;
  const session = await verifyToken(token);
  if (!session) return null;

  const user = await db("users")
    .select("id", "name", "email", "role", "avatar_url")
    .where({ id: session.userId })
    .first();

  return (user as User) ?? null;
}

// Helper para páginas de admin: retorna o usuário se for admin, senão null.
export async function getAdmin(): Promise<User | null> {
  const user = await getUser();
  return user && user.role === "admin" ? user : null;
}
