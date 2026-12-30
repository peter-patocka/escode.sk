import { fireEvent, render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import App from './App';

test('renders App main component with test id', () => {
  render(<App />);
  expect(screen.getByTestId('app-main')).toBeInTheDocument();
});

test('keeps the company contact details and services', () => {
  render(<App />);
  expect(screen.getAllByText('escode@escode.sk').length).toBeGreaterThan(0);
  expect(screen.getAllByText('+421 917 595 007').length).toBeGreaterThan(0);
  expect(screen.getByRole('tab', { name: /Testing activities/ })).toBeInTheDocument();
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Software development, testing and consulting services/i);
});

test('contact form posts to the Escode API with its fields and the honeypot', () => {
  const { container } = render(<App />);
  const form = container.querySelector('form.contact__form') as HTMLFormElement;
  expect(form.getAttribute('action')).toBe('https://api.escode.sk/api/public/escode/contact-requests');
  ['name', 'email', 'message', 'website'].forEach((n) => expect(form.querySelector(`[name="${n}"]`)).not.toBeNull());
});

test('contact form does not send twice while a request is in flight', () => {
  const fetchMock = vi.fn<typeof fetch>(() => new Promise<Response>(() => {}));
  vi.stubGlobal('fetch', fetchMock);
  try {
    const { container } = render(<App />);
    const form = container.querySelector('form.contact__form') as HTMLFormElement;
    form.querySelectorAll<HTMLInputElement>('[required]').forEach((el) => {
      fireEvent.change(el, { target: { value: el.name === 'email' ? 'a@example.com' : 'x' } });
    });
    fireEvent.submit(form);
    fireEvent.submit(form);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  } finally {
    vi.unstubAllGlobals();
  }
});
