'use client';

import { StoreMessage } from '@/components/store-message';

export default function CheckoutError({ retry }: { retry: () => void }) {
  return (
    <StoreMessage title="Checkout couldn’t load" description="Try again, or return to the e-book library.">
      <button type="button" className="button button-primary" onClick={retry}>Try again</button>
    </StoreMessage>
  );
}
