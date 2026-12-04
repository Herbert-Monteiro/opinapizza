const db = require('../config/db');

async function buscarPorEmail(email) {
  const [rows] = await db.execute(
    'SELECT id, nome, email, senha_hash FROM administradores WHERE email = ?',
    [email]
  );
  return rows[0] || null;
}

// Cria o administrador ou, se o e-mail já existir, troca o nome e a senha
async function salvar({ nome, email, senhaHash }) {
  await db.execute(
    `INSERT INTO administradores (nome, email, senha_hash) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE nome = VALUES(nome), senha_hash = VALUES(senha_hash)`,
    [nome, email, senhaHash]
  );
}

module.exports = { buscarPorEmail, salvar };
