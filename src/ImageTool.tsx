import { useEffect, useRef, useState } from 'react';
import { PromptCard } from './PromptCard';
import { ThinkingPill } from './ThinkingPill';

// Our server route uses the secret key. Where there is no server (or no key),
// fall back to Pollinations' keyless legacy endpoint.
const keylessUrl = (prompt: string, seed: number) =>
  `https://image.pollinations.ai/prompt/${encodeURIComponent(`${prompt}, photorealistic`)}?width=1024&height=1024&seed=${seed}&safe=true`;

const TIMEOUT_MS = 90_000;

type Result =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'ready'; src: string; prompt: string; type: string }
  | { status: 'failed'; url: string; message?: string };

export const ImageTool = () => {
  const [prompt, setPrompt] = useState('A vintage sports car on a coastal road at golden hour');
  const [result, setResult] = useState<Result>({ status: 'idle' });
  const request = useRef<AbortController | null>(null);

  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    if (result.status !== 'ready') return;
    return () => URL.revokeObjectURL(result.src);
  }, [result]);

  const generate = async () => {
    const controller = new AbortController();
    request.current = controller;
    const text = prompt.trim();
    const seed = Math.floor(Math.random() * 1_000_000);
    const url = keylessUrl(text, seed);
    const timeout = setTimeout(() => controller.abort('timeout'), TIMEOUT_MS);
    setResult({ status: 'loading' });
    try {
      const { signal } = controller;
      let response = await fetch(`/api/image?${new URLSearchParams({ prompt: text, seed: String(seed) })}`, { signal }).catch(
        (error) => {
          if (signal.aborted) throw error;
          return null;
        },
      );
      if (!response || response.status === 404 || response.status === 503) {
        response = await fetch(url, { signal });
      } else if (!response.ok) {
        const message = await response.text();
        if (request.current === controller) setResult({ status: 'failed', url, message });
        return;
      }
      const blob = await response.blob();
      if (!response.ok || !blob.type.startsWith('image/')) throw new Error(`HTTP ${response.status}`);
      if (request.current === controller) {
        setResult({ status: 'ready', src: URL.createObjectURL(blob), prompt: text, type: blob.type });
      }
    } catch {
      if (request.current === controller) setResult({ status: 'failed', url });
    } finally {
      clearTimeout(timeout);
    }
  };

  const cancel = () => {
    request.current?.abort();
    request.current = null;
    setResult({ status: 'idle' });
  };

  return (
    <>
      <PromptCard value={prompt} onChange={setPrompt} busy={result.status === 'loading'} onGenerate={generate} onCancel={cancel} />
      <p className="note">Your prompt is sent to Pollinations, a free third-party service. Don't enter private information.</p>

      {result.status === 'loading' && <ThinkingPill state="composing" label="Creating" />}

      {result.status === 'ready' && (
        <article>
          <img className="preview" src={result.src} alt={result.prompt} />
          <p>{result.prompt}</p>
          <a className="action" href={result.src} download={`image.${result.type.includes('png') ? 'png' : 'jpg'}`}>
            Download
          </a>
        </article>
      )}

      {result.status === 'failed' && (
        <article role="alert">
          <p>{result.message ?? "The preview couldn't load here. The page may be blocking outside services, or the free API is busy."}</p>
          <a className="action" href={result.url} target="_blank" rel="noreferrer">
            Open image in a new tab
          </a>
          <small> Save it from there.</small>
        </article>
      )}
    </>
  );
};
