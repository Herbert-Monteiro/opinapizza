const avaliacoesRepo = require('../repositories/avaliacoes.repository');
const pizzariasRepo = require('../repositories/pizzarias.repository');
const { PIZZARIA_ID } = require('../config/pizzaria');
const { validarAvaliacao, validarStatus } = require('../validations/avaliacao.validation');
const AppError = require('../utils/AppError');

// Cálculo da média das notas (1 casa decimal). Sem avaliações -> null.
function calcularMedia(avaliacoes) {
  if (!avaliacoes.length) return null;
  const soma = avaliacoes.reduce((acc, a) => acc + a.nota, 0);
  return Math.round((soma / avaliacoes.length) * 10) / 10;
}

async function receber(body) {
  const dados = { ...validarAvaliacao(body), pizzaria_id: PIZZARIA_ID };
  if (!(await pizzariasRepo.existe(PIZZARIA_ID))) {
    throw new AppError(404, 'Pizzaria não encontrada');
  }
  const id = await avaliacoesRepo.criar(dados);
  return { id, status: 'pendente', mensagem: 'Avaliação recebida e aguardando aprovação' };
}

async function consultarAprovadas() {
  const avaliacoes = await avaliacoesRepo.listarAprovadasPorPizzaria(PIZZARIA_ID);
  return {
    media_notas: calcularMedia(avaliacoes),
    total_avaliacoes: avaliacoes.length,
    avaliacoes,
  };
}

function listarPendentes() {
  return avaliacoesRepo.listarPendentes();
}

async function moderar(id, status) {
  validarStatus(status);
  const ok = await avaliacoesRepo.atualizarStatus(id, status);
  if (!ok) throw new AppError(404, 'Avaliação não encontrada');
  return { id, status };
}

module.exports = { receber, consultarAprovadas, listarPendentes, moderar, calcularMedia };
