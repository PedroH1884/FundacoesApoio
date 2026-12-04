import { readFileSync } from 'node:fs';

const ARQUIVO_PADRAO = new URL('./seeds/instituicoes.json', import.meta.url);

export class InstituicaoSeeder {
  #database;
  #arquivo;

  constructor(database, arquivo = ARQUIVO_PADRAO) {
    this.#database = database;
    this.#arquivo = arquivo;
  }

  run() {
    const instituicoes = JSON.parse(readFileSync(this.#arquivo, 'utf8'));
    const upsert = this.#database.prepare(`
      INSERT INTO instituicoes (sigla, nome, uf, tipo)
      VALUES (:sigla, :nome, :uf, :tipo)
      ON CONFLICT (sigla) DO UPDATE SET nome = excluded.nome, uf = excluded.uf, tipo = excluded.tipo
    `);
    this.#database.transaction(() => {
      for (const { sigla, nome, uf, tipo } of instituicoes) {
        upsert.run({ sigla, nome, uf, tipo });
      }
    });
    return instituicoes.length;
  }
}
