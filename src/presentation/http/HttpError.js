export class HttpError extends Error {
  constructor(status, mensagem, { codigo = 'ERRO_HTTP', headers = {} } = {}) {
    super(mensagem);
    this.name = 'HttpError';
    this.status = status;
    this.codigo = codigo;
    this.headers = headers;
  }

  static badRequest(mensagem) {
    return new HttpError(400, mensagem, { codigo: 'REQUISICAO_INVALIDA' });
  }

  static notFound(mensagem = 'Recurso não encontrado.') {
    return new HttpError(404, mensagem, { codigo: 'NAO_ENCONTRADO' });
  }

  static methodNotAllowed(permitidos) {
    return new HttpError(405, 'Método não permitido para este recurso.', {
      codigo: 'METODO_NAO_PERMITIDO',
      headers: { Allow: permitidos.join(', ') },
    });
  }

  static payloadTooLarge(limiteEmBytes) {
    return new HttpError(413, `O corpo da requisição excede o limite de ${Math.floor(limiteEmBytes / 1024)} KB.`, {
      codigo: 'CORPO_MUITO_GRANDE',
    });
  }

  static unsupportedMediaType() {
    return new HttpError(415, 'Envie o corpo da requisição como JSON (Content-Type: application/json).', {
      codigo: 'TIPO_DE_MIDIA_NAO_SUPORTADO',
    });
  }
}
