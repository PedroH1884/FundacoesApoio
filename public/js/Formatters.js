export class Formatters {
  static limparCnpj(valor) {
    return String(valor ?? '')
      .toUpperCase()
      .replace(/[^0-9A-Z]/g, '')
      .slice(0, 14);
  }

  static cnpj(valor) {
    return Formatters.#aplicarMascara(Formatters.limparCnpj(valor), '##.###.###/####-##');
  }

  static telefone(valor) {
    let digitos = String(valor ?? '').replace(/\D/g, '');
    if (digitos.length > 11 && digitos.startsWith('55')) digitos = digitos.slice(2);
    digitos = digitos.slice(0, 11);
    return Formatters.#aplicarMascara(digitos, digitos.length > 10 ? '(##) #####-####' : '(##) ####-####');
  }

  static instituicao({ sigla, nome, uf }) {
    return `${sigla} – ${nome} (${uf})`;
  }

  static nomeDaInstituicao({ nome, uf }) {
    return `${nome} (${uf})`;
  }

  static dataHora(iso, fuso) {
    return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: fuso }).format(
      new Date(iso),
    );
  }

  static contagem(total) {
    if (total === 0) return 'Nenhuma fundação cadastrada';
    return total === 1 ? '1 fundação cadastrada' : `${total} fundações cadastradas`;
  }

  static #aplicarMascara(valor, mascara) {
    let resultado = '';
    let indice = 0;
    for (const simbolo of mascara) {
      if (indice >= valor.length) break;
      if (simbolo === '#') {
        resultado += valor[indice];
        indice += 1;
      } else {
        resultado += simbolo;
      }
    }
    return resultado;
  }
}
