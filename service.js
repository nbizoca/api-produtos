const BASE_URL = 'https://dummyjson.com';

async function requisitar(url) {
  let response;

  try {
    response = await fetch(url);
  } catch (erro) {
    const falha = new Error('Não foi possível conectar à API externa');
    falha.status = 503;
    throw falha;
  }

  if (!response.ok) {
    const erro = new Error(
      response.status === 404
        ? 'Recurso não encontrado'
        : `Erro na API externa (status ${response.status})`
    );
    erro.status = response.status === 404 ? 404 : 502;
    throw erro;
  }

  return await response.json();
}

function mapearProduto(p) {
  return {
    id: p.id,
    titulo: p.title,
    descricao: p.description,
    preco: p.price,
    categoria: p.category,
    estoque: p.stock,
    imagem: p.thumbnail,
  };
}

function ordenarEPaginar(produtos, { page, limit, ordenarPor, ordem }) {
  if (ordenarPor === 'preco') {
    produtos.sort((a, b) => a.preco - b.preco);
  } else if (ordenarPor === 'titulo') {
    produtos.sort((a, b) => a.titulo.localeCompare(b.titulo));
  }

  if (ordenarPor && ordem === 'desc') {
    produtos.reverse();
  }

  const total = produtos.length;
  const totalPaginas = Math.ceil(total / limit);
  const inicio = (page - 1) * limit;

  return {
    pagina: page,
    limite: limit,
    total,
    totalPaginas,
    produtos: produtos.slice(inicio, inicio + limit),
  };
}

async function listarProdutos(params) {
  const url = params.categoria
    ? `${BASE_URL}/products/category/${encodeURIComponent(params.categoria)}?limit=0`
    : `${BASE_URL}/products?limit=0`; // limit=0 traz todos os produtos

  const dados = await requisitar(url);
  const produtos = dados.products.map(mapearProduto);

  return ordenarEPaginar(produtos, params);
}

async function buscarProdutos(nome, params) {
  const url = `${BASE_URL}/products/search?q=${encodeURIComponent(nome)}&limit=0`;

  const dados = await requisitar(url);
  let produtos = dados.products.map(mapearProduto);

  if (params.categoria) {
    produtos = produtos.filter((p) => p.categoria === params.categoria);
  }

  return ordenarEPaginar(produtos, params);
}

async function buscarPorId(id) {
  try {
    const dados = await requisitar(`${BASE_URL}/products/${id}`);
    return mapearProduto(dados);
  } catch (erro) {
    if (erro.status === 404) {
      erro.message = `Produto com id ${id} não encontrado`;
    }
    throw erro;
  }
}

async function listarCategorias() {
  return await requisitar(`${BASE_URL}/products/category-list`);
}

module.exports = {
  listarProdutos,
  buscarProdutos,
  buscarPorId,
  listarCategorias,
};