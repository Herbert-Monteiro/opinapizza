require('dotenv').config();
const app = require('./src/app');
const { criarPizzariaPadrao } = require('./src/config/seed');

const PORT = process.env.PORT || 3000;

async function iniciar() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    console.error('Defina JWT_SECRET no .env com pelo menos 32 caracteres aleatórios.');
    console.error('Gere um com: node -e "console.log(require(\'crypto\').randomBytes(48).toString(\'hex\'))"');
    process.exit(1);
  }

  try {
    await criarPizzariaPadrao();
    console.log('Pizzaria padrão verificada (id 1)');
  } catch (e) {
    console.error('Não foi possível acessar o banco:', e.message);
    console.error('Confira o .env e se o banco.sql já foi executado no MySQL.');
    process.exit(1);
  }

  app.listen(PORT, () => console.log(`Servidor rodando em http://localhost:${PORT}`));
}

iniciar();
