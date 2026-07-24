/**
 * Curadoria de vídeos SÓ para o curso EBD.
 *
 * Regras:
 *  - apenas embeds reais (kind=video + youtube_id)
 *  - boa acurácia: autor da whitelist + título bem alinhado ao tema
 *  - NÃO adiciona links de busca/sugestão
 *  - NÃO gera/altera content das aulas
 *  - NÃO cria resources
 *
 * Uso: node scripts/curar-videos-ebd.js [--dry-run] [--limit=N]
 */
require("dotenv").config();
const knex = require("knex")(require("../knexfile"));

const UA =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
const YT = "https://www.youtube.com/results?search_query=";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const CAP = 3;
const TOPN = 8;
const MIN_SCORE = 4; // limiar mais rígido de relevância tema↔título

const EBD_TEACHERS = [
  "Ciro Zibordi",
  "Elizeu Rodrigues",
  "Juliano Fraga",
  "Presley Camargo",
  "Hernandes Dias Lopes",
  "Augustus Nicodemus",
  "Gutierres Siqueira",
  "Sezar Cavalcante",
  "Osiel Gomes",
];

const STOP = new Set([
  "a", "o", "as", "os", "de", "da", "do", "das", "dos", "e", "em", "no", "na",
  "nos", "nas", "um", "uma", "uns", "umas", "para", "por", "com", "sem", "ao",
  "aos", "sua", "seu", "suas", "seus", "licao", "lição", "quem", "qual", "quais",
  "como", "ser", "sao", "são", "tem", "ter", "foi", "era", "sobre", "entre",
  "mais", "muito", "pela", "pelo", "pelas", "pelos", "uma", "este", "esta",
  "isso", "aquele", "aquela", "tudo", "todo", "toda", "todos", "todas", "voce",
  "você", "nosso", "nossa", "verdadeiro", "verdadeira", "suas",
]);

