export class EmpresaReceita {
  constructor({
    cnpj,
    razaoSocial,
    nomeFantasia = null,
    email = null,
    telefone = null,
    situacaoCadastral = null,
    naturezaJuridica = null,
  }) {
    this.cnpj = cnpj;
    this.razaoSocial = razaoSocial;
    this.nomeFantasia = nomeFantasia;
    this.email = email;
    this.telefone = telefone;
    this.situacaoCadastral = situacaoCadastral;
    this.naturezaJuridica = naturezaJuridica;
    Object.freeze(this);
  }
}
