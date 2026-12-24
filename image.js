// Vercel Function: GET /api/image?prompt=...&seed=...
import { generateImage } from '../server/pollinations.js';

export const maxDuration = 60;

export function GET(request) {
  const { searchParams } = new URL(request.url);
  return generateImage(searchParams.get('prompt'), searchParams.get('seed'), process.env.POLLINATIONS_KEY);
}
