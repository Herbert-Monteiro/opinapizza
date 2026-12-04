const router = require('express').Router();
const admin = require('../controllers/admin.controller');
const autenticarAdmin = require('../middlewares/autenticarAdmin');
const limitarTentativasLogin = require('../middlewares/limitarTentativasLogin');
const wrap = require('../utils/asyncHandler');

router.post('/login', limitarTentativasLogin, wrap(admin.login)); // POST /admin/login
router.get('/eu', autenticarAdmin, admin.eu);                     // GET  /admin/eu

module.exports = router;
