import Link from "next/link";

export default function NotFound() {
  return (
    <div
      className="container-page"
      style={{ padding: "80px 20px", textAlign: "center", maxWidth: 560 }}
    >
      <div style={{ fontSize: "3rem", marginBottom: 8 }}>📖</div>
      <h1 style={{ fontSize: "1.8rem", marginBottom: 8 }}>Página não encontrada</h1>
      <p className="text-soft" style={{ marginBottom: 24 }}>
        O conteúdo que você procura não existe ou foi movido.
      </p>
      <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
        <Link href="/" className="btn btn-primary">Ir para o início</Link>
        <Link href="/painel" className="btn btn-ghost">Meu painel</Link>
      </div>
    </div>
  );
}
