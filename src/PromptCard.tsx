'use client';

import { useId, useRef } from 'react';
import { BeamCard } from './BeamCard';
import './PromptCard.css';

type PromptCardProps = {
  value: string;
  onChange: (value: string) => void;
  onGenerate: () => void;
  onCancel: () => void;
  file?: string | null;
  onFile?: (name: string | null) => void;
  busy: boolean;
};

export const PromptCard = ({ value, onChange, onGenerate, onCancel, file, onFile, busy }: PromptCardProps) => {
  const id = useId();
  const picker = useRef<HTMLInputElement>(null);
  const canSubmit = value.trim().length > 0 && !busy;

  return (
    <BeamCard theme="dark" className="prompt-beam" boost={busy}>
      <form
        className="prompt-card"
        onSubmit={(event) => {
          event.preventDefault();
          if (canSubmit) onGenerate();
        }}
      >
        <label className="prompt-label" htmlFor={id}>Prompt</label>
        <textarea
          id={id}
          className="prompt-input"
          rows={2}
          value={value}
          placeholder={onFile ? 'Describe your video' : 'Describe your image'}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              if (canSubmit) onGenerate();
            }
          }}
        />
        <div className="prompt-actions">
          {onFile && (
            <>
          <button type="button" className="prompt-button prompt-add" aria-label="Add reference image" onClick={() => picker.current?.click()}>
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <path d="M7 2v10M2 7h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
          <input
            ref={picker}
            type="file"
            accept="image/*"
            hidden
            onChange={(event) => {
              onFile(event.target.files?.[0]?.name ?? null);
              event.target.value = '';
            }}
          />
            </>
          )}
          {onFile && file && (
            <button type="button" className="prompt-file" onClick={() => onFile(null)} aria-label={`Remove ${file}`}>
              <span>{file}</span> ×
            </button>
          )}
          {busy ? (
            <button key="cancel" type="button" className="prompt-button prompt-generate" onClick={onCancel}>
              Cancel
            </button>
          ) : (
            <button key="generate" type="submit" className="prompt-button prompt-generate" disabled={!canSubmit}>
              Generate
            </button>
          )}
        </div>
      </form>
    </BeamCard>
  );
};
