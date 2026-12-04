const path = require('path');
const express = require('express');
const cors = require('cors');
const routes = require('./routes');
const { naoEncontrado, tratarErros } = require('./middlewares/errorHandler');

const app = express();
const RAIZ = path.join(__dirname, '..');

app.use(cors());
app.use(express.json({ limit: '20kb' }));

// Frontend: as páginas HTML e a pasta public são servidas pelo próprio servidor.
// (Só esses arquivos: a raiz do projeto, com .env e código, NÃO é exposta.)
app.use('/public', express.static(path.join(RAIZ, 'public')));
const PAGINAS = ['index.html', 'avaliar.html', 'pizzarias.html', 'admin.html'];
app.get('/', (req, res) => res.sendFile(path.join(RAIZ, 'index.html')));
PAGINAS.forEach((p) => app.get(`/${p}`, (req, res) => res.sendFile(path.join(RAIZ, p))));

app.use(routes);
app.use(naoEncontrado);
app.use(tratarErros);

module.exports = app;
