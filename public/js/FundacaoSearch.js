import { ApiError } from './ApiClient.js';
import { Formatters } from './Formatters.js';
import { MaskedInput } from './MaskedInput.js';
import { clonarModelo, porId, preencher } from './dom.js';

export class FundacaoSearch {
  #api;
  #avisos;
  #aoEditar;
  #aoExcluir;
  #formulario;
  #campo;
  #erro;
  #resultado;
  #exibida = null;

  constructor({ api, avisos, aoEditar, aoExcluir }) {
    this.#api = api;
    this.#avisos = avisos;
    this.#aoEditar = aoEditar;
    this.#aoExcluir = aoExcluir;

    this.#formulario = porId('formulario-consulta');
    this.#campo = porId('campo-busca');
    this.#erro = porId('erro-busca');
    this.#resultado = porId('resultado-consulta');
    new MaskedInput(this.#campo, Formatters.cnpj);

    this.#formulario.addEventListener('submit', (evento) => {
      evento.preventDefault();
      this.#pesquisar();
    });
    this.#campo.addEventListener('input', () => this.#esconderErro());
  }

  exibir(fundacao) {
    const ficha = clonarModelo('modelo-ficha');
    preencher(ficha, {
      sigla: fundacao.instituicao.sigla,
      nome: fundacao.nome,
      cnpj: Formatters.cnpj(fundacao.cnpj),
      email: fundacao.email,
      telefone: Formatters.telefone(fundacao.telefone),
      instituicao: Formatters.instituicao(fundacao.instituicao),
      criadoEm: Formatters.dataHora(fundacao.criadoEm),
      atualizadoEm: Formatters.dataHora(fundacao.atualizadoEm),
    });
    ficha.querySelector('[data-acao="editar"]').addEventListener('click', () => this.#aoEditar(fundacao));
    ficha.querySelector('[data-acao="excluir"]').addEventListener('click', () => this.#aoExcluir(fundacao));

    this.#resultado.replaceChildren(ficha);
    this.#exibida = fundacao;
  }

  limpar() {
    this.#resultado.replaceChildren();
    this.#exibida = null;
  }

  exibeFundacao(id) {
    return this.#exibida?.id === id;
  }

  async #pesquisar() {
    const cnpj = Formatters.limparCnpj(this.#campo.value);
    this.#esconderErro();
    if (!cnpj) {
      this.limpar();
      this.#mostrarErro('Informe o CNPJ da fundação para pesquisar.');
      return;
    }

    try {
      this.exibir(await this.#api.buscarFundacaoPorCnpj(cnpj));
    } catch (erro) {
      if (erro instanceof ApiError && erro.status === 404) {
        this.#exibirNaoEncontrada();
      } else {
        this.#avisos.erro(erro.message);
      }
    }
  }

  #exibirNaoEncontrada() {
    this.#resultado.replaceChildren(clonarModelo('modelo-nao-encontrada'));
    this.#exibida = null;
  }

  #mostrarErro(mensagem) {
    this.#campo.setAttribute('aria-invalid', 'true');
    this.#erro.textContent = mensagem;
    this.#erro.hidden = false;
    this.#campo.focus();
  }

  #esconderErro() {
    this.#campo.removeAttribute('aria-invalid');
    this.#erro.hidden = true;
    this.#erro.textContent = '';
  }
}
