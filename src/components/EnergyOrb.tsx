export function EnergyOrb({ energy }: { energy: number }) {
  const level = Math.max(8, energy);
  const glow = 0.25 + (level / 100) * 0.45;

  return (
    <div className="energy-orb-wrap">
      <div
        className="energy-orb"
        style={{
          ['--level' as string]: `${level}%`,
          ['--glow' as string]: String(glow),
        }}
      >
        <div className="energy-orb-fill" />
        <div className="energy-orb-surface" />
      </div>
      <span className="energy-value">{energy}</span>
      <style>{`
        .energy-orb-wrap {
          position: relative;
          width: 140px;
          height: 140px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .energy-orb {
          position: absolute;
          inset: 0;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(200, 223, 245, 0.15);
          overflow: hidden;
          box-shadow:
            0 0 60px rgba(126, 184, 212, calc(var(--glow) * 0.35)),
            inset 0 0 40px rgba(200, 223, 245, 0.06);
        }
        .energy-orb-fill {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          height: var(--level);
          background: linear-gradient(
            0deg,
            rgba(62, 110, 140, 0.9) 0%,
            rgba(126, 184, 212, 0.55) 55%,
            rgba(200, 223, 245, 0.35) 100%
          );
          transition: height 1s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .energy-orb-surface {
          position: absolute;
          bottom: var(--level);
          left: -10%;
          right: -10%;
          height: 12px;
          margin-bottom: -6px;
          border-radius: 50%;
          background: rgba(200, 223, 245, 0.25);
          filter: blur(2px);
          animation: tide-surface 4s ease-in-out infinite;
        }
        .energy-value {
          position: relative;
          z-index: 1;
          font-family: var(--font-serif);
          font-size: 1.75rem;
          font-weight: 500;
          color: rgba(248, 244, 238, 0.9);
          text-shadow: 0 2px 20px rgba(0, 0, 0, 0.4);
        }
        @keyframes tide-surface {
          0%, 100% { transform: scaleX(1) translateY(0); }
          50% { transform: scaleX(1.04) translateY(-2px); }
        }
      `}</style>
    </div>
  );
}
