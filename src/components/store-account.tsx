import Link from 'next/link';
import { UserRound } from 'lucide-react';
import { storeLink } from './store-nav';

export function StoreAccount({ hindi }: { hindi: boolean }) {
  return (
    <Link href={storeLink('/account', hindi)} className="store-action">
      <UserRound size={17} aria-hidden="true" /> {hindi ? 'मेरी लाइब्रेरी' : 'My Library'}
    </Link>
  );
}
