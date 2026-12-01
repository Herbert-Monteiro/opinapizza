const service = require('../services/avaliacoes.service');
const parseId = require('../utils/parseId');

exports.receber = async (req, res) => {
  res.status(201).json(await service.receber(req.body));
};

exports.consultarAprovadas = async (req, res) => {
  res.json(await service.consultarAprovadas());
};

exports.listarPendentes = async (req, res) => {
  res.json(await service.listarPendentes());
};

exports.moderar = async (req, res) => {
  res.json(await service.moderar(parseId(req.params.id), (req.body || {}).status));
};
