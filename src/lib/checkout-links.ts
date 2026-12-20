export const checkoutReturnCookie = 'praveena-checkout-book';

export function checkoutBook(value: unknown) {
  return typeof value === 'string' && value.length <= 80 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) ? value : null;
}

export function checkoutAccountLink(hindi: boolean, book: string | null, extra?: Record<string, string>) {
  const query = new URLSearchParams(extra);
  if (hindi) query.set('lang', 'hi');
  if (book) query.set('book', book);
  return query.size ? `/account?${query}` : '/account';
}

export function accountDestination(hindi: boolean, book: string | null) {
  const path = book ? `/account/checkout/${book}` : '/account';
  return hindi ? `${path}?lang=hi` : path;
}
