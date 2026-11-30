import { handleInsight } from '../server/handlers.js';

// Vercel Function: POST /api/insight
export function POST(request: Request) {
  return handleInsight(request);
}
