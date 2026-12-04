import { NotImplementedError } from '../../shared/errors.js';

export class FundacaoRepository {
  constructor() {
    if (new.target === FundacaoRepository) {
      throw new TypeError('FundacaoRepository é abstrata e não pode ser instanciada.');
    }
  }

  async inserir(_fundacao) {
    throw new NotImplementedError('FundacaoRepository.inserir');
  }

  async atualizar(_fundacao) {
    throw new NotImplementedError('FundacaoRepository.atualizar');
  }

  async excluir(_id) {
    throw new NotImplementedError('FundacaoRepository.excluir');
  }

  async buscarPorId(_id) {
    throw new NotImplementedError('FundacaoRepository.buscarPorId');
  }

  async buscarPorCnpj(_cnpj) {
    throw new NotImplementedError('FundacaoRepository.buscarPorCnpj');
  }

  async listar(_janela) {
    throw new NotImplementedError('FundacaoRepository.listar');
  }

  async contar() {
    throw new NotImplementedError('FundacaoRepository.contar');
  }
}
