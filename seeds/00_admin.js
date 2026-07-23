/**
 * Cria um usuário administrador padrão (apenas se ainda não existir).
 * Troque a senha depois pelo próprio painel ou no banco.
 *
 *   E-mail:  admin@learnteo.dev
 *   Senha:   admin123
 */
const bcrypt = require("bcryptjs");

exports.seed = async function seed(knex) {
  const email = "admin@learnteo.dev";
  const existing = await knex("users").where({ email }).first();
  if (existing) {
    // Garante o papel de admin sem sobrescrever a senha existente.
    if (existing.role !== "admin") {
      await knex("users").where({ id: existing.id }).update({ role: "admin" });
    }
    return;
  }
  const password_hash = await bcrypt.hash("admin123", 10);
  await knex("users").insert({
    name: "Administrador",
    email,
    password_hash,
    role: "admin",
  });
  console.log("Usuário admin criado: admin@learnteo.dev / admin123");
};
