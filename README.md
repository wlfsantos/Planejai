# Planej.ai: Desenvolvendo um Educador Financeiro com React e IA Generativa

**🔗 Acesse a aplicação: [planejai-eta.vercel.app](https://planejai-eta.vercel.app)**

O **Planej.ai** é uma aplicação web de planejamento financeiro pessoal. O usuário preenche um formulário com informações sobre renda, gastos e uma meta financeira (como uma viagem ou a compra de um bem), e a aplicação usa inteligência artificial para gerar um diagnóstico personalizado com sugestões práticas, ideias de renda extra e um plano de ação.

Os dados das simulações ficam no `localStorage` do navegador, e as análises são geradas por um **backend em Node.js/TypeScript** que consulta a **Claude API** (modelo Claude Haiku 5.5, da Anthropic). A chave da API fica só no servidor e nunca chega ao navegador.

### Funcionalidades

- Diagnóstico financeiro personalizado gerado por IA, com **saída JSON estruturada e validada** (Zod)
- Chat com o "Educador Financeiro", que responde dúvidas com o contexto da simulação e da conversa
- Página de resultados com resumo de economia mensal e metas
- Histórico de simulações com visualização, exclusão e retorno ao detalhamento
- Persistência local das simulações para continuar o fluxo sem perder dados
- Tratamento de erros da IA (sobrecarga, limite de requisições, recusas) com mensagens amigáveis e novas tentativas automáticas

---

## Arquitetura

```text
Navegador (React)  ──POST /api/insight──▶  Backend (Node/TS)  ──▶  Claude API
                   ──POST /api/chat────▶   valida com Zod,         (claude-haiku-5-5)
                                           monta os prompts e
                                           guarda a ANTHROPIC_API_KEY
```

- `server/`: lógica do backend, independente de framework (handlers no padrão Web `Request → Response`)
- `api/`: funções serverless da Vercel que expõem os handlers
- Em desenvolvimento, um plugin do Vite (`server/vitePlugin.ts`) serve as mesmas rotas, então basta `pnpm dev`

## Como rodar

```bash
pnpm install
cp .env.example .env        # e preencha ANTHROPIC_API_KEY (https://platform.claude.com)
pnpm dev                    # frontend + API em http://localhost:5173
pnpm test                   # testes unitários (Vitest)
```

**Deploy na Vercel:** importe o repositório e cadastre a variável de ambiente `ANTHROPIC_API_KEY` em _Settings → Environment Variables_. As rotas de `api/` viram funções serverless automaticamente.

---

## Pilhas do Projeto

### Dependências de produção

| Dependência              | Versão    | Finalidade                             |
| ------------------------ | --------- | -------------------------------------- |
| `react`                  | `^19.2.6` | Biblioteca principal para a interface  |
| `react-dom`              | `^19.2.6` | Renderização no navegador              |
| `react-router-dom`       | `^7.17.0` | Navegação e rotas da aplicação         |
| `tailwindcss`            | `^4.3.0`  | Framework utilitário para estilos      |
| `@tailwindcss/vite`      | `^4.3.0`  | Integração do Tailwind com Vite        |
| `@fontsource/inter`      | `^5.2.8`  | Fonte Inter auto-hospedada             |
| `lucide-react`           | `^1.17.0` | Ícones SVG para a interface            |
| `react-loading-skeleton` | `^3.5.0`  | Esqueletos de carregamento             |
| `@anthropic-ai/sdk`      | `^1.14.0` | SDK oficial da Claude API (backend)    |
| `zod`                    | `^4.6.7`  | Validação de dados e saída estruturada |

### Dependências de desenvolvimento

| Dependência                   | Versão     | Finalidade                          |
| ----------------------------- | ---------- | ----------------------------------- |
| `vite`                        | `^8.0.12`  | Servidor de desenvolvimento e build |
| `typescript`                  | `~6.0.2`   | Tipagem estática do projeto         |
| `@vitejs/plugin-react`        | `^6.0.1`   | Suporte do React no Vite            |
| `eslint`                      | `^10.3.0`  | Linting e qualidade do código       |
| `prettier`                    | `^3.8.3`   | Formatação automática do código     |
| `prettier-plugin-tailwindcss` | `^0.5.14`  | Ordenação de classes Tailwind       |
| `@types/react`                | `^19.2.14` | Tipos do React                      |
| `@types/react-dom`            | `^19.2.3`  | Tipos do React DOM                  |
| `vitest`                      | `^5.1.2`   | Testes unitários                    |

---

## Estrutura de Pastas

```text
planejai/
├── api/                     # Funções serverless (Vercel): /api/insight e /api/chat
├── server/                  # Backend: Claude API, prompts, validação (Zod) e testes
├── public/                  # Arquivos estáticos públicos
├── src/
│   ├── assets/              # Imagens e recursos visuais
│   ├── components/
│   │   ├── features/        # Telas e blocos da experiência do usuário
│   │   │   ├── Insights/
│   │   │   ├── Simulation/
│   │   │   └── SimulationResults/
│   │   ├── layout/          # Estrutura global da aplicação
│   │   └── shared/          # Componentes reutilizáveis
│   ├── context/             # Contextos globais (ex.: tema)
│   ├── data/                # Dados e tipos das simulações
│   ├── hooks/               # Hooks customizados
│   ├── pages/               # Páginas principais da navegação
│   ├── services/            # Cliente HTTP do backend (sem chaves de API)
│   ├── styles/              # Tokens e variáveis de tema
│   ├── utils/               # Funções utilitárias
│   ├── App.tsx              # Componente principal
│   ├── index.css            # Estilos globais e imports
│   ├── main.tsx             # Ponto de entrada da aplicação
│   └── router.tsx           # Definição das rotas
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Estilos Iniciais

### `src/index.css`

```css
@import 'tailwindcss';
@import '@fontsource/inter/400.css';
@import '@fontsource/inter/600.css';
@import '@fontsource/inter/700.css';
@import '@fontsource/inter/800.css';
@import './styles/theme.css';

@layer base {
  body {
    @apply bg-background text-foreground;
    width: 100%;
    height: 100%;
    transition:
      background-color 0.3s ease,
      color 0.3s ease;
  }
}

.lucide {
  stroke-width: 1.5;
}
```

### `src/styles/theme.css`

```css
@layer base {
  :root,
  [data-theme='light'] {
    --background: #f8fafc;
    --foreground: #0f1729;
    --primary: #925cf0;
    --primary-foreground: #f8fafc;
    --card: #fcfcfe;
    --border: rgba(9, 9, 11, 0.08);
    --muted-primary: rgba(146, 92, 240, 0.5);
    --muted-foreground: #64749a;
    --secondary-button: #f1f5f9;
    --input: #fcfcfe;
    --skeleton-base-color: #e1e1f1;
    --skeleton-highlight-color: #c5c5df;
  }

  [data-theme='dark'] {
    --background: #0f0d16;
    --foreground: #fcfcfe;
    --primary: #925cf0;
    --primary-foreground: #fcfcfc;
    --card: #181622;
    --border: rgba(248, 250, 252, 0.4);
    --muted-primary: rgba(146, 92, 240, 0.2);
    --muted-foreground: #ad9fc8;
    --secondary-button: #27272a;
    --input: #232131;
    --skeleton-base-color: #3e3e42;
    --skeleton-highlight-color: #434052;
  }
}

@theme {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-card: var(--card);
  --color-border: var(--border);
  --color-muted-primary: var(--muted-primary);
  --color-muted-foreground: var(--muted-foreground);
  --color-secondary-button: var(--secondary-button);
  --color-input: var(--input);
  --color-red-500: #ef4444;
  --font-sans: 'Inter', ui-sans-serif, system-ui, sans-serif;
  --color-skeleton-base: var(--skeleton-base-color);
  --color-skeleton-highlight: var(--skeleton-highlight-color);
}
```
