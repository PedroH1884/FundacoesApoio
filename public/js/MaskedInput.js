const SIGNIFICATIVO = /[0-9A-Za-z]/;

export class MaskedInput {
  #campo;
  #formatar;

  constructor(campo, formatar) {
    this.#campo = campo;
    this.#formatar = formatar;
    campo.addEventListener('input', () => this.#aoDigitar());
  }

  definir(valor) {
    this.#campo.value = this.#formatar(valor);
  }

  #aoDigitar() {
    const campo = this.#campo;
    const cursor = campo.selectionStart ?? campo.value.length;
    const significativosAntesDoCursor = MaskedInput.#contarSignificativos(campo.value.slice(0, cursor));

    campo.value = this.#formatar(campo.value);

    if (document.activeElement === campo) {
      const novaPosicao = MaskedInput.#posicaoApos(campo.value, significativosAntesDoCursor);
      campo.setSelectionRange(novaPosicao, novaPosicao);
    }
  }

  static #contarSignificativos(texto) {
    return [...texto].filter((caractere) => SIGNIFICATIVO.test(caractere)).length;
  }

  static #posicaoApos(texto, quantidade) {
    if (quantidade === 0) return 0;
    let vistos = 0;
    for (let posicao = 0; posicao < texto.length; posicao += 1) {
      if (SIGNIFICATIVO.test(texto[posicao])) vistos += 1;
      if (vistos === quantidade) return posicao + 1;
    }
    return texto.length;
  }
}
