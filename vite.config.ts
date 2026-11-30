/// <reference types="vitest/config" />
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';

import { apiDevServer } from './server/vitePlugin';

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Carrega o .env (inclusive variáveis sem prefixo VITE_) apenas no lado do servidor.
  // A ANTHROPIC_API_KEY nunca é enviada ao navegador.
  const env = loadEnv(mode, process.cwd(), '');
  if (env.ANTHROPIC_API_KEY) process.env.ANTHROPIC_API_KEY = env.ANTHROPIC_API_KEY;

  return {
    plugins: [react(), tailwindcss(), apiDevServer()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    test: {
      environment: 'node',
      include: ['server/**/*.test.ts', 'src/**/*.test.ts'],
    },
  };
});
