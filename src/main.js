const [VERSAO_MINIMA_MAIOR, VERSAO_MINIMA_MENOR] = [22, 13];
const TEMPO_LIMITE_DO_ENCERRAMENTO_MS = 10_000;

function nodeEhCompativel() {
  const [maior, menor] = process.versions.node.split('.').map(Number);
  return maior > VERSAO_MINIMA_MAIOR || (maior === VERSAO_MINIMA_MAIOR && menor >= VERSAO_MINIMA_MENOR);
}

if (!nodeEhCompativel()) {
  console.error(
    `Esta aplicação requer Node.js ${VERSAO_MINIMA_MAIOR}.${VERSAO_MINIMA_MENOR} ou superior ` +
      `(usa o módulo nativo node:sqlite). Versão encontrada: ${process.versions.node}.`,
  );
  process.exit(1);
}

const { Application } = await import('./Application.js');
const { Config } = await import('./config/Config.js');
const { Logger } = await import('./shared/Logger.js');

let aplicacao;
let logger = new Logger();

try {
  const config = Config.fromEnv();
  logger = new Logger({ nivel: config.logLevel });
  aplicacao = new Application({ config, logger });
  await aplicacao.start();
} catch (erro) {
  if (erro?.code === 'EADDRINUSE') {
    logger.error(`A porta ${process.env.PORT ?? 3000} já está em uso. Defina outra com a variável PORT.`);
  } else {
    logger.error('Não foi possível iniciar a aplicação:', erro);
  }
  process.exit(1);
}

let encerrando = false;

async function encerrar(sinal) {
  if (encerrando) return;
  encerrando = true;
  logger.info(`${sinal} recebido: encerrando...`);
  setTimeout(() => process.exit(1), TEMPO_LIMITE_DO_ENCERRAMENTO_MS).unref();
  try {
    await aplicacao.stop();
    process.exit(0);
  } catch (erro) {
    logger.error('Falha ao encerrar a aplicação:', erro);
    process.exit(1);
  }
}

process.once('SIGINT', () => encerrar('SIGINT'));
process.once('SIGTERM', () => encerrar('SIGTERM'));
