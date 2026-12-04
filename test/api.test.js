process.env.JWT_SECRET = 'segredo-de-teste-com-mais-de-32-caracteres-aqui';

const { test, beforeEach, describe } = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const { estado, limpar } = require('./bancoFalso'); // precisa vir antes do app
const request = require('supertest');
const app = require('../src/app');
const { criarAdmin } = require('../src/services/auth.service');
const limitarTentativasLogin = require('../src/middlewares/limitarTentativasLogin');

const ADMIN = { nome: 'Dona Naza', email: 'admin@naza.com', senha: 'senha-forte-123' };

async function logar() {
  const r = await request(app).post('/admin/login').send({ email: ADMIN.email, senha: ADMIN.senha });
  assert.equal(r.status, 200);
  return r.body.token;
}

async function enviar(nome, nota, comentario) {
  return request(app).post('/avaliacoes').send({ nome_cliente: nome, nota, comentario });
}

beforeEach(async () => {
  limpar();
  limitarTentativasLogin.limpar();
  await criarAdmin(ADMIN);
});

describe('Senha do administrador', () => {
  test('é guardada como hash bcrypt, nunca em texto puro', () => {
    const admin = estado.admins[0];
    assert.notEqual(admin.senha_hash, ADMIN.senha);
    assert.match(admin.senha_hash, /^\$2[aby]\$10\$/);
    assert.equal(admin.senha, undefined);
  });

  test('senha curta é recusada ao criar administrador', async () => {
    await assert.rejects(criarAdmin({ nome: 'X Y', email: 'x@y.com', senha: '123' }), /Dados inválidos/);
  });
});

describe('Login do administrador', () => {
  test('credenciais certas devolvem token e não devolvem a senha', async () => {
    const r = await request(app).post('/admin/login').send({ email: 'ADMIN@naza.com ', senha: ADMIN.senha });
    assert.equal(r.status, 200);
    assert.ok(r.body.token);
    assert.equal(r.body.admin.email, ADMIN.email);
    assert.ok(!JSON.stringify(r.body).includes('senha'));
  });

  test('senha errada -> 401', async () => {
    const r = await request(app).post('/admin/login').send({ email: ADMIN.email, senha: 'errada' });
    assert.equal(r.status, 401);
    assert.equal(r.body.erro, 'E-mail ou senha incorretos');
  });

  test('e-mail inexistente -> 401 com a mesma mensagem (não revela quem é admin)', async () => {
    const r = await request(app).post('/admin/login').send({ email: 'ninguem@x.com', senha: 'qualquer' });
    assert.equal(r.status, 401);
    assert.equal(r.body.erro, 'E-mail ou senha incorretos');
  });

  test('campos vazios -> 400', async () => {
    const r = await request(app).post('/admin/login').send({});
    assert.equal(r.status, 400);
  });

  test('bloqueia após 5 tentativas erradas -> 429', async () => {
    for (let i = 0; i < 5; i++) {
      await request(app).post('/admin/login').send({ email: ADMIN.email, senha: 'errada' });
    }
    const r = await request(app).post('/admin/login').send({ email: ADMIN.email, senha: ADMIN.senha });
    assert.equal(r.status, 429);
  });
});

describe('Proteção das rotas de moderação', () => {
  test('GET /avaliacoes/pendentes sem token -> 401', async () => {
    const r = await request(app).get('/avaliacoes/pendentes');
    assert.equal(r.status, 401);
  });

  test('PATCH /avaliacoes/:id/status sem token -> 401 e não altera nada', async () => {
    await enviar('Maria', 5);
    const r = await request(app).patch('/avaliacoes/1/status').send({ status: 'aprovada' });
    assert.equal(r.status, 401);
    assert.equal(estado.avaliacoes[0].status, 'pendente');
  });

  test('token inválido -> 401', async () => {
    const r = await request(app).get('/avaliacoes/pendentes').set('Authorization', 'Bearer abc.def.ghi');
    assert.equal(r.status, 401);
  });

  test('token assinado com outro segredo -> 401', async () => {
    const falso = jwt.sign({ sub: 1, nome: 'Hacker' }, 'outro-segredo-qualquer-com-muitos-caracteres');
    const r = await request(app).get('/avaliacoes/pendentes').set('Authorization', `Bearer ${falso}`);
    assert.equal(r.status, 401);
  });

  test('token expirado -> 401', async () => {
    const expirado = jwt.sign({ sub: 1, nome: 'X', exp: Math.floor(Date.now() / 1000) - 10 }, process.env.JWT_SECRET);
    const r = await request(app).get('/avaliacoes/pendentes').set('Authorization', `Bearer ${expirado}`);
    assert.equal(r.status, 401);
  });

  test('com token válido -> 200', async () => {
    const token = await logar();
    const r = await request(app).get('/avaliacoes/pendentes').set('Authorization', `Bearer ${token}`);
    assert.equal(r.status, 200);
    assert.deepEqual(r.body, []);
  });

  test('GET /admin/eu com token devolve o nome do admin', async () => {
    const token = await logar();
    const r = await request(app).get('/admin/eu').set('Authorization', `Bearer ${token}`);
    assert.equal(r.status, 200);
    assert.equal(r.body.nome, ADMIN.nome);
  });
});