/** Sinônimos / reforços por tema (aumentam score se aparecerem no título). */
const TOPIC_BOOSTS = [
  {
    match: /trino|trindade/i,
    requireAny: ["trindade", "trino"],
    boost: ["trindade", "trino", "pai", "filho"],
  },
  {
    match: /justifica/i,
    requireAny: ["justificacao", "justificados", "justificado"],
    boost: ["justificacao", "justificados", "justificado"],
  },
  {
    match: /novo nascimento|nascer de novo/i,
    requireAny: ["nascimento", "nascer", "regeneracao"],
    boost: ["nascimento", "regeneracao", "nascer"],
  },
  {
    match: /batismo no espirito|batismo com o espirito/i,
    requireAny: ["batismo"],
    boost: ["batismo", "espirito", "pentecostes", "poder"],
  },
  {
    match: /falar em linguas|^linguas$/i,
    requireAny: ["linguas", "glossolalia"],
    boost: ["linguas", "glossolalia", "pentecostes"],
  },
  {
    match: /fruto do espirito/i,
    requireAny: ["fruto"],
    boost: ["fruto", "espirito", "galatas"],
  },
  {
    match: /dons do espirito/i,
    requireAny: ["dons", "carismas"],
    boost: ["dons", "espirito", "carismas"],
  },
  {
    match: /santa ceia|ceia do senhor/i,
    requireAny: ["ceia"],
    boost: ["ceia", "senhor", "comunhao"],
  },
  {
    match: /batismo nas aguas/i,
    requireAny: ["batismo"],
    boost: ["batismo", "aguas", "imersao"],
  },
  {
    match: /veu|mulher crista/i,
    requireAny: ["veu", "mulher"],
    boost: ["veu", "mulher", "corintios"],
  },
  {
    match: /mordomia|generosidade/i,
    requireAny: ["mordomia", "generosidade", "ofertas", "dizimo", "dizimos"],
    boost: ["mordomia", "generosidade", "ofertas", "dizimo"],
  },
  {
    match: /volta de cristo|esperanca bendita/i,
    requireAny: ["volta", "vinda", "esperanca", "arrebatamento"],
    boost: ["volta", "vinda", "esperanca", "cristo"],
  },
  {
    match: /santidade/i,
    requireAny: ["santidade", "santificacao"],
    boost: ["santidade", "santificacao"],
  },
  {
    match: /arrependimento/i,
    requireAny: ["arrependimento", "arrependa", "arrependei"],
    boost: ["arrependimento", "arrependa"],
  },
  {
    match: /pecado/i,
    requireAny: ["pecado", "pecados", "queda"],
    boost: ["pecado", "queda", "consequencias"],
  },
  {
    match: /criacao|ser humano/i,
    requireAny: ["criacao", "criado", "adao", "homem"],
    boost: ["criacao", "criado", "homem", "imagem"],
  },
  {
    match: /palavra de deus|biblia/i,
    requireAny: ["biblia", "escrituras", "palavra", "inerrante", "inspiracao"],
    boost: ["biblia", "escrituras", "palavra", "inspiracao", "inerrante"],
  },
  {
    match: /oracao|devocional/i,
    requireAny: ["oracao", "orar", "devocional"],
    boost: ["oracao", "orar", "devocional"],
  },
  {
    match: /reverencia|ordem no culto/i,
    requireAny: ["reverencia", "culto", "ordem", "decencia"],
    boost: ["reverencia", "culto", "ordem"],
  },
  {
    match: /familia/i,
    requireAny: ["familia", "lar", "casamento"],
    boost: ["familia", "lar", "casamento"],
  },
  {
    match: /separacao do mundo|testemunho/i,
    requireAny: ["separacao", "conforme", "conformados", "mundanismo"],
    boost: ["mundo", "testemunho", "separacao", "conforme"],
  },
  {
    match: /perseveranca|fidelidade/i,
    requireAny: ["perseveranca", "fidelidade", "perseverar", "fiel"],
    boost: ["perseveranca", "fidelidade"],
  },
  {
    match: /seguranca da salvacao/i,
    requireAny: ["seguranca", "certeza"],
    boost: ["seguranca", "salvacao", "certeza"],
  },
  {
    match: /jesus cristo|verdadeiro deus e verdadeiro homem/i,
    requireAny: [
      "cristologia",
      "divindade",
      "encarnacao",
      "natureza",
      "verdadeiro deus",
      "100%",
    ],
    boost: ["jesus", "cristo", "encarnacao", "divindade", "homem", "cristologia"],
  },
  {
    match: /obra da cruz|salvacao em cristo/i,
    requireAny: ["cruz", "salvacao", "redencao", "ressurreicao"],
    boost: ["cruz", "salvacao", "redencao", "ressurreicao"],
  },
  {
    match: /espirito santo: pessoa/i,
    requireAny: ["espirito"],
    boost: ["espirito", "santo", "consolador", "pessoa"],
  },
];

