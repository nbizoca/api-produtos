# api-produtos

API REST em Node.js e Express que consulta produtos da [DummyJSON](https://dummyjson.com), com uma interface web em `public/`.

## Requisitos

- Node.js 18 ou superior

## Instalação e execução

```bash
npm install
node app.js
```

O servidor sobe em `http://localhost:3000`.

## Endpoints

| Método | Rota | Descrição |
|---|---|---|
| GET | `/api/produtos` | Lista produtos |
| GET | `/api/produtos/buscar?nome=` | Pesquisa produtos pelo nome |
| GET | `/api/produtos/:id` | Retorna um produto pelo ID |
| GET | `/api/categorias` | Lista as categorias |

### Parâmetros de consulta

Aceitos em `/api/produtos` e `/api/produtos/buscar`:

| Parâmetro | Valores | Padrão |
|---|---|---|
| `page` | inteiro maior que 0 | `1` |
| `limit` | inteiro maior que 0 | `10` |
| `ordenarPor` | `titulo`, `preco` | sem ordenação |
| `ordem` | `asc`, `desc` | `asc` |
| `categoria` | nome da categoria | todas |

Exemplo:

```
GET /api/produtos?categoria=smartphones&ordenarPor=preco&ordem=desc&page=1&limit=5
```
