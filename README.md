# Cadastro de Fundações de Apoio

**Desenvolvido por: Pedro Henrique Mendes de Castro**

## Descrição

Aplicação web para gerenciar Fundações de Apoio. Permite cadastrar fundações, consultar registros pelo CNPJ, listar, alterar e excluir informações. Também oferece consulta externa de CNPJ para auxiliar o preenchimento do formulário.

O projeto é dividido em:

- **Backend:** API REST desenvolvida em Node.js, sem utilização de frameworks.
- **Frontend:** interface em HTML, CSS e JavaScript, servida pelo próprio backend.

---

## Tecnologias utilizadas

- Node.js (22.13 ou superior)
- JavaScript com módulos ES e programação orientada a objetos
- SQLite (`node:sqlite`)
- HTML5 e CSS3
- BrasilAPI e CNPJ.ws para consulta de dados de CNPJ

---

## Pré-requisitos

- Node.js versão 22.13 ou superior.
- npm.

O projeto utiliza módulos nativos do Node.js e não possui dependências externas para instalar.

---

## Estrutura do projeto

```text
fundacoes-apoio/
│
├── data/
├── public/
│   ├── css/
│   ├── fonts/
│   ├── js/
│   └── index.html
│
├── src/
│   ├── application/
│   ├── config/
│   ├── domain/
│   ├── infrastructure/
│   │   ├── database/
│   │   ├── gateways/
│   │   └── repositories/
│   ├── presentation/
│   │   └── http/
│   ├── shared/
│   ├── Application.js
│   └── main.js
│
├── .env.example
├── package.json
└── README.md
```

---

## Como executar o projeto

### 1. Clone o repositório

```bash
git clone <URL_DO_REPOSITORIO>
cd fundacoes-apoio
```

### 2. Inicie a aplicação

```bash
npm start
```

Para executar em modo de desenvolvimento:

```bash
npm run dev
```

Acesse a aplicação pelo navegador:

```text
http://localhost:3000
```

O frontend e a API são executados pelo mesmo servidor.

### Configuração (opcional)

As configurações padrão permitem executar o projeto sem criar um arquivo `.env`. Para personalizá-las, copie `.env.example` para `.env`. As principais variáveis são `PORT`, `DATABASE_PATH` e `SEED_EXEMPLOS`.

---

## Banco de dados

O projeto utiliza **SQLite** para armazenar os registros. O banco e as tabelas são criados automaticamente na primeira execução, no caminho padrão `data/fundacoes.db`.

**Deixei como padrão alguns dados ja prontos para facilitar nos testes de pesquisa, edição e busca. Caso não sejam necessarios, basta apenas fazer essa alteração:**

**É a variável `SEED_EXEMPLOS` que controla o carregamento inicial de fundações de exemplo. Para iniciar sem esses registros, defina `SEED_EXEMPLOS=false` antes da primeira execução.**

---

## Funcionalidades

- Cadastro de fundações com nome, CNPJ, e-mail, telefone e instituição apoiada.
- Consulta de fundações pelo CNPJ.
- Listagem paginada dos registros.
- Edição e exclusão de cadastros.
- Validação dos dados e prevenção de CNPJ duplicado.
- Consulta externa de CNPJ pela BrasilAPI, com CNPJ.ws como alternativa.
- Armazenamento persistente em SQLite.

---

## Endpoints da API

A API utiliza o prefixo `/api` e retorna respostas em JSON.

| Método | Endpoint | Descrição |
|---|---|---|
| `GET` | `/api/health` | Verifica o estado do servidor. |
| `GET` | `/api/instituicoes` | Lista as instituições disponíveis. |
| `GET` | `/api/fundacoes` | Lista as fundações, com paginação. |
| `POST` | `/api/fundacoes` | Cadastra uma fundação. |
| `GET` | `/api/fundacoes/cnpj/:cnpj` | Consulta uma fundação pelo CNPJ. |
| `GET` | `/api/fundacoes/:id` | Consulta uma fundação pelo identificador. |
| `PUT` | `/api/fundacoes/:id` | Atualiza uma fundação. |
| `DELETE` | `/api/fundacoes/:id` | Exclui uma fundação. |
| `GET` | `/api/consulta-cnpj/:cnpj` | Consulta dados externos do CNPJ. |

### Exemplo de cadastro

**POST** `/api/fundacoes`

```json
{
  "nome": "Fundação Exemplo",
  "cnpj": "45123797000152",
  "email": "contato@fundacao.org.br",
  "telefone": "31999991234",
  "instituicaoId": 1
}
```

O `instituicaoId` deve corresponder a uma instituição disponível em `/api/instituicoes`.

---

## Arquitetura do backend

O backend utiliza uma arquitetura em camadas para separar as responsabilidades:

- **Domain:** entidades e regras de negócio, incluindo as validações de CNPJ, e-mail e telefone.
- **Application:** serviços responsáveis pelos casos de uso da aplicação.
- **Infrastructure:** persistência em SQLite, repositórios e integração com APIs externas.
- **Presentation:** servidor HTTP, rotas e controllers responsáveis pelas requisições e respostas.

---

## Observações

- O CNPJ deve ser válido e não pode estar associado a outra fundação.
- A instituição apoiada deve estar cadastrada no catálogo disponibilizado pela aplicação.
- A consulta externa depende de conexão com a internet e da disponibilidade dos serviços consultados.
- Os dados cadastrados permanecem armazenados no banco SQLite.
