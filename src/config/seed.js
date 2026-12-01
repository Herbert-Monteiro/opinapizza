const db = require('./db');
const { PIZZARIA_ID, PIZZARIA_PADRAO: p } = require('./pizzaria');

// Cria a pizzaria id 1 se ainda não existir (se já existe, não altera nada)
async function criarPizzariaPadrao() {
  await db.execute(
    `INSERT INTO pizzarias (id, nome, endereco, bairro, cidade, telefone, descricao)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE id = id`,
    [PIZZARIA_ID, p.nome, p.endereco, p.bairro, p.cidade, p.telefone, p.descricao]
  );
}

module.exports = { criarPizzariaPadrao };