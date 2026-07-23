/**
 * Introduz "cursos": um agrupamento acima das matérias. Cada matéria passa a
 * pertencer a um curso (faculdade de teologia, curso temático, EBD, etc.).
 *
 * Faz o backfill: cria os cursos iniciais e associa as matérias existentes
 * (Panorama vira curso próprio; o restante vai para o Bacharelado em Teologia).
 *
 * @param {import('knex').Knex} knex
 */
exports.up = async function up(knex) {
  await knex.schema.createTable("courses", (t) => {
    t.increments("id").primary();
    t.string("slug").notNullable().unique();
    t.string("title").notNullable();
    t.text("description");
    t.string("kind").notNullable().defaultTo("tematico"); // faculdade | tematico | ebd
    t.string("emoji").defaultTo("📚");
    t.integer("sort_order").notNullable().defaultTo(0);
    t.timestamp("created_at").defaultTo(knex.fn.now());
  });

  await knex.schema.alterTable("subjects", (t) => {
    t.integer("course_id")
      .references("id")
      .inTable("courses")
      .onDelete("SET NULL");
  });

  // Backfill (idempotente): só cria os cursos se ainda não existirem.
  const hasCourses = await knex("courses").first();
  if (!hasCourses) {
    const [fac] = await knex("courses")
      .insert({
        slug: "bacharelado-em-teologia",
        title: "Bacharelado em Teologia",
        description:
          "Formação completa em Teologia (perspectiva evangélica pentecostal), do fundamento à prática ministerial, em 8 semestres.",
        kind: "faculdade",
        emoji: "🎓",
        sort_order: 0,
      })
      .returning("id");

    const [pan] = await knex("courses")
      .insert({
        slug: "panorama-biblico",
        title: "Panorama dos Livros da Bíblia",
        description:
          "Um panorama (texto e vídeo) de cada um dos 66 livros da Bíblia: autor, contexto, tema, estrutura e mensagem.",
        kind: "tematico",
        emoji: "📖",
        sort_order: 1,
      })
      .returning("id");

    // associa as matérias existentes
    await knex("subjects")
      .where({ slug: "panorama-dos-livros-da-biblia" })
      .update({ course_id: pan.id });
    await knex("subjects")
      .whereNull("course_id")
      .update({ course_id: fac.id });
  }
};

/**
 * @param {import('knex').Knex} knex
 */
exports.down = async function down(knex) {
  await knex.schema.alterTable("subjects", (t) => {
    t.dropColumn("course_id");
  });
  await knex.schema.dropTableIfExists("courses");
};
