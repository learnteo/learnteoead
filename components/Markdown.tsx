import type { ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { splitBibleText } from "@/lib/bible-refs";

/**
 * Conteúdo scrapado/legado costuma trazer indentação HTML (4+ espaços),
 * que o CommonMark interpreta como bloco de código — gerando “escadinhas”
 * de <pre> vazios. Normalizamos antes de renderizar, preservando fences ```.
 */
export function normalizeMarkdown(src: string): string {
  let text = String(src ?? "").replace(/\r\n/g, "\n");

  const fences: string[] = [];
  text = text.replace(/```[\s\S]*?```/g, (block) => {
    fences.push(block);
    return `\0FENCE${fences.length - 1}\0`;
  });

  text = text
    .split("\n")
    .map((line) => {
      if (!line.trim()) return "";

      const match = line.match(/^([ \t]+)(.*)$/);
      if (!match) return line;

      const indent = match[1].replace(/\t/g, "    ");
      const rest = match[2];

      if (/^([*\-+]|\d+\.)\s/.test(rest) && indent.length <= 6) {
        const level = Math.min(2, Math.floor(indent.length / 2));
        return `${"  ".repeat(level)}${rest}`;
      }

      return rest;
    })
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  if (text && !text.includes("\n\n")) {
    text = text.replace(/\n/g, "\n\n");
  }

  return text.replace(/\0FENCE(\d+)\0/g, (_, i) => fences[Number(i)] ?? "");
}

function linkifyBible(children: ReactNode): ReactNode {
  if (typeof children === "string") {
    return splitBibleText(children).map((part, i) =>
      part.type === "ref" ? (
        <a
          key={i}
          href={part.href}
          target="_blank"
          rel="noopener noreferrer"
          title="Abrir na Bíblia Online (NVI)"
        >
          {part.value}
        </a>
      ) : (
        <span key={i}>{part.value}</span>
      ),
    );
  }
  if (Array.isArray(children)) {
    return children.map((child, i) => (
      <span key={i}>{linkifyBible(child)}</span>
    ));
  }
  return children;
}

// Renderiza markdown do conteúdo das aulas de forma segura (sem HTML cru).
// Estilos vêm da classe .prose em app/globals.css.
export default function Markdown({ children }: { children: string }) {
  const text = normalizeMarkdown(children);

  return (
    <div className="prose">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: (props) => (
            <a {...props} target="_blank" rel="noopener noreferrer" />
          ),
          p: ({ children: c }) => <p>{linkifyBible(c)}</p>,
          li: ({ children: c }) => <li>{linkifyBible(c)}</li>,
          td: ({ children: c }) => <td>{linkifyBible(c)}</td>,
          th: ({ children: c }) => <th>{linkifyBible(c)}</th>,
          strong: ({ children: c }) => <strong>{linkifyBible(c)}</strong>,
          em: ({ children: c }) => <em>{linkifyBible(c)}</em>,
          // Não linkificar dentro de código
          code: (props) => <code {...props} />,
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  );
}
