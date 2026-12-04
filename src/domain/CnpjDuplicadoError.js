import { ConflictError } from '../shared/errors.js';

export class CnpjDuplicadoError extends ConflictError {
  constructor(cnpj) {
    super(`Já existe uma fundação cadastrada com o CNPJ ${cnpj.formatado}.`, [
      { campo: 'cnpj', mensagem: 'Este CNPJ já está cadastrado.' },
    ]);
  }
}
