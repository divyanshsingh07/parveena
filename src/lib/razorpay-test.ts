import 'server-only';

import { createHmac, timingSafeEqual } from 'node:crypto';

export function razorpayTestConfig() {
  const key = process.env.RAZORPAY_TEST_KEY_ID;
  const secret = process.env.RAZORPAY_TEST_KEY_SECRET;
  return key && /^rzp_test_[a-zA-Z0-9]+$/.test(key) && secret ? { key, secret } : null;
}

export function testAmount(pricePaise?: number | null) {
  return Math.max(100, pricePaise ?? 9900);
}

export function paymentSimulationEnabled(host: string | null) {
  return process.env.STORE_ENABLE_PAYMENT_SIMULATION === 'true' &&
    /^(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(host ?? '');
}

export function signRazorpayValue(value: string, secret: string) {
  return createHmac('sha256', secret).update(value).digest('hex');
}

export function matchesRazorpaySignature(signature: unknown, value: string, secret: string) {
  if (typeof signature !== 'string' || !/^[a-f0-9]{64}$/i.test(signature)) return false;
  return timingSafeEqual(Buffer.from(signature, 'hex'), Buffer.from(signRazorpayValue(value, secret), 'hex'));
}

export async function razorpayRequest<T>(
  config: NonNullable<ReturnType<typeof razorpayTestConfig>>,
  path: string,
  body?: object,
): Promise<T> {
  const response = await fetch(`https://api.razorpay.com/v1/${path}`, {
    method: body ? 'POST' : 'GET',
    headers: {
      Authorization: `Basic ${Buffer.from(`${config.key}:${config.secret}`).toString('base64')}`,
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
    signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok) throw new Error(`Razorpay API returned ${response.status}`);
  return response.json();
}
