import { CSSProperties, FC } from 'react';
import { ServiceId } from '../content';

/** Animated, decorative SVG illustration for each service. All motion is CSS (see Services.css). */

const Testing: FC = () => (
  <svg viewBox="0 0 360 260" className="art art--testing">
    <rect x="40" y="22" width="280" height="216" rx="16" className="art-panel" />
    <rect x="40" y="22" width="280" height="36" rx="16" className="art-panel-head" />
    <circle cx="62" cy="40" r="5" className="art-dot o" />
    <circle cx="80" cy="40" r="5" className="art-dot" />
    <circle cx="98" cy="40" r="5" className="art-dot" />
    <text x="300" y="44" textAnchor="end" className="art-mono">test-plan</text>
    {[0, 1, 2, 3, 4].map((n) => (
      <g key={n} className="art-row" style={{ '--n': n } as CSSProperties} transform={`translate(0 ${78 + n * 30})`}>
        <rect x="62" y="0" width="18" height="18" rx="5" className="art-box" />
        <path d="M66 9.5l3.5 3.5 6.5-7" className="art-check" />
        <rect x="92" y="5" width={[150, 120, 170, 105, 140][n]} height="8" rx="4" className="art-line" />
        <text x="298" y="13" textAnchor="end" className="art-mono art-pass">pass</text>
      </g>
    ))}
    <rect x="62" y="226" width="236" height="0" />
    <rect x="40" y="70" width="280" height="2" className="art-scan" />
  </svg>
);

const TeamBuilding: FC = () => {
  const nodes = [
    [180, 70],
    [92, 120],
    [268, 120],
    [122, 205],
    [238, 205],
  ];
  const links = [
    [0, 1],
    [0, 2],
    [1, 3],
    [2, 4],
    [3, 4],
    [1, 2],
    [0, 3],
    [0, 4],
  ];
  return (
    <svg viewBox="0 0 360 260" className="art art--team">
      {links.map(([a, b], n) => (
        <line
          key={n}
          x1={nodes[a][0]}
          y1={nodes[a][1]}
          x2={nodes[b][0]}
          y2={nodes[b][1]}
          pathLength={1}
          className="art-link"
          style={{ '--n': n } as CSSProperties}
        />
      ))}
      {nodes.map(([x, y], n) => (
        <g key={n} className="art-node" style={{ '--n': n } as CSSProperties} transform={`translate(${x} ${y})`}>
          <circle r="24" className={n === 0 ? 'art-node-o' : 'art-node-c'} />
          <circle r="7" cy="-5" className="art-head" />
          <path d="M-11 12a11 9 0 0 1 22 0" className="art-head" />
        </g>
      ))}
      <circle cx="180" cy="70" r="24" className="art-ping" />
    </svg>
  );
};

const Trainings: FC = () => (
  <svg viewBox="0 0 360 260" className="art art--uml">
    <g className="art-uml">
      <rect x="28" y="40" width="96" height="44" rx="8" className="art-umlbox" />
      <text x="76" y="67" textAnchor="middle" className="art-mono">Actor</text>
      <rect x="28" y="168" width="96" height="44" rx="8" className="art-umlbox" />
      <text x="76" y="195" textAnchor="middle" className="art-mono">Order</text>
      <path d="M76 84v84" className="art-umlline" pathLength={1} />
      <path d="M70 160l6 8 6-8" className="art-umlline" />
      <rect x="142" y="104" width="76" height="44" rx="22" className="art-umlbox o" />
      <text x="180" y="131" textAnchor="middle" className="art-mono art-ink">use case</text>
      <path d="M124 62C160 62 180 80 180 104" className="art-umlline" pathLength={1} />
      <path d="M124 190C160 190 180 170 180 148" className="art-umlline" pathLength={1} />
    </g>
    <path d="M228 126h22" className="art-arrow" />
    <path d="M244 119l8 7-8 7" className="art-arrow" />
    <g className="art-script">
      <rect x="262" y="40" width="80" height="172" rx="10" className="art-panel" />
      {[0, 1, 2, 3, 4, 5, 6].map((n) => (
        <rect
          key={n}
          x={n % 3 === 0 ? 274 : 284}
          y={58 + n * 21}
          width={[52, 40, 46, 56, 34, 44, 30][n]}
          height="7"
          rx="3.5"
          className={`art-code ${n % 3 === 0 ? 'o' : ''}`}
          style={{ '--n': n } as CSSProperties}
        />
      ))}
    </g>
  </svg>
);

const English: FC = () => {
  const words = ['grammar', 'vocabulary', 'speaking', 'reading', 'debating'];
  return (
    <svg viewBox="0 0 360 260" className="art art--english">
      <g className="art-bubble art-bubble--a">
        <path d="M40 50h170a16 16 0 0 1 16 16v54a16 16 0 0 1-16 16H92l-26 22v-22H40a16 16 0 0 1-16-16V66a16 16 0 0 1 16-16z" className="art-panel" />
        {words.map((w, n) => (
          <text key={w} x="125" y="101" textAnchor="middle" className="art-word" style={{ '--n': n } as CSSProperties}>
            {w}
          </text>
        ))}
      </g>
      <g className="art-bubble art-bubble--b">
        <path d="M200 132h120a16 16 0 0 1 16 16v44a16 16 0 0 1-16 16h-18v20l-24-20h-78a16 16 0 0 1-16-16v-44a16 16 0 0 1 16-16z" className="art-bubble-o" />
        <text x="260" y="168" textAnchor="middle" className="art-big">Aa</text>
        <path d="M232 186h56" className="art-underline" pathLength={1} />
      </g>
      <g className="art-doc">
        <rect x="34" y="176" width="54" height="66" rx="7" className="art-panel" />
        <path d="M46 194h30M46 206h24M46 218h28" className="art-docline" />
        <path d="M98 209h22m-7-7 7 7-7 7" className="art-arrow" />
        <rect x="128" y="176" width="54" height="66" rx="7" className="art-panel" />
        <path d="M140 194h30M140 206h24M140 218h28" className="art-docline o" />
      </g>
    </svg>
  );
};

export const ServiceArt: FC<{ id: ServiceId }> = ({ id }) => {
  switch (id) {
    case 'testing':
      return <Testing />;
    case 'teambuilding':
      return <TeamBuilding />;
    case 'trainings':
      return <Trainings />;
    default:
      return <English />;
  }
};
