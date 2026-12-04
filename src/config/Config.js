import path from 'node:path';

const RAIZ_DO_PROJETO = path.resolve(import.meta.dirname, '..', '..');

export class Config {
  constructor({ port, host, databasePath, publicDir, brasilApi, cnpjWs, seedExemplos, logLevel }) {
    this.port = port;
    this.host = host;
    this.databasePath = databasePath;
    this.publicDir = publicDir;
    this.brasilApi = Object.freeze({ ...brasilApi });
    this.cnpjWs = Object.freeze({ ...cnpjWs });
    this.seedExemplos = seedExemplos;
    this.logLevel = logLevel;
    Object.freeze(this);
  }

  static fromEnv(env = process.env) {
    return new Config({
      port: Config.#inteiro(env.PORT, { nome: 'PORT', padrao: 3000, minimo: 0, maximo: 65535 }),
      host: env.HOST || '0.0.0.0',
      databasePath: env.DATABASE_PATH || path.join(RAIZ_DO_PROJETO, 'data', 'fundacoes.db'),
      publicDir: path.join(RAIZ_DO_PROJETO, 'public'),
      brasilApi: {
        baseUrl: (env.BRASILAPI_BASE_URL || 'https://brasilapi.com.br/api/cnpj/v1').replace(/\/+$/, ''),
        timeoutMs: Config.#inteiro(env.BRASILAPI_TIMEOUT_MS, {
          nome: 'BRASILAPI_TIMEOUT_MS',
          padrao: 5000,
          minimo: 100,
          maximo: 60_000,
        }),
      },
      cnpjWs: {
        baseUrl: (env.CNPJWS_BASE_URL || 'https://publica.cnpj.ws/cnpj').replace(/\/+$/, ''),
      },
      seedExemplos: (env.SEED_EXEMPLOS ?? 'true').toLowerCase() !== 'false',
      logLevel: env.LOG_LEVEL || 'info',
    });
  }

  static #inteiro(texto, { nome, padrao, minimo, maximo }) {
    if (texto === undefined || texto === '') return padrao;
    const numero = Number(texto);
    if (!Number.isInteger(numero) || numero < minimo || numero > maximo) {
      throw new RangeError(`Variável ${nome} inválida: "${texto}". Informe um inteiro entre ${minimo} e ${maximo}.`);
    }
    return numero;
  }
}
