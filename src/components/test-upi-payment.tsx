'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { LoaderCircle, Smartphone } from 'lucide-react';
import { createTestPayment, verifyTestPayment, type RazorpayResult } from '@/app/checkout/actions';
import { checkoutAccountLink } from '@/lib/checkout-links';

type CheckoutOptions = {
  key: string;
  order_id: string;
  amount: number;
  currency: 'INR';
  name: string;
  description: string;
  prefill: { email: string };
  readonly: { email: boolean };
  config: {
    display: {
      blocks: { upi: { name: string; instruments: { method: 'upi' }[] } };
      sequence: string[];
      preferences: { show_default_blocks: boolean };
    };
  };
  handler: (result: RazorpayResult) => void;
  modal: { ondismiss: () => void };
  theme: { color: string };
};

type Razorpay = new (options: CheckoutOptions) => {
  open(): void;
  on(event: 'payment.failed', callback: () => void): void;
};

declare global {
  interface Window { Razorpay?: Razorpay }
}

function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve(window.Razorpay);

  return new Promise<Razorpay>((resolve, reject) => {
    const script = document.createElement('script');
    const fail = () => {
      window.clearTimeout(timeout);
      script.remove();
      reject(new Error('Razorpay Checkout could not load'));
    };
    const timeout = window.setTimeout(fail, 12_000);
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => {
      if (!window.Razorpay) return fail();
      window.clearTimeout(timeout);
      resolve(window.Razorpay);
    };
    script.onerror = fail;
    document.head.append(script);
  });
}

type Verification = {
  check: () => ReturnType<typeof verifyTestPayment>;
  paymentId?: string;
};

