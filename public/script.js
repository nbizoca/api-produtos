const URL_BASE_API = "/api";

const elementos = {
  campoBuscaNome: document.getElementById("busca-nome"),
  selecaoCategoria: document.getElementById("selecao-categoria"),
  selecaoOrdenarPor: document.getElementById("ordenar-por"),
  selecaoOrdemDirecao: document.getElementById("ordem-direcao"),
  selecaoLimiteItens: document.getElementById("limite-itens"),
  botaoAplicar: document.getElementById("botao-aplicar"),
  botaoLimpar: document.getElementById("botao-limpar"),
  campoProdutoId: document.getElementById("produto-id"),
  botaoBuscarId: document.getElementById("botao-buscar-id"),
  botaoVerTodos: document.getElementById("botao-ver-todos"),
  mensagemStatus: document.getElementById("mensagem-status"),
  metadadosPaginacao: document.getElementById("metadados-paginacao"),
  listaProdutos: document.getElementById("lista-produtos"),
  botaoAnterior: document.getElementById("botao-anterior"),
  textoPaginaAtual: document.getElementById("texto-pagina-atual"),
  botaoProxima: document.getElementById("botao-proxima"),
};

const estado = {
  nome: "",
  categoria: "",
  ordenarPor: "",
  ordem: "asc",
  limite: 5,
  pagina: 1,
  totalPaginas: 1,
  modo: "lista",
};

async function requisitarJson(url) {
  const resposta = await fetch(url);
  const dados = await resposta.json();

  if (!resposta.ok) {
    throw new Error(dados.erro || `Erro na requisição (${resposta.status}).`);
  }

  return dados;
}

function definirStatus(mensagem, erro = false) {
  elementos.mensagemStatus.textContent = mensagem;
  elementos.mensagemStatus.classList.toggle("erro", erro);
}

function limparMetadados() {
  elementos.metadadosPaginacao.textContent = "";
}

function exibirMetadados(dados, quantidade) {
  if (dados) {
    elementos.metadadosPaginacao.textContent =
      `Página ${dados.pagina} de ${dados.totalPaginas} · ${dados.total} produtos`;
    return;
  }

  elementos.metadadosPaginacao.textContent =
    quantidade === 1 ? "1 produto encontrado" : `${quantidade} produtos encontrados`;
}

function atualizarControlesPaginacao({ page, totalPages }) {
  estado.totalPaginas = totalPages;
  elementos.textoPaginaAtual.textContent = `Página ${page}`;
  elementos.botaoAnterior.disabled = page <= 1;
  elementos.botaoProxima.disabled = page >= totalPages;
}

function renderizarProdutos(produtos) {
  elementos.listaProdutos.replaceChildren();

  for (const produto of produtos) {
    const cartao = document.createElement("article");
    cartao.className = "cartao-produto";

    if (produto.imagem) {
      const imagem = document.createElement("img");
      imagem.src = produto.imagem;
      imagem.alt = produto.titulo || "Imagem do produto";
      cartao.append(imagem);
    }

    const corpo = document.createElement("div");
    corpo.className = "corpo-produto";

    const categoria = document.createElement("span");
    categoria.className = "categoria-produto";
    categoria.textContent = produto.categoria || "";

    const titulo = document.createElement("h2");
    titulo.className = "titulo-produto";
    titulo.textContent = produto.titulo || "Produto sem título";

    const descricao = document.createElement("p");
    descricao.className = "descricao-produto";
    descricao.textContent = produto.descricao || "";

    const rodape = document.createElement("div");
    rodape.className = "rodape-produto";

    const preco = document.createElement("span");
    preco.className = "preco-produto";
    preco.textContent = Number.isFinite(Number(produto.preco))
      ? new Intl.NumberFormat("pt-BR", { style: "currency", currency: "USD" })
          .format(Number(produto.preco))
      : "Preço indisponível";

    const estoque = document.createElement("span");
    estoque.className = "estoque-produto";
    estoque.textContent = `Estoque: ${produto.estoque ?? "indisponível"}`;

    rodape.append(preco, estoque);
    corpo.append(categoria, titulo, descricao, rodape);
    cartao.append(corpo);
    elementos.listaProdutos.append(cartao);
  }
}

