import { Instagram } from 'lucide-react';

export function InstagramLink({ hindi = false }: { hindi?: boolean }) {
  return (
    <a
      className="text-link"
      href="https://www.instagram.com/praveena.business/"
      aria-label={hindi ? 'इंस्टाग्राम पर @praveena.business' : '@praveena.business on Instagram'}
    >
      <Instagram size={17} aria-hidden="true" />
      <span lang="en">@praveena.business</span>
    </a>
  );
}
