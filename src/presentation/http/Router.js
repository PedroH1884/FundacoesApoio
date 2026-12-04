import { HttpError } from './HttpError.js';

class Route {
  #regex;
  #nomesDosParametros = [];

  constructor(method, pattern, handler) {
    this.method = method;
    this.handler = handler;
    const expressao = pattern
      .split('/')
      .map((segmento) => {
        if (!segmento.startsWith(':')) return segmento.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        this.#nomesDosParametros.push(segmento.slice(1));
        return '([^/]+)';
      })
      .join('/');
    this.#regex = new RegExp(`^${expressao}$`);
  }

  match(pathname) {
    const resultado = this.#regex.exec(pathname);
    if (!resultado) return null;
    return Object.fromEntries(
      this.#nomesDosParametros.map((nome, indice) => [nome, Route.#decodificar(resultado[indice + 1])]),
    );
  }

  static #decodificar(segmento) {
    try {
      return decodeURIComponent(segmento);
    } catch {
      throw HttpError.badRequest('O endereço da requisição contém caracteres inválidos.');
    }
  }
}

export class Router {
  #rotas = [];

  add(method, pattern, handler) {
    this.#rotas.push(new Route(method.toUpperCase(), pattern, handler));
    return this;
  }

  get(pattern, handler) {
    return this.add('GET', pattern, handler);
  }

  post(pattern, handler) {
    return this.add('POST', pattern, handler);
  }

  put(pattern, handler) {
    return this.add('PUT', pattern, handler);
  }

  delete(pattern, handler) {
    return this.add('DELETE', pattern, handler);
  }

  resolve(method, pathname) {
    const caminho = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
    const metodosPermitidos = [];
    for (const rota of this.#rotas) {
      const params = rota.match(caminho);
      if (!params) continue;
      if (rota.method === method) return { handler: rota.handler, params };
      metodosPermitidos.push(rota.method);
    }
    if (metodosPermitidos.length > 0) throw HttpError.methodNotAllowed([...new Set(metodosPermitidos)]);
    throw HttpError.notFound();
  }
}
