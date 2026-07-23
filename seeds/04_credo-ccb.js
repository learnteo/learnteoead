/**
 * Curso Credo CCB — pontos de doutrina, identidade e circulares/tópicos
 * teológicos oficiais (≥ 2022), extraídos do site da CCB.
 *
 * Depende dos JSONs gerados por: pnpm scrape:credo-ccb
 * Seed aditivo e idempotente (onConflict merge).
 */
const fs = require("fs");
const path = require("path");

const DATA_DIR = path.join(__dirname, "..", "data", "credo-ccb");

function readJson(name) {
  const file = path.join(DATA_DIR, name);
  if (!fs.existsSync(file)) {
    throw new Error(
      `Arquivo ausente: ${file}. Rode antes: pnpm scrape:credo-ccb`,
    );
  }
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function idFromUrl(url) {
  const m = String(url || "").match(/[?&]id=(\d+)/i);
  return m ? m[1] : null;
}

async function upsertLesson(knex, { moduleId, slug, title, summary, content, sortOrder, resources }) {
  const [les] = await knex("lessons")
    .insert({
      module_id: moduleId,
      slug,
      title,
      summary: summary || null,
      content: content || null,
      sort_order: sortOrder,
    })
    .onConflict("slug")
    .merge(["module_id", "title", "summary", "content", "sort_order"])
    .returning("id");

  if (Array.isArray(resources) && resources.length) {
    await knex("resources").where({ lesson_id: les.id }).del();
    await knex("resources").insert(
      resources.map((r, i) => ({
        lesson_id: les.id,
        title: r.title,
        url: r.url,
        type: r.type || "link",
        sort_order: i,
      })),
    );
  }

  return les.id;
}

async function upsertModule(knex, { subjectId, slug, title, description, sortOrder }) {
  const [mod] = await knex("modules")
    .insert({
      subject_id: subjectId,
      slug,
      title,
      description,
      sort_order: sortOrder,
    })
    .onConflict("slug")
    .merge(["title", "description", "sort_order", "subject_id"])
    .returning("id");
  return mod.id;
}

exports.seed = async function seed(knex) {
  const institucional = readJson("institucional.json");
  const doutrina = readJson("doutrina.json");
  const topicos = readJson("topicos.json");
  const circulares = readJson("circulares.json");

  const [course] = await knex("courses")
    .insert({
      slug: "credo-ccb",
      title: "Credo CCB",
      description:
        "Confissão de fé e posicionamentos doutrinários da Congregação Cristã no Brasil: identidade, 12 pontos de doutrina, tópicos de ensinamento e circulares teológicas oficiais (desde 2022).",
      kind: "tematico",
      emoji: "✝️",
      sort_order: 3,
    })
    .onConflict("slug")
    .merge(["title", "description", "kind", "emoji", "sort_order"])
    .returning("id");
  const courseId = course.id;

  const subjectSlug = "credo-ccb";
  const [subj] = await knex("subjects")
    .insert({
      slug: subjectSlug,
      title: "Credo CCB",
      description:
        "Estudo do credo e da doutrina oficial da Congregação Cristã no Brasil, com fontes do site institucional.",
      semester: 1,
      area: "Doutrina",
      hours: "—",
      course_id: courseId,
      sort_order: 300,
    })
    .onConflict("slug")
    .merge(["title", "description", "area", "course_id", "sort_order"])
    .returning("id");
  const subjectId = subj.id;

  // —— Módulo 1: Identidade e História ——
  const m1 = await upsertModule(knex, {
    subjectId,
    slug: `${subjectSlug}__m1`,
    title: "Identidade e História",
    description: "Quem somos e o histórico da Congregação Cristã no Brasil.",
    sortOrder: 0,
  });

  await upsertLesson(knex, {
    moduleId: m1,
    slug: `${subjectSlug}__m1__a1`,
    title: institucional.quemSomos?.title || "Quem Somos",
    summary: "Apresentação oficial da Congregação Cristã no Brasil.",
    content: institucional.quemSomos?.content || "",
    sortOrder: 0,
    resources: [
      {
        title: "Fonte — Quem Somos",
        url: institucional.quemSomos?.url,
        type: "link",
      },
    ].filter((r) => r.url),
  });

  await upsertLesson(knex, {
    moduleId: m1,
    slug: `${subjectSlug}__m1__a2`,
    title: institucional.historico?.title || "Histórico",
    summary: "Histórico oficial da Congregação Cristã no Brasil.",
    content: institucional.historico?.content || "",
    sortOrder: 1,
    resources: [
      {
        title: "Fonte — Histórico",
        url: institucional.historico?.url,
        type: "link",
      },
    ].filter((r) => r.url),
  });

  // —— Módulo 2: Pontos de Doutrina ——
  const m2 = await upsertModule(knex, {
    subjectId,
    slug: `${subjectSlug}__m2`,
    title: "Pontos de Doutrina e da Fé",
    description: "Os 12 pontos de doutrina confessados pela Congregação Cristã no Brasil.",
    sortOrder: 1,
  });

  const POINT_TITLES = [
    "A Bíblia Sagrada",
    "Um só Deus vivo e verdadeiro",
    "Jesus Cristo, Filho de Deus",
    "A existência do diabo e seus anjos",
    "Novo nascimento e regeneração",
    "Batismo nas águas",
    "Batismo do Espírito Santo",
    "A Santa Ceia",
    "Abster-se do idolátrico e da fornicação",
    "Cura divina",
    "O arrebatamento da Igreja",
    "Ressurreição dos mortos",
  ];

  const points = Array.isArray(doutrina.points) ? doutrina.points : [];
  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    const shortTitle = POINT_TITLES[i] || `Ponto ${p.number}`;
    await upsertLesson(knex, {
      moduleId: m2,
      slug: `${subjectSlug}__m2__a${i + 1}`,
      title: `Ponto ${p.number} — ${shortTitle}`,
      summary: p.summary,
      content: p.content,
      sortOrder: i,
      resources: [
        { title: "Pontos de Doutrina (oficial)", url: doutrina.url, type: "link" },
      ].filter((r) => r.url),
    });
  }

  // —— Módulo 3: Tópicos RGE ——
  const m3 = await upsertModule(knex, {
    subjectId,
    slug: `${subjectSlug}__m3`,
    title: "Tópicos de Ensinamento RGE (2022+)",
    description:
      "Tópicos teológicos das Reuniões Gerais de Ensinamentos, a partir de 2022.",
    sortOrder: 2,
  });

  const topicosSorted = [...topicos].sort((a, b) => (b.year || 0) - (a.year || 0));
  for (let i = 0; i < topicosSorted.length; i++) {
    const t = topicosSorted[i];
    const sid = idFromUrl(t.url) || String(i + 1);
    const resources = [{ title: "Fonte oficial", url: t.url, type: "link" }];
    if (t.pdfUrl) resources.push({ title: "PDF oficial", url: t.pdfUrl, type: "pdf" });

    await upsertLesson(knex, {
      moduleId: m3,
      slug: `${subjectSlug}__m3__a${sid}`,
      title: t.title,
      summary: t.summary || t.published || "",
      content: t.content,
      sortOrder: i,
      resources,
    });
  }

  // —— Módulo 4: Circulares Doutrinárias ——
  const m4 = await upsertModule(knex, {
    subjectId,
    slug: `${subjectSlug}__m4`,
    title: "Circulares Doutrinárias (2022+)",
    description:
      "Circulares oficiais com conteúdo teológico e posicionamentos doutrinários desde 2022.",
    sortOrder: 3,
  });

  const circSorted = [...circulares].sort((a, b) => (b.year || 0) - (a.year || 0));
  for (let i = 0; i < circSorted.length; i++) {
    const c = circSorted[i];
    const sid = idFromUrl(c.url) || String(i + 1);
    const resources = [{ title: "Fonte oficial", url: c.url, type: "link" }];
    if (c.pdfUrl) resources.push({ title: "PDF oficial", url: c.pdfUrl, type: "pdf" });

    await upsertLesson(knex, {
      moduleId: m4,
      slug: `${subjectSlug}__m4__a${sid}`,
      title: c.title,
      summary: c.summary || c.published || "",
      content: c.content,
      sortOrder: i,
      resources,
    });
  }

  console.log(
    `Credo CCB: ${points.length} pontos, ${topicosSorted.length} tópicos, ${circSorted.length} circulares.`,
  );
};
