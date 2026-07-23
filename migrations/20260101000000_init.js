/**
 * Schema inicial do LearnTeo.
 *
 * Hierarquia de conteúdo:
 *   subjects (matérias/disciplinas)
 *     └─ modules (módulos)
 *          └─ lessons (aulas)
 *               ├─ videos   (vídeos do YouTube)
 *               └─ resources (artigos / materiais complementares)
 *
 * Dados do usuário:
 *   users, comments (por aula), progress (por aula, chaveado pelo slug da aula
 *   para sobreviver a reseeds de conteúdo).
 *
 * @param {import('knex').Knex} knex
 */
exports.up = async function up(knex) {
  await knex.schema.createTable("users", (t) => {
    t.increments("id").primary();
    t.string("name").notNullable();
    t.string("email").notNullable().unique(); // sempre em minúsculas
    t.string("password_hash").notNullable();
    t.string("role").notNullable().defaultTo("student"); // 'student' | 'admin'
    t.string("avatar_url");
    t.timestamp("created_at").defaultTo(knex.fn.now());
  });

  // Matérias / disciplinas (agrupadas por semestre e eixo formativo).
  await knex.schema.createTable("subjects", (t) => {
    t.increments("id").primary();
    t.string("slug").notNullable().unique();
    t.string("title").notNullable();
    t.text("description"); // ementa da disciplina
    t.integer("semester").notNullable().defaultTo(1); // 1..8
    t.string("area"); // eixo: Bíblico, Sistemático, Histórico, Prático...
    t.string("hours"); // carga horária (ex.: "60h")
    t.integer("sort_order").notNullable().defaultTo(0);
    t.timestamp("created_at").defaultTo(knex.fn.now());
  });

  await knex.schema.createTable("modules", (t) => {
    t.increments("id").primary();
    t.integer("subject_id")
      .notNullable()
      .references("id")
      .inTable("subjects")
      .onDelete("CASCADE");
    t.string("slug").notNullable().unique();
    t.string("title").notNullable();
    t.text("description");
    t.integer("sort_order").notNullable().defaultTo(0);
  });

  await knex.schema.createTable("lessons", (t) => {
    t.increments("id").primary();
    t.integer("module_id")
      .notNullable()
      .references("id")
      .inTable("modules")
      .onDelete("CASCADE");
    t.string("slug").notNullable().unique(); // estável entre reseeds
    t.string("title").notNullable();
    t.text("summary"); // resumo curto (aparece na lista)
    t.text("content"); // artigo/texto da aula (markdown simples)
    t.integer("duration_min"); // duração estimada em minutos
    t.integer("sort_order").notNullable().defaultTo(0);
    t.timestamp("created_at").defaultTo(knex.fn.now());
  });

  await knex.schema.createTable("videos", (t) => {
    t.increments("id").primary();
    t.integer("lesson_id")
      .notNullable()
      .references("id")
      .inTable("lessons")
      .onDelete("CASCADE");
    t.string("title").notNullable();
    t.string("teacher"); // professor/canal (ex.: "Augustus Nicodemus")
    t.text("url").notNullable();
    t.string("youtube_id"); // id do vídeo quando for embutível
    // 'video' = vídeo específico | 'playlist' | 'channel' | 'search'
    t.string("kind").notNullable().defaultTo("search");
    t.integer("sort_order").notNullable().defaultTo(0);
  });

  // Artigos e materiais complementares por aula.
  await knex.schema.createTable("resources", (t) => {
    t.increments("id").primary();
    t.integer("lesson_id")
      .notNullable()
      .references("id")
      .inTable("lessons")
      .onDelete("CASCADE");
    t.string("title").notNullable();
    t.text("url").notNullable();
    t.string("type").notNullable().defaultTo("artigo"); // artigo | pdf | link | livro
    t.integer("sort_order").notNullable().defaultTo(0);
  });

  await knex.schema.createTable("comments", (t) => {
    t.increments("id").primary();
    t.integer("lesson_id")
      .notNullable()
      .references("id")
      .inTable("lessons")
      .onDelete("CASCADE");
    t.integer("user_id")
      .notNullable()
      .references("id")
      .inTable("users")
      .onDelete("CASCADE");
    t.integer("parent_id")
      .references("id")
      .inTable("comments")
      .onDelete("CASCADE"); // respostas a outro comentário
    t.text("body").notNullable();
    t.timestamp("created_at").defaultTo(knex.fn.now());
    t.index(["lesson_id"]);
  });

  // Progresso por aula. Chaveado pelo SLUG da aula (não pelo id) para
  // sobreviver a reseeds de conteúdo.
  await knex.schema.createTable("progress", (t) => {
    t.integer("user_id")
      .notNullable()
      .references("id")
      .inTable("users")
      .onDelete("CASCADE");
    t.string("lesson_slug").notNullable();
    t.boolean("done").notNullable().defaultTo(false);
    t.timestamp("updated_at").defaultTo(knex.fn.now());
    t.primary(["user_id", "lesson_slug"]);
  });
};

/**
 * @param {import('knex').Knex} knex
 */
exports.down = async function down(knex) {
  await knex.schema.dropTableIfExists("progress");
  await knex.schema.dropTableIfExists("comments");
  await knex.schema.dropTableIfExists("resources");
  await knex.schema.dropTableIfExists("videos");
  await knex.schema.dropTableIfExists("lessons");
  await knex.schema.dropTableIfExists("modules");
  await knex.schema.dropTableIfExists("subjects");
  await knex.schema.dropTableIfExists("users");
};
