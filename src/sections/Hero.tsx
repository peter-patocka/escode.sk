import { FC, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { company, whyUs } from '../content';
import { Eyebrow, KeyLink, SplitText } from '../components/ui';
import { canHover, isTypingTarget, prefersReducedMotion } from '../lib/motion';
import './Hero.css';

const KeyboardCanvas = lazy(() =>
  import('../components/hero/KeyboardCanvas').then((m) => ({ default: m.KeyboardCanvas }))
);

/** Caption strip under the keyboard: types out whatever key was pressed last. */
function useTyped(text: string): string {
  const [out, setOut] = useState(text);
  useEffect(() => {
    if (prefersReducedMotion()) {
      setOut(text);
      return;
    }
    let i = 0;
    setOut('');
    const id = window.setInterval(() => {
      i++;
      setOut(text.slice(0, i));
      if (i >= text.length) window.clearInterval(id);
    }, 22);
    return () => window.clearInterval(id);
  }, [text]);
  return out;
}

export const Hero: FC = () => {
  const [caption, setCaption] = useState('Press a key.');
  const [pressed, setPressed] = useState<string | null>(null);
  const [fine, setFine] = useState(false);
  const typed = useTyped(caption);
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => setFine(canHover()), []);

  // Mirror the visitor's E / S / C presses on the hint keycaps.
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (isTypingTarget(e.target)) return;
      const k = e.key.toLowerCase();
      if (k === 'e' || k === 's' || k === 'c') setPressed(k);
    };
    const up = () => setPressed(null);
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  const onCaption = useCallback((c: string) => setCaption(c), []);

  // cursor light
  const onMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--lx', `${((e.clientX - r.left) / r.width) * 100}%`);
    e.currentTarget.style.setProperty('--ly', `${((e.clientY - r.top) / r.height) * 100}%`);
  };

  return (
    <section className="hero" id="top" ref={heroRef} onPointerMove={onMove} aria-labelledby="hero-title">
      <div className="hero__bg" aria-hidden="true">
        <div className="hero__grid dot-grid" />
        <div className="hero__glow hero__glow--a" />
        <div className="hero__glow hero__glow--b" />
        <div className="hero__light" />
      </div>

      <div className="hero__inner shell">
        <div className="hero__copy">
          <Eyebrow className="hero__eyebrow">
            {company.name} · {company.city}
          </Eyebrow>
          <SplitText
            as="h1"
            id="hero-title"
            className="display hero__title"
            text="Software development, *testing* and consulting services."
            delay={120}
          />
          <p className="lead hero__lead" data-reveal style={{ '--d': 520 } as React.CSSProperties}>
            {whyUs.intro}
          </p>
          <div className="hero__ctas" data-reveal style={{ '--d': 680 } as React.CSSProperties}>
            <KeyLink href="#contact" size="lg">
              Contact us
            </KeyLink>
            <a className="link-ghost" href="#services">
              Explore services <span aria-hidden="true">↓</span>
            </a>
          </div>
        </div>

        <div className="hero__kb" data-reveal="scale" style={{ '--d': 300 } as React.CSSProperties}>
          <div className="hero__kb-stage">
            <Suspense fallback={<div className="hero-kb__canvas hero-kb__placeholder" />}>
              <KeyboardCanvas onCaption={onCaption} />
            </Suspense>
          </div>
          <div className="hero__caption" aria-hidden="true">
            <span className="hero__prompt">›</span>
            <span className="hero__typed">{typed}</span>
            <span className="hero__caret" />
          </div>
          <p className="hero__hint">
            {fine ? (
              <>
                Try your keyboard:{' '}
                <kbd className={`kbd ${pressed === 'e' ? 'is-down' : ''}`}>E</kbd>{' '}
                <kbd className={`kbd ${pressed === 's' ? 'is-down' : ''}`}>S</kbd>{' '}
                <kbd className={`kbd ${pressed === 'c' ? 'is-down' : ''}`}>C</kbd>
                <span className="hero__hint-sep">or click a key</span>
              </>
            ) : (
              <>Tap a key to see what it stands for.</>
            )}
          </p>
        </div>
      </div>

      <a className="hero__scroll" href="#motto" aria-label="Scroll to the next section">
        <span className="kbd">↓</span>
      </a>
    </section>
  );
};
