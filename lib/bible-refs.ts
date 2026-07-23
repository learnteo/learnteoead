/**
 * Mapa de abreviações/nomes bíblicos (PT) → slug da Bíblia Online (NVI).
 */

const BOOK_SLUGS: Record<string, string> = {
  gn: "gn",
  gen: "gn",
  genesis: "gn",
  ex: "ex",
  exo: "ex",
  exodo: "ex",
  lv: "lv",
  lev: "lv",
  levitico: "lv",
  nm: "nm",
  num: "nm",
  numeros: "nm",
  dt: "dt",
  deut: "dt",
  deuteronomio: "dt",
  js: "js",
  jos: "js",
  josue: "js",
  jz: "jz",
  juizes: "jz",
  rt: "rt",
  rute: "rt",
  "1sm": "1sm",
  "1 sm": "1sm",
  "1samuel": "1sm",
  "1 samuel": "1sm",
  "2sm": "2sm",
  "2 sm": "2sm",
  "2samuel": "2sm",
  "2 samuel": "2sm",
  "1rs": "1rs",
  "1 rs": "1rs",
  "1reis": "1rs",
  "1 reis": "1rs",
  "2rs": "2rs",
  "2 rs": "2rs",
  "2reis": "2rs",
  "2 reis": "2rs",
  "1cr": "1cr",
  "1 cr": "1cr",
  "1cronicas": "1cr",
  "1 cronicas": "1cr",
  "2cr": "2cr",
  "2 cr": "2cr",
  "2cronicas": "2cr",
  "2 cronicas": "2cr",
  ed: "ed",
  esdras: "ed",
  ne: "ne",
  neemias: "ne",
  et: "et",
  ester: "et",
  job: "jó",
  sl: "sl",
  sal: "sl",
  salmo: "sl",
  salmos: "sl",
  pv: "pv",
  prov: "pv",
  proverbios: "pv",
  ec: "ec",
  ecl: "ec",
  eclesiastes: "ec",
  ct: "ct",
  cantares: "ct",
  is: "is",
  isa: "is",
  isaias: "is",
  jr: "jr",
  jer: "jr",
  jeremias: "jr",
  lm: "lm",
  lamentacoes: "lm",
  ez: "ez",
  eze: "ez",
  ezequiel: "ez",
  dn: "dn",
  dan: "dn",
  daniel: "dn",
  os: "os",
  oseias: "os",
  jl: "jl",
  joel: "jl",
  am: "am",
  amos: "am",
  ob: "ob",
  obadias: "ob",
  jn: "jn",
  jonas: "jn",
  mq: "mq",
  miqueias: "mq",
  na: "na",
  naum: "na",
  hc: "hc",
  habacuque: "hc",
  sf: "sf",
  sofonias: "sf",
  ag: "ag",
  ageu: "ag",
  zc: "zc",
  zacarias: "zc",
  ml: "ml",
  malaquias: "ml",
  mt: "mt",
  mat: "mt",
  mateus: "mt",
  mc: "mc",
  mar: "mc",
  marcos: "mc",
  lc: "lc",
  luc: "lc",
  lucas: "lc",
  joao: "jo",
  at: "at",
  atos: "at",
  rm: "rm",
  rom: "rm",
  romanos: "rm",
  "1co": "1co",
  "1 co": "1co",
  "1cor": "1co",
  "1 cor": "1co",
  "1corintios": "1co",
  "1 corintios": "1co",
  "2co": "2co",
  "2 co": "2co",
  "2cor": "2co",
  "2 cor": "2co",
  "2corintios": "2co",
  "2 corintios": "2co",
  gl: "gl",
  gal: "gl",
  galatas: "gl",
  ef: "ef",
  efe: "ef",
  efesios: "ef",
  fp: "fp",
  fil: "fp",
  filipenses: "fp",
  cl: "cl",
  col: "cl",
  colossenses: "cl",
  "1ts": "1ts",
  "1 ts": "1ts",
  "1tessalonicenses": "1ts",
  "1 tessalonicenses": "1ts",
  "2ts": "2ts",
  "2 ts": "2ts",
  "2tessalonicenses": "2ts",
  "2 tessalonicenses": "2ts",
  "1tm": "1tm",
  "1 tm": "1tm",
  "1timoteo": "1tm",
  "1 timoteo": "1tm",
  "2tm": "2tm",
  "2 tm": "2tm",
  "2timoteo": "2tm",
  "2 timoteo": "2tm",
  tt: "tt",
  tito: "tt",
  fm: "fm",
  filemom: "fm",
  hb: "hb",
  heb: "hb",
  hebreus: "hb",
  tg: "tg",
  tiago: "tg",
  "1pe": "1pe",
  "1 pe": "1pe",
  "1pedro": "1pe",
  "1 pedro": "1pe",
  "2pe": "2pe",
  "2 pe": "2pe",
  "2pedro": "2pe",
  "2 pedro": "2pe",
  "1jo": "1jo",
  "1 jo": "1jo",
  "1joao": "1jo",
  "1 joao": "1jo",
  "2jo": "2jo",
  "2 jo": "2jo",
  "2joao": "2jo",
  "2 joao": "2jo",
  "3jo": "3jo",
  "3 jo": "3jo",
  "3joao": "3jo",
  "3 joao": "3jo",
  jd: "jd",
  judas: "jd",
  ap: "ap",
  apoc: "ap",
  apocalipse: "ap",
};