export function TestUpiPayment({ slug, title, hindi, amount, simulated }: {
  slug: string; title: string; hindi: boolean; amount: number | null; simulated: boolean;
}) {
  const router = useRouter();
  const busy = useRef(false);
  const [phase, setPhase] = useState<'idle' | 'opening' | 'open' | 'checking' | 'verified'>('idle');
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState<Verification | null>(null);
  const t = (en: string, hi: string) => hindi ? hi : en;

  async function checkPayment(payment: Verification) {
    setError('');
    setFeedback('');
    setPhase('checking');
    try {
      const status = await payment.check();
      if (status === 'signin-required') {
        router.replace(checkoutAccountLink(hindi, slug));
        return;
      }
      if (status === 'verified') {
        setPhase('verified');
        setFeedback(simulated ? t('Simulated payment succeeded.', 'सिम्युलेट किया गया भुगतान सफल रहा।')
          : t('Test payment verified.', 'टेस्ट भुगतान सत्यापित हुआ।'));
        return;
      }
      if (status === 'pending') {
        setFeedback(t('The test payment is pending. Check its status again.',
          'टेस्ट भुगतान लंबित है। फिर से स्थिति देखें।'));
      } else if (status === 'unavailable') {
        setError(t('The payment status could not be checked. Try checking again.',
          'भुगतान की स्थिति नहीं देख सके। फिर से जाँचें।'));
      } else {
        setError(status === 'failed' ? t('The test payment was declined. You can try again.',
          'टेस्ट भुगतान अस्वीकार हुआ। आप फिर कोशिश कर सकते हैं।')
          : t('The test payment could not be confirmed.', 'टेस्ट भुगतान की पुष्टि नहीं हो सकी।'));
        setReceipt(null);
      }
    } catch {
      setError(t('The payment status could not be checked. Try checking again.',
        'भुगतान की स्थिति नहीं देख सके। फिर से जाँचें।'));
    } finally {
      setPhase((current) => current === 'verified' ? current : 'idle');
      busy.current = false;
    }
  }

  async function pay() {
    if (busy.current || amount === null || phase === 'verified') return;
    busy.current = true;
    if (receipt) {
      await checkPayment(receipt);
      return;
    }

    setError('');
    setFeedback('');
    if (simulated) {
      setPhase('open');
      return;
    }
    setPhase('opening');
    try {
      const order = await createTestPayment(slug, amount);
      if (order.status !== 'ready') {
        if (order.status === 'signin-required') router.replace(checkoutAccountLink(hindi, slug));
        if (order.status === 'price-changed' || order.status === 'missing') router.refresh();
        setError(order.status === 'price-changed'
          ? t('The test amount changed. Review the total and try again.', 'टेस्ट राशि बदल गई है। कुल राशि देखकर फिर कोशिश करें।')
          : t('Test checkout is unavailable. Try again shortly.', 'टेस्ट चेकआउट उपलब्ध नहीं है। थोड़ी देर में फिर कोशिश करें।'));
        setPhase('idle');
        busy.current = false;
        return;
      }

      const RazorpayCheckout = await loadRazorpay();
      let completed = false;
      let declined = false;
      const checkout = new RazorpayCheckout({
        key: order.key,
        order_id: order.orderId,
        amount: order.amount,
        currency: 'INR',
        name: 'Praveena Hub',
        description: `Test UPI · ${title}`,
        prefill: { email: order.email },
        readonly: { email: true },
        config: {
          display: {
            blocks: { upi: { name: 'UPI', instruments: [{ method: 'upi' }] } },
            sequence: ['block.upi'],
            preferences: { show_default_blocks: false },
          },
        },
        theme: { color: getComputedStyle(document.documentElement).getPropertyValue('--forest').trim() },
        handler: (result) => {
          if (completed) return;
          completed = true;
          const payment = {
            paymentId: result.razorpay_payment_id,
            check: () => verifyTestPayment(order.orderId, order.amount, order.proof, result),
          };
          setReceipt(payment);
          void checkPayment(payment);
        },
        modal: { ondismiss: () => {
          if (completed) return;
          completed = true;
          setPhase('idle');
          busy.current = false;
          if (declined) {
            setError(t('The test payment was declined. You can try again.', 'टेस्ट भुगतान अस्वीकार हुआ। आप फिर कोशिश कर सकते हैं।'));
          } else {
            setFeedback(t('Test checkout closed.', 'टेस्ट चेकआउट बंद हुआ।'));
          }
        } },
      });
      checkout.on('payment.failed', () => { declined = true; });
      setPhase('open');
      checkout.open();
    } catch {
      busy.current = false;
      setPhase('idle');
      setError(t('Could not open Razorpay. Try again.', 'Razorpay नहीं खुल सका। फिर कोशिश करें।'));
    }
  }

  function simulate(outcome: 'verified' | 'failed' | 'pending' | 'cancelled') {
    if (outcome === 'cancelled') {
      setPhase('idle');
      setFeedback(t('Test checkout closed.', 'टेस्ट चेकआउट बंद हुआ।'));
      busy.current = false;
      return;
    }
    // A pending scenario resolves when the tester rechecks the same attempt.
    let next = outcome;
    const payment: Verification = { check: async () => {
      const current = next;
      next = 'verified';
      return current;
    } };
    setReceipt(payment);
    void checkPayment(payment);
  }

  const loading = phase === 'opening' || phase === 'checking';
  const label = {
    idle: receipt ? t('Check payment status', 'भुगतान की स्थिति देखें') : t('Pay with test UPI', 'टेस्ट UPI से भुगतान करें'),
    opening: t('Opening Razorpay…', 'Razorpay खुल रहा है…'),
    open: simulated ? t('Choose a test outcome below', 'नीचे टेस्ट परिणाम चुनें') : t('Razorpay is open', 'Razorpay खुला है'),
    checking: t('Verifying payment…', 'भुगतान की जाँच हो रही है…'),
    verified: simulated ? t('Simulation complete', 'सिम्युलेशन पूरा हुआ') : t('Test payment verified', 'टेस्ट भुगतान सत्यापित'),
  }[phase];

  return (
    <>
      {simulated ? <p>{t('Choose a UPI outcome to test the checkout. This runs locally.',
        'चेकआउट जाँचने के लिए UPI परिणाम चुनें। यह स्थानीय रूप से चलता है।')}</p> : amount !== null ? (
        <p className="checkout-test-note">
          {t('Use', 'इस्तेमाल करें')} <code>success@razorpay</code> {t('or', 'या')} <code>failure@razorpay</code>
          {t(' in Razorpay Test Mode.', ' Razorpay टेस्ट मोड में।')}
        </p>
      ) : <p>{t('Test payments will be available after setup.', 'सेटअप पूरा होने के बाद टेस्ट भुगतान उपलब्ध होगा।')}</p>}
      <button className="button button-primary w-full" type="button" onClick={pay}
        disabled={amount === null || phase !== 'idle'} aria-busy={loading}>
        {loading ? <LoaderCircle className="checkout-spinner" size={19} aria-hidden="true" /> : <Smartphone size={19} aria-hidden="true" />}
        {label}
      </button>
      {simulated && phase === 'open' && (
        <fieldset className="checkout-simulator-controls">
          <legend>{t('Test outcome', 'टेस्ट परिणाम')}</legend>
          {([
            ['verified', t('Success', 'सफल')],
            ['failed', t('Declined', 'अस्वीकृत')],
            ['pending', t('Pending', 'लंबित')],
            ['cancelled', t('Cancel', 'रद्द करें')],
          ] as const).map(([outcome, caption]) => (
            <button key={outcome} type="button" className="button button-secondary" onClick={() => simulate(outcome)}>
              {caption}
            </button>
          ))}
        </fieldset>
      )}
      {simulated && phase === 'verified' &&
        <button type="button" className="button button-secondary w-full" onClick={() => {
          setReceipt(null);
          setFeedback('');
          setPhase('idle');
        }}>{t('Run another simulation', 'फिर से सिम्युलेशन चलाएँ')}</button>}
      <div role="status" className="checkout-payment-feedback">
        {loading ? label : feedback}
        {phase === 'verified' && receipt?.paymentId && <span className="checkout-payment-reference">{receipt.paymentId}</span>}
      </div>
      {error && <p role="alert" className="checkout-payment-error">{error}</p>}
    </>
  );
}