function criarParametrosBusca() {
  const parametros = new URLSearchParams({
    page: String(estado.pagina),
    limit: String(estado.limite),
    ordem: estado.ordem,
  });

  if (estado.categoria) parametros.set("categoria", estado.categoria);
  if (estado.ordenarPor) parametros.set("ordenarPor", estado.ordenarPor);
  if (estado.nome) parametros.set("nome", estado.nome);

  return parametros;
}

async function buscarListaProdutos() {
  estado.modo = "lista";
  definirStatus("Carregando produtos...");

  try {
    const dados = await requisitarJson(
      `${URL_BASE_API}/produtos?${criarParametrosBusca()}`
    );
    const produtos = dados.produtos || [];

    renderizarProdutos(produtos);
    exibirMetadados(dados, produtos.length);
    definirStatus(produtos.length ? "" : "Nenhum produto encontrado.");
    atualizarControlesPaginacao({
      page: dados.pagina || estado.pagina,
      totalPages: dados.totalPaginas || 1,
    });
  } catch (erro) {
    elementos.listaProdutos.replaceChildren();
    limparMetadados();
    definirStatus(erro.message || "Não foi possível carregar os produtos.", true);
  }
}

async function buscarProdutosPorNome(nome) {
  estado.nome = nome;
  estado.modo = "lista";
  definirStatus(`Buscando por "${nome}"...`);

  try {
    const dados = await requisitarJson(
      `${URL_BASE_API}/produtos/buscar?${criarParametrosBusca()}`
    );
    const produtos = dados.produtos || [];

    renderizarProdutos(produtos);
    exibirMetadados(dados, produtos.length);
    definirStatus(produtos.length ? "" : "Nenhum produto encontrado.");
    atualizarControlesPaginacao({
      page: dados.pagina || 1,
      totalPages: dados.totalPaginas || 1,
    });
  } catch (erro) {
    elementos.listaProdutos.replaceChildren();
    limparMetadados();
    definirStatus(erro.message || "Não foi possível buscar os produtos.", true);
  }
}

async function carregarCategorias() {
  try {
    const categorias = await requisitarJson(`${URL_BASE_API}/categorias`);

    for (const nome of categorias) {
      const opcao = document.createElement("option");
      opcao.value = nome;
      opcao.textContent = nome;
      elementos.selecaoCategoria.append(opcao);
    }
  } catch (erro) {
    definirStatus(erro.message || "Não foi possível carregar as categorias.", true);
  }
}

// Busca um único produto pelo ID informado na API e atualiza a interface
async function buscarProdutoPorId(id) {
  estado.modo = "porId"; // Indica que a tela está exibindo o resultado de uma consulta por ID
  definirStatus(`Buscando produto #${id}...`);
  limparMetadados(); // Remove informações de paginação, já que há no máximo 1 produto

  try {
    // encodeURIComponent evita que caracteres inesperados quebrem a URL
    const dados = await requisitarJson(`${URL_BASE_API}/produtos/${encodeURIComponent(id)}`);
    // Aceita tanto { produto: {...} } quanto o objeto do produto direto na resposta
    const produto = dados?.produto ?? dados;

    definirStatus("");
    renderizarProdutos(produto ? [produto] : []);
    exibirMetadados(null, produto ? 1 : 0);
    // Trava a paginação em 1/1 enquanto estiver no modo de consulta por ID
    atualizarControlesPaginacao({ page: 1, totalPages: 1 });
  } catch (erro) {
    // Em caso de erro (ex.: 404 não encontrado ou falha de rede), limpa os resultados anteriores
    elementos.listaProdutos.innerHTML = "";
    limparMetadados();
    atualizarControlesPaginacao({ page: 1, totalPages: 1 });
    definirStatus(erro.message || "Produto não encontrado.", true);
  }
}

