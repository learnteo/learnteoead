// Moderação simples de comentários: bloqueia links, palavrões e spam.
// Server-side (usado nas server actions). É uma primeira barreira — não
// substitui moderação humana, mas evita os casos óbvios.

function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}

// Detecta URLs, domínios e convites (t.me, wa.me, etc.).
export function containsLink(text: string): boolean {
  const patterns = [
    /https?:\/\//i,
    /www\./i,
    /\b[a-z0-9-]+\.(com|net|org|br|io|xyz|shop|store|info|biz|link|me|tv|app|online|site|gg)\b/i,
    /\b(t\.me|wa\.me|bit\.ly|cutt\.ly|encurtador)\b/i,
    /@[a-z0-9_]{3,}/i, // @handles (evita divulgação de perfis)
  ];
  return patterns.some((p) => p.test(text));
}

// Lista de palavrões/termos ofensivos comuns em PT-BR (radicais).
const PROFANITY = [
  "porra", "caralho", "merda", "buceta", "boceta", "cu", "cuzao", "cuzão",
  "foder", "fodase", "fodam", "puta", "puta que pariu", "puto", "viado",
  "viadinho", "arrombado", "corno", "vagabundo", "vagabunda", "piranha",
  "desgraca", "desgraça", "filho da puta", "fdp", "pqp", "vsf", "vtnc",
  "cacete", "escroto", "otario", "otário", "idiota", "imbecil", "retardado",
  "babaca", "bosta", "punheta", "xoxota", "rola", "pau no cu", "toma no cu",
  "krl", "caralio", "por 4", "p0rra",
];

const profanitySet = PROFANITY.map(normalize);

export function containsProfanity(text: string): boolean {
  const n = normalize(text);
  // separa em "tokens" e também checa expressões com espaço
  return profanitySet.some((bad) => {
    if (bad.includes(" ")) return n.includes(bad);
    // palavra inteira (evita falsos positivos em "concurso", etc.)
    const re = new RegExp(`(^|[^a-z0-9])${bad}([^a-z0-9]|$)`, "i");
    return re.test(n);
  });
}

// spam: muitas repetições ou CAPS excessivo
export function looksLikeSpam(text: string): boolean {
  if (/(.)\1{9,}/.test(text)) return true; // 10+ do mesmo caractere
  const letters = text.replace(/[^a-zA-ZÀ-ÿ]/g, "");
  if (letters.length >= 20) {
    const caps = letters.replace(/[^A-ZÀ-Þ]/g, "").length;
    if (caps / letters.length > 0.7) return true; // >70% maiúsculas
  }
  return false;
}

export type ModerationResult = { ok: true } | { ok: false; reason: string };

export function moderateComment(text: string): ModerationResult {
  if (containsLink(text))
    return {
      ok: false,
      reason: "Não é permitido incluir links ou @perfis nos comentários.",
    };
  if (containsProfanity(text))
    return {
      ok: false,
      reason: "Seu comentário contém linguagem imprópria. Por favor, revise.",
    };
  if (looksLikeSpam(text))
    return {
      ok: false,
      reason: "Seu comentário parece spam (repetição ou excesso de maiúsculas).",
    };
  return { ok: true };
}
