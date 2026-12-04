const NIVEIS = Object.freeze({ debug: 10, info: 20, warn: 30, error: 40, silent: 100 });

export class Logger {
  #limite;
  #destino;

  constructor({ nivel = 'info', destino = console } = {}) {
    if (!(nivel in NIVEIS)) {
      throw new RangeError(`Nível de log inválido: "${nivel}". Use: ${Object.keys(NIVEIS).join(', ')}.`);
    }
    this.#limite = NIVEIS[nivel];
    this.#destino = destino;
  }

  debug(mensagem, ...detalhes) {
    this.#registrar('debug', this.#destino.log, mensagem, detalhes);
  }

  info(mensagem, ...detalhes) {
    this.#registrar('info', this.#destino.log, mensagem, detalhes);
  }

  warn(mensagem, ...detalhes) {
    this.#registrar('warn', this.#destino.warn, mensagem, detalhes);
  }

  error(mensagem, ...detalhes) {
    this.#registrar('error', this.#destino.error, mensagem, detalhes);
  }

  #registrar(nivel, escrever, mensagem, detalhes) {
    if (NIVEIS[nivel] < this.#limite) return;
    const rotulo = nivel.toUpperCase().padEnd(5);
    escrever.call(this.#destino, `${new Date().toISOString()} ${rotulo} ${mensagem}`, ...detalhes);
  }
}
