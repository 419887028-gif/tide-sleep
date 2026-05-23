import type { CSSProperties } from 'react';

type Phase = 'day' | 'approach' | 'winddown' | 'sleep';

const phaseOpacity: Record<Phase, number> = {
  day: 0.85,
  approach: 0.92,
  winddown: 0.97,
  sleep: 1,
};

export function TideBackground({ phase }: { phase: Phase }) {
  const style = {
    '--phase-opacity': phaseOpacity[phase],
  } as CSSProperties;

  return (
    <div className="tide-bg" style={style} aria-hidden>
      <div className="tide-layer tide-sky" />
      <div className="tide-layer tide-horizon" />
      <div className="tide-layer tide-water" />
      <div className="tide-mist" />
      <style>{`
        .tide-bg {
          position: fixed;
          inset: 0;
          z-index: -1;
          overflow: hidden;
          opacity: var(--phase-opacity);
          transition: opacity 1.2s ease;
        }
        .tide-layer {
          position: absolute;
          inset: 0;
        }
        .tide-sky {
          background: linear-gradient(
            175deg,
            #0a1020 0%,
            #152238 28%,
            #2a3f5c 52%,
            #4a6280 72%,
            #6b8498 88%,
            #8fa4b0 100%
          );
        }
        .tide-horizon {
          background: linear-gradient(
            0deg,
            transparent 0%,
            transparent 42%,
            rgba(232, 196, 168, 0.12) 58%,
            rgba(200, 223, 245, 0.18) 72%,
            transparent 100%
          );
          animation: horizon-breathe 12s ease-in-out infinite;
        }
        .tide-water {
          top: 55%;
          background: linear-gradient(
            180deg,
            rgba(30, 55, 80, 0.4) 0%,
            #1a3048 35%,
            #122638 100%
          );
          mask-image: linear-gradient(180deg, transparent 0%, black 18%);
        }
        .tide-mist {
          position: absolute;
          inset: 0;
          background: radial-gradient(
            ellipse 80% 40% at 50% 75%,
            rgba(200, 223, 245, 0.08) 0%,
            transparent 70%
          );
          animation: mist-drift 20s ease-in-out infinite alternate;
        }
        @keyframes horizon-breathe {
          0%, 100% { opacity: 0.7; }
          50% { opacity: 1; }
        }
        @keyframes mist-drift {
          0% { transform: translateX(-2%) translateY(0); }
          100% { transform: translateX(2%) translateY(-1%); }
        }
      `}</style>
    </div>
  );
}
