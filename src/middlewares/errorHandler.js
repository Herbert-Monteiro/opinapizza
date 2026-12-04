const AppError = require('../utils/AppError');

function naoEncontrado(req, res) {
  res.status(404).json({ erro: 'Rota não encontrada' });
}

// eslint-disable-next-line no-unused-vars
function tratarErros(err, req, res, next) {
  if (err instanceof AppError) {
    return res.status(err.status).json(err.erros ? { erros: err.erros } : { erro: err.message });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ erro: 'Dados enviados são grandes demais' });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'JSON inválido' });
  }
  console.error(err);
  res.status(500).json({ erro: 'Erro interno do servidor' });
}

module.exports = { naoEncontrado, tratarErros };
