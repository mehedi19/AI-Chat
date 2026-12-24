'use client'; // needed for Next.js App Router, ignored elsewhere

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { BorderBeam } from 'border-beam';
import type { ComponentPropsWithoutRef } from 'react';

const REST = { speed: 1, strength: 0.7 };
const BOOST = { speed: 1.4, strength: 1 };
const BRIGHTNESS = 1.8; // constant, so the library never rewrites its CSS mid-animation
const EASE_MS = 500; // higher = slower, softer transition
const DURATION_S = 6; // one trip around the card; the library default is 1.96

const QUERY = '(prefers-reduced-motion: reduce)';

const subscribe = (onChange: () => void) => {
  const media = window.matchMedia(QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
};

const useReducedMotion = () =>
  useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false, // server render
  );

type BeamCardProps = Omit<ComponentPropsWithoutRef<typeof BorderBeam>, 'strength'> & { boost?: boolean };

export const BeamCard = ({
  active = true,
  boost = false,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  ...props
}: BeamCardProps) => {
  const reducedMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const progress = useRef(0); // 0 = rest, 1 = boosted
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const boosted = boost || hovered || focused;

  useEffect(() => {
    const root = ref.current;
    const id = root?.dataset.beam;
    if (!root || !id || reducedMotion) return;

    let frame = 0;
    let last = performance.now();
    const target = boosted ? 1 : 0;

    const tick = (now: number) => {
      const step = 1 - Math.exp(-Math.max(0, now - last) / EASE_MS);
      last = now;
      progress.current += (target - progress.current) * step;
      const done = Math.abs(target - progress.current) < 0.005;
      if (done) progress.current = target;

      const p = progress.current;
      root.style.setProperty('--beam-strength', String(REST.strength + (BOOST.strength - REST.strength) * p));

      for (const animation of root.getAnimations({ subtree: true })) {
        // only the beam's own animations, not ones inside your card
        if (animation instanceof CSSAnimation && animation.animationName.includes(id)) {
          animation.updatePlaybackRate(REST.speed + (BOOST.speed - REST.speed) * p);
        }
      }
      if (!done) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [boosted, active, reducedMotion]);

  return (
    <BorderBeam
      size="md"
      colorVariant="colorful"
      theme="auto"
      brightness={BRIGHTNESS}
      duration={DURATION_S}
      {...props}
      ref={ref}
      strength={REST.strength}
      active={active && !reducedMotion}
      onPointerEnter={(event) => {
        setHovered(true);
        onPointerEnter?.(event);
      }}
      onPointerLeave={(event) => {
        setHovered(false);
        onPointerLeave?.(event);
      }}
      onFocus={(event) => {
        setFocused(true);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
        onBlur?.(event);
      }}
    />
  );
};
