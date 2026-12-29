import { CSSProperties, FC, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { nav } from '../content';
import { LogoKey } from './ui';
import './Nav.css';

const SPY_IDS = ['top', 'motto', ...nav.map((n) => n.id), 'users'];

export const Nav: FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string>('top');
  const [open, setOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [dark, setDark] = useState(false);
  const listRef = useRef<HTMLUListElement>(null);
  const [ind, setInd] = useState<{ x: number; w: number; on: boolean }>({ x: 0, w: 0, on: false });
  const menuBtn = useRef<HTMLButtonElement>(null);

  // scrolled state + reading progress
  useEffect(() => {
    let raf = 0;
    const on = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY;
        setScrolled(y > 24);
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setProgress(max > 0 ? y / max : 0);
      });
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  // switch to the dark bar while it floats over an ink section
  useEffect(() => {
    const inks = Array.from(document.querySelectorAll<HTMLElement>('main > section.on-ink, footer.on-ink'));
    const under = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => (e.isIntersecting ? under.add(e.target) : under.delete(e.target)));
        setDark(under.size > 0);
      },
      { rootMargin: '-40px 0px -92% 0px' }
    );
    inks.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // scrollspy
  useEffect(() => {
    const els = SPY_IDS.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // sliding indicator under the active link
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const a = list.querySelector<HTMLAnchorElement>(`a[data-id="${active}"]`);
    if (!a) {
      setInd((s) => ({ ...s, on: false }));
      return;
    }
    setInd({ x: a.offsetLeft, w: a.offsetWidth, on: true });
  }, [active, scrolled]);

  // mobile menu: lock scroll, Esc closes (fitting, for a company called Escode)
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        menuBtn.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className={`nav ${scrolled ? 'is-scrolled' : ''} ${open ? 'is-open' : ''} ${dark && !open ? 'is-dark' : ''}`}>
        <div className="nav__bar">
          <a className="nav__brand" href="#top" aria-label="Escode — back to top" onClick={() => setOpen(false)}>
            <LogoKey size={34} className="nav__logo" />
            <span className="nav__word">Escode</span>
          </a>

          <nav className="nav__links" aria-label="Main">
            <div className="nav__track">
            <ul ref={listRef}>
              {nav.map((n) => (
                <li key={n.id}>
                  <a href={`#${n.id}`} data-id={n.id} aria-current={active === n.id ? 'true' : undefined}>
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
              <span
                className={`nav__indicator ${ind.on ? 'is-on' : ''}`}
                style={{ '--x': `${ind.x}px`, '--w': `${ind.w}px` } as CSSProperties}
                aria-hidden="true"
              />
            </div>
          </nav>

          <a className="kc kc--accent nav__cta" href="#contact">
            Contact us
          </a>

          <button
            ref={menuBtn}
            className="kc nav__menu-btn"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
          >
            <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
            <span className="nav__burger" aria-hidden="true">
              <span />
              <span />
            </span>
          </button>
        </div>
        <div className="nav__progress" style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />
      </header>

      <div id="mobile-menu" className={`mmenu ${open ? 'is-open' : ''}`} hidden={!open}>
        <nav aria-label="Mobile">
          <ul className="mmenu__list">
            {nav.map((n, i) => (
              <li key={n.id} style={{ '--i': i } as CSSProperties}>
                <a className="kc mmenu__key" href={`#${n.id}`} onClick={() => setOpen(false)}>
                  <span className="mmenu__fn" aria-hidden="true">
                    F{i + 1}
                  </span>
                  <span>{n.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <p className="mmenu__esc">
          <kbd className="kbd kbd--accent">esc</kbd> to close
        </p>
      </div>
    </>
  );
};
