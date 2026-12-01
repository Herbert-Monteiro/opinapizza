const AppError = require('./AppError');

module.exports = function parseId(valor) {
  const id = Number(valor);
  if (!Number.isInteger(id) || id <= 0) throw new AppError(400, 'id inválido');
  return id;
};