function norm(s) {
  return (s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function hasWord(haystack, needle) {
  const h = norm(haystack);
  const n = norm(needle);
  if (!n || n.length < 3) return false;
  if (n.includes(" ")) return h.includes(n);
  return new RegExp(
    `(?:^|[^a-z0-9])${n.replace(/[.*+?^${}()|[\\]\\]/g, "\\$&")}(?:[^a-z0-9]|$)`,
  ).test(h);
}

function topicFromTitle(title) {
  return String(title || "").replace(/^li[cç][aã]o\s*\d+\s*[—\-–:]\s*/i, "").trim();
}

function tokens(text) {
  return norm(text)
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP.has(w));
}

function authorMatches(author, teacher) {
  const a = norm(author).replace(/\s+/g, " ");
  const parts = norm(teacher).split(" ").filter(Boolean);
  if (parts.length === 1) return a.includes(parts[0]);
  return a.includes(parts[0]) && a.includes(parts[parts.length - 1]);
}

function relevanceScore(videoTitle, lessonTopic) {
  const topicNorm = norm(lessonTopic);
  const topicTok = tokens(lessonTopic);
  let score = 0;
  const hit = new Set();

  for (const k of topicTok) {
    if (hasWord(videoTitle, k) && !hit.has(k)) {
      hit.add(k);
      score += k.length >= 5 ? 2 : 1;
    }
  }

  for (const rule of TOPIC_BOOSTS) {
    if (!rule.match.test(lessonTopic) && !rule.match.test(topicNorm)) continue;
    const requiredOk =
      !rule.requireAny ||
      rule.requireAny.some((r) => hasWord(videoTitle, r));
    if (!requiredOk) continue;
    for (const b of rule.boost) {
      const bn = norm(b);
      if (hasWord(videoTitle, b) && !hit.has(bn)) {
        hit.add(bn);
        score += 2;
      }
    }
    score += 2;
  }

  if (/\bshorts?\b/i.test(videoTitle) || /#shorts/i.test(videoTitle)) score -= 3;

  return score;
}

/** Temas sensíveis exigem palavra-chave central no título. */
function passesTopicGate(videoTitle, lessonTopic) {
  const topicNorm = norm(lessonTopic);
  for (const rule of TOPIC_BOOSTS) {
    if (!rule.requireAny) continue;
    if (!rule.match.test(lessonTopic) && !rule.match.test(topicNorm)) continue;
    return rule.requireAny.some((r) => hasWord(videoTitle, r));
  }
  return true;
}

/** Consultas extras por tema difícil. */
function extraQueries(topic) {
  const t = norm(topic);
  const out = [];
  if (/arrependimento/.test(t)) out.push("arrependimento e fé", "verdadeiro arrependimento");
  if (/separacao|testemunho/.test(t))
    out.push("não vos conformeis com este mundo", "separação do mundo cristão");
  if (/perseveranca|fidelidade/.test(t))
    out.push("perseverança até o fim", "fidelidade cristã");
  if (/trino|trindade/.test(t)) out.push("doutrina da trindade", "Deus trino");
  if (/santidade/.test(t)) out.push("chamados para ser santos", "santidade bíblica");
  if (/veu/.test(t)) out.push("véu 1 coríntios 11", "uso do véu");
  return out;
}

async function pMap(items, fn, concurrency) {
  const ret = new Array(items.length);
  let i = 0;
  const n = Math.min(concurrency, items.length) || 0;
  const workers = Array.from({ length: n }, async () => {
    while (i < items.length) {
      const idx = i++;
      ret[idx] = await fn(items[idx], idx);
    }
  });
  await Promise.all(workers);
  return ret;
}

async function ytSearch(query) {
  try {
    const res = await fetch(YT + encodeURIComponent(query), {
      headers: { "User-Agent": UA, "Accept-Language": "pt-BR,pt;q=0.9" },
    });
    const html = await res.text();
    return [
      ...new Set(
        [...html.matchAll(/"videoId":"([A-Za-z0-9_-]{11})"/g)].map((m) => m[1]),
      ),
    ];
  } catch {
    return [];
  }
}

async function oembed(id) {
  try {
    const res = await fetch(
      `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${id}&format=json`,
    );
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const limitArg = process.argv.find((a) => a.startsWith("--limit="));
  const limit = limitArg ? Number(limitArg.split("=")[1]) : null;

  let lessons = await knex("lessons")
    .join("modules", "lessons.module_id", "modules.id")
    .join("subjects", "modules.subject_id", "subjects.id")
    .join("courses", "subjects.course_id", "courses.id")
    .where("courses.slug", "ebd")
    .orderBy("modules.sort_order")
    .orderBy("lessons.sort_order")
    .select(
      "lessons.id as id",
      "lessons.slug as slug",
      "lessons.title as title",
      "lessons.summary as summary",
    );

  if (limit && limit > 0) lessons = lessons.slice(0, limit);

  console.log(
    `EBD: ${lessons.length} lições · CAP=${CAP} · MIN_SCORE=${MIN_SCORE} · dry-run=${dryRun}`,
  );

  let ok = 0;
  let empty = 0;

  for (const les of lessons) {
    const topic = topicFromTitle(les.title);
    const queryTopic = topic || les.title;
    const baseQueries = EBD_TEACHERS.map((t) => `${t} ${queryTopic}`);
    const extras = extraQueries(queryTopic).flatMap((q) =>
      EBD_TEACHERS.slice(0, 5).map((t) => `${t} ${q}`),
    );
    const queries = [...baseQueries, ...extras];
    const teachersForQuery = [
      ...EBD_TEACHERS,
      ...extras.map((q) => {
        // extrai professor do início da query "Teacher rest"
        const t = EBD_TEACHERS.find((name) => q.startsWith(name));
        return t || EBD_TEACHERS[0];
      }),
    ];

    const searchLists = await pMap(queries, (q) => ytSearch(q), 6);
    const uniqueIds = [
      ...new Set(searchLists.flatMap((l) => (l || []).slice(0, TOPN))),
    ];
    const metaArr = await pMap(uniqueIds, (id) => oembed(id), 8);
    const metas = {};
    uniqueIds.forEach((id, i) => {
      metas[id] = metaArr[i];
    });

    /** @type {Array<{title:string,teacher:string,url:string,youtube_id:string,score:number}>} */
    const candidates = [];

    for (let ti = 0; ti < queries.length; ti++) {
      const teacher = teachersForQuery[ti];
      for (const id of (searchLists[ti] || []).slice(0, TOPN)) {
        const m = metas[id];
        if (!m || !m.title) continue;
        if (!authorMatches(m.author_name, teacher)) continue;
        if (!passesTopicGate(m.title, queryTopic)) continue;
        const score = relevanceScore(m.title, queryTopic);
        if (score < MIN_SCORE) continue;
        candidates.push({
          title: m.title,
          teacher,
          url: `https://www.youtube.com/watch?v=${id}`,
          youtube_id: id,
          score,
        });
      }
    }

    // melhor por professor, depois top por score
    candidates.sort((a, b) => b.score - a.score);
    const embeds = [];
    const usedIds = new Set();
    const usedAuthors = new Set();
    for (const c of candidates) {
      if (embeds.length >= CAP) break;
      if (usedIds.has(c.youtube_id)) continue;
      if (usedAuthors.has(norm(c.teacher))) continue;
      usedIds.add(c.youtube_id);
      usedAuthors.add(norm(c.teacher));
      embeds.push(c);
    }

    if (embeds.length === 0) {
      empty++;
      console.log(`MISS [${les.slug}] "${topic}" — nenhum vídeo com acurácia`);
      if (!dryRun) await knex("videos").where({ lesson_id: les.id }).del();
      await sleep(400);
      continue;
    }

    console.log(
      `OK   [${les.slug}] ${embeds.length} vídeo(s): ${embeds.map((e) => `${e.teacher}(${e.score})`).join(", ")}`,
    );
    for (const e of embeds) {
      console.log(`       · [${e.score}] ${e.teacher}: ${e.title}`);
    }

    if (!dryRun) {
      await knex.transaction(async (trx) => {
        await trx("videos").where({ lesson_id: les.id }).del();
        let so = 0;
        for (const e of embeds) {
          await trx("videos").insert({
            lesson_id: les.id,
            title: e.title,
            teacher: e.teacher,
            url: e.url,
            youtube_id: e.youtube_id,
            kind: "video",
            sort_order: so++,
            active: true,
          });
        }
      });
      ok++;
    }

    await sleep(450);
  }

  console.log(`\nConcluído: ${ok} atualizadas, ${empty} sem match`);
  await knex.destroy();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
