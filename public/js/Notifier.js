export class Notifier {
  #container;
  #duracaoMs;
  #maximo;

  constructor(container, { duracaoMs = 7000, maximo = 3 } = {}) {
    this.#container = container;
    this.#duracaoMs = duracaoMs;
    this.#maximo = maximo;
  }

  sucesso(mensagem) {
    this.#exibir('sucesso', 'status', mensagem);
  }

  erro(mensagem) {
    this.#exibir('erro', 'alert', mensagem);
  }

  info(mensagem) {
    this.#exibir('info', 'status', mensagem);
  }

  #exibir(tipo, papel, mensagem) {
    const aviso = document.createElement('div');
    aviso.className = `aviso aviso--${tipo}`;
    aviso.setAttribute('role', papel);

    const texto = document.createElement('p');
    texto.textContent = mensagem;

    const fechar = document.createElement('button');
    fechar.type = 'button';
    fechar.className = 'aviso__fechar';
    fechar.setAttribute('aria-label', 'Fechar aviso');
    fechar.textContent = '×';

    aviso.append(texto, fechar);

    let temporizador;
    const remover = () => {
      clearTimeout(temporizador);
      aviso.remove();
    };
    const agendarRemocao = () => {
      temporizador = setTimeout(remover, this.#duracaoMs);
    };

    fechar.addEventListener('click', remover);
    aviso.addEventListener('mouseenter', () => clearTimeout(temporizador));
    aviso.addEventListener('mouseleave', agendarRemocao);
    agendarRemocao();

    this.#container.append(aviso);
    while (this.#container.children.length > this.#maximo) {
      this.#container.firstElementChild.remove();
    }
  }
}
