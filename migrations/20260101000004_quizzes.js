/**
 * Quiz por módulo: perguntas + tentativas do aluno.
 *
 * @param { import('knex').Knex } knex
 */
exports.up = async function up(knex) {
  const hasQ = await knex.schema.hasTable("quiz_questions");
  if (!hasQ) {
    await knex.schema.createTable("quiz_questions", (t) => {
      t.increments("id").primary();
      t.integer("module_id")
        .notNullable()
        .references("id")
        .inTable("modules")
        .onDelete("CASCADE");
      t.text("question").notNullable();
      t.jsonb("options").notNullable();
      t.integer("correct_index").notNullable();
      t.text("explanation");
      t.integer("sort_order").notNullable().defaultTo(0);
      t.index(["module_id"]);
    });
  }

  const hasA = await knex.schema.hasTable("quiz_attempts");
  if (!hasA) {
    await knex.schema.createTable("quiz_attempts", (t) => {
      t.increments("id").primary();
      t.integer("user_id")
        .notNullable()
        .references("id")
        .inTable("users")
        .onDelete("CASCADE");
      t.integer("module_id")
        .notNullable()
        .references("id")
        .inTable("modules")
        .onDelete("CASCADE");
      t.integer("score").notNullable();
      t.jsonb("answers").notNullable();
      t.timestamp("created_at").notNullable().defaultTo(knex.fn.now());
      t.index(["user_id", "module_id"]);
    });
  }
};

/**
 * @param { import('knex').Knex } knex
 */
exports.down = async function down(knex) {
  await knex.schema.dropTableIfExists("quiz_attempts");
  await knex.schema.dropTableIfExists("quiz_questions");
};
