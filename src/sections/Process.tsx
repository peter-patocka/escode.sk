import { CSSProperties, FC, useRef } from 'react';
import { process } from '../content';
import { Eyebrow } from '../components/ui';
import { useStickyProgress } from '../lib/motion';
import './Process.css';

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));

const TESTS = [
  { label: 'end-to-end', kind: 'manual + automated' },
  { label: 'API integration', kind: 'automated' },
  { label: 'performance', kind: 'automated' },
  { label: 'security', kind: 'manual + automated' },
];

/** Analyze: a specification being read; lines light up as the scan passes. */
const AnalyzeArt: FC<{ t: number }> = ({ t }) => (
  <svg viewBox="0 0 420 320" className="pv-svg">
    <rect x="70" y="24" width="280" height="272" rx="18" className="pv-paper" />
    <text x="96" y="62" className="pv-mono">specification.md</text>
    {Array.from({ length: 8 }).map((_, n) => {
      const lit = t * 9 > n + 0.5;
      const w = [210, 170, 196, 120, 204, 150, 186, 132][n];
      return (
        <g key={n}>
          <rect x="96" y={86 + n * 24} width={w} height="9" rx="4.5" className={`pv-line ${lit ? 'is-lit' : ''}`} />
          {lit && (n === 2 || n === 5) && <circle cx={96 + w + 16} cy={90.5 + n * 24} r="6" className="pv-flag" />}
        </g>
      );
    })}
    <rect x="80" y={70 + t * 200} width="260" height="26" rx="8" className="pv-scan" />
    {/* a "real user" cursor wandering over the spec */}
    <g transform={`translate(${250 + Math.sin(t * 7) * 60} ${110 + t * 150})`} className="pv-cursor">
      <path d="M0 0l0 22 6-6 5 11 5-2-5-11 8 0z" />
    </g>
  </svg>
);

/** Test: four suites filling up; manual + automated. */
const TestArt: FC<{ t: number }> = ({ t }) => (
  <div className="pv-tests">
    {TESTS.map((x, n) => {
      const v = seg(t, n * 0.14, 0.5 + n * 0.14);
      return (
        <div className="pv-test" key={x.label} style={{ '--v': v } as CSSProperties}>
          <div className="pv-test__row">
            <span className="pv-test__label">{x.label}</span>
            <span className="pv-test__kind mono">{x.kind}</span>
            <span className="pv-test__pct mono">{Math.round(v * 100)}%</span>
          </div>
          <div className="pv-test__bar">
            <span />
          </div>
        </div>
      );
    })}
  </div>
);

/** Report: a summary sheet and the loop back into revised plans. */
const ReportArt: FC<{ t: number }> = ({ t }) => {
  const bars = [0.62, 0.8, 0.48, 0.92, 0.7];
  return (
    <svg viewBox="0 0 420 320" className="pv-svg">
      <rect x="40" y="30" width="230" height="260" rx="18" className="pv-paper" />
      <text x="64" y="68" className="pv-mono">test-report</text>
      {bars.map((b, n) => {
        const h = 120 * b * seg(t, n * 0.08, 0.45 + n * 0.08);
        return <rect key={n} x={68 + n * 38} y={232 - h} width="24" height={h} rx="5" className={n === 3 ? 'pv-bar o' : 'pv-bar'} />;
      })}
      <path d="M62 236h186" className="pv-axis" />
      <rect x="64" y="252" width="120" height="8" rx="4" className="pv-line is-lit" />
      {/* revise → update loop */}
      <g transform="translate(340 160)">
        <circle r="54" className="pv-loop-track" />
        <circle
          r="54"
          className="pv-loop"
          pathLength={1}
          style={{ strokeDashoffset: 1 - seg(t, 0.3, 1) } as CSSProperties}
          transform="rotate(-90)"
        />
        <text y="-4" textAnchor="middle" className="pv-mono pv-loop-txt">revise</text>
        <text y="14" textAnchor="middle" className="pv-mono pv-loop-txt">plans</text>
      </g>
    </svg>
  );
};

export const Process: FC = () => {
  const ref = useRef<HTMLElement>(null);
  const p = useStickyProgress(ref);
  const stage = p < 0.34 ? 0 : p < 0.68 ? 1 : 2;
  const local = clamp01((p - [0, 0.34, 0.68][stage]) / 0.32);

  const jump = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const span = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + span * ([0.05, 0.42, 0.78][i]), behavior: 'smooth' });
  };

  return (
    <section ref={ref} className="process" id="process" aria-labelledby="process-title">
      <div className="process__sticky">
        <div className="shell process__inner">
          <div className="process__copy">
            <Eyebrow>How we test</Eyebrow>
            <h2 className="h2 process__title" id="process-title">
              Analyze. Test. <span className="accent">Report.</span>
            </h2>

            <div className="process__keys" role="group" aria-label="Process steps">
              {process.map((s, i) => (
                <button
                  key={s.n}
                  className={`kc process__key ${i === stage ? 'kc--accent is-down' : i < stage ? 'kc--ink' : ''}`}
                  onClick={() => jump(i)}
                  aria-current={i === stage ? 'step' : undefined}
                >
                  <span className="mono process__key-n">{s.n}</span>
                  <span>{s.title}</span>
                </button>
              ))}
            </div>

            <div className="process__steps" aria-hidden="true">
              {process.map((s, i) => (
                <div key={s.n} className={`process__step ${i === stage ? 'is-active' : ''}`}>
                  <p className="process__big mono" aria-hidden="true">
                    {s.n}
                  </p>
                  <h3 className="h3">{s.title}</h3>
                  <p className="process__text">{s.text}</p>
                </div>
              ))}
            </div>
            {/* full text for assistive tech and no-JS */}
            <ol className="sr-only">
              {process.map((s) => (
                <li key={s.n}>
                  {s.title}: {s.text}
                </li>
              ))}
            </ol>
          </div>

          <div className="process__visual on-ink" aria-hidden="true">
            <div className="process__rail">
              <span style={{ transform: `scaleX(${p})` }} />
            </div>
            <div className={`process__stage ${stage === 0 ? 'is-active' : ''}`}>
              <AnalyzeArt t={stage === 0 ? local : stage > 0 ? 1 : 0} />
            </div>
            <div className={`process__stage ${stage === 1 ? 'is-active' : ''}`}>
              <TestArt t={stage === 1 ? local : stage > 1 ? 1 : 0} />
            </div>
            <div className={`process__stage ${stage === 2 ? 'is-active' : ''}`}>
              <ReportArt t={stage === 2 ? local : 0} />
            </div>
            <p className="process__status mono">
              <span className="process__led" /> step {stage + 1} of 3 · {process[stage].title.toLowerCase()}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
