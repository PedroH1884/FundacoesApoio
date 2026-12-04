export class AppError extends Error {
  constructor(mensagem, { codigo = 'ERRO_DE_APLICACAO', detalhes = [], cause } = {}) {
    super(mensagem, { cause });
    this.name = new.target.name;
    this.codigo = codigo;
    this.detalhes = detalhes;
  }
}

export class ValidationError extends AppError {
  constructor(mensagem, detalhes = []) {
    super(mensagem, { codigo: 'VALIDACAO', detalhes });
  }
}

export class NotFoundError extends AppError {
  constructor(mensagem) {
    super(mensagem, { codigo: 'NAO_ENCONTRADO' });
  }
}

export class ConflictError extends AppError {
  constructor(mensagem, detalhes = []) {
    super(mensagem, { codigo: 'CONFLITO', detalhes });
  }
}

export class ExternalServiceError extends AppError {
  constructor(mensagem, { cause } = {}) {
    super(mensagem, { codigo: 'SERVICO_EXTERNO_INDISPONIVEL', cause });
  }
}

export class NotImplementedError extends Error {
  constructor(operacao) {
    super(`Operação não implementada: ${operacao}`);
    this.name = 'NotImplementedError';
  }
}
