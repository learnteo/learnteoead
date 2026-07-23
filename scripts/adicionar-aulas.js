/**
 * Adiciona aulas novas (de aprofundamento) às matérias existentes, a partir dos
 * arquivos expansao-*.json gerados pelos agentes.
 *
 * Cada matéria recebe um módulo "Aprofundamento" com as aulas novas (título,
 * resumo, conteúdo, materiais verificados e 2 sugestões de vídeo por professor
 * da matéria). A curadoria de vídeo embute os vídeos depois.
 *
 * Idempotente: se a aula (mesmo título no módulo Aprofundamento) já existir,
 * atualiza o conteúdo em vez de duplicar.
 *
 * Uso: node scripts/adicionar-aulas.js <expansao-1.json> [...]
 */
require("dotenv").config();
const fs = require("fs");
const knex = require("knex")(require("../knexfile"));

const UA =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
const YT = "https://www.youtube.com/results?search_query=";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function urlOk(url) {
  if (!/^https?:\/\//i.test(url)) return false;
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": UA },
      redirect: "follow",
      signal: AbortSignal.timeout(12000),
    });
    return res.status >= 200 && res.status < 400;
  } catch {
    return false;
  }
}

async function subjectTeachers(knex, subjectId) {
  const rows = await knex("videos")
    .join("lessons", "videos.lesson_id", "lessons.id")
    .join("modules", "lessons.module_id", "modules.id")
    .where("modules.subject_id", subjectId)
    .whereNotNull("videos.teacher")
    .select("videos.teacher");
  const uniq = [...new Set(rows.map((r) => r.teacher))];
  return uniq.length ? uniq.slice(0, 2) : ["Augustus Nicodemus"];
}

async function main() {
  const files = process.argv.slice(2);
  let items = [];
  for (const f of files) {
    if (!fs.existsSync(f)) {
      console.log(`(pulando ${f})`);
      continue;
    }
    try {
      const arr = JSON.parse(fs.readFileSync(f, "utf8"));
      items = items.concat(arr);
      console.log(`carregado ${f}: ${arr.length} aulas`);
    } catch (e) {
      console.error(`erro ${f}: ${e.message}`);
    }
  }

  // agrupa por matéria
  const bySubject = new Map();
  for (const it of items) {
    if (!it.subject_slug || !it.title) continue;
    const arr = bySubject.get(it.subject_slug) ?? [];
    arr.push(it);
    bySubject.set(it.subject_slug, arr);
  }

  let created = 0,
    updated = 0,
    resAdded = 0;

  for (const [slug, lessons] of bySubject) {
    const subject = await knex("subjects").where({ slug }).first();
    if (!subject) {
      console.log(`! matéria não encontrada: ${slug}`);
      continue;
    }
    const teachers = await subjectTeachers(knex, subject.id);

    // módulo "Aprofundamento"
    const moduleSlug = `${slug}__aprof`;
    const [mod] = await knex("modules")
      .insert({
        subject_id: subject.id,
        slug: moduleSlug,
        title: "Aprofundamento",
        description: "Aulas complementares para aprofundar a matéria.",
        sort_order: 50,
      })
      .onConflict("slug")
      .merge(["title", "description"])
      .returning("id");
    const moduleId = mod.id;

    // índice base para novas aulas
    const [{ m }] = await knex("lessons")
      .where({ module_id: moduleId })
      .max("sort_order as m");
    let order = (Number(m) || 0) + (m == null ? 0 : 1);

    for (const les of lessons) {
      const existing = await knex("lessons")
        .where({ module_id: moduleId, title: les.title })
        .first();

      let lessonId;
      if (existing) {
        await knex("lessons")
          .where({ id: existing.id })
          .update({
            summary: les.summary ?? existing.summary,
            content: les.content ?? existing.content,
          });
        lessonId = existing.id;
        updated++;
      } else {
        const lessonSlug = `${moduleSlug}__a${order + 1}`;
        const [row] = await knex("lessons")
          .insert({
            module_id: moduleId,
            slug: lessonSlug,
            title: les.title,
            summary: les.summary ?? null,
            content: les.content ?? null,
            sort_order: order,
          })
          .returning("id");
        lessonId = row.id;
        order++;
        created++;

        // vídeos padrão (serão embutidos depois pela curadoria)
        await knex("videos").insert(
          teachers.map((t, i) => ({
            lesson_id: lessonId,
            title: `${t} — ${les.title}`,
            teacher: t,
            url: YT + encodeURIComponent(`${t} ${les.title}`),
            kind: "search",
            sort_order: i,
          })),
        );
      }

      // materiais (verifica URLs)
      await knex("resources").where({ lesson_id: lessonId }).del();
      let ri = 0;
      for (const r of les.resources || []) {
        if (!r || !r.url || !r.title) continue;
        if (!(await urlOk(r.url))) {
          await sleep(60);
          continue;
        }
        await sleep(60);
        await knex("resources").insert({
          lesson_id: lessonId,
          title: r.title,
          url: r.url,
          type: r.type || "artigo",
          sort_order: ri++,
        });
        resAdded++;
      }
    }
    console.log(`OK ${slug}: +${lessons.length} aulas de aprofundamento`);
  }

  console.log(
    `\nConcluído: ${created} aulas criadas, ${updated} atualizadas, ${resAdded} materiais.`,
  );
  await knex.destroy();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
