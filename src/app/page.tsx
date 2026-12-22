import type { Metadata } from 'next';
import { Manrope } from 'next/font/google';
import { HubNav } from '@/components/hub-nav';
import './hub.css';
import {
  BenefitsStrip, GuideCard, HeroSection, HubFooter, SectionHeader,
} from '@/components/hub-sections';
import { guides, localizeGuide } from '@/data/catalog';

const manrope = Manrope({ subsets: ['latin'], variable: '--font-hub', display: 'swap' });

export const metadata: Metadata = { title: 'PRAVEENA | Free business guides' };

export default async function HomePage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const hindi = (await searchParams).lang === 'hi';
  const catalogue = guides.map((guide) => localizeGuide(guide, hindi));
  const t = (en: string, hi: string) => hindi ? hi : en;

  return (
    <div lang={hindi ? 'hi' : 'en'} className={`hub-page ${manrope.variable}`}>
      <HubNav path="/" hindi={hindi} />
      <main className="hub-main">
        <HeroSection hindi={hindi} />
        <BenefitsStrip hindi={hindi} />

        <section id="guides" className="hub-section" aria-labelledby="guides-title">
          <SectionHeader
            id="guides-title"
            title={t('Business guides', 'व्यवसाय गाइड')}
          />
          <div className="hub-guide-grid">
            {catalogue.map((guide) => (
              <GuideCard key={guide.slug} guide={guide} hindi={hindi} />
            ))}
          </div>
        </section>
      </main>
      <HubFooter hindi={hindi} />
    </div>
  );
}
