import { HttpResponse } from '../HttpResponse.js';
import { FundacaoPresenter } from '../presenters/FundacaoPresenter.js';
import { Controller } from './Controller.js';

export class FundacaoController extends Controller {
  #service;

  constructor({ fundacaoService }) {
    super();
    this.#service = fundacaoService;
  }

  registerRoutes(router) {
    router
      .get('/api/fundacoes', (requisicao) => this.#listar(requisicao))
      .post('/api/fundacoes', (requisicao) => this.#cadastrar(requisicao))
      .get('/api/fundacoes/cnpj/:cnpj', (requisicao) => this.#consultarPorCnpj(requisicao))
      .get('/api/fundacoes/:id', (requisicao) => this.#consultarPorId(requisicao))
      .put('/api/fundacoes/:id', (requisicao) => this.#alterar(requisicao))
      .delete('/api/fundacoes/:id', (requisicao) => this.#excluir(requisicao));
  }

  async #listar({ query }) {
    const pagina = await this.#service.listar({
      pagina: FundacaoController.#inteiro(query.pagina),
      tamanhoPagina: FundacaoController.#inteiro(query.tamanhoPagina),
    });
    return HttpResponse.ok(FundacaoPresenter.apresentarPagina(pagina));
  }

  async #cadastrar({ body }) {
    const fundacao = await this.#service.cadastrar(body);
    return HttpResponse.created(FundacaoPresenter.apresentar(fundacao), `/api/fundacoes/${fundacao.id}`);
  }

  async #consultarPorCnpj({ params }) {
    const fundacao = await this.#service.buscarPorCnpj(params.cnpj);
    return HttpResponse.ok(FundacaoPresenter.apresentar(fundacao));
  }

  async #consultarPorId({ params }) {
    const fundacao = await this.#service.buscarPorId(FundacaoController.#inteiro(params.id));
    return HttpResponse.ok(FundacaoPresenter.apresentar(fundacao));
  }

  async #alterar({ params, body }) {
    const fundacao = await this.#service.atualizar(FundacaoController.#inteiro(params.id), body);
    return HttpResponse.ok(FundacaoPresenter.apresentar(fundacao));
  }

  async #excluir({ params }) {
    await this.#service.excluir(FundacaoController.#inteiro(params.id));
    return HttpResponse.noContent();
  }

  static #inteiro(texto) {
    return /^\d+$/.test(texto ?? '') ? Number(texto) : undefined;
  }
}
