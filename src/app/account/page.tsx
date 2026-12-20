import Link from 'next/link';
import { BookOpen } from 'lucide-react';
import { StoreNav, storeLink } from '@/components/store-nav';
import { purchasedPdfStorage } from '@/lib/purchased-pdf';
import { customerClient } from '@/lib/supabase';
import { accountDestination, checkoutAccountLink, checkoutBook } from '@/lib/checkout-links';
import { authenticateCustomer, signInWithGoogle, signOutCustomer } from './actions';

export default async function AccountPage({ searchParams }: {
  searchParams: Promise<{ lang?: string; mode?: string; status?: string; book?: string }>;
}) {
  const { lang, mode, status, book } = await searchParams;
  const checkout = checkoutBook(book);
  const hindi = lang === 'hi';
  const signup = mode === 'signup';
  const t = (en: string, hi: string) => hindi ? hi : en;
  const client = await customerClient();
  const session = await client?.auth.getUser();
  const user = session?.data.user;
  const purchases = user && client ? await client.from('store_orders')
    .select('id,ebook_slug,product_title')
    .eq('buyer_id', user.id).eq('status', 'paid').order('created_at', { ascending: false }) : null;
  const books = purchases?.data?.filter((book, index, rows) =>
    rows.findIndex((row) => row.ebook_slug === book.ebook_slug) === index) ?? [];
  const pdfDelivery = books.length > 0 && !!purchasedPdfStorage();

  const messages: Record<string, string> = {
    'google-unavailable': t('Google sign-in is unavailable right now. You can sign in with email.', 'Google से साइन इन अभी उपलब्ध नहीं है। ईमेल से साइन इन करें।'),
    'google-cancelled': t('Google sign-in was cancelled or access was denied. Try again or sign in with email.',
      'Google साइन इन रद्द हुआ या अनुमति नहीं मिली। फिर कोशिश करें या ईमेल से साइन इन करें।'),
    invalid: t('Enter a valid email and password.', 'सही ईमेल और पासवर्ड दर्ज करें।'),
    failed: t('Sign-in failed. Check your credentials and confirm your email first.', 'साइन इन नहीं हुआ। अपना ईमेल और पासवर्ड जाँचें और पहले ईमेल की पुष्टि करें।'),
    'signup-failed': t('Account creation failed. Please try again later.', 'खाता नहीं बन पाया। कुछ समय बाद फिर प्रयास करें।'),
    'confirm-email': t('Check your inbox for the confirmation link. Open it in this browser.', 'पुष्टि के लिए अपना ईमेल देखें। लिंक इसी ब्राउज़र में खोलें।'),
    'confirm-failed': t('The confirmation link could not be used. Try signing in or request a new confirmation by signing up again.', 'पुष्टि लिंक काम नहीं कर पाया। साइन इन करें या नए लिंक के लिए फिर से खाता बनाएँ।'),
    'signout-failed': t('Could not sign out. Please try again.', 'साइन आउट नहीं हुआ। फिर से प्रयास करें।'),
    'reader-signin': t('Sign in with the email used to purchase this e-book.', 'इस ई-बुक को खरीदने वाले ईमेल से साइन इन करें।'),
    'reader-unavailable': t('This e-book is unavailable for your account.', 'यह ई-बुक आपके खाते के लिए उपलब्ध नहीं है।'),
  };

  return (
    <main lang={hindi ? 'hi' : 'en'} className="container store-shell">
      <StoreNav path={checkoutAccountLink(false, checkout, signup ? { mode: 'signup' } : undefined)} hindi={hindi} />
      <header className="shop-heading"><h1>{user ? t('My Library', 'मेरी लाइब्रेरी') : signup ? t('Create an account', 'खाता बनाएँ') : t('Sign in to Praveena Hub', 'प्रवीणा हब में साइन इन करें')}</h1></header>
      {status && Object.hasOwn(messages, status) && <p className="checkout-status mb-4" role="status">{messages[status]}</p>}
      {user ? (
        <section id="purchased" className="checkout-details">
          <p>{t('Account email', 'खाते का ईमेल')} <strong dir="auto">{user.email}</strong></p>
          {checkout && user.email_confirmed_at && (
            <Link className="button button-primary" href={accountDestination(hindi, checkout)}>{t('Return to checkout', 'चेकआउट पर जाएँ')}</Link>
          )}
          <h2>{t('Purchased e-books', 'खरीदी गई ई-बुक्स')}</h2>
          {purchases?.error ? <p role="alert">{t('Could not load your purchases. Refresh the page to try again.', 'खरीदारी की सूची नहीं खुल सकी। पेज फिर से लोड करें।')}</p>
            : books.length === 0 ? <p>{t('No completed purchases on this account yet.', 'इस खाते पर अभी कोई खरीदारी पूरी नहीं हुई है।')}</p>
            : <ul className="account-purchases">
              {books.map((book) => (
                <li key={book.id}>
                  <strong>{book.product_title}</strong>
                  {pdfDelivery ? (
                    <Link className="button button-secondary" href={storeLink(`/account/read/${book.id}`, hindi)}
                      aria-label={`${t('Read online', 'ऑनलाइन पढ़ें')} · ${book.product_title}`}>
                      <BookOpen aria-hidden="true" size={17} /> {t('Read online', 'ऑनलाइन पढ़ें')}
                    </Link>
                  ) : <span>{t('Online reader unavailable', 'ऑनलाइन रीडर अभी उपलब्ध नहीं है')}</span>}
                </li>
              ))}
            </ul>}
          <Link className="text-link" href={storeLink('/library', hindi)}>{t('Browse the library', 'लाइब्रेरी देखें')}</Link>
          <form action={signOutCustomer}>
            <input type="hidden" name="lang" value={lang ?? ''} />
            <button className="text-link" type="submit">{t('Sign out', 'साइन आउट करें')}</button>
          </form>
        </section>
      ) : client ? (
        <section className="checkout-details">
          <p className="mb-4">{checkout ? t('Sign in with your email to continue to checkout.',
            'चेकआउट पर जाने के लिए अपने ईमेल से साइन इन करें।')
            : t('Use the account you purchased with to read your e-books in My Library.',
              'अपनी ई-बुक्स पढ़ने के लिए उसी खाते से साइन इन करें जिससे आपने खरीदारी की थी।')}</p>
          <form action={signInWithGoogle}>
            <input type="hidden" name="lang" value={lang ?? ''} />
            {checkout && <input type="hidden" name="book" value={checkout} />}
            <button type="submit" className="button button-primary w-full">
              {t('Continue with Google', 'Google से जारी रखें')}
            </button>
          </form>
          <p className="mt-4">{t('Or use your email', 'या अपना ईमेल इस्तेमाल करें')}</p>
          <form action={authenticateCustomer}>
            <input type="hidden" name="lang" value={lang ?? ''} />
            {checkout && <input type="hidden" name="book" value={checkout} />}
            <input type="hidden" name="intent" value={signup ? 'signup' : 'signin'} />
            <label htmlFor="account-email">{t('Email', 'ईमेल')}</label>
            <input id="account-email" name="email" type="email" autoComplete="username" maxLength={254} required />
            <label htmlFor="account-password">{t('Password', 'पासवर्ड')}</label>
            <input id="account-password" name="password" type="password" autoComplete={signup ? 'new-password' : 'current-password'}
              minLength={signup ? 8 : undefined} maxLength={128} required />
            <button type="submit" className="button button-primary mt-5">{signup ? t('Create account', 'खाता बनाएँ') : t('Sign in', 'साइन इन करें')}</button>
          </form>
          <Link className="text-link" href={checkoutAccountLink(hindi, checkout, signup ? undefined : { mode: 'signup' })}>
            {signup ? t('Already have an account? Sign in', 'पहले से खाता है? साइन इन करें') : t('Create an account', 'खाता बनाएँ')}
          </Link>
        </section>
      ) : <p>{t('Account service is temporarily unavailable.', 'खाता सेवा अभी उपलब्ध नहीं है।')}</p>}
    </main>
  );
}
