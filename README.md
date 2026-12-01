# OpinaPizza API

API REST de avaliações para uma pizzaria: os clientes enviam notas e comentários, um administrador aprova ou rejeita cada avaliação, e a média das notas é calculada somente com as avaliações aprovadas.

Projeto em grupo. Este repositório contém a parte de **backend e banco de dados** 

## Funcionalidades

- Pizzaria única, criada automaticamente na primeira subida do servidor
- Envio de avaliações com nota de 1 a 5 e comentário opcional
- Moderação: toda avaliação entra como `pendente` e só aparece depois de `aprovada`
- Cálculo da média das notas (somente avaliações aprovadas)
- Validação dos dados antes de gravar no banco 
- Tratamento global de erros com respostas em JSON
- Arquitetura em camadas (route, controller, service, repository)
- Banco de dados MySQL com chaves estrangeiras e `CHECK` na nota
- CORS liberado para integração com o frontend

## Stack

- Node.js LTS
- Express 4
- MySQL 8 (driver `mysql2`)
- dotenv (variáveis de ambiente)
- cors
- nodemon (desenvolvimento)

## Pré-requisitos

- [Node.js LTS](https://nodejs.org)
- MySQL Server 8 em execução e MySQL Workbench
- Git

## Como rodar

1. Clone o repositório:

   ```bash
   git clone https://github.com/Herbert-Monteiro/opinapizza.git
   cd opinapizza
   ```

2. Instale as dependências:

   ```bash
   npm install
   ```

3. Crie o banco e as tabelas: abra o `database/banco.sql` no MySQL Workbench e execute o script inteiro.

4. Crie o arquivo `.env` a partir do exemplo:

   ```bash
   cp .env.example .env
   ```

   No Windows (PowerShell):

   ```powershell
   copy .env.example .env
   ```

5. Edite o `.env` com os dados do seu MySQL:

   | Variável | Descrição |
   |---|---|
   | `PORT` | Porta da API (padrão: 3000) |
   | `DB_HOST` | Host do MySQL (padrão: localhost) |
   | `DB_PORT` | Porta do MySQL (padrão: 3306) |
   | `DB_USER` | Usuário do MySQL |
   | `DB_PASSWORD` | Senha do MySQL |
   | `DB_NAME` | Nome do banco (`opinapizza`) |

   O `.env` está no `.gitignore` e não deve ser commitado.

6. Execute a aplicação:

   ```bash
   npm run dev
   ```

   Quando aparecer `Servidor rodando em http://localhost:3000`, abra http://localhost:3000/saude. A resposta esperada é `{"servidor":"ok","banco":"ok"}`.

### Dados da pizzaria

Ao subir, o servidor cria a pizzaria com `id = 1` se ela ainda não existir. Os dados ficam em `src/config/pizzaria.js`. Se a pizzaria já existe, o servidor **não altera** nada, então para mudar dados depois, use o MySQL:

```sql
UPDATE pizzarias SET nome = 'Novo nome', endereco = 'Novo endereço' WHERE id = 1;
```

### Problemas comuns

| Erro | Solução |
|---|---|
| `'nodemon' não é reconhecido` | Rode `npm install` na pasta do projeto |
| `Unknown database 'opinapizza'` | Execute o `database/banco.sql` no Workbench |
| `Access denied for user` | Confira `DB_USER` e `DB_PASSWORD` no `.env` |
| `Table ... doesn't exist` | O `banco.sql` não foi executado por inteiro |

## 🗄️ Banco de dados

O script `database/banco.sql` cria o banco `opinapizza` e as tabelas:

| Tabela | O que guarda |
|---|---|
| `pizzarias` | Dados da pizzaria (nome, endereço, bairro, cidade, telefone, descrição) |
| `avaliacoes` | Nome do cliente, nota (1 a 5), comentário e status (`pendente`, `aprovada`, `rejeitada`) |
| `administradores` | Nome, e-mail único e hash da senha (definida em conjunto com o Membro 6) |

Relacionamento: `avaliacoes.pizzaria_id` referencia `pizzarias.id` com `ON DELETE CASCADE`. A nota tem um `CHECK` entre 1 e 5 e um índice em `(pizzaria_id, status)` acelera a consulta das avaliações aprovadas.

## 🏗️ Arquitetura

Fluxo de uma requisição: **route → controller → service → repository → MySQL**

```
server.js                  inicia o servidor e cria a pizzaria padrão
database/banco.sql         script das tabelas
src/
  app.js                   configura o Express (cors, json, rotas, erros)
  config/                  conexão MySQL, dados da pizzaria e seed
  routes/                  mapeia URL para controller
  controllers/             camada HTTP (req/res e status code)
  services/                regras de negócio (média, existência, moderação)
  repositories/            acesso ao banco (todo o SQL fica aqui)
  validations/             validação dos dados recebidos
  middlewares/             tratamento de erros
  utils/                   AppError, asyncHandler, parseId
```

Todas as consultas usam parâmetros (`?`), o que evita SQL injection.

## 📡 Endpoints

Base: `http://localhost:3000` (CORS liberado, corpo em JSON).

### Pizzaria e avaliações (público)

| Método | Rota | Descrição | Sucesso |
|--------|------|-----------|---------|
| GET | `/saude` | Testa o servidor e a conexão com o MySQL | 200 |
| GET | `/pizzaria` | Dados da pizzaria com `media_notas` e `total_avaliacoes` | 200 |
| GET | `/pizzaria/avaliacoes` | Avaliações **aprovadas** e a média das notas | 200 |
| POST | `/avaliacoes` | Envia uma avaliação (entra como `pendente`) | 201 |

### Moderação (painel do administrador)

| Método | Rota | Descrição | Sucesso |
|--------|------|-----------|---------|
| GET | `/avaliacoes/pendentes` | Lista as avaliações aguardando aprovação | 200 |
| PATCH | `/avaliacoes/:id/status` | Aprova ou rejeita uma avaliação | 200 |

> As rotas de moderação ainda não exigem login. A proteção com o login do administrador será combinada com o Membro 6.

---

## 🧪 Exemplos de request/response

### Dados da pizzaria: `GET /pizzaria`

**200 OK**
```json
{
  "id": 1,
  "nome": "Naza Pizzaria",
  "endereco": "Rua Rodrigues junior, N 754",
  "bairro": "Irajá",
  "cidade": "Quixadá-CE",
  "telefone": "(88) 9 81145416",
  "descricao": null,
  "criado_em": "2026-12-01T03:00:20.000Z",
  "media_notas": 4.5,
  "total_avaliacoes": 2
}
```

`media_notas` vem `null` enquanto não houver avaliações aprovadas.

### Enviar avaliação: `POST /avaliacoes`

```json
{
  "nome_cliente": "Maria",
  "nota": 5,
  "comentario": "Muito boa!"
}
```

**201 Created**
```json
{
  "id": 1,
  "status": "pendente",
  "mensagem": "Avaliação recebida e aguardando aprovação"
}
```

### Avaliações aprovadas: `GET /pizzaria/avaliacoes`

**200 OK**
```json
{
  "media_notas": 4.5,
  "total_avaliacoes": 2,
  "avaliacoes": [
    {
      "id": 2,
      "nome_cliente": "João",
      "nota": 4,
      "comentario": "Gostei",
      "criado_em": "2026-12-01T03:01:44.000Z"
    },
    {
      "id": 1,
      "nome_cliente": "Maria",
      "nota": 5,
      "comentario": "Muito boa!",
      "criado_em": "2026-12-01T03:01:32.000Z"
    }
  ]
}
```

### Avaliações pendentes: `GET /avaliacoes/pendentes`

**200 OK**
```json
[
  {
    "id": 3,
    "pizzaria_id": 1,
    "pizzaria": "Naza Pizzaria",
    "nome_cliente": "Ana",
    "nota": 5,
    "comentario": "Ótima pizza",
    "criado_em": "2026-12-01T03:05:10.000Z"
  }
]
```

### Aprovar ou rejeitar: `PATCH /avaliacoes/3/status`

```json
{
  "status": "aprovada"
}
```

**200 OK**
```json
{
  "id": 3,
  "status": "aprovada"
}
```

### ✅ Regras de validação

| Campo | Regra |
|---|---|
| `nome_cliente` | Obrigatório, de 2 a 100 caracteres |
| `nota` | Obrigatória, número inteiro de 1 a 5 |
| `comentario` | Opcional, até 1000 caracteres |
| `status` (moderação) | `aprovada` ou `rejeitada` |

### 📊 Cálculo da média

A média considera **somente avaliações com status `aprovada`**, arredondada para uma casa decimal. Exemplo: uma nota 5 e uma nota 4 aprovadas resultam em `4.5`. Avaliações pendentes ou rejeitadas não entram na conta.

### ⚠️ Formato dos erros

**400, validação de campos**
```json
{
  "erros": [
    "nome_cliente deve ter entre 2 e 100 caracteres",
    "nota deve ser um número inteiro de 1 a 5"
  ]
}
```

**404, não encontrado**
```json
{
  "erro": "Avaliação não encontrada"
}
```

| Status | Quando acontece |
|--------|-----------------|
| 400 | Campos inválidos, status de moderação inválido, id inválido ou JSON malformado |
| 404 | Avaliação ou pizzaria não encontrada, ou rota inexistente |
| 500 | Erro interno do servidor ou falha no banco |

---

## 🧪 Testes

Os testes manuais ficam no arquivo `testes.http`, que usa a extensão **REST Client** do VS Code (autor: Huachao Mao).

1. Suba a API com `npm run dev`.
2. Abra o `testes.http` e clique em **Send Request** acima de cada requisição, na ordem.
3. Antes de começar, deixe a tabela de avaliações vazia para a média bater com o esperado:

   ```sql
   DELETE FROM avaliacoes;
   ALTER TABLE avaliacoes AUTO_INCREMENT = 1;
   ```

O roteiro cobre servidor e banco, envio de avaliação válida e inválida, moderação e a média das notas (esperado: `4.5` com as notas 5 e 4 aprovadas).

