import { FC, useRef, useState } from 'react';
import { services, whyUs } from '../content';
import { Eyebrow, SplitText } from '../components/ui';
import { ServiceArt } from '../components/ServiceArt';
import { spotlight } from '../lib/motion';
import './Services.css';

export const Services: FC = () => {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const s = services[active];

  const onKey = (e: React.KeyboardEvent, i: number) => {
    let n = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % services.length;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + services.length) % services.length;
    if (e.key === 'Home') n = 0;
    if (e.key === 'End') n = services.length - 1;
    if (n >= 0) {
      e.preventDefault();
      setActive(n);
      tabs.current[n]?.focus();
    }
  };

  return (
    <section className="section services" id="services" aria-labelledby="services-title">
      <div className="shell">
        <div className="section-head services__head">
          <Eyebrow>{whyUs.title}</Eyebrow>
          <SplitText id="services-title" className="h2 services__title" text="Four ways we *help* your team." />
          <p className="lead" data-reveal style={{ '--d': 200 } as React.CSSProperties}>
            {whyUs.intro}
          </p>
        </div>

        <p className="services__hint" aria-hidden="true">
          Hover a key, or use <kbd className="kbd">←</kbd> <kbd className="kbd">→</kbd>
        </p>
        <div className="services__deck" data-reveal="scale">
          <div className="services__fnrow" role="tablist" aria-label="Services">
            {services.map((sv, i) => (
              <button
                key={sv.id}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                role="tab"
                id={`svc-tab-${sv.id}`}
                aria-selected={i === active}
                aria-controls="svc-panel"
                tabIndex={i === active ? 0 : -1}
                className={`kc services__fn ${i === active ? 'kc--accent is-down' : ''}`}
                onClick={() => setActive(i)}
                onKeyDown={(e) => onKey(e, i)}
                onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(i)}
              >
                <span className="services__fnkey mono" aria-hidden="true">
                  {sv.key}
                </span>
                <span className="services__fnlabel">{sv.title}</span>
              </button>
            ))}
          </div>

          <div
            className="services__screen on-ink"
            id="svc-panel"
            role="tabpanel"
            aria-labelledby={`svc-tab-${s.id}`}
            onPointerMove={spotlight}
          >
            <div className="services__screen-glare" aria-hidden="true" />
            <div className="services__panel" key={s.id}>
              <div className="services__text">
                <p className="services__num mono" aria-hidden="true">
                  {String(active + 1).padStart(2, '0')} — {String(services.length).padStart(2, '0')}
                </p>
                <h3 className="services__name">{s.title}</h3>
                <p className="services__desc">{s.text}</p>
                <ul className="services__tags" aria-label="Focus areas">
                  {s.tags.map((t, n) => (
                    <li key={t} style={{ '--n': n } as React.CSSProperties}>
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="services__art" aria-hidden="true">
                <ServiceArt id={s.id} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
