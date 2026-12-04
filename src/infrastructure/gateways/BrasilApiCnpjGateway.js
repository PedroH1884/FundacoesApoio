import { Email } from '../../domain/Email.js';
import { EmpresaReceita } from '../../domain/EmpresaReceita.js';
import { Telefone } from '../../domain/Telefone.js';
import { ExternalServiceError } from '../../shared/errors.js';
import { HttpCnpjGateway, MENSAGEM_CNPJ_INDISPONIVEL } from './HttpCnpjGateway.js';

export class BrasilApiCnpjGateway extends HttpCnpjGateway {
  mapear(cnpj, dados) {
    if (typeof dados?.razao_social !== 'string' || dados.razao_social.trim() === '') {
      throw new ExternalServiceError(MENSAGEM_CNPJ_INDISPONIVEL, {
        cause: new Error('Resposta da BrasilAPI sem "razao_social"'),
      });
    }
    return new EmpresaReceita({
      cnpj,
      razaoSocial: dados.razao_social.trim(),
      nomeFantasia: dados.nome_fantasia || null,
      email: Email.tentarCriar(dados.email),
      telefone: Telefone.tentarCriar(dados.ddd_telefone_1),
      situacaoCadastral: dados.descricao_situacao_cadastral || null,
      naturezaJuridica: dados.natureza_juridica || null,
    });
  }
}
