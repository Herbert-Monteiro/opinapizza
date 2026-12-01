const repo = require('../repositories/pizzarias.repository');
const { PIZZARIA_ID } = require('../config/pizzaria');
const AppError = require('../utils/AppError');

async function obter() {
  const pizzaria = await repo.buscarPorId(PIZZARIA_ID);
  if (!pizzaria) throw new AppError(404, 'Pizzaria não cadastrada no banco');
  return pizzaria;
}

module.exports = { obter };