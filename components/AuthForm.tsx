"use client";

import { useActionState } from "react";
import Link from "next/link";
import { loginAction, registerAction, type FormState } from "@/lib/actions";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const action = mode === "login" ? loginAction : registerAction;
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    action,
    {},
  );

  return (
    <form action={formAction} style={{ display: "grid", gap: 16 }}>
      {mode === "register" && (
        <div>
          <label className="label" htmlFor="name">
            Nome completo
          </label>
          <input
            id="name"
            name="name"
            className="input"
            placeholder="Seu nome"
            required
            autoComplete="name"
          />
        </div>
      )}

      <div>
        <label className="label" htmlFor="email">
          E-mail
        </label>
        <input
          id="email"
          name="email"
          type="email"
          className="input"
          placeholder="voce@exemplo.com"
          required
          autoComplete="email"
        />
      </div>

      <div>
        <label className="label" htmlFor="password">
          Senha
        </label>
        <input
          id="password"
          name="password"
          type="password"
          className="input"
          placeholder={mode === "register" ? "Mínimo 6 caracteres" : "Sua senha"}
          required
          minLength={6}
          autoComplete={mode === "register" ? "new-password" : "current-password"}
        />
      </div>

      {state.error && (
        <div
          style={{
            background: "color-mix(in srgb, var(--danger) 12%, transparent)",
            color: "var(--danger)",
            padding: "10px 14px",
            borderRadius: 10,
            fontSize: "0.9rem",
          }}
        >
          {state.error}
        </div>
      )}

      <button
        type="submit"
        className="btn btn-primary"
        disabled={pending}
        style={{ padding: "12px", fontSize: "1rem" }}
      >
        {pending
          ? "Aguarde…"
          : mode === "register"
            ? "Criar minha conta"
            : "Entrar"}
      </button>

      <p className="muted" style={{ textAlign: "center", fontSize: "0.9rem" }}>
        {mode === "register" ? (
          <>
            Já tem conta?{" "}
            <Link href="/entrar" style={{ color: "var(--primary)", fontWeight: 600 }}>
              Entrar
            </Link>
          </>
        ) : (
          <>
            Ainda não tem conta?{" "}
            <Link
              href="/cadastro"
              style={{ color: "var(--primary)", fontWeight: 600 }}
            >
              Criar conta grátis
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
