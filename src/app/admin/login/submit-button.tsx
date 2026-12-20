'use client';

import { useFormStatus } from 'react-dom';

export function AdminSignInButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="button button-primary mt-5" disabled={pending} aria-busy={pending}>
      {pending ? 'Signing in…' : 'Sign in'}
    </button>
  );
}