describe('Envio de avaliações', () => {
  test('avaliação válida -> 201 e entra como pendente', async () => {
    const r = await enviar('Maria', 5, 'Muito boa!');
    assert.equal(r.status, 201);
    assert.equal(r.body.status, 'pendente');
  });

  test('comentário é opcional', async () => {
    const r = await enviar('João', 4);
    assert.equal(r.status, 201);
    assert.equal(estado.avaliacoes[0].comentario, null);
  });

  test('nome curto e nota fora de 1-5 -> 400 com lista de erros', async () => {
    const r = await enviar('A', 9);
    assert.equal(r.status, 400);
    assert.equal(r.body.erros.length, 2);
  });

  for (const nota of [0, 6, 3.5, 'abc', null]) {
    test(`nota inválida (${JSON.stringify(nota)}) -> 400`, async () => {
      const r = await enviar('Maria', nota);
      assert.equal(r.status, 400);
    });
  }

  test('comentário com mais de 1000 caracteres -> 400', async () => {
    const r = await enviar('Maria', 5, 'x'.repeat(1001));
    assert.equal(r.status, 400);
  });

  test('JSON malformado -> 400', async () => {
    const r = await request(app).post('/avaliacoes').set('Content-Type', 'application/json').send('{ruim');
    assert.equal(r.status, 400);
  });

  test('avaliação pendente não aparece no site', async () => {
    await enviar('Maria', 5);
    const r = await request(app).get('/pizzaria/avaliacoes');
    assert.equal(r.body.total_avaliacoes, 0);
    assert.equal(r.body.media_notas, null);
  });
});

describe('Moderação e média', () => {
  test('aprovar e rejeitar; média usa só as aprovadas', async () => {
    await enviar('Maria', 5, 'Muito boa!');
    await enviar('João', 4, 'Gostei');
    await enviar('Pedro', 1, 'Spam');
    const token = await logar();
    const auth = { Authorization: `Bearer ${token}` };

    const pend = await request(app).get('/avaliacoes/pendentes').set(auth);
    assert.equal(pend.body.length, 3);

    for (const [id, status] of [[1, 'aprovada'], [2, 'aprovada'], [3, 'rejeitada']]) {
      const r = await request(app).patch(`/avaliacoes/${id}/status`).set(auth).send({ status });
      assert.equal(r.status, 200);
      assert.deepEqual(r.body, { id, status });
    }

    const lista = await request(app).get('/pizzaria/avaliacoes');
    assert.equal(lista.body.total_avaliacoes, 2);
    assert.equal(lista.body.media_notas, 4.5);
    assert.ok(!lista.body.avaliacoes.some((a) => a.nome_cliente === 'Pedro'));

    const pizzaria = await request(app).get('/pizzaria');
    assert.equal(pizzaria.body.media_notas, 4.5);

    const pend2 = await request(app).get('/avaliacoes/pendentes').set(auth);
    assert.equal(pend2.body.length, 0);
  });

  test('status inválido -> 400; id inexistente -> 404; id inválido -> 400', async () => {
    const auth = { Authorization: `Bearer ${await logar()}` };
    await enviar('Maria', 5);
    assert.equal((await request(app).patch('/avaliacoes/1/status').set(auth).send({ status: 'xyz' })).status, 400);
    assert.equal((await request(app).patch('/avaliacoes/99/status').set(auth).send({ status: 'aprovada' })).status, 404);
    assert.equal((await request(app).patch('/avaliacoes/abc/status').set(auth).send({ status: 'aprovada' })).status, 400);
  });
});

describe('Servidor', () => {
  test('serve as páginas do site', async () => {
    for (const p of ['/', '/avaliar.html', '/pizzarias.html', '/admin.html']) {
      const r = await request(app).get(p);
      assert.equal(r.status, 200, p);
      assert.match(r.headers['content-type'], /html/);
    }
  });

  test('não expõe .env nem código do servidor', async () => {
    for (const p of ['/.env', '/.env.example', '/server.js', '/package.json', '/src/app.js']) {
      assert.equal((await request(app).get(p)).status, 404, p);
    }
  });

  test('/saude responde', async () => {
    const r = await request(app).get('/saude');
    assert.deepEqual(r.body, { servidor: 'ok', banco: 'ok' });
  });
});
