const { verificarToken } = require('../services/auth.service');
const AppError = require('../utils/AppError');

// Exige o cabeçalho "Authorization: Bearer <token>" recebido no login do administrador
module.exports = function autenticarAdmin(req, res, next) {
  const [tipo, token] = (req.headers.authorization || '').split(' ');
  if (tipo !== 'Bearer' || !token) {
    return next(new AppError(401, 'Acesso restrito ao administrador. Faça login.'));
  }
  try {
    req.admin = verificarToken(token);
    next();
  } catch (e) {
    next(e);
  }
};
