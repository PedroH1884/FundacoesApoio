import http from 'node:http';
import { HttpError } from './HttpError.js';

const PREFIXO_DA_API = '/api/';
const METODOS_COM_CORPO = new Set(['POST', 'PUT', 'PATCH']);
const LIMITE_PADRAO_DO_CORPO_EM_BYTES = 100 * 1024;

const CABECALHOS_DE_SEGURANCA = Object.freeze({
  'Content-Security-Policy': [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; '),
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
});

export class HttpServer {
  #servidor;
  #router;
  #arquivosEstaticos;
  #errorHandler;
  #logger;
  #limiteDoCorpo;

  constructor({ router, staticFiles, errorHandler, logger, bodyLimitBytes = LIMITE_PADRAO_DO_CORPO_EM_BYTES }) {
    this.#router = router;
    this.#arquivosEstaticos = staticFiles;
    this.#errorHandler = errorHandler;
    this.#logger = logger;
    this.#limiteDoCorpo = bodyLimitBytes;

    this.#servidor = http.createServer((req, res) => {
      this.#atender(req, res).catch((erro) => {
        this.#logger.error('Falha ao enviar a resposta', erro);
        res.destroy();
      });
    });
    this.#servidor.headersTimeout = 15_000;
    this.#servidor.requestTimeout = 30_000;
  }

  get port() {
    return this.#servidor.address()?.port;
  }

  listen(port, host) {
    return new Promise((resolve, reject) => {
      this.#servidor.once('error', reject);
      this.#servidor.listen(port, host, () => {
        this.#servidor.off('error', reject);
        resolve();
      });
    });
  }

  close() {
    return new Promise((resolve, reject) => {
      this.#servidor.close((erro) => (erro ? reject(erro) : resolve()));
      this.#servidor.closeIdleConnections();
    });
  }

  async #atender(req, res) {
    const inicio = performance.now();
    let resposta;
    try {
      resposta = await this.#processar(req);
    } catch (erro) {
      resposta = this.#errorHandler.handle(erro);
    }
    this.#enviar(req, res, resposta);
    this.#logger.info(`${req.method} ${req.url} ${resposta.status} ${Math.round(performance.now() - inicio)}ms`);
  }

  async #processar(req) {
    let url;
    try {
      url = new URL(req.url, 'http://localhost');
    } catch {
      throw HttpError.badRequest('Endereço da requisição inválido.');
    }
    const requisicao = {
      method: req.method,
      path: url.pathname,
      query: Object.fromEntries(url.searchParams),
      headers: req.headers,
    };

    if (!url.pathname.startsWith(PREFIXO_DA_API)) {
      return this.#arquivosEstaticos.handle(requisicao);
    }
    const { handler, params } = this.#router.resolve(req.method, url.pathname);
    const body = METODOS_COM_CORPO.has(req.method) ? await this.#lerCorpoJson(req) : undefined;
    return handler({ ...requisicao, params, body });
  }

  async #lerCorpoJson(req) {
    const bytes = await this.#lerBytes(req);
    if (bytes.length === 0) throw HttpError.badRequest('Envie o corpo da requisição em JSON.');
    if (!/^application\/json\b/i.test(req.headers['content-type'] ?? '')) throw HttpError.unsupportedMediaType();

    let corpo;
    try {
      corpo = JSON.parse(bytes.toString('utf8'));
    } catch {
      throw HttpError.badRequest('O corpo da requisição não é um JSON válido.');
    }
    if (corpo === null || typeof corpo !== 'object' || Array.isArray(corpo)) {
      throw HttpError.badRequest('O corpo da requisição deve ser um objeto JSON.');
    }
    return corpo;
  }

  #lerBytes(req) {
    return new Promise((resolve, reject) => {
      const partes = [];
      let total = 0;
      let excedeu = false;
      req.on('data', (parte) => {
        if (excedeu) return;
        total += parte.length;
        if (total > this.#limiteDoCorpo) {
          excedeu = true;
          partes.length = 0;
          return;
        }
        partes.push(parte);
      });
      req.once('end', () => (excedeu ? reject(HttpError.payloadTooLarge(this.#limiteDoCorpo)) : resolve(Buffer.concat(partes))));
      req.once('error', reject);
    });
  }

  #enviar(req, res, resposta) {
    const cabecalhos = { ...CABECALHOS_DE_SEGURANCA, 'Cache-Control': 'no-store', ...resposta.headers };
    let corpo;
    if (Buffer.isBuffer(resposta.body)) {
      corpo = resposta.body;
    } else if (resposta.body !== undefined) {
      corpo = Buffer.from(JSON.stringify(resposta.body), 'utf8');
      cabecalhos['Content-Type'] = 'application/json; charset=utf-8';
    }
    if (corpo) cabecalhos['Content-Length'] = corpo.length;

    res.writeHead(resposta.status, cabecalhos);
    res.end(req.method === 'HEAD' ? undefined : corpo);
  }
}
