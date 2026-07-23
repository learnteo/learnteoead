import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";

export const metadata: Metadata = {
  title: "LearnTeo — Formação em Teologia, gratuita",
  description:
    "Um curso completo de Teologia (perspectiva evangélica pentecostal) com aulas, vídeos, artigos, comentários e acompanhamento de progresso. 100% gratuito.",
};

// Evita "flash" do tema errado: aplica data-theme antes da hidratação.
const themeScript = `
(function(){try{var t=localStorage.getItem('learnteo-theme');if(t){document.documentElement.setAttribute('data-theme',t);}}catch(e){}})();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <Header />
        <main>{children}</main>
        <footer
          style={{
            borderTop: "1px solid var(--border)",
            marginTop: 64,
            padding: "28px 0",
          }}
        >
          <div
            className="container-page muted"
            style={{
              display: "flex",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 12,
              fontSize: "0.85rem",
            }}
          >
            <span>© {new Date().getFullYear()} LearnTeo — ensino gratuito.</span>
            <span>
              Feito para a edificação da Igreja · Teologia evangélica pentecostal
            </span>
          </div>
        </footer>
      </body>
    </html>
  );
}
