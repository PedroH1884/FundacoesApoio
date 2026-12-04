import { NotImplementedError, ValidationError } from '../shared/errors.js';

export class ValueObject {
  #valor;

  constructor(valor) {
    if (new.target === ValueObject) {
      throw new TypeError('ValueObject é abstrata e não pode ser instanciada.');
    }
    this.#valor = valor;
  }

  static criar(_entrada) {
    throw new NotImplementedError(`${this.name}.criar`);
  }

  static tentarCriar(entrada) {
    try {
      return this.criar(entrada);
    } catch (erro) {
      if (erro instanceof ValidationError) return null;
      throw erro;
    }
  }

  get valor() {
    return this.#valor;
  }

  equals(outro) {
    return outro instanceof this.constructor && outro.valor === this.#valor;
  }

  toString() {
    return this.#valor;
  }

  toJSON() {
    return this.#valor;
  }
}
