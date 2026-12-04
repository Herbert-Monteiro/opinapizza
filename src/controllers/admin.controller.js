const service = require('../services/auth.service');

exports.login = async (req, res) => {
  res.json(await service.login(req.body));
};

exports.eu = (req, res) => {
  res.json({ id: req.admin.sub, nome: req.admin.nome });
};
