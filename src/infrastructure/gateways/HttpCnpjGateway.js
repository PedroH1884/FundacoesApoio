import { CnpjGateway } from '../../application/gateways/CnpjGateway.js';
import { ExternalServiceError } from '../../shared/errors.js';
import { USER_AGENT } from './userAgent.js';

export const MENSAGEM_CNPJ_INDISPONIVEL =
  'Não foi possível consultar a Receita Federal agora. Preencha os dados manualmente ou tente novamente em instantes.';

export class HttpCnpjGateway extends CnpjGateway {
  #baseUrl;
  #timeoutMs;
  #fetch;

  constructor({ baseUrl, timeoutMs, fetchImpl = globalThis.fetch }) {
    super();
    if (new.target === HttpCnpjGateway) {
      throw new TypeError('HttpCnpjGateway é abstrata e não pode ser instanciada.');
    }
    this.#baseUrl = baseUrl.replace(/\/+$/, '');
    this.#timeoutMs = timeoutMs;
    this.#fetch = fetchImpl;
  }

  async consultar(cnpj) {
    const dados = await this.#buscarJson(cnpj);
    return dados === null ? null : this.mapear(cnpj, dados);
  }

  mapear(_cnpj, _dados) {
    throw new TypeError(`${this.constructor.name} precisa implementar mapear().`);
  }

  async #buscarJson(cnpj) {
    const resposta = await this.#requisitar(cnpj);
    if (resposta.status === 404 || resposta.status === 400) return null;
    if (!resposta.ok) {
      throw new ExternalServiceError(MENSAGEM_CNPJ_INDISPONIVEL, {
        cause: new Error(`${this.constructor.name} respondeu HTTP ${resposta.status}`),
      });
    }
    try {
      return await resposta.json();
    } catch (erro) {
      throw new ExternalServiceError(MENSAGEM_CNPJ_INDISPONIVEL, { cause: erro });
    }
  }

  async #requisitar(cnpj) {
    try {
      return await this.#fetch(`${this.#baseUrl}/${cnpj.valor}`, {
        headers: { Accept: 'application/json', 'User-Agent': USER_AGENT },
        signal: AbortSignal.timeout(this.#timeoutMs),
      });
    } catch (erro) {
      throw new ExternalServiceError(MENSAGEM_CNPJ_INDISPONIVEL, { cause: erro });
    }
  }
}
