import { ApiClient } from './ApiClient.js';
import { ConfirmDialog } from './ConfirmDialog.js';
import { Formatters } from './Formatters.js';
import { FundacaoForm } from './FundacaoForm.js';
import { FundacaoList } from './FundacaoList.js';
import { FundacaoSearch } from './FundacaoSearch.js';
import { Notifier } from './Notifier.js';
import { porId } from './dom.js';

export class App {
  #avisos;
  #dialogo;
  #api;
  #contagem;
  #formulario;
  #consulta;
  #lista;

  constructor() {
    this.#api = new ApiClient();
    this.#avisos = new Notifier(porId('avisos'));
    this.#dialogo = new ConfirmDialog(porId('dialogo-confirmacao'));
    this.#contagem = porId('contagem');

    const acoesDaFicha = {
      aoEditar: (fundacao) => this.#formulario.editar(fundacao),
      aoExcluir: (fundacao) => this.#excluir(fundacao),
    };
    this.#formulario = new FundacaoForm({
      api: this.#api,
      avisos: this.#avisos,
      aoSalvar: (resultado) => this.#aposSalvar(resultado),
    });
    this.#consulta = new FundacaoSearch({ api: this.#api, avisos: this.#avisos, ...acoesDaFicha });
    this.#lista = new FundacaoList({
      api: this.#api,
      avisos: this.#avisos,
      ...acoesDaFicha,
      aoCarregar: ({ total }) => {
        this.#contagem.textContent = Formatters.contagem(total);
      },
    });
  }

  async iniciar() {
    await Promise.all([this.#formulario.carregarInstituicoes(), this.#lista.carregar()]);
  }

  async #aposSalvar({ fundacao, modo }) {
    if (modo === 'edicao' && this.#consulta.exibeFundacao(fundacao.id)) {
      this.#consulta.exibir(fundacao);
    } else if (modo === 'cadastro') {
      this.#consulta.limpar();
    }
    await this.#lista.carregar();
  }

  async #excluir(fundacao) {
    const confirmado = await this.#dialogo.perguntar({
      titulo: 'Excluir fundação?',
      mensagem: `A ficha de ${fundacao.nome} (CNPJ ${Formatters.cnpj(fundacao.cnpj)}) será removida definitivamente.`,
      confirmar: 'Excluir fundação',
      cancelar: 'Manter fundação',
    });
    if (!confirmado) return;

    try {
      await this.#api.excluirFundacao(fundacao.id);
      this.#avisos.sucesso('Fundação excluída.');
    } catch (erro) {
      this.#avisos.erro(erro.message);
    }
    if (this.#consulta.exibeFundacao(fundacao.id)) this.#consulta.limpar();
    if (this.#formulario.idEmEdicao === fundacao.id) this.#formulario.cancelarEdicao();
    await this.#lista.carregar();
  }
}
