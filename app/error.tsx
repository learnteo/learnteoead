"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div
      className="container-page"
      style={{ padding: "80px 20px", textAlign: "center", maxWidth: 560 }}
    >
      <div style={{ fontSize: "3rem", marginBottom: 8 }}>⚠️</div>
      <h1 style={{ fontSize: "1.8rem", marginBottom: 8 }}>Algo deu errado</h1>
      <p className="text-soft" style={{ marginBottom: 24 }}>
        Ocorreu um erro ao carregar esta página. Tente novamente.
      </p>
      <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
        <button onClick={reset} className="btn btn-primary">Tentar de novo</button>
        <Link href="/" className="btn btn-ghost">Ir para o início</Link>
      </div>
    </div>
  );
}
