require('dotenv').config();
const app = require('./src/app');
const { criarPizzariaPadrao } = require('./src/config/seed');

const PORT = process.env.PORT || 3000;

async function iniciar() {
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
