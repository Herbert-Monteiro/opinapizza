const AppError = require('../utils/AppError');

const texto = (v) => (typeof v === 'string' ? v.trim() : '');

// Valida e devolve os dados já limpos. Lança AppError 400 se houver problemas.
function validarPizzaria(body = {}) {
  const erros = [];
  const nome = texto(body.nome);
  const endereco = texto(body.endereco);
  const bairro = texto(body.bairro);
  const cidade = texto(body.cidade);
  const telefone = texto(body.telefone);
  const descricao = texto(body.descricao);

  if (nome.length < 2 || nome.length > 100) erros.push('nome deve ter entre 2 e 100 caracteres');
  if (endereco.length < 5 || endereco.length > 200) erros.push('endereco deve ter entre 5 e 200 caracteres');
  if (bairro.length > 80) erros.push('bairro deve ter no máximo 80 caracteres');
  if (cidade.length > 80) erros.push('cidade deve ter no máximo 80 caracteres');
  if (telefone && !/^[0-9()\s+-]{8,20}$/.test(telefone)) erros.push('telefone inválido');

  if (erros.length) throw new AppError(400, 'Dados inválidos', erros);

  return {
    nome,
    endereco,
    bairro: bairro || null,
    cidade: cidade || null,
    telefone: telefone || null,
    descricao: descricao || null,
  };
}

module.exports = { validarPizzaria };
