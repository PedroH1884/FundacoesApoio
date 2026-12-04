export class InstituicaoPresenter {
  static apresentar(instituicao) {
    return {
      id: instituicao.id,
      sigla: instituicao.sigla,
      nome: instituicao.nome,
      uf: instituicao.uf,
      tipo: instituicao.tipo,
    };
  }
}
