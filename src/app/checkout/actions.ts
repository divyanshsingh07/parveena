'use server';

import { randomUUID } from 'node:crypto';
import { matchesRazorpaySignature, razorpayRequest, razorpayTestConfig, signRazorpayValue, testAmount } from '@/lib/razorpay-test';
import { publishedEbooks } from '@/lib/store-catalogue';
import { checkoutCustomer } from '@/lib/supabase';

export type RazorpayResult = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type TestOrder = {
  id: string;
  amount: number;
  currency: string;
};

const validOrder = /^order_[a-zA-Z0-9]{1,40}$/;
const validPayment = /^pay_[a-zA-Z0-9]{1,40}$/;

function orderProof(id: string, amount: number, buyerId: string) {
  return `praveena-test:${id}:${amount}:${buyerId}`;
}

export async function createTestPayment(slug: string, shownAmount: number) {
  const buyer = await checkoutCustomer();
  if (!buyer) return { status: 'signin-required' } as const;
  const config = razorpayTestConfig();
  if (!config) return { status: 'unavailable' } as const;
  if (typeof slug !== 'string' || !/^[a-z0-9-]{1,80}$/.test(slug)) return { status: 'missing' } as const;

  try {
    const book = (await publishedEbooks(false)).find((item) => item.slug === slug);
    if (!book) return { status: 'missing' } as const;
    const amount = testAmount(book.pricePaise);
    if (shownAmount !== amount) return { status: 'price-changed' } as const;

    const order = await razorpayRequest<TestOrder>(config, 'orders', {
      amount,
      currency: 'INR',
      receipt: randomUUID(),
      notes: { ebook_slug: book.slug, source: 'praveena-hub-test' },
    });
    if (!validOrder.test(order.id) || order.amount !== amount || order.currency !== 'INR') {
      return { status: 'error' } as const;
    }
    return {
      status: 'ready',
      key: config.key,
      orderId: order.id,
      amount,
      email: buyer.email,
      proof: signRazorpayValue(orderProof(order.id, amount, buyer.id), config.secret),
    } as const;
  } catch {
    return { status: 'error' } as const;
  }
}

export async function verifyTestPayment(orderId: string, amount: number, proof: string, result: RazorpayResult) {
  const buyer = await checkoutCustomer();
  if (!buyer) return 'signin-required';
  const config = razorpayTestConfig();
  if (!config) return 'unavailable';
  if (typeof orderId !== 'string' || !validOrder.test(orderId) || !Number.isSafeInteger(amount) || amount < 100 ||
      !result || result.razorpay_order_id !== orderId || typeof result.razorpay_payment_id !== 'string' ||
      !validPayment.test(result.razorpay_payment_id) ||
      !matchesRazorpaySignature(proof, orderProof(orderId, amount, buyer.id), config.secret) ||
      !matchesRazorpaySignature(result.razorpay_signature, `${orderId}|${result.razorpay_payment_id}`, config.secret)) {
    return 'invalid';
  }

  try {
    const payment = await razorpayRequest<{
      id: string; order_id: string; amount: number; currency: string; status: string; method: string;
    }>(config, `payments/${result.razorpay_payment_id}`);
    if (payment.id !== result.razorpay_payment_id || payment.order_id !== orderId ||
        payment.amount !== amount || payment.currency !== 'INR' || payment.method !== 'upi') return 'invalid';
    if (payment.status === 'captured') return 'verified';
    if (payment.status === 'created' || payment.status === 'authorized') return 'pending';
    return 'failed';
  } catch {
    return 'unavailable';
  }
}
