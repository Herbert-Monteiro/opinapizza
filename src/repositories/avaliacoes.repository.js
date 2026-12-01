const db = require('../config/db');

async function criar(d) {
  const [r] = await db.execute(
    `INSERT INTO avaliacoes (pizzaria_id, nome_cliente, nota, comentario)
     VALUES (?, ?, ?, ?)`,
    [d.pizzaria_id, d.nome_cliente, d.nota, d.comentario]
  );
  return r.insertId;
}

async function listarAprovadasPorPizzaria(pizzariaId) {
  const [rows] = await db.execute(
    `SELECT id, nome_cliente, nota, comentario, criado_em
     FROM avaliacoes WHERE pizzaria_id = ? AND status = 'aprovada'
     ORDER BY criado_em DESC`,
    [pizzariaId]
  );
  return rows;
}

async function listarPendentes() {
  const [rows] = await db.execute(
    `SELECT a.id, a.pizzaria_id, p.nome AS pizzaria, a.nome_cliente, a.nota, a.comentario, a.criado_em
     FROM avaliacoes a JOIN pizzarias p ON p.id = a.pizzaria_id
     WHERE a.status = 'pendente' ORDER BY a.criado_em`
  );
  return rows;
}

async function atualizarStatus(id, status) {
  const [r] = await db.execute('UPDATE avaliacoes SET status = ? WHERE id = ?', [status, id]);
  return r.affectedRows > 0;
}

module.exports = { criar, listarAprovadasPorPizzaria, listarPendentes, atualizarStatus };
