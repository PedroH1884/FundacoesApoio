export class EmpresaReceitaPresenter {
  static apresentar(empresa) {
    return {
      cnpj: empresa.cnpj.valor,
      razaoSocial: empresa.razaoSocial,
      nomeFantasia: empresa.nomeFantasia,
      email: empresa.email?.valor ?? null,
      telefone: empresa.telefone?.valor ?? null,
      situacaoCadastral: empresa.situacaoCadastral,
      naturezaJuridica: empresa.naturezaJuridica,
    };
  }
}
