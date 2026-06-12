# Planej.ai: Desenvolvendo um Educador Financeiro com React e IA Generativa

O **Planej.ai** é uma aplicação web de planejamento financeiro pessoal. O usuário preenche um formulário com informações sobre renda, gastos e uma meta financeira (como uma viagem ou a compra de um bem), e a aplicação usa inteligência artificial para gerar um diagnóstico personalizado com sugestões práticas, ideias de renda extra e um plano de ação.

Tudo funciona diretamente no navegador: sem backend, sem banco de dados remoto. Os dados são salvos no `localStorage`, e as análises são geradas em tempo real pela API do Google Gemini.

### Novas funcionalidades

- Geração de diagnóstico financeiro personalizado com IA Gemini
- Página de resultados com resumo de economia mensal e metas
- Histórico de simulações com visualização, exclusão e retorno ao detalhamento
- Persistência local das simulações para continuar o fluxo sem perder dados

---

## Pilhas do Projeto

### Dependências de produção

| Dependência              | Versão    | Finalidade                            |
| ------------------------ | --------- | ------------------------------------- |
| `react`                  | `^19.2.6` | Biblioteca principal para a interface |
| `react-dom`              | `^19.2.6` | Renderização no navegador             |
| `react-router-dom`       | `^7.17.0` | Navegação e rotas da aplicação        |
| `tailwindcss`            | `^4.3.0`  | Framework utilitário para estilos     |
| `@tailwindcss/vite`      | `^4.3.0`  | Integração do Tailwind com Vite       |
| `@fontsource/inter`      | `^5.2.8`  | Fonte Inter auto-hospedada            |
| `lucide-react`           | `^1.17.0` | Ícones SVG para a interface           |
| `react-loading-skeleton` | `^3.5.0`  | Esqueletos de carregamento            |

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

---

## Estrutura de Pastas

```text
planejai/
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
│   ├── data/                # Dados e prompts da IA
│   ├── hooks/               # Hooks customizados
│   ├── pages/               # Páginas principais da navegação
│   ├── services/            # Integrações com APIs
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
