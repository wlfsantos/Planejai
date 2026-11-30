import { handleChat } from '../server/handlers';

// Vercel Function: POST /api/chat
export function POST(request: Request) {
  return handleChat(request);
}
