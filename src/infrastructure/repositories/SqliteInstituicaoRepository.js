import { Instituicao } from '../../domain/Instituicao.js';
import { InstituicaoRepository } from '../../domain/repositories/InstituicaoRepository.js';

const COLUNAS = 'id, sigla, nome, uf, tipo';

export class SqliteInstituicaoRepository extends InstituicaoRepository {
  #database;

  constructor(database) {
    super();
    this.#database = database;
  }

  async listar() {
    const linhas = this.#database.prepare(`SELECT ${COLUNAS} FROM instituicoes ORDER BY sigla COLLATE NOCASE`).all();
    return linhas.map((linha) => new Instituicao(linha));
  }

  async buscarPorId(id) {
    const linha = this.#database.prepare(`SELECT ${COLUNAS} FROM instituicoes WHERE id = ?`).get(id);
    return linha ? new Instituicao(linha) : null;
  }
}
