import { ValidationCollector } from '../shared/ValidationCollector.js';
import { ValidationError } from '../shared/errors.js';
import { Cnpj } from './Cnpj.js';
import { Email } from './Email.js';
import { Instituicao } from './Instituicao.js';
import { Telefone } from './Telefone.js';

const NOME_TAMANHO_MINIMO = 3;
const NOME_TAMANHO_MAXIMO = 150;

export class Fundacao {
  #id;
  #nome;
  #cnpj;
  #email;
  #telefone;
  #instituicao;
  #criadoEm;
  #atualizadoEm;

  constructor({ id, nome, cnpj, email, telefone, instituicao, criadoEm, atualizadoEm }) {
    this.#id = id;
    this.#nome = nome;
    this.#cnpj = cnpj;
    this.#email = email;
    this.#telefone = telefone;
    this.#instituicao = instituicao;
    this.#criadoEm = criadoEm;
    this.#atualizadoEm = atualizadoEm;
  }

  static criar(dados, agora = new Date()) {
    return new Fundacao({ id: null, ...Fundacao.#validar(dados), criadoEm: agora, atualizadoEm: agora });
  }

  static restaurar({ id, criadoEm, atualizadoEm, ...dados }) {
    return new Fundacao({
      id,
      ...Fundacao.#validar(dados),
      criadoEm: new Date(criadoEm),
      atualizadoEm: new Date(atualizadoEm),
    });
  }

  atualizar(dados, agora = new Date()) {
    const validados = Fundacao.#validar(dados);
    this.#nome = validados.nome;
    this.#cnpj = validados.cnpj;
    this.#email = validados.email;
    this.#telefone = validados.telefone;
    this.#instituicao = validados.instituicao;
    this.#atualizadoEm = agora;
  }

  get id() {
    return this.#id;
  }

  get nome() {
    return this.#nome;
  }

  get cnpj() {
    return this.#cnpj;
  }

  get email() {
    return this.#email;
  }

  get telefone() {
    return this.#telefone;
  }

  get instituicao() {
    return this.#instituicao;
  }

  get criadoEm() {
    return this.#criadoEm;
  }

  get atualizadoEm() {
    return this.#atualizadoEm;
  }

  static #validar({ nome, cnpj, email, telefone, instituicao } = {}) {
    const validacao = new ValidationCollector();
    const campos = {
      nome: validacao.collect('nome', () => Fundacao.#normalizarNome(nome)),
      cnpj: validacao.collect('cnpj', () => Cnpj.criar(cnpj)),
      email: validacao.collect('email', () => Email.criar(email)),
      telefone: validacao.collect('telefone', () => Telefone.criar(telefone)),
      instituicao: validacao.collect('instituicaoId', () => Fundacao.#exigirInstituicao(instituicao)),
    };
    validacao.throwIfAny();
    return campos;
  }

  static #normalizarNome(entrada) {
    if (typeof entrada !== 'string' || entrada.trim() === '') {
      throw new ValidationError('Informe o nome da fundação.');
    }
    const nome = entrada.trim().replace(/\s+/g, ' ');
    if (nome.length < NOME_TAMANHO_MINIMO) {
      throw new ValidationError(`O nome deve ter ao menos ${NOME_TAMANHO_MINIMO} caracteres.`);
    }
    if (nome.length > NOME_TAMANHO_MAXIMO) {
      throw new ValidationError(`O nome deve ter no máximo ${NOME_TAMANHO_MAXIMO} caracteres.`);
    }
    return nome;
  }

  static #exigirInstituicao(instituicao) {
    if (!(instituicao instanceof Instituicao)) {
      throw new ValidationError('Selecione a instituição apoiada.');
    }
    return instituicao;
  }
}
