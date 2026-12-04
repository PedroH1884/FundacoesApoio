CREATE TABLE instituicoes (
  id    INTEGER PRIMARY KEY AUTOINCREMENT,
  sigla TEXT NOT NULL UNIQUE,
  nome  TEXT NOT NULL,
  uf    TEXT NOT NULL CHECK (length(uf) = 2),
  tipo  TEXT NOT NULL CHECK (tipo IN ('UNIVERSIDADE_FEDERAL', 'INSTITUTO_FEDERAL', 'OUTRA'))
);

CREATE TABLE fundacoes (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  nome           TEXT    NOT NULL,
  cnpj           TEXT    NOT NULL UNIQUE CHECK (length(cnpj) = 14),
  email          TEXT    NOT NULL,
  telefone       TEXT    NOT NULL,
  instituicao_id INTEGER NOT NULL REFERENCES instituicoes (id),
  criado_em      TEXT    NOT NULL,
  atualizado_em  TEXT    NOT NULL
);

CREATE INDEX idx_fundacoes_instituicao ON fundacoes (instituicao_id);
CREATE INDEX idx_fundacoes_nome ON fundacoes (nome COLLATE NOCASE);
