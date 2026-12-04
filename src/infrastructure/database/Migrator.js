import { readdirSync, readFileSync } from 'node:fs';

const DIRETORIO_PADRAO = new URL('./migrations/', import.meta.url);

export class Migrator {
  #database;
  #diretorio;

  constructor(database, diretorio = DIRETORIO_PADRAO) {
    this.#database = database;
    this.#diretorio = diretorio;
  }

  run() {
    this.#database.exec(
      'CREATE TABLE IF NOT EXISTS schema_migrations (nome TEXT PRIMARY KEY, aplicada_em TEXT NOT NULL)',
    );
    const aplicadas = new Set(
      this.#database
        .prepare('SELECT nome FROM schema_migrations')
        .all()
        .map((linha) => linha.nome),
    );
    const pendentes = readdirSync(this.#diretorio)
      .filter((arquivo) => arquivo.endsWith('.sql'))
      .sort()
      .filter((arquivo) => !aplicadas.has(arquivo));

    pendentes.forEach((arquivo) => this.#aplicar(arquivo));
    return pendentes;
  }

  #aplicar(arquivo) {
    const sql = readFileSync(new URL(arquivo, this.#diretorio), 'utf8');
    this.#database.transaction(() => {
      this.#database.exec(sql);
      this.#database
        .prepare('INSERT INTO schema_migrations (nome, aplicada_em) VALUES (?, ?)')
        .run(arquivo, new Date().toISOString());
    });
  }
}
