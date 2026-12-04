import { InstituicaoPresenter } from './InstituicaoPresenter.js';

export class FundacaoPresenter {
  static apresentar(fundacao) {
    return {
      id: fundacao.id,
      nome: fundacao.nome,
      cnpj: fundacao.cnpj.valor,
      email: fundacao.email.valor,
      telefone: fundacao.telefone.valor,
      instituicao: InstituicaoPresenter.apresentar(fundacao.instituicao),
      criadoEm: fundacao.criadoEm.toISOString(),
      atualizadoEm: fundacao.atualizadoEm.toISOString(),
    };
  }

  static apresentarPagina(pagina) {
    return {
      itens: pagina.itens.map((fundacao) => FundacaoPresenter.apresentar(fundacao)),
      paginacao: {
        pagina: pagina.pagina,
        tamanhoPagina: pagina.tamanhoPagina,
        total: pagina.total,
        totalPaginas: pagina.totalPaginas,
      },
    };
  }
}
