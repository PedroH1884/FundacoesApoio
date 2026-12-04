import { ApiError } from './ApiClient.js';
import { Formatters } from './Formatters.js';
import { MaskedInput } from './MaskedInput.js';
import { porId, rolarAte } from './dom.js';

const ROTULOS_DOS_TIPOS = Object.freeze({
  UNIVERSIDADE_FEDERAL: 'Universidades federais',
  INSTITUTO_FEDERAL: 'Institutos federais',
  OUTRA: 'Outras instituições federais',
});

const TEXTOS_POR_MODO = Object.freeze({
  cadastro: { titulo: 'Cadastrar fundação', botao: 'Cadastrar fundação' },
  edicao: { titulo: 'Editar fundação', botao: 'Salvar alterações' },
});

const CAMPOS = Object.freeze(['nome', 'cnpj', 'email', 'telefone', 'instituicaoId']);
const TEXTO_BOTAO_CONSULTAR = 'Buscar dados';

export class FundacaoForm {
  #api;
  #avisos;
  #aoSalvar;
  #formulario;
  #titulo;
  #botaoSalvar;
  #botaoCancelar;
  #botaoConsultar;
  #seletor;
  #situacaoReceita;
  #cnpj;
  #telefone;
  #carregamentoDasInstituicoes = Promise.resolve();
  #emEdicao = null;
  #ocupado = false;

