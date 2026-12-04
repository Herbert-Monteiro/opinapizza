const router = require('express').Router();
const db = require('../config/db');
const wrap = require('../utils/asyncHandler');

router.get('/api', (req, res) => res.json({ mensagem: 'API OpinaPizza funcionando 🍕' }));

// Testa servidor + conexão com o MySQL
router.get('/saude', wrap(async (req, res) => {
  try {
    await db.query('SELECT 1');
    res.json({ servidor: 'ok', banco: 'ok' });
  } catch (e) {
    console.error('Falha ao acessar o banco:', e.message);
    res.status(500).json({ servidor: 'ok', banco: 'erro' });
  }
}));

router.use('/pizzaria', require('./pizzarias.routes'));
router.use('/avaliacoes', require('./avaliacoes.routes'));
router.use('/admin', require('./admin.routes'));

module.exports = router;
