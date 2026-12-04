import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const BANCO_EM_MEMORIA = ':memory:';

export class SqliteDatabase {
  #conexao;

  constructor(caminho = BANCO_EM_MEMORIA) {
    if (caminho !== BANCO_EM_MEMORIA) {
      mkdirSync(path.dirname(path.resolve(caminho)), { recursive: true });
    }
    this.#conexao = new DatabaseSync(caminho);
    this.#conexao.exec('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000;');
  }

  prepare(sql) {
    return this.#conexao.prepare(sql);
  }

  exec(sql) {
    this.#conexao.exec(sql);
  }

  transaction(operacao) {
    this.#conexao.exec('BEGIN');
    try {
      const resultado = operacao();
      this.#conexao.exec('COMMIT');
      return resultado;
    } catch (erro) {
      this.#conexao.exec('ROLLBACK');
      throw erro;
    }
  }

  close() {
    this.#conexao.close();
  }
}
