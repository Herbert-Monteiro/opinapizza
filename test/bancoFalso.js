// Substitui os repositórios (acesso ao MySQL) por versões em memória.
// Assim os testes rodam sem banco e testam rotas, validação, login e regras de negócio.
const path = require('path');
const bcrypt = require('bcryptjs');

const estado = { avaliacoes: [], admins: [], proximoId: 1 };

const pizzaria = {
  id: 1, nome: 'Naza Pizzaria', endereco: 'Rua X', bairro: 'B', cidade: 'C',
  telefone: null, descricao: null, criado_em: new Date().toISOString(),
};

const aprovadas = () => estado.avaliacoes.filter((a) => a.status === 'aprovada');

const falsos = {
  'src/config/db.js': {
    query: async () => [[{ 1: 1 }]],
    execute: async () => [[]],
    end: async () => {},
  },
  'src/repositories/avaliacoes.repository.js': {
    async criar(d) {
      const id = estado.proximoId++;
      estado.avaliacoes.push({ id, ...d, status: 'pendente', criado_em: new Date().toISOString() });
      return id;
    },
    async listarAprovadasPorPizzaria() {
      return aprovadas().map(({ id, nome_cliente, nota, comentario, criado_em }) =>
        ({ id, nome_cliente, nota, comentario, criado_em })).reverse();
    },
    async listarPendentes() {
      return estado.avaliacoes.filter((a) => a.status === 'pendente');
    },
    async atualizarStatus(id, status) {
      const a = estado.avaliacoes.find((x) => x.id === id);
      if (!a) return false;
      a.status = status;
      return true;
    },
  },
  'src/repositories/pizzarias.repository.js': {
    async existe(id) { return id === 1; },
    async buscarPorId(id) {
      if (id !== 1) return null;
      const notas = aprovadas().map((a) => a.nota);
      const media = notas.length ? Math.round((notas.reduce((s, n) => s + n, 0) / notas.length) * 10) / 10 : null;
      return { ...pizzaria, media_notas: media, total_avaliacoes: notas.length };
    },
  },
  'src/repositories/administradores.repository.js': {
    async buscarPorEmail(email) { return estado.admins.find((a) => a.email === email) || null; },
    async salvar({ nome, email, senhaHash }) {
      const existente = estado.admins.find((a) => a.email === email);
      if (existente) Object.assign(existente, { nome, senha_hash: senhaHash });
      else estado.admins.push({ id: estado.admins.length + 1, nome, email, senha_hash: senhaHash });
    },
  },
};

const raiz = path.join(__dirname, '..');
for (const [arquivo, exportsFalsos] of Object.entries(falsos)) {
  const caminho = require.resolve(path.join(raiz, arquivo));
  require.cache[caminho] = { id: caminho, filename: caminho, loaded: true, exports: exportsFalsos };
}

function limpar() {
  estado.avaliacoes = [];
  estado.admins = [];
  estado.proximoId = 1;
}

module.exports = { estado, limpar, bcrypt };
