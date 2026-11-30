import type { IncomingMessage, ServerResponse } from 'node:http';

import type { Plugin } from 'vite';

import { handleChat, handleInsight } from './handlers.js';

const routes: Record<string, (request: Request) => Promise<Response>> = {
  '/api/insight': (request) => handleInsight(request),
  '/api/chat': (request) => handleChat(request),
};

async function toWebRequest(req: IncomingMessage): Promise<Request> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(chunk as Buffer);
  const body = chunks.length ? Buffer.concat(chunks) : undefined;

  return new Request(new URL(req.url ?? '/', 'http://localhost'), {
    method: req.method,
    headers: req.headers as Record<string, string>,
    body: req.method === 'GET' || req.method === 'HEAD' ? undefined : body,
  });
}

async function sendWebResponse(res: ServerResponse, response: Response) {
  res.statusCode = response.status;
  response.headers.forEach((value, key) => res.setHeader(key, value));
  res.end(Buffer.from(await response.arrayBuffer()));
}

/** Serve as rotas de api/ durante o `pnpm dev` e o `pnpm preview`. */
export function apiDevServer(): Plugin {
  const middleware = async (
    req: IncomingMessage,
    res: ServerResponse,
    next: (error?: unknown) => void
  ) => {
    const handler = routes[(req.url ?? '').split('?')[0]];
    if (!handler) return next();

    try {
      await sendWebResponse(res, await handler(await toWebRequest(req)));
    } catch (error) {
      next(error);
    }
  };

  return {
    name: 'planejai-api-dev-server',
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    },
  };
}
