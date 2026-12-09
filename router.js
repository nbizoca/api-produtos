
const express = require('express');
const controller = require('./controller');

const router = express.Router();

// Listagem, filtros, ordenação e paginação
router.get('/produtos', controller.listar);

// Pesquisa de produtos pelo nome
router.get('/produtos/buscar', controller.buscar);

// Consulta de produto pelo ID
router.get('/produtos/:id', controller.buscarPorId);

// Listagem das categorias
router.get('/categorias', controller.categorias);

module.exports = router;
