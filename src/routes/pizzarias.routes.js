const router = require('express').Router();
const pizzaria = require('../controllers/pizzarias.controller');
const avaliacoes = require('../controllers/avaliacoes.controller');
const wrap = require('../utils/asyncHandler');

router.get('/', wrap(pizzaria.obter));                          // GET /pizzaria
router.get('/avaliacoes', wrap(avaliacoes.consultarAprovadas)); // GET /pizzaria/avaliacoes

module.exports = router;
