import {
  AppError,
  ConflictError,
  ExternalServiceError,
  NotFoundError,
  ValidationError,
} from '../../shared/errors.js';
import { HttpError } from './HttpError.js';
import { HttpResponse } from './HttpResponse.js';

const STATUS_POR_TIPO_DE_ERRO = [
  [ValidationError, 422],
  [NotFoundError, 404],
  [ConflictError, 409],
  [ExternalServiceError, 502],
];

export class ErrorHandler {
  #logger;

  constructor({ logger }) {
    this.#logger = logger;
  }

  handle(erro) {
    if (erro instanceof HttpError) {
      return ErrorHandler.#resposta(erro.status, erro.codigo, erro.message, [], erro.headers);
    }
    const status = erro instanceof AppError ? ErrorHandler.#statusDe(erro) : undefined;
    if (status) {
      if (status >= 500) this.#logger.warn(`${erro.name}: ${erro.message}`, erro.cause ?? '');
      return ErrorHandler.#resposta(status, erro.codigo, erro.message, erro.detalhes);
    }
    this.#logger.error('Erro inesperado ao processar a requisição', erro);
    return ErrorHandler.#resposta(500, 'ERRO_INTERNO', 'Erro interno do servidor. Tente novamente em instantes.');
  }

  static #statusDe(erro) {
    return STATUS_POR_TIPO_DE_ERRO.find(([tipo]) => erro instanceof tipo)?.[1];
  }

  static #resposta(status, codigo, mensagem, detalhes = [], headers = {}) {
    return new HttpResponse(status, { erro: { codigo, mensagem, detalhes } }, headers);
  }
}
