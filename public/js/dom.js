export function porId(id) {
  const elemento = document.getElementById(id);
  if (!elemento) throw new Error(`Elemento #${id} não encontrado na página.`);
  return elemento;
}

export function clonarModelo(id) {
  return (porId(id)).content.firstElementChild.cloneNode(true);
}

export function preencher(raiz, valores) {
  for (const [campo, valor] of Object.entries(valores)) {
    raiz.querySelectorAll(`[data-campo="${campo}"]`).forEach((elemento) => {
      elemento.textContent = valor;
    });
  }
}

export function rolarAte(elemento) {
  const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  elemento.scrollIntoView({ behavior: reduzir ? 'auto' : 'smooth', block: 'start' });
}
