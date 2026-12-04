export class ApiError extends Error {
  constructor({ status, codigo, mensagem, detalhes = [] }) {
    super(mensagem);
    this.name = 'ApiError';
    this.status = status;
    this.codigo = codigo;
    this.detalhes = detalhes;
  }
}

export class ApiClient {
  #base;

  constructor(base = '/api') {
    this.#base = base;
  }

  listarInstituicoes() {
    return this.#requisitar('GET', '/instituicoes');
  }

  listarFundacoes({ pagina = 1, tamanhoPagina = 10 } = {}) {
    return this.#requisitar('GET', `/fundacoes?pagina=${pagina}&tamanhoPagina=${tamanhoPagina}`);
  }

  buscarFundacaoPorCnpj(cnpj) {
    return this.#requisitar('GET', `/fundacoes/cnpj/${encodeURIComponent(cnpj)}`);
  }

  cadastrarFundacao(dados) {
    return this.#requisitar('POST', '/fundacoes', dados);
  }

  atualizarFundacao(id, dados) {
    return this.#requisitar('PUT', `/fundacoes/${id}`, dados);
  }

  excluirFundacao(id) {
    return this.#requisitar('DELETE', `/fundacoes/${id}`);
  }

  consultarCnpj(cnpj) {
    return this.#requisitar('GET', `/consulta-cnpj/${encodeURIComponent(cnpj)}`);
  }

  async #requisitar(metodo, caminho, corpo) {
    let resposta;
    try {
      resposta = await fetch(`${this.#base}${caminho}`, {
        method: metodo,
        headers: corpo ? { Accept: 'application/json', 'Content-Type': 'application/json' } : { Accept: 'application/json' },
        body: corpo ? JSON.stringify(corpo) : undefined,
      });
    } catch {
      throw new ApiError({
        status: 0,
        codigo: 'SEM_CONEXAO',
        mensagem: 'Não foi possível conectar ao servidor. Verifique a conexão e tente novamente.',
      });
    }

    if (resposta.status === 204) return null;
    const dados = await resposta.json().catch(() => null);
    if (resposta.ok) return dados;

    throw new ApiError({
      status: resposta.status,
      codigo: dados?.erro?.codigo ?? 'ERRO_DESCONHECIDO',
      mensagem: dados?.erro?.mensagem ?? 'O servidor respondeu com um erro inesperado.',
      detalhes: dados?.erro?.detalhes ?? [],
    });
  }
}
