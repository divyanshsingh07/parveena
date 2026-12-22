import Image from 'next/image';
import { ArrowDown, BookOpen, Download, Instagram, Sparkles } from 'lucide-react';
import type { FreeGuide } from '@/data/catalog';
import { BookCover } from '@/components/book-cover';

export function SectionHeader({ id, title }: { id: string; title: string }) {
  return (
    <div className="hub-section-header">
      <h2 id={id}>{title}</h2>
    </div>
  );
}

export function HeroSection({ hindi }: { hindi: boolean }) {
  const t = (en: string, hi: string) => hindi ? hi : en;
  return (
    <section className="hub-hero" aria-labelledby="hub-hero-title">
      <div className="hub-hero-art" aria-hidden="true">
        <Image
          src="/book-hero.webp"
          alt=""
          fill
          preload
          sizes="(min-width: 1184px) 1120px, (min-width: 768px) calc(100vw - 48px), calc(100vw - 32px)"
        />
      </div>
      <div className="hub-hero-copy">
        <h1 id="hub-hero-title">{t('Practical guides for building a business.', 'व्यवसाय बनाने के लिए व्यावहारिक गाइड।')}</h1>
        <p>{t(
          'A focused collection of free business PDFs. Open any guide instantly and start with a clear next step.',
          'मुफ़्त व्यवसाय PDF का चुना हुआ संग्रह। कोई भी गाइड तुरंत खोलें और साफ़ अगले कदम से शुरुआत करें।',
        )}</p>
        <div className="hub-hero-actions">
          <a className="hub-btn hub-btn-primary" href="#guides">
            {t('Browse guides', 'गाइड देखें')} <ArrowDown size={16} aria-hidden="true" />
          </a>
          <a
            className="hub-btn hub-hero-insta"
            href="https://www.instagram.com/praveena.business/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t('@praveena.business on Instagram', 'इंस्टाग्राम पर @praveena.business')}
          >
            <Instagram className="hub-hero-insta-logo" size={28} strokeWidth={1.8} aria-hidden="true" />
            <span lang="en">@praveena.business</span>
          </a>
        </div>
      </div>
    </section>
  );
}

export function BenefitsStrip({ hindi }: { hindi: boolean }) {
  const t = (en: string, hi: string) => hindi ? hi : en;
  const items = [
    { icon: Sparkles, title: t('Free PDF access', 'मुफ़्त PDF पहुँच'), copy: t('Every guide is free to open.', 'हर गाइड मुफ़्त में खुलती है।') },
    { icon: Download, title: t('Instant open', 'तुरंत खुलती है'), copy: t('Buy Now opens the PDF on Google Drive.', 'अभी खरीदें Google Drive पर PDF खोलता है।') },
    { icon: BookOpen, title: t('Practical guides', 'व्यावहारिक गाइड'), copy: t('Clear starting points for real businesses.', 'असली व्यवसायों के लिए साफ़ शुरुआत।') },
  ];

  return (
    <section className="hub-benefits" aria-label={t('Why these guides', 'ये गाइड क्यों')}>
      {items.map(({ icon: Icon, title, copy }) => (
        <article key={title}>
          <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
          <div>
            <p className="hub-benefit-title">{title}</p>
            <p>{copy}</p>
          </div>
        </article>
      ))}
    </section>
  );
}

export function GuideCard({ guide, hindi }: { guide: FreeGuide; hindi: boolean }) {
  const t = (en: string, hi: string) => hindi ? hi : en;
  return (
    <article className="hub-guide-card">
      <div className="hub-guide-cover">
        <BookCover product={guide} />
      </div>
      <div className="hub-guide-body">
        <p className="hub-category">{guide.category}</p>
        <h3>{guide.title}</h3>
        <p>{guide.description}</p>
        <div className="hub-guide-footer">
          <strong>{t('Free', 'मुफ़्त')}</strong>
          <a className="hub-btn hub-btn-primary" href={guide.href} target="_blank" rel="noopener noreferrer">
            {t('Buy Now', 'अभी खरीदें')}
          </a>
        </div>
      </div>
    </article>
  );
}

export function HubFooter({ hindi }: { hindi: boolean }) {
  return (
    <footer className="hub-footer">
      <div className="hub-footer-inner">
        <p lang="en">PRAVEENA</p>
        <a href="https://www.instagram.com/praveena.business/">
          {hindi ? 'Instagram पर फ़ॉलो करें' : 'Follow on Instagram'}
        </a>
      </div>
    </footer>
  );
}
