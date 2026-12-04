import { CnpjDuplicadoError } from '../../domain/CnpjDuplicadoError.js';
import { Fundacao } from '../../domain/Fundacao.js';
import { Instituicao } from '../../domain/Instituicao.js';
import { FundacaoRepository } from '../../domain/repositories/FundacaoRepository.js';

const SELECT_FUNDACAO = `
  SELECT f.id, f.nome, f.cnpj, f.email, f.telefone, f.criado_em, f.atualizado_em,
         i.id    AS instituicao_id,
         i.sigla AS instituicao_sigla,
         i.nome  AS instituicao_nome,
         i.uf    AS instituicao_uf,
         i.tipo  AS instituicao_tipo
    FROM fundacoes f
    JOIN instituicoes i ON i.id = f.instituicao_id`;

export class SqliteFundacaoRepository extends FundacaoRepository {
  #database;

  constructor(database) {
    super();
    this.#database = database;
  }

  async inserir(fundacao) {
    let id;
    try {
      const resultado = this.#database
        .prepare(
          `INSERT INTO fundacoes (nome, cnpj, email, telefone, instituicao_id, criado_em, atualizado_em)
           VALUES (:nome, :cnpj, :email, :telefone, :instituicaoId, :criadoEm, :atualizadoEm)`,
        )
        .run({ ...SqliteFundacaoRepository.#dadosEditaveis(fundacao), criadoEm: fundacao.criadoEm.toISOString() });
      id = Number(resultado.lastInsertRowid);
    } catch (erro) {
      throw SqliteFundacaoRepository.#traduzirErro(erro, fundacao);
    }
    return this.buscarPorId(id);
  }

  async atualizar(fundacao) {
    try {
      const resultado = this.#database
        .prepare(
          `UPDATE fundacoes
              SET nome = :nome, cnpj = :cnpj, email = :email, telefone = :telefone,
                  instituicao_id = :instituicaoId, atualizado_em = :atualizadoEm
            WHERE id = :id`,
        )
        .run({ ...SqliteFundacaoRepository.#dadosEditaveis(fundacao), id: fundacao.id });
      return resultado.changes > 0;
    } catch (erro) {
      throw SqliteFundacaoRepository.#traduzirErro(erro, fundacao);
    }
  }

  async excluir(id) {
    return this.#database.prepare('DELETE FROM fundacoes WHERE id = ?').run(id).changes > 0;
  }

  async buscarPorId(id) {
    const linha = this.#database.prepare(`${SELECT_FUNDACAO} WHERE f.id = ?`).get(id);
    return linha ? SqliteFundacaoRepository.#paraEntidade(linha) : null;
  }

  async buscarPorCnpj(cnpj) {
    const linha = this.#database.prepare(`${SELECT_FUNDACAO} WHERE f.cnpj = ?`).get(cnpj.valor);
    return linha ? SqliteFundacaoRepository.#paraEntidade(linha) : null;
  }

  async listar({ limite, deslocamento }) {
    const linhas = this.#database
      .prepare(`${SELECT_FUNDACAO} ORDER BY f.nome COLLATE NOCASE, f.id LIMIT :limite OFFSET :deslocamento`)
      .all({ limite, deslocamento });
    return linhas.map((linha) => SqliteFundacaoRepository.#paraEntidade(linha));
  }

  async contar() {
    return this.#database.prepare('SELECT COUNT(*) AS total FROM fundacoes').get().total;
  }

  static #dadosEditaveis(fundacao) {
    return {
      nome: fundacao.nome,
      cnpj: fundacao.cnpj.valor,
      email: fundacao.email.valor,
      telefone: fundacao.telefone.valor,
      instituicaoId: fundacao.instituicao.id,
      atualizadoEm: fundacao.atualizadoEm.toISOString(),
    };
  }

  static #paraEntidade(linha) {
    return Fundacao.restaurar({
      id: linha.id,
      nome: linha.nome,
      cnpj: linha.cnpj,
      email: linha.email,
      telefone: linha.telefone,
      instituicao: new Instituicao({
        id: linha.instituicao_id,
        sigla: linha.instituicao_sigla,
        nome: linha.instituicao_nome,
        uf: linha.instituicao_uf,
        tipo: linha.instituicao_tipo,
      }),
      criadoEm: linha.criado_em,
      atualizadoEm: linha.atualizado_em,
    });
  }

  static #traduzirErro(erro, fundacao) {
    const violouCnpjUnico =
      erro?.code === 'ERR_SQLITE_ERROR' && /UNIQUE constraint failed: fundacoes\.cnpj/.test(erro.message);
    return violouCnpjUnico ? new CnpjDuplicadoError(fundacao.cnpj) : erro;
  }
}
