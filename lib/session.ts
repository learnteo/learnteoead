import { SignJWT, jwtVerify } from "jose";

// Módulo "edge-safe" (só usa jose) — pode ser importado pelo middleware.
// NÃO importe aqui nada de node (knex, next/headers).

export const COOKIE_NAME = "learnteo_sessao";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 dias

function getSecret(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    // Em produção nunca aceitar segredo ausente (JWT seria forjável).
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "SESSION_SECRET não definida em produção. Defina uma variável de ambiente forte.",
      );
    }
    return new TextEncoder().encode("dev-inseguro-defina-SESSION_SECRET");
  }
  return new TextEncoder().encode(secret);
}

export type SessionPayload = {
  userId: number;
  name: string;
  email: string;
  role: string;
};

export async function createToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(getSecret());
}

export async function verifyToken(
  token?: string,
): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecret());
    return {
      userId: payload.userId as number,
      name: payload.name as string,
      email: payload.email as string,
      role: (payload.role as string) ?? "student",
    };
  } catch {
    return null;
  }
}

export const SESSION_MAX_AGE = MAX_AGE;
