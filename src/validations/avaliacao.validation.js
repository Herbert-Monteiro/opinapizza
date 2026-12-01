const AppError = require('../utils/AppError');

const texto = (v) => (typeof v === 'string' ? v.trim() : '');

function validarAvaliacao(body = {}) {
  const erros = [];
  const nomeCliente = texto(body.nome_cliente);
  const nota = Number(body.nota);
  const comentario = texto(body.comentario);

  if (nomeCliente.length < 2 || nomeCliente.length > 100) erros.push('nome_cliente deve ter entre 2 e 100 caracteres');
  if (!Number.isInteger(nota) || nota < 1 || nota > 5) erros.push('nota deve ser um número inteiro de 1 a 5');
  if (comentario.length > 1000) erros.push('comentario deve ter no máximo 1000 caracteres');

  if (erros.length) throw new AppError(400, 'Dados inválidos', erros);

  return { nome_cliente: nomeCliente, nota, comentario: comentario || null };
}

function validarStatus(status) {
  if (!['aprovada', 'rejeitada'].includes(status)) {
    throw new AppError(400, "status deve ser 'aprovada' ou 'rejeitada'");
  }
  return status;
}

module.exports = { validarAvaliacao, validarStatus };
