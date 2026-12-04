// Configurações do login do administrador
module.exports = {
  // Segredo usado para assinar o token. Defina JWT_SECRET no .env (texto longo e aleatório).
  get JWT_SECRET() {
    return process.env.JWT_SECRET;
  },
  JWT_EXPIRA_EM: process.env.JWT_EXPIRA_EM || '8h',
  BCRYPT_CUSTO: 10,
  SENHA_MINIMA: 8,
};
