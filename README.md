# OpinaPizza — Backend

API REST em Node.js + Express + MySQL para cadastro de pizzarias e avaliações.

## Como rodar
1. `npm install`
2. Executar `database/banco.sql` no MySQL Workbench
3. Copiar `.env.example` para `.env` e preencher a senha do MySQL
4. `npm run dev` e abrir http://localhost:3000/saude

## Arquitetura em camadas
```
server.js                  inicia o servidor
src/
  app.js                   configura o Express (cors, json, rotas, erros)
  config/db.js             pool de conexão MySQL
  routes/                  mapeia URL -> controller
  controllers/             camada HTTP (req/res, status code)
  services/                regras de negócio (validar, média, existência)
  repositories/            acesso ao banco (todo o SQL fica aqui)
  validations/             validação dos dados recebidos
  middlewares/             tratamento de erros
  utils/                   AppError, asyncHandler, parseId
database/banco.sql         script das tabelas
```
Fluxo: **route → controller → service → repository → MySQL**

Equivalência com Spring Boot: controller = @RestController, service = @Service,
repository = @Repository (SQL manual, sem ORM), AppError + errorHandler = @ControllerAdvice.

Documentação das rotas: `ENDPOINTS.md`
