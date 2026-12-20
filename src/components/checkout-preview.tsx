import Link from 'next/link';
import { LibraryBig } from 'lucide-react';
import type { Ebook } from '@/data/catalog';
import { accountDestination } from '@/lib/checkout-links';
import { BookCover } from './book-cover';
import { storeLink } from './store-nav';
import { TestUpiPayment } from './test-upi-payment';

export function CheckoutPreview({ book, hindi, pricePaise, testPaymentAmount, simulated, email }: {
  book: Ebook; hindi: boolean; pricePaise?: number | null; testPaymentAmount: number | null; simulated: boolean; email?: string;
}) {
  const t = (en: string, hi: string) => hindi ? hi : en;
  const price = new Intl.NumberFormat(hindi ? 'hi-IN' : 'en-IN', { style: 'currency', currency: 'INR' });

  return (
    <>
      <div className="checkout-grid">
        <section className="checkout-details" aria-labelledby="selected-ebook">
          <span className="catalog-category">{t('Digital e-book', 'डिजिटल ई-बुक')} · {book.category}</span>
          <h2 id="selected-ebook">{book.title}</h2>
          <p>{book.description}</p>
          <a className="button button-primary" href="#payment">{t('Go to checkout', 'चेकआउट पर जाएँ')}</a>
        </section>
        <figure className="checkout-details checkout-cover">
          <BookCover product={book} />
          <figcaption>{t('E-book cover', 'ई-बुक का कवर')}</figcaption>
        </figure>
      </div>

      <section id="payment" className="checkout-payment" aria-labelledby="payment-title">
        <h2 id="payment-title" className="library-heading">{t('Checkout', 'चेकआउट')}</h2>
        <div className="checkout-grid">
          <section className="checkout-details" aria-labelledby="checkout-downloads">
            <h3 id="checkout-downloads">{t('Read your purchases online', 'अपनी खरीदी हुई ई-बुक्स ऑनलाइन पढ़ें')}</h3>
            <p>{t('Use the same email at checkout and in My Library to read your e-books.',
              'ई-बुक्स पढ़ने के लिए चेकआउट और मेरी लाइब्रेरी में एक ही ईमेल इस्तेमाल करें।')}</p>
            <Link className="button button-secondary" href={storeLink('/account', hindi)}>
              <LibraryBig size={18} aria-hidden="true" /> {t('Open My Library', 'मेरी लाइब्रेरी खोलें')}
            </Link>
          </section>
          <aside className="checkout-details" aria-labelledby="order-summary">
            <h3 id="order-summary">{t('Order summary', 'ऑर्डर का सारांश')}</h3>
            <dl><dt>{book.title}</dt><dd>{t('Digital', 'डिजिटल')}</dd></dl>
            <dl><dt>{t('Catalogue price', 'सूची मूल्य')}</dt><dd>{pricePaise == null ? t('Price pending', 'कीमत जल्द उपलब्ध होगी') : price.format(pricePaise / 100)}</dd></dl>
            {testPaymentAmount !== null && (
              <dl><dt>{t('Test total', 'टेस्ट कुल')}</dt><dd>{price.format(testPaymentAmount / 100)}</dd></dl>
            )}
            {email ? (
              <>
                <p>{t('Buying account', 'खरीदारी का खाता')} <strong dir="auto" className="break-all">{email}</strong></p>
                <p className="checkout-test-label"><strong>{simulated ? t('Local UPI simulator', 'स्थानीय UPI सिम्युलेटर')
                  : t('Razorpay Test Mode', 'Razorpay टेस्ट मोड')}</strong>
                  {' · '}{t('Test payments use simulated funds and leave your library access unchanged.',
                    'टेस्ट भुगतान में नकली राशि इस्तेमाल होती है और लाइब्रेरी की पहुँच नहीं बदलती।')}</p>
                <TestUpiPayment key={book.slug} slug={book.slug} title={book.title} hindi={hindi}
                  amount={testPaymentAmount} simulated={simulated} />
              </>
            ) : (
              <>
                <p>{t('An email account is required to purchase this e-book.', 'इस ई-बुक को खरीदने के लिए ईमेल खाते की ज़रूरत है।')}</p>
                <Link className="button button-primary w-full" href={accountDestination(hindi, book.slug)}>
                  {t('Continue with your email', 'अपने ईमेल से आगे बढ़ें')}
                </Link>
              </>
            )}
            <Link className="text-link" href={hindi ? '/library?lang=hi#all-ebooks' : '/library#all-ebooks'}>{t('Continue browsing', 'लाइब्रेरी में वापस जाएँ')}</Link>
          </aside>
        </div>
      </section>
    </>
  );
}
