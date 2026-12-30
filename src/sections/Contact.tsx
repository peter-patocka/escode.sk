import { CSSProperties, FC, FormEvent, useEffect, useRef, useState } from 'react';
import { company, contactCopy } from '../content';
import { Eyebrow, SplitText } from '../components/ui';
import { magnetic } from '../lib/motion';
import './Contact.css';

type Status = 'idle' | 'sending' | 'sent' | 'error' | 'tooMany';

const Field: FC<{
  id: string;
  name: string;
  label: string;
  type?: string;
  textarea?: boolean;
  autoComplete?: string;
}> = ({ id, name, label, type = 'text', textarea, autoComplete }) => (
  <div className={`field ${textarea ? 'field--area' : ''}`}>
    {textarea ? (
      <textarea id={id} name={name} rows={5} required placeholder=" " />
    ) : (
      <input id={id} name={name} type={type} required placeholder=" " autoComplete={autoComplete} />
    )}
    <label htmlFor={id}>{label}</label>
    <span className="field__line" aria-hidden="true" />
  </div>
);

export const Contact: FC = () => {
  const [status, setStatus] = useState<Status>('idle');
  const [copied, setCopied] = useState(false);
  const [mailto, setMailto] = useState(`mailto:${company.email}`);
  const formRef = useRef<HTMLFormElement>(null);
  // When the form appeared, for the API's bot screen: nobody types a message in 3 seconds.
  const shownAt = useRef(Date.now());
  useEffect(() => {
    shownAt.current = Date.now();
  }, []);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === 'sending') return;
    const form = e.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const field = (name: string) => String(data.get(name) || '').trim();
    const body = {
      name: field('name'),
      email: field('email'),
      message: field('message'),
      locale: document.documentElement.lang || 'en',
      // The honeypot: hidden from people, so anything in it was typed by a script.
      website: String(data.get('website') || ''),
      elapsedMs: Date.now() - shownAt.current,
    };
    setMailto(
      `mailto:${company.email}?subject=${encodeURIComponent(`Message from ${body.name}`)}&body=${encodeURIComponent(
        body.message
      )}`
    );
    setStatus('sending');
    try {
      const res = await fetch(company.formEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.status === 429) {
        setStatus('tooMany');
        return;
      }
      if (!res.ok) throw new Error(String(res.status));
      setStatus('sent');
      form.reset();
      shownAt.current = Date.now();
    } catch {
      setStatus('error');
    }
  };

  // Ctrl/Cmd + Enter sends, like a chat
  const onKeyDown = (e: React.KeyboardEvent<HTMLFormElement>) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      formRef.current?.requestSubmit();
    }
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(company.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${company.email}`;
    }
  };

  return (
    <section className="contact on-ink" id="contact" aria-labelledby="contact-title">
      <div className="contact__bg" aria-hidden="true">
        <div className="contact__glow" />
        <div className="contact__grid dot-grid" />
      </div>
      <div className="shell contact__inner">
        <div className="contact__info">
          <Eyebrow>{contactCopy.title}</Eyebrow>
          <SplitText id="contact-title" className="display contact__title" text="Let's *talk.*" />
          <p className="lead contact__lead" data-reveal>
            {contactCopy.text}
          </p>

          <ul className="contact__list" data-reveal style={{ '--d': 150 } as CSSProperties}>
            <li className="contact__item">
              <span className="contact__k mono">mail</span>
              <a href={`mailto:${company.email}`} className="contact__v">
                {company.email}
              </a>
              <button className={`kc kc--ink contact__copy ${copied ? 'is-down' : ''}`} onClick={copyEmail}>
                {copied ? 'Copied ✓' : 'Copy'}
                <span className="sr-only"> email address</span>
              </button>
            </li>
            <li className="contact__item">
              <span className="contact__k mono">tel</span>
              <a href={company.phoneHref} className="contact__v">
                {company.phone}
              </a>
            </li>
            <li className="contact__item">
              <span className="contact__k mono">addr</span>
              <address className="contact__v">
                {company.name}
                <br />
                {company.street}
                <br />
                {company.city} {company.zip}
              </address>
            </li>
          </ul>
          <span className="sr-only" aria-live="polite">
            {copied ? 'Email address copied' : ''}
          </span>
        </div>

        <form
          ref={formRef}
          className="contact__form"
          action={company.formEndpoint}
          method="POST"
          onSubmit={submit}
          onKeyDown={onKeyDown}
          noValidate
          data-reveal="scale"
        >
          <div className="contact__form-head">
            <span className="contact__dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="mono">new-message</span>
          </div>
          <Field id="cf-name" name="name" label="Your name" autoComplete="name" />
          <Field id="cf-email" name="email" label="Email address" type="email" autoComplete="email" />
          <Field id="cf-message" name="message" label="Your message" textarea />
          <div className="sr-only" aria-hidden="true">
            <label htmlFor="cf-website">Leave this empty</label>
            <input id="cf-website" name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
          </div>

          <div className="contact__actions">
            <p className="contact__hint">
              <kbd className="kbd">ctrl</kbd> + <kbd className="kbd">↵</kbd> to send
            </p>
            <button
              type="submit"
              className={`kc kc--accent contact__send ${status === 'sending' ? 'is-down' : ''}`}
              aria-disabled={status === 'sending'}
              {...magnetic(0.15)}
            >
              <span>{status === 'sending' ? 'Sending…' : 'Send'}</span>
              <span className="contact__enter" aria-hidden="true">
                ↵
              </span>
            </button>
          </div>

          <div className="contact__status" role="status" aria-live="polite">
            {status === 'sent' && <p className="contact__ok">{contactCopy.success}</p>}
            {status === 'tooMany' && (
              <p className="contact__err">
                {contactCopy.tooMany} You can also write to us directly at <a href={mailto}>{company.email}</a>.
              </p>
            )}
            {status === 'error' && (
              <p className="contact__err">
                {contactCopy.error} You can also write to us directly at{' '}
                <a href={mailto}>{company.email}</a>.
              </p>
            )}
          </div>
        </form>
      </div>
    </section>
  );
};
