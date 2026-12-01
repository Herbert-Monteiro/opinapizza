const db = require('../config/db');

// Pizzaria + média e total das avaliações APROVADAS
const SELECT_COM_MEDIA = `
  SELECT p.id, p.nome, p.endereco, p.bairro, p.cidade, p.telefone, p.descricao, p.criado_em,
         ROUND(AVG(a.nota), 1) AS media_notas,
         COUNT(a.id) AS total_avaliacoes
  FROM pizzarias p
  LEFT JOIN avaliacoes a ON a.pizzaria_id = p.id AND a.status = 'aprovada'
`;


async function buscarPorId(id) {
  const [rows] = await db.execute(`${SELECT_COM_MEDIA} WHERE p.id = ? GROUP BY p.id`, [id]);
  if (!rows[0]) return null;
  const { media_notas } = rows[0];
  return { ...rows[0], media_notas: media_notas === null ? null : Number(media_notas) };
}

async function existe(id) {
  const [rows] = await db.execute('SELECT id FROM pizzarias WHERE id = ?', [id]);
  return rows.length > 0;
}

module.exports = { buscarPorId, existe };
