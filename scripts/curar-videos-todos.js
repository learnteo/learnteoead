/**
 * Curadoria ALL-TEACHERS (versão paralela): para CADA aula, procura vídeos de
 * TODOS os professores da whitelist (+ BibleProject) ao mesmo tempo. Cita
 * (embute) os que encontrar, de criadores diferentes, até um limite. Quem não
 * tiver vídeo do tema é ignorado.
 *
 * Aditivo e idempotente: preserva embeds existentes e acrescenta os novos até o
 * limite. Re-execuções preenchem lacunas (buscas que falharam por rate-limit).
 *
 * Uso: node scripts/curar-videos-todos.js [--panorama]
 */
require("dotenv").config();
const knex = require("knex")(require("../knexfile"));

const UA =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
const YT = "https://www.youtube.com/results?search_query=";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const CAP = 6;
const TOPN = 4; // candidatos por professor

const WHITELIST = [
  "Augustus Nicodemus", "Hernandes Dias Lopes", "Luiz Sayão", "Juliano Fraga",
  "Presley Camargo", "Elizeu Rodrigues", "Osiel Gomes", "Elias Soares",
  "Marcelo Hebraísta", "Sezar Cavalcante", "Heber Campos Jr",
  "Gutierres Siqueira", "Ciro Zibordi", "BibleProject",
];

const norm = (s) => (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

function authorMatches(author, teacher) {
  const a = norm(author).replace(/\s+/g, " ");
  if (teacher === "BibleProject")
    return a.includes("bibleproject") || a.includes("bible project");
  const tokens = norm(teacher).split(" ").filter(Boolean);
  if (tokens.length === 1) return a.includes(tokens[0]);
  return a.includes(tokens[0]) && a.includes(tokens[tokens.length - 1]);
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
  const onlyPanorama = process.argv.includes("--panorama");
  const courseArg = process.argv.find((a) => a.startsWith("--course="));
  const courseSlug = courseArg ? courseArg.split("=")[1] : null;

  let q = knex("lessons")
    .join("modules", "lessons.module_id", "modules.id")
    .join("subjects", "modules.subject_id", "subjects.id")
    .leftJoin("courses", "subjects.course_id", "courses.id")
    .orderBy("subjects.sort_order")
    .orderBy("modules.sort_order")
    .orderBy("lessons.sort_order")
    .select(
      "lessons.id as id",
      "lessons.slug as slug",
      "lessons.title as title",
      "subjects.slug as subject_slug",
    );
  if (onlyPanorama) q = q.where("subjects.slug", "panorama-dos-livros-da-biblia");
  if (courseSlug) q = q.where("courses.slug", courseSlug);
  const lessons = await q;

  let processed = 0, enriched = 0, full = 0;

  for (const les of lessons) {
    const isPanorama = les.subject_slug === "panorama-dos-livros-da-biblia";

    const existing = await knex("videos")
      .where({ lesson_id: les.id, kind: "video" })
      .whereNotNull("youtube_id")
      .orderBy("sort_order")
      .select("title", "teacher", "url", "youtube_id");
    const usedIds = new Set(existing.map((e) => e.youtube_id));
    const usedAuthors = new Set(existing.map((e) => norm(e.teacher)));
    const embeds = existing.map((e) => ({ ...e }));

    if (embeds.length >= CAP) { full++; processed++; continue; }

    const priority = [...new Set(
      (await knex("videos").where({ lesson_id: les.id }).whereNotNull("teacher")
        .orderBy("sort_order").select("teacher")).map((r) => r.teacher),
    )];
    let order = [...priority, ...WHITELIST.filter((t) => !priority.includes(t))];
    if (isPanorama) order = ["BibleProject", ...order.filter((t) => t !== "BibleProject")];
    const toSearch = order.filter((t) => !usedAuthors.has(norm(t)));

    const queryFor = (t) =>
      t === "BibleProject" && isPanorama
        ? `BibleProject ${les.title} visão geral`
        : `${t} ${les.title}`;

    // buscas concorrentes (alinhadas a toSearch)
    const searchLists = await pMap(toSearch, (t) => ytSearch(queryFor(t)), 8);

    // oEmbed concorrente dos candidatos únicos
    const uniqueIds = [...new Set(searchLists.flatMap((l) => (l || []).slice(0, TOPN)))]
      .filter((id) => !usedIds.has(id));
    const metaArr = await pMap(uniqueIds, (id) => oembed(id), 10);
    const metas = {};
    uniqueIds.forEach((id, i) => (metas[id] = metaArr[i]));

    let addedHere = 0;
    for (let ti = 0; ti < toSearch.length; ti++) {
      if (embeds.length >= CAP) break;
      const t = toSearch[ti];
      for (const id of (searchLists[ti] || []).slice(0, TOPN)) {
        if (usedIds.has(id)) continue;
        const m = metas[id];
        if (m && m.title && authorMatches(m.author_name, t)) {
          embeds.push({
            title: m.title, teacher: t,
            url: `https://www.youtube.com/watch?v=${id}`, youtube_id: id,
          });
          usedIds.add(id);
          usedAuthors.add(norm(t));
          addedHere++;
          break;
        }
      }
    }

    if (addedHere > 0) {
      await knex.transaction(async (trx) => {
        await trx("videos").where({ lesson_id: les.id }).del();
        let so = 0;
        for (const e of embeds) {
          await trx("videos").insert({
            lesson_id: les.id, title: e.title, teacher: e.teacher,
            url: e.url, youtube_id: e.youtube_id, kind: "video", sort_order: so++,
          });
        }
        if (embeds.length < 2) {
          const t = priority[0] || "Augustus Nicodemus";
          await trx("videos").insert({
            lesson_id: les.id, title: `${t} — ${les.title}`, teacher: t,
            url: YT + encodeURIComponent(`${t} ${les.title}`), kind: "search", sort_order: so++,
          });
        }
      });
      enriched++;
      console.log(`OK   [${les.slug}] ${embeds.length} vídeos (+${addedHere}): ${embeds.map((e) => e.teacher).join(", ")}`);
    } else {
      console.log(`--   [${les.slug}] sem novos (${embeds.length} embeds)`);
    }
    processed++;
    await sleep(500);
  }

  console.log(`\nConcluído: ${processed} processadas, ${enriched} enriquecidas, ${full} já no limite.`);
  await knex.destroy();
}

main().catch((e) => { console.error(e); process.exit(1); });
