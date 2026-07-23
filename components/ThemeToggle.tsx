"use client";

import { useEffect, useState } from "react";

// Alterna entre claro/escuro gravando a escolha no localStorage e no atributo
// data-theme do <html>. Sem escolha, segue o tema do sistema.
export default function ThemeToggle() {
  const [theme, setTheme] = useState<"light" | "dark" | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("learnteo-theme") as
      | "light"
      | "dark"
      | null;
    if (saved) {
      setTheme(saved);
      document.documentElement.setAttribute("data-theme", saved);
    } else {
      const prefersDark = window.matchMedia(
        "(prefers-color-scheme: dark)",
      ).matches;
      setTheme(prefersDark ? "dark" : "light");
    }
  }, []);

  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("learnteo-theme", next);
  }

  return (
    <button
      onClick={toggle}
      className="btn btn-ghost btn-sm"
      aria-label="Alternar tema"
      title="Alternar tema claro/escuro"
    >
      {theme === "dark" ? "☀️" : "🌙"}
    </button>
  );
}
