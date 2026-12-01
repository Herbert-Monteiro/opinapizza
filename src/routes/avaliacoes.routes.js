const router = require('express').Router();
const avaliacoes = require('../controllers/avaliacoes.controller');
const wrap = require('../utils/asyncHandler');

router.post('/', wrap(avaliacoes.receber));

// Moderação (painel admin / membro 6) - combinar proteção por login
router.get('/pendentes', wrap(avaliacoes.listarPendentes));
router.patch('/:id/status', wrap(avaliacoes.moderar));

module.exports = router;
