import { useEffect, useState } from 'react';
import { ImageTool } from './ImageTool';
import { PromptCard } from './PromptCard';
import { ThinkingPill } from './ThinkingPill';
import './App.css';

type Clip = { id: number; prompt: string; file: string | null };

const KEY = 'beam-studio-clips';
const IDEAS = ['Porsche car racing in 1980', 'Rainy Dhaka street at night', 'Paper boat on a river at sunrise'];
const DURATION_MS = 4000; // simulated: replace with your video API call

const load = (): Clip[] => {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(saved) ? (saved as Clip[]) : [];
  } catch {
    return [];
  }
};

export const App = () => {
  const [prompt, setPrompt] = useState('Generate a video of Porsche car racing in 1980');
  const [file, setFile] = useState<string | null>(null);
  const [clips, setClips] = useState<Clip[]>(load);
  const [job, setJob] = useState<Clip | null>(null);
  const [progress, setProgress] = useState(0);
  const [mode, setMode] = useState<'video' | 'image'>('video');

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(clips));
    } catch {
      // storage can be unavailable; the list then lasts until reload
    }
  }, [clips]);

  useEffect(() => {
    if (!job) return;
    const start = Date.now();
    const timer = setInterval(() => {
      const next = Math.min(100, Math.round(((Date.now() - start) / DURATION_MS) * 100));
      setProgress(next);
      if (next === 100) {
        setClips((current) => [job, ...current].slice(0, 6));
        setJob(null);
      }
    }, 80);
    return () => clearInterval(timer);
  }, [job]);

  const generate = () => {
    setProgress(0);
    setJob({ id: Date.now(), prompt: prompt.trim(), file });
  };

  return (
    <main className="studio">
      <header>
        <h1>Beam Studio</h1>
        <p>{mode === 'video' ? 'Video is a demo: no video is created.' : 'Images are made by a free AI service.'}</p>
      </header>

      <div className="modes" role="group" aria-label="What to create">
        {(['video', 'image'] as const).map((item) => (
          <button key={item} type="button" aria-pressed={mode === item} onClick={() => setMode(item)}>
            {item === 'video' ? 'Video' : 'Image'}
          </button>
        ))}
      </div>

      {/* both stay mounted so switching tabs keeps prompts and results */}
      <div className="tool" hidden={mode !== 'image'}>
        <ImageTool />
      </div>
      <div className="tool" hidden={mode !== 'video'}>

      <PromptCard
        value={prompt}
        onChange={setPrompt}
        file={file}
        onFile={setFile}
        busy={job !== null}
        onGenerate={generate}
        onCancel={() => setJob(null)}
      />

      <div className="ideas">
        {IDEAS.map((idea) => (
          <button key={idea} type="button" disabled={job !== null} onClick={() => setPrompt(`Generate a video of ${idea}`)}>
            {idea}
          </button>
        ))}
      </div>

      {job && (
        <div className="progress">
          <ThinkingPill />
          <div role="progressbar" aria-label="Generating" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
            <span style={{ transform: `scaleX(${progress / 100})` }} />
          </div>
        </div>
      )}

      <section aria-label="Results">
        {clips.length === 0 && !job && <p className="empty">Your clips appear here. Press Generate to start.</p>}
        {clips.map((clip) => (
          <article key={clip.id}>
            <div className="thumb" style={{ '--hue': clip.id % 360 } as React.CSSProperties}>Placeholder preview</div>
            <p>{clip.prompt}</p>
            {clip.file && <small>Reference: {clip.file}</small>}
            <div className="row">
              <button type="button" disabled={job !== null} onClick={() => setPrompt(clip.prompt)}>Reuse prompt</button>
              <button type="button" onClick={() => setClips((current) => current.filter((c) => c.id !== clip.id))}>Delete</button>
            </div>
          </article>
        ))}
      </section>
      </div>
    </main>
  );
};