// Lê os valores atuais dos inputs/selects da tela e atualiza o objeto `estado`
function sincronizarControlesComEstado() {
  estado.nome = elementos.campoBuscaNome.value.trim();
  estado.categoria = elementos.selecaoCategoria.value;
  estado.ordenarPor = elementos.selecaoOrdenarPor.value;
  estado.ordem = elementos.selecaoOrdemDirecao.value;
  estado.limite = Number(elementos.selecaoLimiteItens.value) || 5;
  estado.pagina = 1; // Sempre volta para a página 1 ao aplicar novos critérios
}

// Decide qual busca executar ao clicar em "Aplicar" ou pressionar Enter no campo de nome
function aoAplicar() {
  sincronizarControlesComEstado();

  // Se houver texto na busca por nome, prioriza a busca por nome
  if (estado.nome) {
    buscarProdutosPorNome(estado.nome);
    return;
  }

  // Caso contrário, busca a lista paginada/filtrada/ordenada
  buscarListaProdutos();
}

// Restaura campos do formulário e o estado para os valores iniciais e recarrega a lista
function aoLimpar() {
  elementos.campoBuscaNome.value = "";
  elementos.selecaoCategoria.value = "";
  elementos.selecaoOrdenarPor.value = "";
  elementos.selecaoOrdemDirecao.value = "asc";
  elementos.selecaoLimiteItens.value = "5";
  elementos.campoProdutoId.value = "";

  estado.nome = "";
  estado.categoria = "";
  estado.ordenarPor = "";
  estado.ordem = "asc";
  estado.limite = 5;
  estado.pagina = 1;
  estado.modo = "lista";

  buscarListaProdutos();
}

// Valida se há um ID digitado antes de disparar buscarProdutoPorId
function aoBuscarPorId() {
  const idDigitado = elementos.campoProdutoId.value.trim();
  if (!idDigitado) {
    definirStatus("Informe um ID válido para consultar.", true);
    return;
  }

  buscarProdutoPorId(idDigitado);
}

// Eventos de clique nos botões principais
elementos.botaoAplicar.addEventListener("click", aoAplicar);
elementos.botaoLimpar.addEventListener("click", aoLimpar);
elementos.botaoBuscarId.addEventListener("click", aoBuscarPorId);
elementos.botaoVerTodos.addEventListener("click", aoLimpar);

// Permite disparar a busca pressionando Enter no campo de nome
elementos.campoBuscaNome.addEventListener("keydown", (evento) => {
  if (evento.key === "Enter") {
    aoAplicar();
  }
});

// Permite disparar a consulta por ID pressionando Enter no campo de ID
elementos.campoProdutoId.addEventListener("keydown", (evento) => {
  if (evento.key === "Enter") {
    aoBuscarPorId();
  }
});

// Recarrega a página atual usando a busca certa
function recarregarPagina() {
  if (estado.nome) {
    buscarProdutosPorNome(estado.nome);
  } else {
    buscarListaProdutos();
  }
}

// Navega para a página anterior
elementos.botaoAnterior.addEventListener("click", () => {
  if (estado.modo === "lista" && estado.pagina > 1) {
    estado.pagina -= 1;
    recarregarPagina();
  }
});

// Navega para a próxima página
elementos.botaoProxima.addEventListener("click", () => {
  if (estado.modo === "lista" && estado.pagina < estado.totalPaginas) {
    estado.pagina += 1;
    recarregarPagina();
  }
});

// Função autoexecutável assíncrona (IIFE) que inicializa o catálogo ao carregar a página
(async function iniciar() {
  await carregarCategorias(); // Popula o <select> de categorias primeiro
  await buscarListaProdutos(); // Carrega a primeira página de produtos
})();