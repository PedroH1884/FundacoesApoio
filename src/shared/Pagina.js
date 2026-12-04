export class Pagina {
  constructor({ itens, pagina, tamanhoPagina, total }) {
    this.itens = itens;
    this.pagina = pagina;
    this.tamanhoPagina = tamanhoPagina;
    this.total = total;
    Object.freeze(this);
  }

  get totalPaginas() {
    return Math.max(1, Math.ceil(this.total / this.tamanhoPagina));
  }
}
