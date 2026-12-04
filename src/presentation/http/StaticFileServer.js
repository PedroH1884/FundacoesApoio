import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { HttpError } from './HttpError.js';
import { HttpResponse } from './HttpResponse.js';

const TIPOS_DE_CONTEUDO = Object.freeze({
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
});

const ERROS_DE_ARQUIVO_INEXISTENTE = new Set(['ENOENT', 'ENOTDIR', 'EISDIR']);

export class StaticFileServer {
  #raiz;

  constructor(diretorioRaiz) {
    this.#raiz = path.resolve(diretorioRaiz);
  }

  async handle({ method, path: caminhoRequisitado }) {
    if (method !== 'GET' && method !== 'HEAD') throw HttpError.methodNotAllowed(['GET', 'HEAD']);
    const arquivo = this.#resolverArquivo(caminhoRequisitado);
    try {
      const conteudo = await readFile(arquivo);
      return new HttpResponse(200, conteudo, {
        'Content-Type': TIPOS_DE_CONTEUDO[path.extname(arquivo).toLowerCase()] ?? 'application/octet-stream',
        'Cache-Control': 'no-cache',
      });
    } catch (erro) {
      if (ERROS_DE_ARQUIVO_INEXISTENTE.has(erro.code)) throw HttpError.notFound();
      throw erro;
    }
  }

  #resolverArquivo(caminhoRequisitado) {
    let relativo;
    try {
      relativo = decodeURIComponent(caminhoRequisitado);
    } catch {
      throw HttpError.badRequest('O endereço da requisição contém caracteres inválidos.');
    }
    if (relativo.includes('\0')) throw HttpError.badRequest('O endereço da requisição contém caracteres inválidos.');
    if (relativo.endsWith('/')) relativo += 'index.html';

    const absoluto = path.resolve(this.#raiz, `.${relativo}`);
    if (!absoluto.startsWith(this.#raiz + path.sep)) throw HttpError.notFound();
    return absoluto;
  }
}
