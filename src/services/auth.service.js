const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const repo = require('../repositories/administradores.repository');
const authConfig = require('../config/auth');
const { JWT_EXPIRA_EM, BCRYPT_CUSTO } = authConfig;
const { validarLogin, validarNovoAdmin } = require('../validations/admin.validation');
const AppError = require('../utils/AppError');

// Hash usado quando o e-mail não existe, para a resposta levar o mesmo tempo
// (assim não dá para descobrir quais e-mails são de administradores).
const HASH_FALSO = bcrypt.hashSync('senha-que-nao-existe', BCRYPT_CUSTO);

async function login(body) {
  const { email, senha } = validarLogin(body);
  const admin = await repo.buscarPorEmail(email);
  const senhaOk = await bcrypt.compare(senha, admin ? admin.senha_hash : HASH_FALSO);

  if (!admin || !senhaOk) throw new AppError(401, 'E-mail ou senha incorretos');

  const token = jwt.sign({ sub: admin.id, nome: admin.nome }, authConfig.JWT_SECRET, {
    expiresIn: JWT_EXPIRA_EM,
  });
  return { token, admin: { id: admin.id, nome: admin.nome, email: admin.email } };
}

function verificarToken(token) {
  try {
    return jwt.verify(token, authConfig.JWT_SECRET);
  } catch {
    throw new AppError(401, 'Sessão inválida ou expirada. Faça login novamente.');
  }
}

async function criarAdmin(dados) {
  const { nome, email, senha } = validarNovoAdmin(dados);
  const senhaHash = await bcrypt.hash(senha, BCRYPT_CUSTO);
  await repo.salvar({ nome, email, senhaHash });
  return { nome, email };
}

module.exports = { login, verificarToken, criarAdmin };
