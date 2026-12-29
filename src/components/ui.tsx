import { CSSProperties, FC, Fragment, ReactNode, createElement, useId } from 'react';
import { magnetic } from '../lib/motion';

/**
 * Headline whose words rise out of a mask when scrolled into view.
 * Wrap a word in *asterisks* to colour it with the accent.
 * Screen readers get the plain sentence once.
 */
export const SplitText: FC<{
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'p';
  className?: string;
  delay?: number;
  id?: string;
}> = ({ text, as = 'h2', className = '', delay = 0, id }) => {
  const plain = text.replace(/\*/g, '');
  const words = text.split(' ');
  return createElement(
    as,
    { className: `split ${className}`, style: { '--d': delay } as CSSProperties, id },
    <>
      <span className="sr-only">{plain}</span>
      <span aria-hidden="true">
        {words.map((w, i) => {
          const accent = w.startsWith('*');
          const clean = w.replace(/\*/g, '');
          return (
            <Fragment key={i}>
              <span className="split__w">
                <span className={`split__i${accent ? ' accent' : ''}`} style={{ '--i': i } as CSSProperties}>
                  {clean}
                </span>
              </span>
              {i < words.length - 1 ? ' ' : ''}
            </Fragment>
          );
        })}
      </span>
    </>
  );
};

type Variant = 'accent' | 'ink' | 'paper';

/** A link that looks and travels like a keycap. */
export const KeyLink: FC<{
  href: string;
  children: ReactNode;
  variant?: Variant;
  keyGlyph?: string;
  size?: 'md' | 'lg';
  className?: string;
  srSuffix?: string;
}> = ({ href, children, variant = 'accent', keyGlyph = '↵', size = 'md', className = '', srSuffix }) => (
  <a
    href={href}
    className={`kc btn ${size === 'lg' ? 'btn--lg' : ''} ${variant === 'paper' ? '' : `kc--${variant}`} ${className}`}
    {...magnetic(0.18)}
  >
    <span>{children}</span>
    {srSuffix && <span className="sr-only">{srSuffix}</span>}
    <span className="btn__key" aria-hidden="true">
      {keyGlyph}
    </span>
  </a>
);

export const Eyebrow: FC<{ children: ReactNode; className?: string }> = ({ children, className = '' }) => (
  <p className={`eyebrow ${className}`}>
    <span className="dot" aria-hidden="true" />
    {children}
  </p>
);

/** The Escode "Esc" keycap mark (vector version of docs/brand/escode-logo.png; same drawing as favicon.svg). */
export const LogoKey: FC<{ size?: number; className?: string }> = ({ size = 36, className = '' }) => {
  const id = useId().replace(/:/g, '');
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <defs>
        <filter id={`g${id}`} x="-30%" y="-60%" width="160%" height="220%">
          <feGaussianBlur stdDeviation="1.6" />
        </filter>
        <linearGradient id={`f${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#14223F" />
          <stop offset="1" stopColor="#0B1428" />
        </linearGradient>
      </defs>
      <path d="M10 15h44c2.4 0 4.3 1.6 4.8 3.9L62 54c.6 3.3-1.9 6-5.2 6H7.2C3.9 60 1.4 57.3 2 54l3.2-35.1C5.7 16.6 7.6 15 10 15z" fill="#04112B" />
      <rect x="6" y="42" width="52" height="10" rx="7" fill="#00BEFC" filter={`url(#g${id})`} opacity=".9" />
      <rect x="6" y="43" width="52" height="7.5" rx="6" fill="#0AA8FF" />
      <rect x="6" y="4" width="52" height="44" rx="10" fill={`url(#f${id})`} stroke="#445470" strokeWidth="1.6" />
      <path d="M42 10.5l-3.4 3.6 3.4 3.6M47.4 9.6l-2.6 9.2M50.2 10.5l3.4 3.6-3.4 3.6" fill="none" stroke="#0090FC" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M23.2 23.1h-8.6v16.8h8.6M14.6 31.4h7.6" fill="none" stroke="#fff" strokeWidth="4.2" />
      <path d="M35.3 29.6c-1-1.3-2.6-2-4.4-2-2.4 0-4 1.2-4 3 0 4.3 8.6 2.3 8.6 6.6 0 1.9-1.7 3.2-4.3 3.2-1.9 0-3.6-.7-4.8-2.1M50.4 30.1A6.2 6.2 0 1 0 50.4 37.3" fill="none" stroke="#fff" strokeWidth="3.9" />
    </svg>
  );
};
