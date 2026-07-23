/**
 * Curadoria automática de vídeos: para cada aula, busca no YouTube pelo(s)
 * professor(es) de referência + tema da aula, escolhe um vídeo REAL, verifica
 * via oEmbed que ele existe e é embutível (e, quando possível, que é do próprio
 * professor) e grava como vídeo embutido (kind='video').
 *
 * Preserva aulas que já têm um vídeo embutido curado à mão.
 * Mantém uma sugestão de busca como fallback secundário.
 *
 * Uso: node scripts/curar-videos.js
 */
require("dotenv").config();
const knex = require("knex")(require("../knexfile"));

const UA =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function norm(s) {
  return (s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}

async function ytSearchOnce(query) {
  const url =
    "https://www.youtube.com/results?search_query=" + encodeURIComponent(query);
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": UA, "Accept-Language": "pt-BR,pt;q=0.9" },
    });
    const html = await res.text();
    const ids = [...html.matchAll(/"videoId":"([A-Za-z0-9_-]{11})"/g)].map(
      (m) => m[1],
    );
    return [...new Set(ids)];
  } catch (e) {
    return [];
  }
}

// Busca com retry/backoff (contorna rate-limit intermitente do YouTube).
async function ytSearch(query) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const ids = await ytSearchOnce(query);
    if (ids.length) return ids;
    await sleep(1500 * (attempt + 1));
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
  } catch (e) {
    return null;
  }
}

// Escolhe o melhor vídeo para (professores, tema).
async function pickVideo(teachers, title) {
  for (const teacher of teachers) {
    const ids = await ytSearch(`${teacher} ${title}`);
    let firstEmbeddable = null;
    for (const id of ids.slice(0, 8)) {
      const meta = await oembed(id);
      await sleep(120);
      if (!meta || !meta.title) continue;
      if (!firstEmbeddable) firstEmbeddable = { id, meta, teacher };
      const author = norm(meta.author_name);
      const t = norm(teacher);
      const firstName = t.split(" ")[0];
      if (author.includes(firstName) || t.includes(author) || author.includes(t)) {
        return { id, title: meta.title, author: meta.author_name, teacher, matched: true };
      }
    }
    if (firstEmbeddable)
      return {
        id: firstEmbeddable.id,
        title: firstEmbeddable.meta.title,
        author: firstEmbeddable.meta.author_name,
        teacher,
        matched: false,
      };
    await sleep(300);
  }

  // Fallback: busca só pelo tema (sem professor) para achar algo embutível.
  const ids = await ytSearch(title + " estudo bíblico");
  for (const id of ids.slice(0, 8)) {
    const meta = await oembed(id);
    await sleep(120);
    if (meta && meta.title) {
      return {
        id,
        title: meta.title,
        author: meta.author_name,
        teacher: teachers[0],
        matched: false,
      };
    }
  }
  return null;
}

async function main() {
  const lessons = await knex("lessons")
    .join("modules", "lessons.module_id", "modules.id")
    .join("subjects", "modules.subject_id", "subjects.id")
    .orderBy("subjects.sort_order")
    .orderBy("modules.sort_order")
    .orderBy("lessons.sort_order")
    .select(
      "lessons.id as id",
      "lessons.slug as slug",
      "lessons.title as title",
      "subjects.title as subject",
    );

  let embedded = 0;
  let skipped = 0;
  let failed = 0;

  for (const les of lessons) {
    // já tem embed curado? preserva.
    const hasEmbed = await knex("videos")
      .where({ lesson_id: les.id, kind: "video" })
      .whereNotNull("youtube_id")
      .first();
    if (hasEmbed) {
      skipped++;
      console.log(`SKIP  [${les.slug}] já tem embed`);
      continue;
    }

    // professores de referência (a partir dos vídeos de sugestão existentes)
    const teacherRows = await knex("videos")
      .where({ lesson_id: les.id })
      .whereNotNull("teacher")
      .orderBy("sort_order")
      .select("teacher");
    const teachers = [...new Set(teacherRows.map((r) => r.teacher))];
    if (teachers.length === 0) {
      failed++;
      console.log(`MISS  [${les.slug}] sem professor`);
      continue;
    }

    const pick = await pickVideo(teachers, les.title);
    if (!pick) {
      failed++;
      console.log(`FAIL  [${les.slug}] "${les.title}" — nenhum vídeo válido`);
      continue;
    }

    // Reordena os existentes para depois do embed e insere o embed em sort_order 0.
    await knex("videos")
      .where({ lesson_id: les.id })
      .increment("sort_order", 1);
    await knex("videos").insert({
      lesson_id: les.id,
      title: pick.title,
      teacher: pick.teacher,
      url: `https://www.youtube.com/watch?v=${pick.id}`,
      youtube_id: pick.id,
      kind: "video",
      sort_order: 0,
    });
    embedded++;
    console.log(
      `OK    [${les.slug}] ${pick.matched ? "✓autor" : "~tema "} ${pick.teacher} → ${pick.id} (${pick.author})`,
    );
    await sleep(250);
  }

  console.log(
    `\nConcluído: ${embedded} embutidos, ${skipped} preservados, ${failed} sem vídeo. Total ${lessons.length}.`,
  );
  await knex.destroy();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
