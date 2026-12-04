// PAINEL DO ADMINISTRADOR: login e moderação das avaliações

const API_URL = window.location.protocol === 'file:' ? 'http://localhost:3000' : '';
const CHAVE_TOKEN = 'opinapizza_token';

const el = (id) => document.getElementById(id);

// O token fica só nesta aba (sessionStorage): fechou a aba, saiu.
const token = {
  obter: () => sessionStorage.getItem(CHAVE_TOKEN),
  salvar: (t) => sessionStorage.setItem(CHAVE_TOKEN, t),
  apagar: () => sessionStorage.removeItem(CHAVE_TOKEN),
};

function mostrarMensagem(alvo, texto, tipo) {
  alvo.textContent = texto;
  alvo.className = texto ? `alert alert-${tipo} mt-3` : '';
}

// Chama a API com o token. Se a sessão expirou (401), volta para o login.
async function api(endpoint, opcoes = {}) {
  const resposta = await fetch(`${API_URL}${endpoint}`, {
    ...opcoes,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token.obter()}`,
      ...(opcoes.headers || {}),
    },
  });
  const dados = await resposta.json().catch(() => ({}));

  if (resposta.status === 401) {
    token.apagar();
    mostrarTela('login');
    mostrarMensagem(el('mensagemLogin'), dados.erro || 'Faça login novamente.', 'warning');
    throw new Error(dados.erro || 'Não autorizado');
  }
  if (!resposta.ok) {
    throw new Error(dados.erros ? dados.erros.join(', ') : dados.erro || 'Erro na requisição');
  }
  return dados;
}

function mostrarTela(tela) {
  const logado = tela === 'moderacao';
  el('secaoLogin').classList.toggle('d-none', logado);
  el('secaoModeracao').classList.toggle('d-none', !logado);
  el('botaoSair').classList.toggle('d-none', !logado);
}

function formatarData(iso) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleString('pt-BR');
}

function criarCard(avaliacao) {
  const coluna = document.createElement('div');
  coluna.className = 'col-md-6 col-lg-4';

  const card = document.createElement('div');
  card.className = 'card shadow-sm border-0 p-3 h-100';

  const nome = document.createElement('h2');
  nome.className = 'h5';
  nome.textContent = avaliacao.nome_cliente;

  const nota = document.createElement('p');
  nota.className = 'mb-1';
  nota.textContent = `${'⭐'.repeat(avaliacao.nota)} ${avaliacao.nota} / 5`;

  const comentario = document.createElement('p');
  comentario.textContent = avaliacao.comentario || '(sem comentário)';

  const data = document.createElement('small');
  data.className = 'text-muted d-block mb-3';
  data.textContent = `Enviada em ${formatarData(avaliacao.criado_em)}`;

  const botoes = document.createElement('div');
  botoes.className = 'd-flex gap-2 mt-auto';

  const aprovar = document.createElement('button');
  aprovar.type = 'button';
  aprovar.className = 'btn btn-success flex-fill';
  aprovar.textContent = 'Aprovar';
  aprovar.addEventListener('click', () => moderar(avaliacao.id, 'aprovada', coluna));

  const rejeitar = document.createElement('button');
  rejeitar.type = 'button';
  rejeitar.className = 'btn btn-outline-danger flex-fill';
  rejeitar.textContent = 'Rejeitar';
  rejeitar.addEventListener('click', () => moderar(avaliacao.id, 'rejeitada', coluna));

  botoes.append(aprovar, rejeitar);
  card.append(nome, nota, comentario, data, botoes);
  coluna.appendChild(card);
  return coluna;
}

function mostrarListaVazia() {
  el('listaPendentes').innerHTML =
    '<div class="col-12"><div class="loading-message">Nenhuma avaliação aguardando aprovação. 🎉</div></div>';
}

async function carregarPendentes() {
  const lista = el('listaPendentes');
  lista.textContent = 'Carregando...';
  mostrarMensagem(el('mensagemModeracao'), '', '');

  try {
    const pendentes = await api('/avaliacoes/pendentes');
    lista.innerHTML = '';
    if (!pendentes.length) return mostrarListaVazia();
    pendentes.forEach((a) => lista.appendChild(criarCard(a)));
  } catch (erro) {
    lista.textContent = '';
    mostrarMensagem(el('mensagemModeracao'), `Não foi possível carregar: ${erro.message}`, 'danger');
  }
}

async function moderar(id, status, coluna) {
  if (status === 'rejeitada' && !confirm('Rejeitar esta avaliação? Ela não aparecerá no site.')) return;

  coluna.querySelectorAll('button').forEach((b) => { b.disabled = true; });
  try {
    await api(`/avaliacoes/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
    coluna.remove();
    mostrarMensagem(
      el('mensagemModeracao'),
      status === 'aprovada' ? 'Avaliação aprovada e publicada.' : 'Avaliação rejeitada.',
      'success'
    );
    if (!el('listaPendentes').children.length) mostrarListaVazia();
  } catch (erro) {
    coluna.querySelectorAll('button').forEach((b) => { b.disabled = false; });
    mostrarMensagem(el('mensagemModeracao'), erro.message, 'danger');
  }
}

async function entrarNoPainel() {
  try {
    const admin = await api('/admin/eu');
    el('saudacao').textContent = `Olá, ${admin.nome}.`;
    mostrarTela('moderacao');
    carregarPendentes();
  } catch {
    // api() já voltou para a tela de login
  }
}

el('formLogin').addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const botao = evento.target.querySelector('button[type="submit"]');
  const mensagem = el('mensagemLogin');
  botao.disabled = true;
  mostrarMensagem(mensagem, 'Entrando...', 'info');

  try {
    const resposta = await fetch(`${API_URL}/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: el('email').value, senha: el('senha').value }),
    });
    const dados = await resposta.json().catch(() => ({}));
    if (!resposta.ok) throw new Error(dados.erro || 'Não foi possível entrar.');

    token.salvar(dados.token);
    el('senha').value = '';
    mostrarMensagem(mensagem, '', '');
    entrarNoPainel();
  } catch (erro) {
    mostrarMensagem(mensagem, erro.message === 'Failed to fetch'
      ? 'Servidor fora do ar. Verifique se a API está rodando.'
      : erro.message, 'danger');
  } finally {
    botao.disabled = false;
  }
});

el('botaoAtualizar').addEventListener('click', carregarPendentes);

el('botaoSair').addEventListener('click', () => {
  token.apagar();
  mostrarTela('login');
});

if (token.obter()) entrarNoPainel();
