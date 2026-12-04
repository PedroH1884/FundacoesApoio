import { Cnpj } from '../domain/Cnpj.js';
import { CnpjDuplicadoError } from '../domain/CnpjDuplicadoError.js';
import { Fundacao } from '../domain/Fundacao.js';
import { NotFoundError } from '../shared/errors.js';
import { Pagina } from '../shared/Pagina.js';

export const MENSAGEM_FUNDACAO_NAO_ENCONTRADA = 'Fundação não encontrada';
export const TAMANHO_PAGINA_PADRAO = 10;
export const TAMANHO_PAGINA_MAXIMO = 50;

export class FundacaoService {
  #fundacoes;
  #instituicoes;

  constructor({ fundacaoRepository, instituicaoRepository }) {
    this.#fundacoes = fundacaoRepository;
    this.#instituicoes = instituicaoRepository;
  }

  async cadastrar(dados) {
    const instituicao = await this.#buscarInstituicao(dados?.instituicaoId);
    const fundacao = Fundacao.criar({ ...dados, instituicao });
    await this.#garantirCnpjDisponivel(fundacao);
    return this.#fundacoes.inserir(fundacao);
  }

  async atualizar(id, dados) {
    const fundacao = await this.buscarPorId(id);
    const instituicao = await this.#buscarInstituicao(dados?.instituicaoId);
    fundacao.atualizar({ ...dados, instituicao });
    await this.#garantirCnpjDisponivel(fundacao);
    if (!(await this.#fundacoes.atualizar(fundacao))) {
      throw new NotFoundError(MENSAGEM_FUNDACAO_NAO_ENCONTRADA);
    }
    return fundacao;
  }

  async excluir(id) {
    const excluida = FundacaoService.#idValido(id) && (await this.#fundacoes.excluir(id));
    if (!excluida) throw new NotFoundError(MENSAGEM_FUNDACAO_NAO_ENCONTRADA);
  }

  async buscarPorId(id) {
    const fundacao = FundacaoService.#idValido(id) ? await this.#fundacoes.buscarPorId(id) : null;
    if (!fundacao) throw new NotFoundError(MENSAGEM_FUNDACAO_NAO_ENCONTRADA);
    return fundacao;
  }

  async buscarPorCnpj(cnpjInformado) {
    const cnpj = Cnpj.tentarCriar(cnpjInformado);
    const fundacao = cnpj ? await this.#fundacoes.buscarPorCnpj(cnpj) : null;
    if (!fundacao) throw new NotFoundError(MENSAGEM_FUNDACAO_NAO_ENCONTRADA);
    return fundacao;
  }

  async listar({ pagina, tamanhoPagina } = {}) {
    const tamanho = Math.min(Math.max(FundacaoService.#inteiroOu(tamanhoPagina, TAMANHO_PAGINA_PADRAO), 1), TAMANHO_PAGINA_MAXIMO);
    const numero = Math.max(FundacaoService.#inteiroOu(pagina, 1), 1);
    const [itens, total] = await Promise.all([
      this.#fundacoes.listar({ limite: tamanho, deslocamento: (numero - 1) * tamanho }),
      this.#fundacoes.contar(),
    ]);
    return new Pagina({ itens, pagina: numero, tamanhoPagina: tamanho, total });
  }

  async #garantirCnpjDisponivel(fundacao) {
    const existente = await this.#fundacoes.buscarPorCnpj(fundacao.cnpj);
    if (existente && existente.id !== fundacao.id) {
      throw new CnpjDuplicadoError(fundacao.cnpj);
    }
  }

  async #buscarInstituicao(valor) {
    const id = typeof valor === 'string' && /^\d+$/.test(valor.trim()) ? Number(valor) : valor;
    return FundacaoService.#idValido(id) ? this.#instituicoes.buscarPorId(id) : null;
  }

  static #idValido(id) {
    return Number.isSafeInteger(id) && id > 0;
  }

  static #inteiroOu(valor, padrao) {
    return Number.isInteger(valor) ? valor : padrao;
  }
}
