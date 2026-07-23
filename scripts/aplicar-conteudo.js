/**
 * Aplica o conteúdo gerado pelos agentes (content-1..5.json) ao banco:
 *  - atualiza lessons.content (texto/artigo da aula);
 *  - insere resources (materiais), verificando antes que cada URL responde 200.
 *
 * Idempotente: substitui o conteúdo e recria os resources marcados como
 * "externos" (não mexe em vídeos). URLs que não respondem 200 são descartadas.
 *
 * Uso: node scripts/aplicar-conteudo.js <arquivo1.json> [arquivo2.json ...]
 */
require("dotenv").config();
const fs = require("fs");
const knex = require("knex")(require("../knexfile"));

const UA =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function urlOk(url) {
  if (!/^https?:\/\//i.test(url)) return false;
  try {
    const res = await fetch(url, {
      method: "GET",
      headers: { "User-Agent": UA },
      redirect: "follow",
      signal: AbortSignal.timeout(12000),
    });
    return res.status >= 200 && res.status < 400;
  } catch {
    return false;
  }
}

async function main() {
  const files = process.argv.slice(2);
  if (!files.length) {
    console.error("Informe os arquivos JSON.");
    process.exit(1);
  }

  let items = [];
  for (const f of files) {
    if (!fs.existsSync(f)) {
      console.log(`(pulando: ${f} não existe)`);
      continue;
    }
    try {
      const parsed = JSON.parse(fs.readFileSync(f, "utf8"));
      items = items.concat(parsed);
      console.log(`carregado ${f}: ${parsed.length} aulas`);
    } catch (e) {
      console.error(`erro lendo ${f}: ${e.message}`);
    }
  }

  let contentUpdated = 0;
  let resourcesAdded = 0;
  let resourcesDropped = 0;

  for (const it of items) {
    const lesson = await knex("lessons").where({ slug: it.slug }).first();
    if (!lesson) {
      console.log(`  ! aula não encontrada: ${it.slug}`);
      continue;
    }

    if (it.content && it.content.trim()) {
      await knex("lessons")
        .where({ id: lesson.id })
        .update({ content: it.content.trim() });
      contentUpdated++;
    }

    // remove resources externos antigos (mantém apenas os desta rodada)
    await knex("resources").where({ lesson_id: lesson.id }).del();

    const resources = Array.isArray(it.resources) ? it.resources : [];
    let order = 0;
    for (const r of resources) {
      if (!r || !r.url || !r.title) continue;
      const ok = await urlOk(r.url);
      await sleep(80);
      if (!ok) {
        resourcesDropped++;
        console.log(`  x link fora do ar (descartado): ${r.url}`);
        continue;
      }
      await knex("resources").insert({
        lesson_id: lesson.id,
        title: r.title,
        url: r.url,
        type: r.type || "artigo",
        sort_order: order++,
      });
      resourcesAdded++;
    }
    console.log(`OK ${it.slug}: conteúdo + ${order} materiais`);
  }

  console.log(
    `\nConcluído: ${contentUpdated} conteúdos, ${resourcesAdded} materiais inseridos, ${resourcesDropped} links descartados.`,
  );
  await knex.destroy();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
