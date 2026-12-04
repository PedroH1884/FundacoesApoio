import { NotImplementedError } from '../../shared/errors.js';

export class CnpjGateway {
  constructor() {
    if (new.target === CnpjGateway) {
      throw new TypeError('CnpjGateway é abstrata e não pode ser instanciada.');
    }
  }

  async consultar(_cnpj) {
    throw new NotImplementedError('CnpjGateway.consultar');
  }
}
