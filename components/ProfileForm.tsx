"use client";

import { useActionState, useEffect, useRef } from "react";
import {
  changePasswordAction,
  updateProfileAction,
  type FormState,
} from "@/lib/actions";
import { toast } from "@/components/Toaster";

function useToastOnFormState(state: FormState) {
  const prev = useRef<FormState>({});
  useEffect(() => {
    if (state.success && state.success !== prev.current.success) {
      toast(state.success, "success");
    }
    if (state.error && state.error !== prev.current.error) {
      toast(state.error, "error");
    }
    prev.current = state;
  }, [state]);
}

export default function ProfileForm({
  name,
  email,
  avatarUrl,
}: {
  name: string;
  email: string;
  avatarUrl: string | null;
}) {
  const [profileState, profileAction, profilePending] = useActionState<
    FormState,
    FormData
  >(updateProfileAction, {});
  const [passwordState, passwordAction, passwordPending] = useActionState<
    FormState,
    FormData
  >(changePasswordAction, {});

  useToastOnFormState(profileState);
  useToastOnFormState(passwordState);

  return (
    <div style={{ display: "grid", gap: 28 }}>
      <form
        action={profileAction}
        className="card"
        style={{ padding: 24, display: "grid", gap: 16 }}
      >
        <h2 style={{ fontSize: "1.15rem" }}>Dados da conta</h2>

        <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
          {avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={avatarUrl}
              alt=""
              width={64}
              height={64}
              style={{
                width: 64,
                height: 64,
                borderRadius: "50%",
                objectFit: "cover",
                border: "1px solid var(--border)",
              }}
            />
          ) : (
            <span
              style={{
                width: 64,
                height: 64,
                borderRadius: "50%",
                background: "var(--primary-soft)",
                color: "var(--primary)",
                display: "grid",
                placeItems: "center",
                fontWeight: 700,
                fontSize: "1.2rem",
              }}
            >
              {name
                .split(" ")
                .slice(0, 2)
                .map((n) => n[0]?.toUpperCase() ?? "")
                .join("")}
            </span>
          )}
          <p className="muted" style={{ fontSize: "0.85rem", flex: 1 }}>
            Use uma URL de imagem pública para o avatar (ex.: Gravatar).
          </p>
        </div>

        <div>
          <label className="label" htmlFor="name">
            Nome
          </label>
          <input
            id="name"
            name="name"
            className="input"
            defaultValue={name}
            required
            minLength={2}
            maxLength={120}
            autoComplete="name"
          />
        </div>

        <div>
          <label className="label" htmlFor="email">
            E-mail
          </label>
          <input
            id="email"
            name="email"
            type="email"
            className="input"
            defaultValue={email}
            required
            autoComplete="email"
          />
        </div>

        <div>
          <label className="label" htmlFor="avatar_url">
            URL do avatar (opcional)
          </label>
          <input
            id="avatar_url"
            name="avatar_url"
            type="url"
            className="input"
            defaultValue={avatarUrl ?? ""}
            placeholder="https://…"
            autoComplete="off"
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={profilePending}
          style={{ justifySelf: "start" }}
        >
          {profilePending ? "Salvando…" : "Salvar alterações"}
        </button>
      </form>

      <form
        key={passwordState.success ?? "pwd-form"}
        action={passwordAction}
        className="card"
        style={{ padding: 24, display: "grid", gap: 16 }}
      >
        <h2 style={{ fontSize: "1.15rem" }}>Alterar senha</h2>

        <div>
          <label className="label" htmlFor="current_password">
            Senha atual
          </label>
          <input
            id="current_password"
            name="current_password"
            type="password"
            className="input"
            required
            autoComplete="current-password"
          />
        </div>

        <div>
          <label className="label" htmlFor="new_password">
            Nova senha
          </label>
          <input
            id="new_password"
            name="new_password"
            type="password"
            className="input"
            required
            minLength={6}
            placeholder="Mínimo 6 caracteres"
            autoComplete="new-password"
          />
        </div>

        <div>
          <label className="label" htmlFor="confirm_password">
            Confirmar nova senha
          </label>
          <input
            id="confirm_password"
            name="confirm_password"
            type="password"
            className="input"
            required
            minLength={6}
            autoComplete="new-password"
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={passwordPending}
          style={{ justifySelf: "start" }}
        >
          {passwordPending ? "Alterando…" : "Alterar senha"}
        </button>
      </form>
    </div>
  );
}
