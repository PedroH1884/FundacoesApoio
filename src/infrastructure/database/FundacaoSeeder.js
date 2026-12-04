import { readFileSync } from 'node:fs';
import { Fundacao } from '../../domain/Fundacao.js';

const ARQUIVO_PADRAO = new URL('./seeds/fundacoes.json', import.meta.url);
const NOME_DO_SEED = 'fundacoes-exemplo';

export class FundacaoSeeder {
  #database;
  #fundacoes;
  #instituicoes;
  #arquivo;

  constructor({ database, fundacaoRepository, instituicaoRepository, arquivo = ARQUIVO_PADRAO }) {
    this.#database = database;
    this.#fundacoes = fundacaoRepository;
    this.#instituicoes = instituicaoRepository;
    this.#arquivo = arquivo;
  }

  async run() {
    if (this.#jaExecutado()) return 0;

    const exemplos = JSON.parse(readFileSync(this.#arquivo, 'utf8'));
    const instituicoes = await this.#instituicoes.listar();
    let cadastradas = 0;
    for (const exemplo of exemplos) {
      const instituicao = instituicoes.find((item) => item.sigla === exemplo.instituicao);
      const fundacao = Fundacao.criar({ ...exemplo, instituicao });
      if (await this.#fundacoes.buscarPorCnpj(fundacao.cnpj)) continue;
      await this.#fundacoes.inserir(fundacao);
      cadastradas += 1;
    }
    this.#registrarExecucao();
    return cadastradas;
  }

  #jaExecutado() {
    return Boolean(this.#database.prepare('SELECT 1 FROM seeds_executados WHERE nome = ?').get(NOME_DO_SEED));
  }

  #registrarExecucao() {
    this.#database
      .prepare('INSERT INTO seeds_executados (nome, executado_em) VALUES (?, ?)')
      .run(NOME_DO_SEED, new Date().toISOString());
  }
}
