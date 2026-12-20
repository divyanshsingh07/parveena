'use client';

import { useLinkStatus } from 'next/link';
import { ArrowRight, LoaderCircle } from 'lucide-react';

export function CheckoutLinkIndicator({ hindi }: { hindi: boolean }) {
  const { pending } = useLinkStatus();
  return (
    <>
      {pending ? <LoaderCircle className="checkout-spinner" size={17} aria-hidden="true" />
        : <ArrowRight size={17} aria-hidden="true" />}
      <span role="status" className="sr-only">{pending ? (hindi ? 'चेकआउट खुल रहा है…' : 'Opening checkout…') : ''}</span>
    </>
  );
}
