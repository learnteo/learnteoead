/**
 * Anotações pessoais e favoritos, chaveados por lesson_slug
 * (mesmo padrão do progress — sobrevive a reseeds).
 *
 * @param { import('knex').Knex } knex
 */
exports.up = async function up(knex) {
  const hasNotes = await knex.schema.hasTable("notes");
  if (!hasNotes) {
    await knex.schema.createTable("notes", (t) => {
      t.integer("user_id")
        .notNullable()
        .references("id")
        .inTable("users")
        .onDelete("CASCADE");
      t.string("lesson_slug").notNullable();
      t.text("body").notNullable().defaultTo("");
      t.timestamp("updated_at").notNullable().defaultTo(knex.fn.now());
      t.primary(["user_id", "lesson_slug"]);
      t.index(["user_id"]);
    });
  }

  const hasBookmarks = await knex.schema.hasTable("bookmarks");
  if (!hasBookmarks) {
    await knex.schema.createTable("bookmarks", (t) => {
      t.integer("user_id")
        .notNullable()
        .references("id")
        .inTable("users")
        .onDelete("CASCADE");
      t.string("lesson_slug").notNullable();
      t.timestamp("created_at").notNullable().defaultTo(knex.fn.now());
      t.primary(["user_id", "lesson_slug"]);
      t.index(["user_id"]);
    });
  }
};

/**
 * @param { import('knex').Knex } knex
 */
exports.down = async function down(knex) {
  await knex.schema.dropTableIfExists("bookmarks");
  await knex.schema.dropTableIfExists("notes");
};
