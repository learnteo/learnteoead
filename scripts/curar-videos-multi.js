/**
 * Curadoria MULTI-VÍDEO: para cada aula, embute 2–3 vídeos de CRIADORES
 * DIFERENTES (um por professor de referência da matéria), todos verificados
 * via oEmbed. Mantém 1 sugestão de busca como fallback para quem não tiver
 * vídeo embutido.
 *
 * Só reconstrói a aula se encontrar pelo menos 1 vídeo embutível (do contrário
 * preserva o estado atual).
 *
 * Uso: node scripts/curar-videos-multi.js
 */
require("dotenv").config();
const knex = require("knex")(require("../knexfile"));

const UA =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
const YT = "https://www.youtube.com/results?search_query=";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function norm(s) {
  return (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

async function ytSearchOnce(query) {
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
async function ytSearch(query) {
  for (let i = 0; i < 3; i++) {
    const ids = await ytSearchOnce(query);
    if (ids.length) return ids;
    await sleep(1500 * (i + 1));
  }
  return [];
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

// 1 vídeo embutível para (professor, tema), priorizando vídeo do próprio autor.
async function pickForTeacher(teacher, title, excludeIds) {
  const ids = await ytSearch(`${teacher} ${title}`);
  let firstEmbeddable = null;
  for (const id of ids.slice(0, 8)) {
    if (excludeIds.has(id)) continue;
    const meta = await oembed(id);
    await sleep(110);
    if (!meta || !meta.title) continue;
    const author = norm(meta.author_name);
    const t = norm(teacher);
    const first = t.split(" ")[0];
    const match = author.includes(first) || t.includes(author) || author.includes(t);
    const cand = { id, title: meta.title, author: meta.author_name, teacher, matched: match };
    if (match) return cand;
    if (!firstEmbeddable) firstEmbeddable = cand;
  }
  return firstEmbeddable;
}

async function main() {
  const lessons = await knex("lessons")
    .join("modules", "lessons.module_id", "modules.id")
    .join("subjects", "modules.subject_id", "subjects.id")
    .orderBy("subjects.sort_order")
    .orderBy("modules.sort_order")
    .orderBy("lessons.sort_order")
    .select("lessons.id as id", "lessons.slug as slug", "lessons.title as title");

  let ok = 0,
    fail = 0,
    skip = 0;
  for (const les of lessons) {
    // já tem 2+ vídeos embutidos? pula (torna re-runs eficientes).
    const embedCount = Number(
      (
        await knex("videos")
          .where({ lesson_id: les.id, kind: "video" })
          .whereNotNull("youtube_id")
          .count("* as c")
      )[0].c,
    );
    if (embedCount >= 2) {
      skip++;
      continue;
    }

    // professores de referência (a partir de qualquer vídeo já cadastrado)
    const rows = await knex("videos")
      .where({ lesson_id: les.id })
      .whereNotNull("teacher")
      .orderBy("sort_order")
      .select("teacher");
    const teachers = [...new Set(rows.map((r) => r.teacher))];
    if (!teachers.length) {
      fail++;
      console.log(`MISS [${les.slug}] sem professor`);
      continue;
    }

    const found = [];
    const usedIds = new Set();
    const usedAuthors = new Set();
    for (const teacher of teachers) {
      if (found.length >= 3) break;
      const pick = await pickForTeacher(teacher, les.title, usedIds);
      if (!pick) continue;
      const authorKey = norm(pick.author);
      if (usedIds.has(pick.id) || usedAuthors.has(authorKey)) continue;
      usedIds.add(pick.id);
      usedAuthors.add(authorKey);
      found.push(pick);
      await sleep(200);
    }

    if (found.length === 0) {
      fail++;
      console.log(`FAIL [${les.slug}] "${les.title}" — nada embutível (preservado)`);
      continue;
    }

    // reconstrói a lista de vídeos da aula
    await knex("videos").where({ lesson_id: les.id }).del();
    let order = 0;
    for (const f of found) {
      await knex("videos").insert({
        lesson_id: les.id,
        title: f.title,
        teacher: f.teacher,
        url: `https://www.youtube.com/watch?v=${f.id}`,
        youtube_id: f.id,
        kind: "video",
        sort_order: order++,
      });
    }
    // fallback de busca para professores sem vídeo embutido
    for (const teacher of teachers) {
      if (found.some((f) => f.teacher === teacher)) continue;
      await knex("videos").insert({
        lesson_id: les.id,
        title: `${teacher} — ${les.title}`,
        teacher,
        url: YT + encodeURIComponent(`${teacher} ${les.title}`),
        youtube_id: null,
        kind: "search",
        sort_order: order++,
      });
    }
    ok++;
    console.log(
      `OK   [${les.slug}] ${found.length} vídeos: ${found.map((f) => `${f.teacher}(${f.matched ? "✓" : "~"})`).join(", ")}`,
    );
    await sleep(250);
  }

  console.log(
    `\nConcluído: ${ok} reconstruídas, ${skip} já tinham 2+ embeds, ${fail} preservadas. Total ${lessons.length}.`,
  );
  await knex.destroy();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
