// Cria (ou troca a senha de) um administrador.
// Uso: npm run criar-admin -- "Nome" email@exemplo.com "senha-forte"
require('dotenv').config();
const { criarAdmin } = require('../src/services/auth.service');
const db = require('../src/config/db');

async function main() {
  const [nome, email, senha] = process.argv.slice(2);
  if (!nome || !email || !senha) {
    console.log('Uso: npm run criar-admin -- "Nome" email@exemplo.com "senha-forte"');
    process.exitCode = 1;
    return;
  }
  try {
    const admin = await criarAdmin({ nome, email, senha });
    console.log(`Administrador salvo: ${admin.nome} <${admin.email}> (senha guardada como hash bcrypt)`);
  } catch (e) {
    console.error('Erro:', e.erros ? e.erros.join('; ') : e.message);
    process.exitCode = 1;
  } finally {
    await db.end();
  }
}

main();
