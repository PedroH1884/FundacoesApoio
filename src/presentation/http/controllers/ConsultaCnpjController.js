import { HttpResponse } from '../HttpResponse.js';
import { EmpresaReceitaPresenter } from '../presenters/EmpresaReceitaPresenter.js';
import { Controller } from './Controller.js';

export class ConsultaCnpjController extends Controller {
  #service;

  constructor({ consultaCnpjService }) {
    super();
    this.#service = consultaCnpjService;
  }

  registerRoutes(router) {
    router.get('/api/consulta-cnpj/:cnpj', (requisicao) => this.#consultar(requisicao));
  }

  async #consultar({ params }) {
    const empresa = await this.#service.consultar(params.cnpj);
    return HttpResponse.ok(EmpresaReceitaPresenter.apresentar(empresa));
  }
}
