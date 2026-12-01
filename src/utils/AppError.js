// Erro de negócio com status HTTP (400, 404...). O errorHandler converte em resposta JSON.
class AppError extends Error {
  constructor(status, mensagem, erros = null) {
    super(mensagem);
    this.status = status;
    this.erros = erros;
  }
}

module.exports = AppError;
