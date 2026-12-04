export class ConfirmDialog {
  #dialogo;
  #titulo;
  #texto;
  #botaoCancelar;
  #botaoConfirmar;

  constructor(dialogo) {
    this.#dialogo = dialogo;
    this.#titulo = dialogo.querySelector('#dialogo-titulo');
    this.#texto = dialogo.querySelector('#dialogo-texto');
    this.#botaoCancelar = dialogo.querySelector('#dialogo-cancelar');
    this.#botaoConfirmar = dialogo.querySelector('#dialogo-confirmar');
  }

  perguntar({ titulo, mensagem, confirmar, cancelar }) {
    this.#titulo.textContent = titulo;
    this.#texto.textContent = mensagem;
    this.#botaoConfirmar.textContent = confirmar;
    this.#botaoCancelar.textContent = cancelar;
    this.#dialogo.returnValue = '';

    return new Promise((resolve) => {
      this.#dialogo.addEventListener('close', () => resolve(this.#dialogo.returnValue === 'confirmar'), { once: true });
      this.#dialogo.showModal();
      this.#botaoCancelar.focus();
    });
  }
}
