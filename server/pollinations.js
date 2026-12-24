// Server only. The key is read from the environment and never reaches the browser.
export async function generateImage(prompt, seed, key) {
  const reply = (status, message) => new Response(message, { status, headers: { 'content-type': 'text/plain' } });

  if (!key) return reply(503, 'POLLINATIONS_KEY is not set on the server.');
  const text = (prompt ?? '').trim();
  if (!text || text.length > 500) return reply(400, 'Prompt must be 1 to 500 characters.');

  const url = new URL(`https://gen.pollinations.ai/image/${encodeURIComponent(`${text}, photorealistic`)}`);
  url.search = new URLSearchParams({
    width: '1024',
    height: '1024',
    seed: String(Number.parseInt(seed, 10) || 0),
    safe: 'sexual,violence,nsfw',
  }).toString();

  try {
    const upstream = await fetch(url, {
      headers: { authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(55_000),
    });
    if (!upstream.ok) return reply(upstream.status, `Image service returned ${upstream.status}.`);
    return new Response(upstream.body, {
      headers: { 'content-type': upstream.headers.get('content-type') ?? 'image/jpeg', 'cache-control': 'no-store' },
    });
  } catch {
    return reply(502, 'Could not reach the image service.');
  }
}
