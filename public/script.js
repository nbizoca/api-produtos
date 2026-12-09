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

// Navega para a página anterior quando estiver no modo de listagem paginada
elementos.botaoAnterior.addEventListener("click", () => {
  if (estado.modo === "lista" && estado.pagina > 1) {
    estado.pagina -= 1;
    buscarListaProdutos();
  }
});

// Navega para a próxima página quando estiver no modo de listagem paginada
elementos.botaoProxima.addEventListener("click", () => {
  if (estado.modo === "lista" && estado.pagina < estado.totalPaginas) {
    estado.pagina += 1;
    buscarListaProdutos();
  }
});

// Função autoexecutável assíncrona (IIFE) que inicializa o catálogo ao carregar a página
(async function iniciar() {
  await carregarCategorias(); // Popula o <select> de categorias primeiro
  await buscarListaProdutos(); // Carrega a primeira página de produtos
})();