const router = require('express').Router();
const avaliacoes = require('../controllers/avaliacoes.controller');
const autenticarAdmin = require('../middlewares/autenticarAdmin');
const wrap = require('../utils/asyncHandler');

router.post('/', wrap(avaliacoes.receber));

// Moderação: somente administrador logado (token JWT no cabeçalho Authorization)
router.get('/pendentes', autenticarAdmin, wrap(avaliacoes.listarPendentes));
router.patch('/:id/status', autenticarAdmin, wrap(avaliacoes.moderar));

module.exports = router;
