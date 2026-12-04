import { ValidationError } from '../shared/errors.js';
import { ValueObject } from './ValueObject.js';

const TAMANHO_MAXIMO = 254;
const TAMANHO_MAXIMO_PARTE_LOCAL = 64;
const FORMATO =
  /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;

export class Email extends ValueObject {
  static criar(entrada) {
    if (typeof entrada !== 'string' || entrada.trim() === '') {
      throw new ValidationError('Informe o e-mail.');
    }
    const valor = entrada.trim().toLowerCase();
    if (!Email.#temFormatoValido(valor)) {
      throw new ValidationError('E-mail inválido. Exemplo: contato@fundacao.org.br');
    }
    return new Email(valor);
  }

  static #temFormatoValido(valor) {
    if (valor.length > TAMANHO_MAXIMO || !FORMATO.test(valor)) return false;
    const parteLocal = valor.slice(0, valor.lastIndexOf('@'));
    return (
      parteLocal.length <= TAMANHO_MAXIMO_PARTE_LOCAL &&
      !parteLocal.startsWith('.') &&
      !parteLocal.endsWith('.') &&
      !parteLocal.includes('..')
    );
  }
}
