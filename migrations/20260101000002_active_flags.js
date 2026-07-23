/**
 * Adiciona o flag `active` (padrão true) a cursos, módulos, aulas e vídeos,
 * permitindo DESATIVAR (ocultar do público) sem apagar.
 *
 * O público só vê itens ativos; o admin vê todos e pode alternar.
 *
 * @param {import('knex').Knex} knex
 */
exports.up = async function up(knex) {
  for (const table of ["courses", "modules", "lessons", "videos"]) {
    const has = await knex.schema.hasColumn(table, "active");
    if (!has) {
      await knex.schema.alterTable(table, (t) => {
        t.boolean("active").notNullable().defaultTo(true);
      });
    }
  }
};

/**
 * @param {import('knex').Knex} knex
 */
exports.down = async function down(knex) {
  for (const table of ["courses", "modules", "lessons", "videos"]) {
    const has = await knex.schema.hasColumn(table, "active");
    if (has) {
      await knex.schema.alterTable(table, (t) => {
        t.dropColumn("active");
      });
    }
  }
};
