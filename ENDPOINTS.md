# API OpinaPizza 

Base: `http://localhost:3000`  (CORS liberado, corpo em JSON)

| Método | Rota | Descrição |
|---|---|---|
| GET | `/saude` | Testa servidor + conexão MySQL |
| GET | `/pizzaria` | Dados da pizzaria, com `media_notas` e `total_avaliacoes` |
| GET | `/pizzaria/avaliacoes` | Avaliações **aprovadas** + média |
| POST | `/avaliacoes` | Envia avaliação (entra como `pendente`) |
| GET | `/avaliacoes/pendentes` | (admin) lista pendentes |
| PATCH | `/avaliacoes/:id/status` | (admin) `{"status":"aprovada"}` ou `"rejeitada"` |

## Exemplo de corpo

POST /avaliacoes
{ "nome_cliente": "Maria", "nota": 5, "comentario": "Muito boa!" }

## Erros
- `400` → `{ "erros": ["..."] }` (validação) ou `{ "erro": "..." }`
- `404` → `{ "erro": "Pizzaria não encontrada" }`