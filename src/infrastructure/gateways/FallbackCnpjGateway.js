
import { CnpjGateway } from '../../application/gateways/CnpjGateway.js';
import { ExternalServiceError } from '../../shared/errors.js';

export class FallbackCnpjGateway extends CnpjGateway {
  #gateways;
  #logger;

  constructor({ gateways, logger }) {
    super();

    if (gateways.length === 0) {
      throw new RangeError('Informe ao menos um provedor de CNPJ.');
    }

    this.#gateways = gateways;
    this.#logger = logger;
  }

  async consultar(cnpj) {
    let ultimaFalha = null;

    for (const gateway of this.#gateways) {
      try {
        const empresa = await gateway.consultar(cnpj);

        if (empresa) {
          this.#logger.info(
            `${gateway.constructor.name}: consulta realizada com sucesso. Utilizando este provedor.`
          );

          return empresa;
        }

        this.#logger.debug(
          `${gateway.constructor.name}: CNPJ não encontrado; tentando o próximo provedor`
        );

      } catch (erro) {
        if (!(erro instanceof ExternalServiceError)) {
          throw erro;
        }

        ultimaFalha = erro;

        this.#logger.warn(
          `${gateway.constructor.name} falhou: ${FallbackCnpjGateway.#descrever(erro)}`
        );
      }
    }

    if (ultimaFalha) {
      throw ultimaFalha;
    }

    return null;
  }

  static #descrever(erro) {
    const causa = erro.cause;

    return [
      causa?.message,
      causa?.cause?.code ?? causa?.cause?.message
    ].filter(Boolean).join(': ') || erro.message;
  }
}