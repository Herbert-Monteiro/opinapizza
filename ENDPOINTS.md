# API OpinaPizza — endereços para o Membro 4

Base: `http://localhost:3000`  (CORS liberado, corpo em JSON)

| Método | Rota | Descrição |
|---|---|---|
| GET | `/saude` | Testa servidor + conexão MySQL |
| POST | `/pizzarias` | Cadastra pizzaria |
| GET | `/pizzarias` | Lista pizzarias (com `media_notas` e `total_avaliacoes`) |
| GET | `/pizzarias/busca?nome=termo` | Pesquisa por nome, bairro ou cidade |
| GET | `/pizzarias/:id` | Detalhes de uma pizzaria |
| GET | `/pizzarias/:id/avaliacoes` | Avaliações **aprovadas** + média |
| POST | `/avaliacoes` | Envia avaliação (entra como `pendente`) |
| GET | `/avaliacoes/pendentes` | (admin) lista pendentes |
| PATCH | `/avaliacoes/:id/status` | (admin) `{"status":"aprovada"}` ou `"rejeitada"` |

## Exemplos de corpo

POST /pizzarias
```json
{ "nome": "Pizzaria do Zé", "endereco": "Rua A, 100", "bairro": "Centro", "cidade": "Quixadá", "telefone": "(88) 99999-0000", "descricao": "Pizza no forno a lenha" }
```

POST /avaliacoes
```json
{ "pizzaria_id": 1, "nome_cliente": "Maria", "nota": 5, "comentario": "Muito boa!" }
```

## Erros
- `400` → `{ "erros": ["..."] }` (validação) ou `{ "erro": "..." }`
- `404` → `{ "erro": "Pizzaria não encontrada" }`
