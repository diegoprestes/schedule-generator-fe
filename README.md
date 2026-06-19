# Schedule Generator — Frontend

Interface web para geração de escalas de funcionários em ambiente hospitalar. A aplicação organiza diferentes tipos de escala em páginas dedicadas, permitindo configurar a data de início, os participantes e visualizar o resultado gerado.

Atualmente a escala de **Ordem** (`/ordem`) está implementada. As escalas de **Rotinas** e **Banho** estão previstas para implementação futura.

## Tecnologias

- React 19 + TypeScript
- Vite
- React Router
- Tailwind CSS
- Vitest, ESLint e Prettier

## Pré-requisitos

- [Node.js](https://nodejs.org/) >= 24

## Como rodar

```bash
# Instalar dependências
npm install

# Configurar variáveis de ambiente (opcional — .env.development já incluído)
cp .env.example .env.development

# Ambiente de desenvolvimento (http://localhost:5173)
npm run dev

# Build de produção
npm run build

# Visualizar o build localmente
npm run preview
```

### Variáveis de ambiente

| Variável            | Padrão                  | Descrição                  |
| ------------------- | ----------------------- | -------------------------- |
| `VITE_API_BASE_URL` | `http://localhost:3000` | URL base da API do backend |

O frontend chama a API diretamente (sem proxy Vite). O backend deve estar rodando com `CORS_ORIGIN` incluindo a origin do Vite (`http://localhost:5173` por padrão).

## Scripts úteis

| Comando           | Descrição                            |
| ----------------- | ------------------------------------ |
| `npm run dev`     | Inicia o servidor de desenvolvimento |
| `npm run build`   | Gera o build de produção             |
| `npm run preview` | Serve o build localmente             |
| `npm run test`    | Executa os testes unitários          |
| `npm run lint`    | Verifica o código com ESLint         |
| `npm run format`  | Verifica a formatação com Prettier   |

## Backend

Este frontend consome a API do projeto [schedule-generator-be](../schedule-generator-be). Para a aplicação funcionar de ponta a ponta, o backend deve estar rodando (padrão: `http://localhost:3000`).
