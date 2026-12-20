'use client';

import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, LoaderCircle } from 'lucide-react';

type PageResult =
  | { request: number; image: string; pages: number }
  | { request: number; error: true; expired: boolean };

export function EbookReader({ orderId, hindi }: { orderId: string; hindi: boolean }) {
  const [page, setPage] = useState(1);
  const [request, setRequest] = useState(0);
  const [result, setResult] = useState<PageResult | null>(null);
  const t = (en: string, hi: string) => hindi ? hi : en;
  const current = result?.request === request ? result : null;
  const pages = result && 'pages' in result ? result.pages : null;

  useEffect(() => {
    const controller = new AbortController();
    let image: string | undefined;

    async function load() {
      try {
        const response = await fetch(`/account/read/${orderId}/pages/${page}`, {
          cache: 'no-store', signal: controller.signal,
        });
        const count = Number(response.headers.get('X-Ebook-Pages'));
        if (!response.ok || !Number.isInteger(count) || count < page ||
            response.headers.get('Content-Type') !== 'image/png') {
          setResult({ request, error: true, expired: response.status === 401 });
          return;
        }
        const blob = await response.blob();
        if (controller.signal.aborted) return;
        image = URL.createObjectURL(blob);
        setResult({ request, image, pages: count });
      } catch {
        if (!controller.signal.aborted) setResult({ request, error: true, expired: false });
      }
    }
    void load();
    return () => {
      controller.abort();
      if (image) URL.revokeObjectURL(image);
    };
  }, [orderId, page, request]);

  function goTo(next: number) {
    setPage(next);
    setRequest((id) => id + 1);
  }

  return (
    <section aria-label={t('Online e-book reader', 'ऑनलाइन ई-बुक रीडर')}>
      <nav className="ebook-reader-controls" aria-label={t('Page navigation', 'पृष्ठ नेविगेशन')}>
        <button type="button" className="button button-secondary" disabled={!current || page === 1} onClick={() => goTo(page - 1)}>
          <ArrowLeft size={17} aria-hidden="true" /> {t('Previous', 'पिछला')}
        </button>
        <span role="status">{pages ? t(`Page ${page} of ${pages}`, `पृष्ठ ${page} / ${pages}`) : t(`Page ${page}`, `पृष्ठ ${page}`)}</span>
        <button type="button" className="button button-secondary" disabled={!current || !pages || page >= pages} onClick={() => goTo(page + 1)}>
          {t('Next', 'अगला')} <ArrowRight size={17} aria-hidden="true" />
        </button>
      </nav>
      <div className="ebook-reader-page" aria-busy={!current}>
        {!current ? (
          <p role="status" className="ebook-reader-notice">
            <LoaderCircle className="checkout-spinner" size={20} aria-hidden="true" /> {t('Loading page…', 'पृष्ठ लोड हो रहा है…')}
          </p>
        ) : 'error' in current ? (
          <div className="ebook-reader-notice">
            <p role="alert">{current.expired ? t('Your session ended. Sign in again in My Library.', 'सत्र समाप्त हुआ। मेरी लाइब्रेरी में फिर साइन इन करें।')
              : t('This page is temporarily unavailable.', 'यह पृष्ठ अभी उपलब्ध नहीं है।')}</p>
            {!current.expired && <button type="button" className="button button-secondary" onClick={() => goTo(page)}>
              {t('Try again', 'फिर कोशिश करें')}
            </button>}
          </div>
        ) : (
          // The image is an ephemeral browser URL, which cannot use Next's image optimizer.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={current.image} alt={t(`E-book page ${page}`, `ई-बुक पृष्ठ ${page}`)} draggable={false}
            onContextMenu={(event) => event.preventDefault()} />
        )}
      </div>
    </section>
  );
}