  constructor({ api, avisos, aoSalvar }) {
    this.#api = api;
    this.#avisos = avisos;
    this.#aoSalvar = aoSalvar;

    this.#formulario = porId('formulario-fundacao');
    this.#titulo = porId('titulo-formulario');
    this.#botaoSalvar = porId('botao-salvar');
    this.#botaoCancelar = porId('botao-cancelar');
    this.#botaoConsultar = porId('botao-consultar-cnpj');
    this.#seletor = porId('campo-instituicao');
    this.#situacaoReceita = porId('situacao-receita');
    this.#cnpj = new MaskedInput(this.#campo('cnpj'), Formatters.cnpj);
    this.#telefone = new MaskedInput(this.#campo('telefone'), Formatters.telefone);

    this.#formulario.addEventListener('submit', (evento) => {
      evento.preventDefault();
      this.#submeter();
    });
    this.#formulario.addEventListener('input', (evento) => this.#limparErro(evento.target.name));
    this.#botaoCancelar.addEventListener('click', () => this.cancelarEdicao());
    this.#botaoConsultar.addEventListener('click', () => this.#consultarCnpj());
  }

  get idEmEdicao() {
    return this.#emEdicao?.id ?? null;
  }

  carregarInstituicoes() {
    this.#carregamentoDasInstituicoes = this.#api
      .listarInstituicoes()
      .then((instituicoes) => this.#popularSeletor(instituicoes))
      .catch((erro) => {
        this.#seletor.replaceChildren(new Option('Não foi possível carregar as instituições', ''));
        this.#avisos.erro(erro.message);
      });
    return this.#carregamentoDasInstituicoes;
  }

  async editar(fundacao) {
    await this.#carregamentoDasInstituicoes;
    this.#limparErros();
    this.#esconderSituacaoReceita();
    this.#emEdicao = fundacao;

    this.#campo('nome').value = fundacao.nome;
    this.#cnpj.definir(fundacao.cnpj);
    this.#campo('email').value = fundacao.email;
    this.#telefone.definir(fundacao.telefone);
    this.#seletor.value = String(fundacao.instituicao.id);

    this.#aplicarModo('edicao');
    rolarAte(this.#formulario.closest('section'));
    this.#campo('nome').focus({ preventScroll: true });
  }

  cancelarEdicao() {
    this.#resetar();
  }

  async #submeter() {
    if (this.#ocupado) return;
    const modo = this.#emEdicao ? 'edicao' : 'cadastro';
    this.#limparErros();
    this.#definirOcupado(true);
    try {
      const dados = this.#valores();
      const fundacao =
        modo === 'edicao'
          ? await this.#api.atualizarFundacao(this.#emEdicao.id, dados)
          : await this.#api.cadastrarFundacao(dados);
      this.#resetar();
      this.#avisos.sucesso(modo === 'edicao' ? 'Alterações salvas com sucesso.' : 'Fundação cadastrada com sucesso.');
      await this.#aoSalvar({ fundacao, modo });
    } catch (erro) {
      this.#tratarErro(erro);
    } finally {
      this.#definirOcupado(false);
    }
  }

  async #consultarCnpj() {
    const cnpj = Formatters.limparCnpj(this.#campo('cnpj').value);
    this.#limparErro('cnpj');
    this.#esconderSituacaoReceita();
    if (!cnpj) {
      this.#exibirErros([{ campo: 'cnpj', mensagem: 'Informe o CNPJ para buscar os dados.' }]);
      return;
    }

    this.#botaoConsultar.disabled = true;
    this.#botaoConsultar.textContent = 'Buscando…';
    try {
      this.#preencherComDadosDaReceita(await this.#api.consultarCnpj(cnpj));
    } catch (erro) {
      if (erro instanceof ApiError && (erro.status === 404 || erro.status === 422)) {
        this.#exibirErros([{ campo: 'cnpj', mensagem: erro.message }]);
      } else {
        this.#avisos.erro(erro.message);
      }
    } finally {
      this.#botaoConsultar.disabled = false;
      this.#botaoConsultar.textContent = TEXTO_BOTAO_CONSULTAR;
    }
  }

  #preencherComDadosDaReceita(empresa) {
    this.#campo('nome').value = empresa.razaoSocial;
    if (empresa.email) this.#campo('email').value = empresa.email;
    if (empresa.telefone) this.#telefone.definir(empresa.telefone);
    ['nome', 'email', 'telefone'].forEach((campo) => this.#limparErro(campo));

    const detalhes = [];
    if (empresa.situacaoCadastral) detalhes.push(`situação cadastral ${empresa.situacaoCadastral.toLowerCase()}`);
    if (empresa.naturezaJuridica) detalhes.push(`natureza jurídica: ${empresa.naturezaJuridica}`);
    const complemento = detalhes.length > 0 ? ` (${detalhes.join('; ')})` : '';

    this.#situacaoReceita.textContent = `Dados da Receita Federal aplicados${complemento}. Confira antes de salvar.`;
    this.#situacaoReceita.classList.toggle(
      'campo__receita--atencao',
      Boolean(empresa.situacaoCadastral) && empresa.situacaoCadastral.toUpperCase() !== 'ATIVA',
    );
    this.#situacaoReceita.hidden = false;
  }

  #popularSeletor(instituicoes) {
    const grupos = new Map();
    for (const instituicao of instituicoes) {
      if (!grupos.has(instituicao.tipo)) {
        const grupo = document.createElement('optgroup');
        grupo.label = ROTULOS_DOS_TIPOS[instituicao.tipo] ?? 'Outras instituições';
        grupos.set(instituicao.tipo, grupo);
      }
      grupos.get(instituicao.tipo).append(new Option(Formatters.instituicao(instituicao), String(instituicao.id)));
    }
    const ordemDosTipos = Object.keys(ROTULOS_DOS_TIPOS);
    const ordenados = [...grupos.entries()]
      .sort(([a], [b]) => ordemDosTipos.indexOf(a) - ordemDosTipos.indexOf(b))
      .map(([, grupo]) => grupo);
    this.#seletor.replaceChildren(new Option('Selecione a instituição…', ''), ...ordenados);
  }

  #valores() {
    const dados = new FormData(this.#formulario);
    const instituicaoId = dados.get('instituicaoId');
    return {
      nome: dados.get('nome'),
      cnpj: dados.get('cnpj'),
      email: dados.get('email'),
      telefone: dados.get('telefone'),
      instituicaoId: instituicaoId === '' ? null : Number(instituicaoId),
    };
  }

  #tratarErro(erro) {
    if (!(erro instanceof ApiError)) {
      console.error(erro);
      this.#avisos.erro('Ocorreu um erro inesperado. Tente novamente.');
      return;
    }
    const exibiuNosCampos = erro.detalhes.length > 0 && this.#exibirErros(erro.detalhes);
    if (!exibiuNosCampos) {
      this.#avisos.erro(erro.message);
    } else {
      this.#avisos.erro(erro.status === 409 ? erro.message : 'Revise os campos destacados.');
    }
  }

  #exibirErros(detalhes) {
    let primeiroCampo = null;
    for (const { campo, mensagem } of detalhes) {
      const entrada = this.#formulario.elements.namedItem(campo);
      const erro = document.getElementById(`erro-${campo}`);
      if (!entrada || !erro) continue;
      entrada.setAttribute('aria-invalid', 'true');
      erro.textContent = mensagem;
      erro.hidden = false;
      primeiroCampo ??= entrada;
    }
    primeiroCampo?.focus();
    return primeiroCampo !== null;
  }

  #limparErro(nomeDoCampo) {
    if (!CAMPOS.includes(nomeDoCampo)) return;
    this.#formulario.elements.namedItem(nomeDoCampo).removeAttribute('aria-invalid');
    const erro = document.getElementById(`erro-${nomeDoCampo}`);
    erro.hidden = true;
    erro.textContent = '';
  }

  #limparErros() {
    CAMPOS.forEach((campo) => this.#limparErro(campo));
  }

  #esconderSituacaoReceita() {
    this.#situacaoReceita.hidden = true;
    this.#situacaoReceita.textContent = '';
  }

  #definirOcupado(ocupado) {
    this.#ocupado = ocupado;
    this.#botaoSalvar.disabled = ocupado;
    this.#botaoSalvar.textContent = ocupado ? 'Salvando…' : TEXTOS_POR_MODO[this.#emEdicao ? 'edicao' : 'cadastro'].botao;
  }

  #aplicarModo(modo) {
    const textos = TEXTOS_POR_MODO[modo];
    this.#titulo.textContent = textos.titulo;
    this.#botaoSalvar.textContent = textos.botao;
    this.#botaoCancelar.hidden = modo !== 'edicao';
  }

  #resetar() {
    this.#formulario.reset();
    this.#limparErros();
    this.#esconderSituacaoReceita();
    this.#emEdicao = null;
    this.#aplicarModo('cadastro');
  }

  #campo(nome) {
    return this.#formulario.elements.namedItem(nome);
  }
}
