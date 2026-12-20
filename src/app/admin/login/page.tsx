import Link from 'next/link';
import { redirect } from 'next/navigation';
import { adminClient, verifyAdmin } from '@/lib/supabase';
import { signIn } from '../actions';
import { AdminSignInButton } from './submit-button';

const messages: Record<string, string> = {
  failed: 'Sign-in failed. Use the owner’s admin ID or email and its password.',
  'rate-limited': 'Too many sign-in attempts. Wait a moment before trying again.',
  unavailable: 'The sign-in service is temporarily unavailable. Try again shortly.',
};

export default async function AdminLogin({ searchParams }: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const client = await adminClient();
  if (client && await verifyAdmin(client)) redirect('/admin');
  return (
    <main className="container store-shell">
      <Link className="text-link" href="/library">Back to store</Link>
      <header className="shop-heading"><h1>Admin sign-in</h1></header>
      {client ? (
        <form className="checkout-details" action={signIn}>
          {status && Object.hasOwn(messages, status) && <p role="alert">{messages[status]}</p>}
          <label htmlFor="admin-email">Admin ID or email</label>
          <input name="login" id="admin-email" type="text" autoCapitalize="none" spellCheck={false} autoComplete="username" maxLength={254} required />
          <label htmlFor="admin-password">Password</label>
          <input name="password" id="admin-password" type="password" autoComplete="current-password" required />
          <AdminSignInButton />
        </form>
      ) : <p>Connect Supabase to enable admin sign-in and catalogue editing.</p>}
    </main>
  );
}
