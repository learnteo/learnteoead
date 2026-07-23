import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import { getUser } from "@/lib/auth";

export default async function CadastroPage() {
  if (await getUser()) redirect("/painel");

  return (
    <div
      className="container-page"
      style={{ maxWidth: 460, padding: "56px 20px" }}
    >
      <div className="card" style={{ padding: 32 }}>
        <h1 style={{ fontSize: "1.6rem", marginBottom: 6 }}>
          Criar conta grátis
        </h1>
        <p className="text-soft" style={{ marginBottom: 24, fontSize: "0.95rem" }}>
          Acesso completo e gratuito a toda a formação em Teologia.
        </p>
        <AuthForm mode="register" />
      </div>
    </div>
  );
}
