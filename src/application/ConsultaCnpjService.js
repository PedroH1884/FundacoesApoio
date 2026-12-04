import { Cnpj } from '../domain/Cnpj.js';
import { NotFoundError } from '../shared/errors.js';

export class ConsultaCnpjService {
  #gateway;

  constructor({ cnpjGateway }) {
    this.#gateway = cnpjGateway;
  }

  async consultar(cnpjInformado) {
    const cnpj = Cnpj.criar(cnpjInformado);
    const empresa = await this.#gateway.consultar(cnpj);
    if (!empresa) throw new NotFoundError('CNPJ não encontrado na base da Receita Federal.');
    return empresa;
  }
}
