import { CSSProperties, FC, useEffect, useRef, useState } from 'react';
import { quotes } from '../content';
import { Eyebrow } from '../components/ui';
import { useInView, useReducedMotion } from '../lib/motion';
import './Quotes.css';

const SECONDS = 7;

export const Quotes: FC = () => {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [pressed, setPressed] = useState<'prev' | 'next' | null>(null);
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref);
  const q = quotes[i];
  const go = (d: number) => setI((v) => (v + d + quotes.length) % quotes.length);

  // arrow keys while the section is focused-within
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      go(1);
      setPressed('next');
    } else if (e.key === 'ArrowLeft') {
      go(-1);
      setPressed('prev');
    }
  };

  useEffect(() => {
    if (!pressed) return;
    const t = window.setTimeout(() => setPressed(null), 140);
    return () => window.clearTimeout(t);
  }, [pressed, i]);

  const auto = !reduced && !paused && inView;
  const themes = quotes.map((x) => x.theme).filter(Boolean);

  return (
    <section
      ref={ref}
      id="motto"
      className="quotes on-ink"
      aria-roledescription="carousel"
      aria-label="Quotes on software quality"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={onKeyDown}
    >
      <div className="quotes__marquee" aria-hidden="true">
        <div className="quotes__track">
          {[0, 1].map((n) => (
            <span key={n}>
              {themes.map((t) => (
                <span key={t} className="quotes__theme-word">
                  {t} <i>✳</i>
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      <div className="shell quotes__inner">
        <div className="quotes__head">
          <Eyebrow>Words we work by</Eyebrow>
          <p className="quotes__count mono" aria-hidden="true">
            <span className="accent">{String(i + 1).padStart(2, '0')}</span> / {String(quotes.length).padStart(2, '0')}
          </p>
        </div>

        <figure className="quotes__figure" aria-live={auto ? 'off' : 'polite'}>
          <span className="quotes__mark" aria-hidden="true">
            “
          </span>
          <blockquote className="quotes__text" key={i}>
            {q.text.split(' ').map((w, n) => (
              <span key={n} className="quotes__w" style={{ '--n': n } as CSSProperties}>
                {w}{' '}
              </span>
            ))}
          </blockquote>
          <figcaption className="quotes__cap" key={`c${i}`}>
            <span className="quotes__author">— {q.author}</span>
            {q.theme && <span className="quotes__theme">{q.theme}</span>}
          </figcaption>
        </figure>

        <div className="quotes__controls">
          <div className="quotes__bars" role="tablist" aria-label="Choose a quote">
            {quotes.map((x, n) => (
              <button
                key={n}
                role="tab"
                aria-selected={n === i}
                aria-label={`Quote ${n + 1}: ${x.author}`}
                className={`quotes__bar ${n < i ? 'is-done' : ''} ${n === i ? 'is-active' : ''}`}
                onClick={() => setI(n)}
              >
                <span
                  className="quotes__fill"
                  style={
                    {
                      animationDuration: `${SECONDS}s`,
                      animationPlayState: auto ? 'running' : 'paused',
                    } as CSSProperties
                  }
                  onAnimationEnd={n === i && !reduced ? () => go(1) : undefined}
                />
              </button>
            ))}
          </div>
          <div className="quotes__keys">
            <button className={`kc kc--ink quotes__key ${pressed === 'prev' ? 'is-down' : ''}`} onClick={() => go(-1)}>
              <span aria-hidden="true">←</span>
              <span className="sr-only">Previous quote</span>
            </button>
            <button className={`kc kc--ink quotes__key ${pressed === 'next' ? 'is-down' : ''}`} onClick={() => go(1)}>
              <span aria-hidden="true">→</span>
              <span className="sr-only">Next quote</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
