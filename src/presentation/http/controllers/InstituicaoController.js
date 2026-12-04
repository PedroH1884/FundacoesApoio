import { HttpResponse } from '../HttpResponse.js';
import { InstituicaoPresenter } from '../presenters/InstituicaoPresenter.js';
import { Controller } from './Controller.js';

export class InstituicaoController extends Controller {
  #service;

  constructor({ instituicaoService }) {
    super();
    this.#service = instituicaoService;
  }

  registerRoutes(router) {
    router.get('/api/instituicoes', () => this.#listar());
  }

  async #listar() {
    const instituicoes = await this.#service.listar();
    return HttpResponse.ok(instituicoes.map((instituicao) => InstituicaoPresenter.apresentar(instituicao)));
  }
}
