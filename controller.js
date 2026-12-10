
const service = require('./service');

// Validação dos parâmetros
function validarParametros(query) {
    const page = Number(query.page ?? 1);
    const limit = Number(query.limit ?? 10);

    const {
        ordenarPor,
        ordem = 'asc',
        categoria
    } = query;

    if (
        !Number.isSafeInteger(page) ||
        page < 1 ||
        (query.page !== undefined &&
            !/^\d+$/.test(query.page))
    ) {
        return {
            erro: 'page deve ser um inteiro maior que 0'
        };
    }

    if (
        !Number.isSafeInteger(limit) ||
        limit < 1 ||
        (query.limit !== undefined &&
            !/^\d+$/.test(query.limit))
    ) {
        return {
            erro: 'limit deve ser um inteiro maior que 0'
        };
    }

    if (
        Array.isArray(query.page) ||
        Array.isArray(query.limit) ||
        !Number.isSafeInteger((page - 1) * limit)
    ) {
        return {
            erro: 'Parâmetros de paginação inválidos'
        };
    }

    if (
        ordenarPor !== undefined &&
        !['titulo', 'preco'].includes(ordenarPor)
    ) {
        return {
            erro: 'ordenarPor deve ser titulo ou preco'
        };
    }

    if (!['asc', 'desc'].includes(ordem)) {
        return {
            erro: 'ordem deve ser asc ou desc'
        };
    }

    if (
        categoria !== undefined &&
        (typeof categoria !== 'string' || !categoria.trim())
    ) {
        return {
            erro: 'Informe uma categoria válida'
        };
    }

    return {
        page,
        limit,
        ordenarPor,
        ordem,
        categoria: categoria?.trim()
    };
}

// Tratamento de erros
function tratarErro(res, erro) {
    console.error(erro);

    const status = erro.status ?? erro.statusCode;

    if (status === 404) {
        return res.status(404).json({
            erro: 'Recurso não encontrado'
        });
    }

    if (
        status === 504 ||
        erro.name === 'AbortError' ||
        erro.name === 'TimeoutError'
    ) {
        return res.status(504).json({
            erro: 'Tempo limite da requisição excedido'
        });
    }

    if (status === 502) {
        return res.status(502).json({
            erro: 'Falha na comunicação com a API externa'
        });
    }

    if (status === 503) {
        return res.status(503).json({
            erro: 'API externa indisponível'
        });
    }

    return res.status(500).json({
        erro: 'Erro interno do servidor'
    });
}

// Listagem de produtos
async function listar(req, res) {
    const parametros = validarParametros(req.query);

    if (parametros.erro) {
        return res.status(400).json(parametros);
    }

    try {
        const resultado = await service.listarProdutos(parametros);

        return res.status(200).json(resultado);

    } catch (erro) {
        return tratarErro(res, erro);
    }
}

// Pesquisa de produtos pelo nome
async function buscar(req, res) {
    const { nome } = req.query;

    if (typeof nome !== 'string' || !nome.trim()) {
        return res.status(400).json({
            erro: 'Informe o nome do produto'
        });
    }

    const parametros = validarParametros(req.query);

    if (parametros.erro) {
        return res.status(400).json(parametros);
    }

    try {
        const resultado = await service.buscarProdutos(
            nome.trim(),
            parametros
        );

        return res.status(200).json(resultado);

    } catch (erro) {
        return tratarErro(res, erro);
    }
}

// Consulta de produto por ID
async function buscarPorId(req, res) {
    const id = Number(req.params.id);

    if (
        !/^\d+$/.test(req.params.id) ||
        !Number.isSafeInteger(id) ||
        id < 1
    ) {
        return res.status(400).json({
            erro: 'id deve ser um inteiro maior que 0'
        });
    }

    try {
        const produto = await service.buscarPorId(id);

        if (!produto) {
            return res.status(404).json({
                erro: 'Produto não encontrado'
            });
        }

        return res.status(200).json(produto);

    } catch (erro) {
        return tratarErro(res, erro);
    }
}

// Listagem das categorias
async function categorias(req, res) {
    try {
        const resultado = await service.listarCategorias();

        return res.status(200).json(resultado);

    } catch (erro) {
        return tratarErro(res, erro);
    }
}

// Exportação das funções utilizadas pelo router
module.exports = {
    listar,
    buscar,
    buscarPorId,
    categorias
};
