# OpinaPizza

Sistema de avaliações da **Naza Pizzaria** (Quixadá-CE): os clientes dão uma nota de 1 a 5 e deixam um comentário; a equipe da pizzaria aprova ou rejeita cada avaliação num painel com login; o site mostra as avaliações aprovadas e a média das notas.

Projeto acadêmico ACE 6 — "O App Que Falta" — 2026.2. Projeto em grupo: backend, banco de dados e frontend.

## Funcionalidades

**Para o cliente (público)**
- Página inicial com as avaliações aprovadas mais recentes
- Página da pizzaria com a média das notas
- Formulário de avaliação: nome, nota de 1 a 5 e comentário opcional
- Aviso claro, no próprio formulário, de quais dados são guardados e como aparecem

**Para o administrador (equipe da pizzaria)**
- Login com e-mail e senha (`/admin.html`)
- Lista das avaliações pendentes, com botões **Aprovar** e **Rejeitar**

**Técnico**
- Toda avaliação entra como `pendente` e só aparece no site depois de `aprovada`
- Média calculada somente com avaliações aprovadas (1 casa decimal)
- Rotas de moderação protegidas por login (token JWT); senha guardada como hash bcrypt
- Bloqueio de 15 minutos após 5 tentativas de login erradas
- Validação dos dados e tratamento global de erros com respostas em JSON
- Arquitetura em camadas (route → controller → service → repository)
- MySQL com chave estrangeira e `CHECK` na nota; consultas parametrizadas (sem SQL injection)
- Testes automáticos (`npm test`) e roteiro manual (`testes.http`)

## Tecnologias

- Node.js LTS (18 ou mais novo) + Express 4
- MySQL 8 (driver `mysql2`)
- bcryptjs (hash de senha) e jsonwebtoken (login)
- dotenv, cors
- Frontend: HTML, CSS, JavaScript e Bootstrap 5 (via CDN)
- Testes: `node:test` + supertest; nodemon no desenvolvimento

## Pré-requisitos

