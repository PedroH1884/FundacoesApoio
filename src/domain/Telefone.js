import { ValidationError } from '../shared/errors.js';
import { ValueObject } from './ValueObject.js';

const CODIGO_DO_PAIS = '55';
const FORMATO = /^(\d{2})([2-5]\d{7}|9\d{8})$/;
const DDDS_VALIDOS = new Set([
  '11', '12', '13', '14', '15', '16', '17', '18', '19',
  '21', '22', '24', '27', '28',
  '31', '32', '33', '34', '35', '37', '38',
  '41', '42', '43', '44', '45', '46', '47', '48', '49',
  '51', '53', '54', '55',
  '61', '62', '63', '64', '65', '66', '67', '68', '69',
  '71', '73', '74', '75', '77', '79',
  '81', '82', '83', '84', '85', '86', '87', '88', '89',
  '91', '92', '93', '94', '95', '96', '97', '98', '99',
]);

export class Telefone extends ValueObject {
  static criar(entrada) {
    if (typeof entrada !== 'string' || entrada.trim() === '') {
      throw new ValidationError('Informe o telefone.');
    }
    const valor = Telefone.#semCodigoDoPais(entrada.replace(/\D/g, ''));
    const partes = FORMATO.exec(valor);
    if (!partes) {
      throw new ValidationError('Telefone inválido. Informe o DDD e o número, como (31) 3409-4000 ou (31) 99999-9999.');
    }
    if (!DDDS_VALIDOS.has(partes[1])) {
      throw new ValidationError(`O DDD ${partes[1]} não existe.`);
    }
    return new Telefone(valor);
  }

  get ddd() {
    return this.valor.slice(0, 2);
  }

  get formatado() {
    const numero = this.valor.slice(2);
    const corte = numero.length - 4;
    return `(${this.ddd}) ${numero.slice(0, corte)}-${numero.slice(corte)}`;
  }

  static #semCodigoDoPais(digitos) {
    return digitos.length > 11 && digitos.startsWith(CODIGO_DO_PAIS) ? digitos.slice(CODIGO_DO_PAIS.length) : digitos;
  }
}
