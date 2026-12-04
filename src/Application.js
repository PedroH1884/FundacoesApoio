import { ConsultaCnpjService } from './application/ConsultaCnpjService.js';
import { FundacaoService } from './application/FundacaoService.js';
import { InstituicaoService } from './application/InstituicaoService.js';
import { BrasilApiCnpjGateway } from './infrastructure/gateways/BrasilApiCnpjGateway.js';
import { CnpjWsGateway } from './infrastructure/gateways/CnpjWsGateway.js';
import { FallbackCnpjGateway } from './infrastructure/gateways/FallbackCnpjGateway.js';
import { FundacaoSeeder } from './infrastructure/database/FundacaoSeeder.js';
import { InstituicaoSeeder } from './infrastructure/database/InstituicaoSeeder.js';
import { Migrator } from './infrastructure/database/Migrator.js';
import { SqliteDatabase } from './infrastructure/database/SqliteDatabase.js';
import { SqliteFundacaoRepository } from './infrastructure/repositories/SqliteFundacaoRepository.js';
import { SqliteInstituicaoRepository } from './infrastructure/repositories/SqliteInstituicaoRepository.js';
import { ConsultaCnpjController } from './presentation/http/controllers/ConsultaCnpjController.js';
import { FundacaoController } from './presentation/http/controllers/FundacaoController.js';
import { HealthController } from './presentation/http/controllers/HealthController.js';
import { InstituicaoController } from './presentation/http/controllers/InstituicaoController.js';
import { ErrorHandler } from './presentation/http/ErrorHandler.js';
import { HttpServer } from './presentation/http/HttpServer.js';
import { Router } from './presentation/http/Router.js';
import { StaticFileServer } from './presentation/http/StaticFileServer.js';
import { Logger } from './shared/Logger.js';

export class Application {
  #config;
  #logger;
  #database;
  #fundacaoSeeder;
  #server;

  constructor({ config, logger = new Logger({ nivel: config.logLevel }), cnpjGateway }) {
    this.#config = config;
    this.#logger = logger;
    this.#database = new SqliteDatabase(config.databasePath);

    const fundacaoRepository = new SqliteFundacaoRepository(this.#database);
    const instituicaoRepository = new SqliteInstituicaoRepository(this.#database);
    this.#fundacaoSeeder = config.seedExemplos
      ? new FundacaoSeeder({ database: this.#database, fundacaoRepository, instituicaoRepository })
      : null;
    const gateway = cnpjGateway ?? Application.#criarGatewayDeCnpj(config, logger);

    const router = new Router();
    [
      new HealthController(),
      new InstituicaoController({ instituicaoService: new InstituicaoService({ instituicaoRepository }) }),
      new ConsultaCnpjController({ consultaCnpjService: new ConsultaCnpjService({ cnpjGateway: gateway }) }),
      new FundacaoController({
        fundacaoService: new FundacaoService({ fundacaoRepository, instituicaoRepository }),
      }),
    ].forEach((controller) => controller.registerRoutes(router));

    this.#server = new HttpServer({
      router,
      staticFiles: new StaticFileServer(config.publicDir),
      errorHandler: new ErrorHandler({ logger }),
      logger,
    });
  }

  static #criarGatewayDeCnpj(config, logger) {
    const { timeoutMs } = config.brasilApi;
    return new FallbackCnpjGateway({
      gateways: [
        new BrasilApiCnpjGateway({ baseUrl: config.brasilApi.baseUrl, timeoutMs }),
        new CnpjWsGateway({ baseUrl: config.cnpjWs.baseUrl, timeoutMs }),
      ],
      logger,
    });
  }

  get port() {
    return this.#server.port;
  }

  async start() {
    const migracoes = new Migrator(this.#database).run();
    if (migracoes.length > 0) this.#logger.info(`Migrações aplicadas: ${migracoes.join(', ')}`);
    const instituicoes = new InstituicaoSeeder(this.#database).run();
    this.#logger.debug(`Catálogo sincronizado: ${instituicoes} instituições`);
    const exemplos = (await this.#fundacaoSeeder?.run()) ?? 0;
    if (exemplos > 0) this.#logger.info(`Fundações de exemplo cadastradas: ${exemplos}`);

    await this.#server.listen(this.#config.port, this.#config.host);
    this.#logger.info(`Servidor no ar: http://localhost:${this.port}`);
  }

  async stop() {
    await this.#server.close();
    this.#database.close();
  }
}
