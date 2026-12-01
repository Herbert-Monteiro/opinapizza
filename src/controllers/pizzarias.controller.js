const service = require('../services/pizzarias.service');

exports.obter = async (req, res) => {
  res.json(await service.obter());
};
