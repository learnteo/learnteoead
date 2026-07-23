import Link from "next/link";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import ProfileForm from "@/components/ProfileForm";

export default async function PerfilPage() {
  const user = await getUser();
  if (!user) redirect("/entrar?next=/perfil");

  return (
    <div className="container-page" style={{ padding: "36px 20px", maxWidth: 560 }}>
      <Link href="/painel" className="muted" style={{ fontSize: "0.9rem" }}>
        ← Voltar ao painel
      </Link>

      <h1 style={{ fontSize: "1.8rem", margin: "14px 0 6px" }}>Meu perfil</h1>
      <p className="text-soft" style={{ marginBottom: 24 }}>
        Atualize seus dados e senha de acesso.
      </p>

      <ProfileForm
        name={user.name}
        email={user.email}
        avatarUrl={user.avatar_url}
      />
    </div>
  );
}