- [Node.js LTS](https://nodejs.org)
- MySQL Server 8 em execução (e MySQL Workbench, se preferir interface gráfica)
- Git

## Instalação e execução

1. Clone o repositório e instale as dependências:

   ```bash
   git clone https://github.com/Herbert-Monteiro/opinapizza.git
   cd opinapizza
   npm install
   ```

2. Crie o banco e as tabelas: abra `database/banco.sql` no MySQL Workbench e execute o script inteiro.

3. Crie o arquivo `.env` a partir do exemplo:

   ```bash
   cp .env.example .env        # Linux/macOS
   copy .env.example .env      # Windows (PowerShell)
   ```

4. Edite o `.env`:

   | Variável | Descrição |
   |---|---|
   | `PORT` | Porta do servidor (padrão: 3000) |
   | `DB_HOST` / `DB_PORT` | Endereço e porta do MySQL (padrão: localhost / 3306) |
   | `DB_USER` / `DB_PASSWORD` | Usuário e senha do MySQL |
   | `DB_NAME` | Nome do banco (`opinapizza`) |
   | `JWT_SECRET` | Segredo do login do admin, **mínimo 32 caracteres aleatórios** |
   | `JWT_EXPIRA_EM` | Validade do login (padrão: `8h`) |

   Para gerar um `JWT_SECRET`:

   ```bash
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```

   O `.env` está no `.gitignore` e **nunca** deve ser commitado.

5. Crie o administrador (a senha precisa ter pelo menos 8 caracteres e é salva como hash):

   ```bash
   npm run criar-admin -- "Nome do Admin" admin@naza.com "uma-senha-forte"
   ```

   Rodar de novo com o mesmo e-mail troca o nome e a senha.

6. Suba o servidor:

   ```bash
   npm start          # ou: npm run dev (reinicia sozinho ao salvar)
   ```

   Quando aparecer `Servidor rodando em http://localhost:3000`:
   - Site: http://localhost:3000
   - Painel do administrador: http://localhost:3000/admin.html
   - Teste rápido: http://localhost:3000/saude → `{"servidor":"ok","banco":"ok"}`

   Para abrir no celular (mesma rede Wi-Fi), use o IP do computador, por exemplo `http://192.168.0.10:3000`.

### Problemas comuns

| Erro | Solução |
|---|---|
| `Defina JWT_SECRET no .env...` | Preencha `JWT_SECRET` no `.env` com 32+ caracteres |
| `'nodemon' não é reconhecido` | Rode `npm install` na pasta do projeto |
| `Unknown database 'opinapizza'` | Execute o `database/banco.sql` no Workbench |
| `Access denied for user` | Confira `DB_USER` e `DB_PASSWORD` no `.env` |
| `Table ... doesn't exist` | O `banco.sql` não foi executado por inteiro |
| Login diz "Muitas tentativas" | Espere 15 minutos ou reinicie o servidor |

## Como usar

### Cliente
1. Abra o site e clique em **Avaliar agora**.
2. Digite seu nome (pode ser só o primeiro nome ou um apelido), escolha a nota e, se quiser, escreva um comentário.
3. Clique em **Enviar avaliação**. Ela aparece no site depois que a pizzaria aprovar.

### Administrador (equipe da Naza Pizzaria)
1. Abra `/admin.html` (o link não aparece no menu público) e entre com e-mail e senha.
2. Leia cada avaliação pendente e clique em **Aprovar** (vai para o site e entra na média) ou **Rejeitar** (fica escondida).
3. Use **Atualizar lista** para ver avaliações novas e **Sair** ao terminar. O login dura 8 horas e termina ao fechar a aba.

### Dados da pizzaria
Ao subir, o servidor cria a pizzaria `id = 1` com os dados de `src/config/pizzaria.js`, se ela ainda não existir. Depois disso, para mudar algo use o MySQL:

```sql
UPDATE pizzarias SET nome = 'Novo nome', endereco = 'Novo endereço' WHERE id = 1;
```

## Tratamento de dados (privacidade)

- **O que é guardado:** nome digitado pelo cliente, nota, comentário e data. Não coletamos e-mail, telefone, localização, cookies de rastreamento nem pedimos permissões do aparelho.
- **O que fica público:** nome, nota, comentário e data, **somente** depois de aprovados pelo administrador. Isso é informado no formulário antes do envio.
- **Avaliações rejeitadas** continuam no banco (status `rejeitada`), mas não aparecem no site. Para apagar de vez a pedido do cliente: `DELETE FROM avaliacoes WHERE id = ?;`.
- **Administradores:** nome, e-mail e senha em hash bcrypt (a senha nunca é guardada em texto puro). O token de login fica só no `sessionStorage` da aba.
- **Dados da pizzaria** (endereço, telefone) são retornados pela API pública. Confirme com a Naza Pizzaria a autorização para publicá-los.
- **Credenciais** ficam somente no `.env`, que não vai para o repositório.

## Banco de dados

`database/banco.sql` cria o banco `opinapizza` e as tabelas:

| Tabela | O que guarda |
|---|---|
| `pizzarias` | Dados da pizzaria (nome, endereço, bairro, cidade, telefone, descrição) |
| `avaliacoes` | Nome do cliente, nota (1 a 5), comentário e status (`pendente`, `aprovada`, `rejeitada`) |
| `administradores` | Nome, e-mail único e hash bcrypt da senha |

`avaliacoes.pizzaria_id` referencia `pizzarias.id` com `ON DELETE CASCADE`. A nota tem `CHECK` entre 1 e 5, e o índice `(pizzaria_id, status)` acelera a consulta das aprovadas.

## Arquitetura

```
server.js                  inicia o servidor (confere JWT_SECRET e cria a pizzaria padrão)
index.html, avaliar.html,
pizzarias.html, admin.html páginas do site (servidas pelo próprio Express)
public/                    CSS, imagens e JavaScript do frontend
database/banco.sql         script das tabelas
scripts/criar-admin.js     cria ou atualiza um administrador
test/                      testes automáticos (com banco falso em memória)
src/
  app.js                   configura o Express (cors, json, páginas, rotas, erros)
  config/                  conexão MySQL, dados da pizzaria, seed, configuração do login
  routes/                  mapeia URL para controller
  controllers/             camada HTTP (req/res e status code)
  services/                regras de negócio (média, moderação, login)
  repositories/            acesso ao banco (todo o SQL fica aqui)
  validations/             validação dos dados recebidos
  middlewares/             erros, autenticação do admin, limite de tentativas de login
  utils/                   AppError, asyncHandler, parseId
```

## Endpoints

Resumo em [ENDPOINTS.md](ENDPOINTS.md).

| Método | Rota | Acesso | Descrição | Sucesso |
|---|---|---|---|---|
| GET | `/saude` | público | Testa o servidor e a conexão com o MySQL | 200 |
| GET | `/pizzaria` | público | Dados da pizzaria com `media_notas` e `total_avaliacoes` | 200 |
| GET | `/pizzaria/avaliacoes` | público | Avaliações **aprovadas** e a média | 200 |
| POST | `/avaliacoes` | público | Envia uma avaliação (entra como `pendente`) | 201 |
| POST | `/admin/login` | público | Login do administrador, devolve o token | 200 |
| GET | `/admin/eu` | admin | Dados do administrador logado | 200 |
| GET | `/avaliacoes/pendentes` | admin | Avaliações aguardando aprovação | 200 |
| PATCH | `/avaliacoes/:id/status` | admin | Aprova ou rejeita uma avaliação | 200 |

Rotas **admin** exigem `Authorization: Bearer <token>`. Sem token, ou com token inválido/expirado, a resposta é `401`.

### Login: `POST /admin/login`

```json
{ "email": "admin@naza.com", "senha": "uma-senha-forte" }
```

**200 OK**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "admin": { "id": 1, "nome": "Nome do Admin", "email": "admin@naza.com" }
}
```

**401** → `{ "erro": "E-mail ou senha incorretos" }` (mesma mensagem para e-mail inexistente e senha errada).

### Enviar avaliação: `POST /avaliacoes`

```json
{ "nome_cliente": "Maria", "nota": 5, "comentario": "Muito boa!" }
```

**201 Created**
```json
{ "id": 1, "status": "pendente", "mensagem": "Avaliação recebida e aguardando aprovação" }
```

### Avaliações aprovadas: `GET /pizzaria/avaliacoes`

```json
{
  "media_notas": 4.5,
  "total_avaliacoes": 2,
  "avaliacoes": [
    { "id": 2, "nome_cliente": "João", "nota": 4, "comentario": "Gostei", "criado_em": "2026-12-01T03:01:44.000Z" },
    { "id": 1, "nome_cliente": "Maria", "nota": 5, "comentario": "Muito boa!", "criado_em": "2026-12-01T03:01:32.000Z" }
  ]
}
```

### Aprovar ou rejeitar: `PATCH /avaliacoes/3/status` (admin)

```json
{ "status": "aprovada" }
```

**200 OK** → `{ "id": 3, "status": "aprovada" }`

### Regras de validação

| Campo | Regra |
|---|---|
| `nome_cliente` | Obrigatório, de 2 a 100 caracteres |
| `nota` | Obrigatória, número inteiro de 1 a 5 |
| `comentario` | Opcional, até 1000 caracteres |
| `status` (moderação) | `aprovada` ou `rejeitada` |

### Erros

| Status | Quando acontece |
|---|---|
| 400 | Campos inválidos, status inválido, id inválido ou JSON malformado (`{"erros":[...]}` ou `{"erro":"..."}`) |
| 401 | Rota de admin sem login, token inválido/expirado, ou e-mail/senha incorretos |
| 404 | Avaliação ou pizzaria não encontrada, ou rota inexistente |
| 413 | Corpo da requisição grande demais |
| 429 | 5 logins errados seguidos: aguarde 15 minutos |
| 500 | Erro interno do servidor ou falha no banco |

## Testes

### Automáticos

```bash
npm test
```

Rodam sem MySQL (os repositórios são trocados por um banco falso em memória) e cobrem:
- senha salva como hash e login certo/errado, incluindo o bloqueio após 5 tentativas;
- acesso **não autorizado** às rotas de moderação (sem token, token falso, assinado com outro segredo, expirado) → 401, sem alterar nada;
- acesso autorizado com token válido;
- envio de avaliações válidas e inválidas;
- aprovação, rejeição e média calculada só com as aprovadas;
- páginas servidas e arquivos sensíveis (`.env`, código) **não** expostos.

### Manuais (com o banco de verdade)

O arquivo `testes.http` usa a extensão **REST Client** do VS Code (autor: Huachao Mao).

1. Deixe a tabela de avaliações vazia para a média bater com o esperado:

   ```sql
   DELETE FROM avaliacoes;
   ALTER TABLE avaliacoes AUTO_INCREMENT = 1;
   ```

2. Crie o admin (`npm run criar-admin ...`) e coloque o mesmo e-mail/senha no teste 7 do `testes.http`.
3. Suba a API e clique em **Send Request** em cada bloco, na ordem.

O roteiro cobre servidor e banco, avaliação válida e inválida, acesso sem login (401), login, moderação e a média (esperado: `4.5` com as notas 5 e 4 aprovadas).

## Limitações conhecidas

- Sistema feito para **uma** pizzaria (id 1); não há cadastro de outras.
- Não há tela para criar administradores nem recuperar senha: use `npm run criar-admin`.
- O login não pode ser "deslogado" no servidor antes de expirar (8h); o botão **Sair** apaga o token da aba.
- O bloqueio de tentativas de login fica na memória e zera ao reiniciar o servidor.
- Não há limite de envio de avaliações por pessoa; a moderação manual é o filtro contra spam.
- Avaliações rejeitadas não são apagadas automaticamente.
- O Bootstrap é carregado de CDN, então o site precisa de internet para ficar com o visual completo.
- Para uso fora da rede local, é preciso hospedar o servidor e o MySQL e usar HTTPS.
