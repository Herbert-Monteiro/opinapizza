
// ENDEREÇO DA API
const API_URL = 'http://localhost:3000';

// Busca informações da API
async function buscarDados(endpoint) {
  try {
    const resposta = await fetch(`${API_URL}${endpoint}`);

    if (!resposta.ok) {
      throw new Error(`Erro na requisição: ${resposta.status}`);
    }

    return await resposta.json();

  } catch (erro) {
    console.error('Erro ao conectar com a API:', erro);
    throw erro;
  }
}


// CARREGA A PIZZARIA NA PÁGINA INICIAL
async function carregarPizzaria() {
  const container = document.getElementById('pizzariasDestaque');

  // Se a página não tiver essa seção, não executa
  if (!container) return;

  container.textContent = 'Carregando informações da pizzaria...';

  try {
    const pizzaria = await buscarDados('/pizzaria');

    container.innerHTML = '';

    const card = document.createElement('div');
    card.className = 'card shadow-sm border-0 p-4';

    const nome = document.createElement('h3');
    nome.textContent = pizzaria.nome;

    const endereco = document.createElement('p');
    endereco.textContent = `${pizzaria.endereco || ''} - ${pizzaria.bairro || ''}, ${pizzaria.cidade || ''}`;

    const descricao = document.createElement('p');
    descricao.textContent = pizzaria.descricao || 'Conheça esta pizzaria e compartilhe sua experiência!';

    const avaliacao = document.createElement('p');
    avaliacao.textContent = pizzaria.media_notas !== null
      ? `⭐ ${pizzaria.media_notas} / 5 (${pizzaria.total_avaliacoes} avaliações)`
      : 'Ainda não existem avaliações aprovadas.';

    const botao = document.createElement('a');
    botao.href = 'avaliar.html';
    botao.className = 'btn btn-success mt-2';
    botao.textContent = 'Avaliar pizzaria';

    card.append(nome, endereco, descricao, avaliacao, botao);
    container.appendChild(card);

  } catch (erro) {
    container.textContent = 'Não foi possível carregar as informações da pizzaria. Verifique se o servidor está funcionando.';
  }
}

// EXECUTA QUANDO A PÁGINA TERMINAR DE CARREGAR
document.addEventListener('DOMContentLoaded', carregarPizzaria);


// PESQUISA DE PIZZARIAS
const formularioPesquisa = document.getElementById('formPesquisa');

if (formularioPesquisa) {
  formularioPesquisa.addEventListener('submit', function (evento) {
    evento.preventDefault();

    const campoPesquisa = document.getElementById('campoPesquisa');
    const termo = campoPesquisa.value.trim();

    if (!termo) {
      alert('Digite o nome de uma pizzaria para pesquisar.');
      return;
    }

    window.location.href = `pizzarias.html?busca=${encodeURIComponent(termo)}`;
  });
}


// CARREGA A LISTA DE PIZZARIAS
async function carregarPizzarias() {
  const container = document.getElementById('pizzariasLista');

  // Executa somente na página de listagem
  if (!container) return;

  const parametros = new URLSearchParams(window.location.search);
  const termoBusca = (parametros.get('busca') || '').trim().toLowerCase();
  const campoPesquisa = document.getElementById('campoPesquisa');
  
  if (campoPesquisa) {
  campoPesquisa.value = parametros.get('busca') || '';
  }

  try {
    const pizzaria = await buscarDados('/pizzaria');

    // Verifica se o nome corresponde à pesquisa
    if (termoBusca && !pizzaria.nome.toLowerCase().includes(termoBusca)) {
      container.textContent = 'Nenhuma pizzaria encontrada com esse nome.';
      return;
    }

    container.innerHTML = '';

    const card = document.createElement('div');
    card.className = 'card shadow-sm border-0 p-4';

    const nome = document.createElement('h3');
    nome.textContent = pizzaria.nome;

    const endereco = document.createElement('p');
    endereco.textContent =
      `${pizzaria.endereco || ''} - ${pizzaria.bairro || ''}, ${pizzaria.cidade || ''}`;

    const descricao = document.createElement('p');
    descricao.textContent =
      pizzaria.descricao || 'Conheça esta pizzaria!';

    const avaliacao = document.createElement('p');
    avaliacao.textContent = pizzaria.media_notas !== null
      ? `⭐ ${pizzaria.media_notas} / 5 (${pizzaria.total_avaliacoes} avaliações)`
      : 'Ainda não existem avaliações aprovadas.';

    const botao = document.createElement('a');
    botao.href = 'avaliar.html';
    botao.className = 'btn btn-success mt-2';
    botao.textContent = 'Avaliar pizzaria';

    card.append(nome, endereco, descricao, avaliacao, botao);
    container.appendChild(card);

  } catch (erro) {
    container.textContent =
      'Não foi possível carregar as pizzarias. Verifique se o servidor está funcionando.';
  }
}

// EXECUTA NA PÁGINA DE LISTAGEM
document.addEventListener('DOMContentLoaded', carregarPizzarias);


// ENVIA A AVALIAÇÃO PARA A API
const formularioAvaliacao = document.getElementById('formAvaliacao');

if (formularioAvaliacao) {
  formularioAvaliacao.addEventListener('submit', async function (evento) {
    evento.preventDefault();

    const nome = document.getElementById('nomeCliente').value.trim();
    const nota = Number(document.getElementById('nota').value);
    const comentario = document.getElementById('comentario').value.trim();

    const mensagem = document.getElementById('mensagemAvaliacao');
    const botao = formularioAvaliacao.querySelector('button[type="submit"]');

    mensagem.textContent = 'Enviando sua avaliação...';
    mensagem.className = 'alert alert-info mt-3';

    botao.disabled = true;

    try {
      const resposta = await fetch(`${API_URL}/avaliacoes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          nome_cliente: nome,
          nota: nota,
          comentario: comentario
        })
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(
          dados.erros
            ? dados.erros.join(', ')
            : dados.erro || 'Não foi possível enviar sua avaliação.'
        );
      }

      mensagem.textContent =
        dados.mensagem || 'Avaliação enviada com sucesso! Aguarde a aprovação.';
      mensagem.className = 'alert alert-success mt-3';

      formularioAvaliacao.reset();

    } catch (erro) {
      mensagem.textContent = erro.message;
      mensagem.className = 'alert alert-danger mt-3';

    } finally {
      botao.disabled = false;
    }
  });
}
