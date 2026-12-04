const AppError = require('../utils/AppError');

// Bloqueia o IP por 15 minutos depois de 5 logins errados seguidos (proteção contra adivinhar senha).
const MAX_TENTATIVAS = 5;
const JANELA_MS = 15 * 60 * 1000;
const falhas = new Map(); // ip -> { total, desde }

function registro(ip) {
  const r = falhas.get(ip);
  if (r && Date.now() - r.desde > JANELA_MS) {
    falhas.delete(ip);
    return null;
  }
  return r;
}

function limitarTentativasLogin(req, res, next) {
  const r = registro(req.ip);
  if (r && r.total >= MAX_TENTATIVAS) {
    return next(new AppError(429, 'Muitas tentativas de login. Aguarde 15 minutos.'));
  }
  // Conta a falha (401) ou zera o contador depois de um login certo
  res.on('finish', () => {
    if (res.statusCode === 401) {
      const atual = registro(req.ip) || { total: 0, desde: Date.now() };
      atual.total += 1;
      falhas.set(req.ip, atual);
    } else if (res.statusCode === 200) {
      falhas.delete(req.ip);
    }
  });
  next();
}

limitarTentativasLogin.limpar = () => falhas.clear();

module.exports = limitarTentativasLogin;
