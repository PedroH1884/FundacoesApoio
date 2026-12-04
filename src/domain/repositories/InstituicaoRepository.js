import { NotImplementedError } from '../../shared/errors.js';

export class InstituicaoRepository {
  constructor() {
    if (new.target === InstituicaoRepository) {
      throw new TypeError('InstituicaoRepository é abstrata e não pode ser instanciada.');
    }
  }

  async listar() {
    throw new NotImplementedError('InstituicaoRepository.listar');
  }

  async buscarPorId(_id) {
    throw new NotImplementedError('InstituicaoRepository.buscarPorId');
  }
}
