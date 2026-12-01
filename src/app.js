const express = require('express');
const cors = require('cors');
const routes = require('./routes');
const { naoEncontrado, tratarErros } = require('./middlewares/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());
app.use(routes);
app.use(naoEncontrado);
app.use(tratarErros);

module.exports = app;
