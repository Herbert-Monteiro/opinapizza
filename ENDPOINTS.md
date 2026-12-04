# API OpinaPizza

Base: `http://localhost:3000`  (CORS liberado, corpo em JSON)

| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| GET | `/saude` | público | Testa servidor + conexão MySQL |
| GET | `/pizzaria` | público | Dados da pizzaria, com `media_notas` e `total_avaliacoes` |
| GET | `/pizzaria/avaliacoes` | público | Avaliações **aprovadas** + média |
| POST | `/avaliacoes` | público | Envia avaliação (entra como `pendente`) |
| POST | `/admin/login` | público | `{"email","senha"}` → `{"token","admin"}` |
| GET | `/admin/eu` | **admin** | Dados do admin logado |
| GET | `/avaliacoes/pendentes` | **admin** | Lista pendentes |
| PATCH | `/avaliacoes/:id/status` | **admin** | `{"status":"aprovada"}` ou `"rejeitada"` |

Rotas **admin** exigem o cabeçalho `Authorization: Bearer <token>` (token do `/admin/login`, válido por 8h).

## Exemplo de corpo

POST /avaliacoes
{ "nome_cliente": "Maria", "nota": 5, "comentario": "Muito boa!" }

## Erros
- `400` → `{ "erros": ["..."] }` (validação) ou `{ "erro": "..." }`
- `401` → sem login, token inválido/expirado ou e-mail/senha incorretos
- `404` → `{ "erro": "Avaliação não encontrada" }`
- `429` → muitas tentativas de login erradas (aguarde 15 min)
