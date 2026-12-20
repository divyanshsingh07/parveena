import { Heart } from 'lucide-react';

export function GivingNote({ hindi }: { hindi: boolean }) {
  return (
    <aside className="checkout-giving">
      <Heart size={20} aria-hidden="true" />
      <div>
        <strong>{hindi ? 'आपकी खरीद से बदलाव आता है।' : 'Your purchase makes a difference.'}</strong>
        <p>{hindi ? 'हर खरीद का एक छोटा हिस्सा ज़रूरतमंद लोगों की मदद के लिए जाता है।'
          : 'A small portion of every purchase goes toward helping people in need.'}</p>
      </div>
    </aside>
  );
}