function normalizeBookKey(raw: string): string {
  return raw
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\./g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Resolve abreviação → slug Bíblia Online. "Jo" = João; "Jó"/"Job" = Jó. */
export function resolveBookSlug(bookRaw: string): string | null {
  if (/^jó$/i.test(bookRaw.trim()) || /^job$/i.test(bookRaw.trim())) {
    return "jó";
  }
  const key = normalizeBookKey(bookRaw);
  if (key === "jo") return "jo";
  return BOOK_SLUGS[key] ?? null;
}

export function bibleUrl(
  bookSlug: string,
  chapter: number,
  verse?: number,
): string {
  const base = `https://www.bibliaonline.com.br/nvi/${encodeURIComponent(bookSlug)}/${chapter}`;
  if (verse != null && verse > 0) return `${base}/${verse}`;
  return base;
}

export const BIBLE_REF_REGEX =
  /\b((?:[123]\s*)?[A-Za-zÀ-ú.]{2,}(?:\s+[A-Za-zÀ-ú.]{2,})?)\s+(\d{1,3})(?:\s*[.:]\s*(\d{1,3})(?:\s*[-–]\s*\d{1,3})?)?/g;

export type BibleMatch = {
  start: number;
  end: number;
  text: string;
  href: string;
};

export function findBibleRefs(text: string): BibleMatch[] {
  const matches: BibleMatch[] = [];
  const re = new RegExp(BIBLE_REF_REGEX.source, "g");
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    const bookRaw = m[1];
    const chapter = Number(m[2]);
    const verse = m[3] ? Number(m[3]) : undefined;
    const slug = resolveBookSlug(bookRaw);
    if (!slug || !chapter) continue;
    if (!verse && normalizeBookKey(bookRaw).replace(/\s/g, "").length < 3) {
      continue;
    }
    matches.push({
      start: m.index,
      end: m.index + m[0].length,
      text: m[0],
      href: bibleUrl(slug, chapter, verse),
    });
  }
  return matches;
}

export function splitBibleText(
  text: string,
): Array<
  | { type: "text"; value: string }
  | { type: "ref"; value: string; href: string }
> {
  const refs = findBibleRefs(text);
  if (!refs.length) return [{ type: "text", value: text }];
  const parts: Array<
    | { type: "text"; value: string }
    | { type: "ref"; value: string; href: string }
  > = [];
  let cursor = 0;
  for (const r of refs) {
    if (r.start > cursor) {
      parts.push({ type: "text", value: text.slice(cursor, r.start) });
    }
    parts.push({ type: "ref", value: r.text, href: r.href });
    cursor = r.end;
  }
  if (cursor < text.length) {
    parts.push({ type: "text", value: text.slice(cursor) });
  }
  return parts;
}
