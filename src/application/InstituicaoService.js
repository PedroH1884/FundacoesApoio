export class InstituicaoService {
  #instituicoes;

  constructor({ instituicaoRepository }) {
    this.#instituicoes = instituicaoRepository;
  }

  listar() {
    return this.#instituicoes.listar();
  }
}
