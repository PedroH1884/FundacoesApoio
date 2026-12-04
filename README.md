# Fundações de Apoio

Sistema web para cadastrar, consultar por CNPJ, alterar e excluir Fundações de Apoio às instituições federais de ensino.

**Desenvolvido por: Pedro Henrique Mendes de Castro**

## Como executar

Requisito: **Node.js 22.13 ou superior** (não há dependências para instalar).

```bash
npm start
```

Abra <http://localhost:3000>.

| Variável | Padrão | Função |
|---|---|---|
| `PORT` | `3000` | Porta do servidor |
| `DATABASE_PATH` | `./data/fundacoes.db` | Arquivo do banco SQLite |
| `SEED_EXEMPLOS` | `true` | Carrega 8 fundações de exemplo na criação do banco |

O banco é criado automaticamente. Para recomeçar do zero, pare o servidor e apague `data/fundacoes.db*`.

## Como usar

- **Cadastrar:** preencha o formulário e clique em *Cadastrar fundação*. O CNPJ é único e pode ser numérico ou alfanumérico.
  O botão *Buscar dados* preenche nome, e-mail e telefone com os dados da Receita Federal.
- **Consultar:** informe o CNPJ em *Consultar por CNPJ*. Se não existir, aparece "Fundação não encontrada".
- **Editar ou excluir:** use os botões da ficha encontrada ou da lista (a exclusão pede confirmação).

## APIs

**API externa: BrasilAPI** (`GET https://brasilapi.com.br/api/cnpj/v1/{cnpj}`).
Publica os dados abertos da Receita Federal, sem chave de acesso. É usada pelo botão *Buscar dados*.
Se ela falhar, o sistema tenta automaticamente o CNPJ.ws (`https://publica.cnpj.ws/cnpj/{cnpj}`); se as duas falharem, o cadastro continua manual.

## Estrutura

- `src/domain`: entidade `Fundacao`, objetos de valor (`Cnpj`, `Email`, `Telefone`) e contratos dos repositórios
- `src/application`: serviços (casos de uso)
- `src/infrastructure`: SQLite, migrações e acesso às APIs de CNPJ
- `src/presentation/http`: servidor, roteador e controllers
- `public`: interface (HTML, CSS e JavaScript)
