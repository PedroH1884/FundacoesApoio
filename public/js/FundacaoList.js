import { Formatters } from './Formatters.js';
import { clonarModelo, porId, preencher } from './dom.js';

const TAMANHO_DA_PAGINA = 10;

export class FundacaoList {
  #api;
  #avisos;
  #aoEditar;
  #aoExcluir;
  #aoCarregar;
  #lista;
  #estado;
  #navegacao;
  #posicao;
  #botaoAnterior;
  #botaoSeguinte;
  #pagina = 1;

  constructor({ api, avisos, aoEditar, aoExcluir, aoCarregar }) {
    this.#api = api;
    this.#avisos = avisos;
    this.#aoEditar = aoEditar;
    this.#aoExcluir = aoExcluir;
    this.#aoCarregar = aoCarregar;

    this.#lista = porId('lista-registros');
    this.#estado = porId('estado-lista');
    this.#navegacao = porId('paginacao');
    this.#posicao = porId('pagina-atual');
    this.#botaoAnterior = porId('pagina-anterior');
    this.#botaoSeguinte = porId('pagina-seguinte');

    this.#botaoAnterior.addEventListener('click', () => this.carregar(this.#pagina - 1));
    this.#botaoSeguinte.addEventListener('click', () => this.carregar(this.#pagina + 1));
  }

  async carregar(pagina = this.#pagina) {
    this.#mostrarEstado('Carregando fundações…');
    try {
      const { itens, paginacao } = await this.#api.listarFundacoes({ pagina, tamanhoPagina: TAMANHO_DA_PAGINA });
      if (itens.length === 0 && paginacao.total > 0) {
        await this.carregar(paginacao.totalPaginas);
        return;
      }
      this.#pagina = paginacao.pagina;
      this.#renderizar(itens, paginacao);
      this.#aoCarregar(paginacao);
    } catch (erro) {
      this.#mostrarEstado('Não foi possível carregar as fundações.');
      this.#avisos.erro(erro.message);
    }
  }

  #renderizar(itens, paginacao) {
    if (itens.length === 0) {
      this.#mostrarEstado('Nenhuma fundação cadastrada. Preencha o formulário para cadastrar a primeira.');
      return;
    }
    this.#estado.hidden = true;
    this.#lista.replaceChildren(...itens.map((fundacao) => this.#criarRegistro(fundacao)));
    this.#lista.hidden = false;

    this.#navegacao.hidden = paginacao.totalPaginas <= 1;
    this.#posicao.textContent = `Página ${paginacao.pagina} de ${paginacao.totalPaginas}`;
    this.#botaoAnterior.disabled = paginacao.pagina <= 1;
    this.#botaoSeguinte.disabled = paginacao.pagina >= paginacao.totalPaginas;
  }

  #criarRegistro(fundacao) {
    const registro = clonarModelo('modelo-registro');
    preencher(registro, {
      nome: fundacao.nome,
      email: fundacao.email,
      telefone: Formatters.telefone(fundacao.telefone),
      cnpj: Formatters.cnpj(fundacao.cnpj),
      sigla: fundacao.instituicao.sigla,
      instituicaoNome: Formatters.nomeDaInstituicao(fundacao.instituicao),
    });
    const editar = registro.querySelector('[data-acao="editar"]');
    const excluir = registro.querySelector('[data-acao="excluir"]');
    editar.setAttribute('aria-label', `Editar ${fundacao.nome}`);
    excluir.setAttribute('aria-label', `Excluir ${fundacao.nome}`);
    editar.addEventListener('click', () => this.#aoEditar(fundacao));
    excluir.addEventListener('click', () => this.#aoExcluir(fundacao));
    return registro;
  }

  #mostrarEstado(mensagem) {
    this.#estado.textContent = mensagem;
    this.#estado.hidden = false;
    this.#lista.hidden = true;
    this.#navegacao.hidden = true;
  }
}
