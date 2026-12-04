import { Email } from '../../domain/Email.js';
import { EmpresaReceita } from '../../domain/EmpresaReceita.js';
import { Telefone } from '../../domain/Telefone.js';
import { ExternalServiceError } from '../../shared/errors.js';
import { HttpCnpjGateway, MENSAGEM_CNPJ_INDISPONIVEL } from './HttpCnpjGateway.js';

export class CnpjWsGateway extends HttpCnpjGateway {
  mapear(cnpj, dados) {
    if (typeof dados?.razao_social !== 'string' || dados.razao_social.trim() === '') {
      throw new ExternalServiceError(MENSAGEM_CNPJ_INDISPONIVEL, {
        cause: new Error('Resposta do CNPJ.ws sem "razao_social"'),
      });
    }
    const estabelecimento = dados.estabelecimento ?? {};
    return new EmpresaReceita({
      cnpj,
      razaoSocial: dados.razao_social.trim(),
      nomeFantasia: estabelecimento.nome_fantasia || null,
      email: Email.tentarCriar(estabelecimento.email),
      telefone: Telefone.tentarCriar(`${estabelecimento.ddd1 ?? ''}${estabelecimento.telefone1 ?? ''}`),
      situacaoCadastral: estabelecimento.situacao_cadastral || null,
      naturezaJuridica: dados.natureza_juridica?.descricao || null,
    });
  }
}
