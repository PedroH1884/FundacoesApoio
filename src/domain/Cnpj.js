import { ValidationError } from '../shared/errors.js';
import { ValueObject } from './ValueObject.js';

const PESOS_PRIMEIRO_DIGITO = Object.freeze([5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
const PESOS_SEGUNDO_DIGITO = Object.freeze([6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
const FORMATO = /^[0-9A-Z]{12}[0-9]{2}$/;
const SEPARADORES = /[.\-/\s]/g;
const CODIGO_ASCII_ZERO = 48;

export class Cnpj extends ValueObject {
  static criar(entrada) {
    if (typeof entrada !== 'string' || entrada.trim() === '') {
      throw new ValidationError('Informe o CNPJ.');
    }
    const valor = Cnpj.normalizar(entrada);
    if (!FORMATO.test(valor)) {
      throw new ValidationError('CNPJ inválido: informe os 14 caracteres, como 00.000.000/0001-91.');
    }
    if (Cnpj.#sequenciaRepetida(valor) || !Cnpj.#digitosVerificadoresConferem(valor)) {
      throw new ValidationError('CNPJ inválido: os dígitos verificadores não conferem.');
    }
    return new Cnpj(valor);
  }

  static normalizar(entrada) {
    return String(entrada ?? '')
      .trim()
      .toUpperCase()
      .replace(SEPARADORES, '');
  }

  static calcularDigitosVerificadores(base12) {
    const primeiro = Cnpj.#calcularDigito(base12, PESOS_PRIMEIRO_DIGITO);
    const segundo = Cnpj.#calcularDigito(`${base12}${primeiro}`, PESOS_SEGUNDO_DIGITO);
    return `${primeiro}${segundo}`;
  }

  get formatado() {
    const v = this.valor;
    return `${v.slice(0, 2)}.${v.slice(2, 5)}.${v.slice(5, 8)}/${v.slice(8, 12)}-${v.slice(12)}`;
  }

  static #calcularDigito(base, pesos) {
    const soma = [...base].reduce(
      (total, caractere, posicao) => total + (caractere.charCodeAt(0) - CODIGO_ASCII_ZERO) * pesos[posicao],
      0,
    );
    const resto = soma % 11;
    return resto < 2 ? 0 : 11 - resto;
  }

  static #digitosVerificadoresConferem(valor) {
    return valor.slice(12) === Cnpj.calcularDigitosVerificadores(valor.slice(0, 12));
  }

  static #sequenciaRepetida(valor) {
    return /^(.)\1{13}$/.test(valor);
  }
}
