const AppError = require('../utils/AppError');
const { SENHA_MINIMA } = require('../config/auth');

const texto = (v) => (typeof v === 'string' ? v.trim() : '');
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validarLogin(body = {}) {
  const email = texto(body.email).toLowerCase();
  const senha = typeof body.senha === 'string' ? body.senha : '';
  if (!email || !senha) throw new AppError(400, 'Informe e-mail e senha');
  return { email, senha };
}

function validarNovoAdmin({ nome, email, senha }) {
  const erros = [];
  const n = texto(nome);
  const e = texto(email).toLowerCase();
  if (n.length < 2 || n.length > 100) erros.push('nome deve ter entre 2 e 100 caracteres');
  if (!EMAIL_REGEX.test(e) || e.length > 150) erros.push('email inválido');
  if (typeof senha !== 'string' || senha.length < SENHA_MINIMA) {
    erros.push(`senha deve ter pelo menos ${SENHA_MINIMA} caracteres`);
  }
  if (erros.length) throw new AppError(400, 'Dados inválidos', erros);
  return { nome: n, email: e, senha };
}

module.exports = { validarLogin, validarNovoAdmin };
