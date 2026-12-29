import { CSSProperties, FC, useRef, useState } from 'react';
import { teambuilding, workshopTopics } from '../content';
import { Eyebrow, SplitText } from '../components/ui';
import { D20, D20Handle } from '../components/D20';
import { spotlight } from '../lib/motion';
import './Teambuilding.css';

const STEPS = ['Your employees choose a topic', 'We find a useful DIY project', 'All materials and steps provided', 'Finished within a given time-frame', 'They take the final product home'];

export const Teambuilding: FC = () => {
  const [rpg, workshops] = teambuilding;
  const die = useRef<D20Handle>(null);
  const [roll, setRoll] = useState<number | null>(null);
  const [rolling, setRolling] = useState(false);
  const [topic, setTopic] = useState(0);

  const doRoll = () => {
    if (rolling) return;
    setRolling(true);
    setRoll(null);
    die.current?.roll();
  };
  const settle = () => {
    setRolling(false);
    setRoll(1 + Math.floor(Math.random() * 20));
  };

  return (
    <section className="section team" id="teambuilding" aria-labelledby="team-title">
      <div className="shell">
        <div className="section-head team__head">
          <Eyebrow>Teambuilding &amp; workshops</Eyebrow>
          <SplitText id="team-title" className="h2" text="Better teams are *built*, together." />
        </div>

        <div className="team__grid">
          <article className="team__card team__card--rpg on-ink" onPointerMove={spotlight} data-reveal>
            <div className="team__die">
              <D20 ref={die} onSettle={settle} />
              <div className={`team__roll ${roll ? 'is-shown' : ''}`} aria-live="polite">
                {roll && (
                  <>
                    <span className="team__roll-n">{roll}</span>
                    <span className="sr-only">You rolled {roll}.</span>
                  </>
                )}
              </div>
            </div>
            <div className="team__body">
              <h3 className="team__title">{rpg.title}</h3>
              <p className="team__text">{rpg.text}</p>
              <button className={`kc kc--accent btn team__rollbtn ${rolling ? 'is-down' : ''}`} onClick={doRoll} aria-disabled={rolling}>
                <span>{rolling ? 'Rolling…' : roll ? 'Roll again' : 'Roll the d20'}</span>
                <span className="btn__key" aria-hidden="true">
                  ⚄
                </span>
              </button>
            </div>
          </article>

          <article className="team__card team__card--ws" data-reveal style={{ '--d': 120 } as CSSProperties}>
            <h3 className="team__title">{workshops.title}</h3>
            <p className="team__text">{workshops.text}</p>

            <div className="ws">
              <p className="ws__label mono" id="ws-topic-label">
                Pick a topic
              </p>
              <div className="ws__topics" role="radiogroup" aria-labelledby="ws-topic-label">
                {workshopTopics.map((t, i) => (
                  <button
                    key={t}
                    role="radio"
                    aria-checked={i === topic}
                    className={`kc ws__topic ${i === topic ? 'kc--ink is-down' : ''}`}
                    onClick={() => setTopic(i)}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <ol className="ws__steps" key={topic}>
                {STEPS.map((s, i) => (
                  <li key={s} style={{ '--i': i } as CSSProperties}>
                    <span className="ws__dot mono" aria-hidden="true">
                      {i + 1}
                    </span>
                    <span>{i === 0 ? `${s}: ${workshopTopics[topic]}` : s}</span>
                  </li>
                ))}
              </ol>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
};
