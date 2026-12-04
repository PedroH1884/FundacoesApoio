import { ValidationError } from './errors.js';

export class ValidationCollector {
  #detalhes = [];

  collect(campo, fabrica) {
    try {
      return fabrica();
    } catch (erro) {
      if (!(erro instanceof ValidationError)) throw erro;
      this.#detalhes.push({ campo, mensagem: erro.message });
      return undefined;
    }
  }

  throwIfAny() {
    if (this.#detalhes.length > 0) {
      throw new ValidationError('Os dados informados são inválidos.', this.#detalhes);
    }
  }
}
