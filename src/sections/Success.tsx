import { CSSProperties, FC, useLayoutEffect, useRef, useState } from 'react';
import { success } from '../content';
import { Eyebrow } from '../components/ui';
import { useReducedMotion, useThroughProgress } from '../lib/motion';
import './Success.css';

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Cursor routes through the same app mock-up, one per kind of user. */
const ROUTES: Record<string, { d: string; dur: number; hits: [number, number][] }> = {
  // knows the code: goes straight down the happy path
  programmer: {
    d: 'M300 40 C 250 90, 160 150, 150 182 L 150 214 L 236 246',
    dur: 3.2,
    hits: [
      [150, 182],
      [150, 214],
      [236, 246],
    ],
  },
  // full knowledge: visits every element in turn
  tester: {
    d: 'M300 40 L 74 46 L 190 46 L 262 46 L 262 96 L 120 120 L 150 182 L 150 214 L 236 246 L 90 246',
    dur: 6,
    hits: [
      [74, 46],
      [190, 46],
      [262, 46],
      [262, 96],
      [120, 120],
      [150, 182],
      [150, 214],
      [236, 246],
      [90, 246],
    ],
  },
  // found it by accident: wanders, hesitates, clicks the unexpected
  customer: {
    d: 'M300 40 C 200 30, 330 150, 250 140 S 60 90, 74 46 C 90 120, 300 200, 200 190 S 100 250, 236 246',
    dur: 6.5,
    hits: [
      [74, 46],
      [200, 190],
      [236, 246],
    ],
  },
};

const AppMock: FC<{ persona: string; reduced: boolean }> = ({ persona, reduced }) => {
  const r = ROUTES[persona];
  const pathRef = useRef<SVGPathElement>(null);
  // fraction of the route at which the cursor reaches each hit (measured on the real path)
  const [fr, setFr] = useState<number[]>(() => r.hits.map((_, n) => (n + 1) / r.hits.length));
  useLayoutEffect(() => {
    const el = pathRef.current;
    if (!el || !el.getTotalLength) return;
    const L = el.getTotalLength();
    const N = 240;
    const pts = Array.from({ length: N + 1 }, (_, i) => el.getPointAtLength((i / N) * L));
    setFr(
      r.hits.map(([x, y]) => {
        let best = 0;
        let bd = Infinity;
        pts.forEach((p, i) => {
          const d = (p.x - x) ** 2 + (p.y - y) ** 2;
          if (d < bd - 0.5) {
            bd = d;
            best = i;
          }
        });
        return best / N;
      })
    );
  }, [r]);
  return (
    <svg viewBox="0 0 340 280" className="sx-app">
      <rect x="8" y="8" width="324" height="264" rx="16" className="sx-win" />
      <rect x="8" y="8" width="324" height="22" rx="11" className="sx-bar" />
      <circle cx="24" cy="19" r="3.5" className="sx-dot o" />
      <circle cx="36" cy="19" r="3.5" className="sx-dot" />
      <circle cx="48" cy="19" r="3.5" className="sx-dot" />
      {/* app header */}
      <rect x="56" y="38" width="36" height="16" rx="5" className="sx-el" />
      <rect x="172" y="40" width="36" height="12" rx="4" className="sx-el soft" />
      <rect x="244" y="40" width="36" height="12" rx="4" className="sx-el soft" />
      {/* hero */}
      <rect x="40" y="70" width="170" height="14" rx="5" className="sx-el" />
      <rect x="40" y="92" width="120" height="9" rx="4" className="sx-el soft" />
      <rect x="40" y="110" width="160" height="22" rx="7" className="sx-el soft" />
      <rect x="226" y="70" width="74" height="62" rx="10" className="sx-el soft" />
      {/* form */}
      <rect x="40" y="172" width="220" height="20" rx="6" className="sx-input" />
      <rect x="40" y="204" width="220" height="20" rx="6" className="sx-input" />
      <rect x="196" y="236" width="80" height="22" rx="7" className="sx-btn" />
      <rect x="54" y="241" width="72" height="10" rx="5" className="sx-el soft" />

      <g key={persona}>
        <path ref={pathRef} d={r.d} className={`sx-route ${reduced ? 'is-static' : ''}`} pathLength={1} style={{ '--dur': `${r.dur}s` } as CSSProperties} />
        {r.hits.map(([x, y], n) => (
          <circle
            key={n}
            cx={x}
            cy={y}
            r="9"
            className="sx-hit"
            style={{ '--t': `${(fr[n] ?? 1) * r.dur * 0.92}s`, '--dur': `${r.dur}s` } as CSSProperties}
          />
        ))}
        <g className="sx-cursor">
          <path d="M0 0v18l5-5 4 9 4-2-4-9h7z" />
          {!reduced && <animateMotion dur={`${r.dur}s`} repeatCount="indefinite" path={r.d} keyPoints="0;1;1" keyTimes="0;0.92;1" calcMode="linear" />}
        </g>
      </g>
    </svg>
  );
};

export const Success: FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const p = useThroughProgress(ref);
  const [persona, setPersona] = useState(success.personas[0].id);
  const reduced = useReducedMotion();
  const current = success.personas.find((x) => x.id === persona)!;

  // equation pieces drop in one after another as the block scrolls into view
  const piece = (i: number) => (reduced ? 1 : clamp01((p - 0.08 - i * 0.07) / 0.14));
  const done = reduced || p > 0.5;

  const parts: { label: string; cls: string }[] = [
    { label: success.terms[0], cls: 'kc--ink' },
    { label: '+', cls: 'sx-op' },
    { label: success.terms[1], cls: 'kc--ink' },
    { label: '=', cls: 'sx-op' },
  ];

  return (
    <section className="section success" id="users" aria-labelledby="success-title">
      <div className="shell">
        <div className="sx-eq-wrap" ref={ref}>
          <h2 className="sr-only" id="success-title">
            {success.terms[0]} + {success.terms[1]} = {success.result}
          </h2>
          <div className="sx-eq" aria-hidden="true">
            {parts.map((x, i) => (
              <span
                key={i}
                className={`kc sx-piece ${x.cls}`}
                style={{ '--k': piece(i) } as CSSProperties}
              >
                {x.label}
              </span>
            ))}
            <span className={`kc kc--accent sx-piece sx-result ${done ? 'is-down' : ''}`} style={{ '--k': piece(4) } as CSSProperties}>
              {success.result}
            </span>
          </div>
        </div>

        <div className="sx-body">
          <div className="sx-copy">
            <Eyebrow>Out-sourced testing</Eyebrow>
            <p className="sx-text" data-reveal>
              {success.text}
            </p>
            <div className="sx-personas" role="radiogroup" aria-label="Whose view to show">
              {success.personas.map((x) => (
                <button
                  key={x.id}
                  role="radio"
                  aria-checked={x.id === persona}
                  className={`kc sx-persona ${x.id === persona ? 'kc--accent is-down' : ''}`}
                  onClick={() => setPersona(x.id)}
                >
                  {x.label}
                </button>
              ))}
            </div>
            <p className="sx-note" aria-live="polite">
              <span className="mono accent">›</span> {current.note}
            </p>
          </div>
          <div className="sx-demo" data-reveal="scale" aria-hidden="true">
            <AppMock persona={persona} reduced={reduced} />
            <p className="sx-demo-cap mono">same application · {current.label.replace('The ', '').toLowerCase()}'s route</p>
          </div>
        </div>
      </div>
    </section>
  );
};
