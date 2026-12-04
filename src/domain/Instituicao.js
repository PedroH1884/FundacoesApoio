export const TipoDeInstituicao = Object.freeze({
  UNIVERSIDADE_FEDERAL: 'UNIVERSIDADE_FEDERAL',
  INSTITUTO_FEDERAL: 'INSTITUTO_FEDERAL',
  OUTRA: 'OUTRA',
});

export class Instituicao {
  constructor({ id, sigla, nome, uf, tipo }) {
    this.id = id;
    this.sigla = sigla;
    this.nome = nome;
    this.uf = uf;
    this.tipo = tipo;
    Object.freeze(this);
  }
}
