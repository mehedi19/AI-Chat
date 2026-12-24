import { ThinkingOrb } from 'thinking-orbs';
import type { OrbState } from 'thinking-orbs';
import './ThinkingPill.css';

type ThinkingPillProps = { state?: OrbState; label?: string };

export const ThinkingPill = ({ state = 'searching', label = 'Thinking' }: ThinkingPillProps) => (
  <div className="thinking-pill" role="status">
    <ThinkingOrb state={state} size={64} theme="dark" style={{ width: 48, height: 48 }} aria-hidden="true" />
    <span>
      {label}
      <span className="thinking-dots" aria-hidden="true">
        <i>.</i><i>.</i><i>.</i><i>.</i>
      </span>
    </span>
  </div>
);
