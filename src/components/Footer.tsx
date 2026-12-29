import { CSSProperties, FC, useRef } from 'react';
import { company, nav } from '../content';
import { useInView } from '../lib/motion';
import { LogoKey } from './ui';
import './Footer.css';

const WORD = ['E', 's', 'c', 'o', 'd', 'e'];

export const Footer: FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, '0px 0px -20% 0px');

  return (
    <footer className="footer on-ink">
      <div className="shell">
        <div className="footer__top">
          <div className="footer__brand">
            <LogoKey size={44} />
            <p>
              {company.name}
              <br />
              <span className="footer__muted">{company.tagline}</span>
            </p>
          </div>
          <nav aria-label="Footer">
            <ul className="footer__nav">
              {nav.map((n) => (
                <li key={n.id}>
                  <a href={`#${n.id}`}>{n.label}</a>
                </li>
              ))}
              <li>
                <a href="#top">Back to top ↑</a>
              </li>
            </ul>
          </nav>
          <div className="footer__contact">
            <a href={`mailto:${company.email}`}>{company.email}</a>
            <a href={company.phoneHref}>{company.phone}</a>
            <span className="footer__muted">
              {company.street}, {company.city} {company.zip}
            </span>
          </div>
        </div>

        <div ref={ref} className={`footer__word ${inView ? 'is-in' : ''}`} aria-hidden="true">
          {WORD.map((l, i) => (
            <span key={i} className={`footer__cap ${i < 3 ? 'is-esc' : ''}`} style={{ '--i': i } as CSSProperties}>
              {l}
            </span>
          ))}
        </div>

        <div className="footer__bottom">
          <p>© {new Date().getFullYear()} {company.name}</p>
          <p className="footer__muted">
            Press <kbd className="kbd kbd--accent">esc</kbd> anytime. We'll still be here.
          </p>
        </div>
      </div>
    </footer>
  );
};
