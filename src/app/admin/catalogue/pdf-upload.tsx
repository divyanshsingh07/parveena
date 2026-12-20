'use client';

import { useState, type FormEvent } from 'react';
import { Download, FileText, Upload } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { maxEbookPdfBytes } from '@/lib/ebook-pdf';

export function PdfUpload({ slug, attached, sample, draft }: {
  slug: string; attached: boolean; sample: boolean; draft: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<'upload' | 'remove' | null>(null);
  const [confirmRemoval, setConfirmRemoval] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const endpoint = `/admin/catalogue/${slug}/pdf`;
  const helpId = `pdf-help-${slug}`;

  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const file = new FormData(form).get('pdf');
    setMessage('');
    setError('');

    if (!(file instanceof File) || !file.size || !/\.pdf$/i.test(file.name)) {
      setError('Choose a PDF file.');
      return;
    }
    if (file.size > maxEbookPdfBytes) {
      setError('Choose a PDF that is 30 MB or smaller.');
      return;
    }

    setBusy('upload');
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/pdf' },
        body: file,
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) {
        setError(result?.message ?? 'Could not upload the PDF. Try again.');
        return;
      }
      form.reset();
      setMessage(attached ? 'PDF replaced.' : 'PDF uploaded.');
      router.refresh();
    } catch {
      setError('The connection was interrupted. Try uploading again.');
    } finally {
      setBusy(null);
    }
  }

  async function remove() {
    setBusy('remove');
    setMessage('');
    setError('');
    try {
      const response = await fetch(endpoint, { method: 'DELETE' });
      const result = await response.json().catch(() => null);
      if (!response.ok) {
        setError(result?.message ?? 'Could not remove the PDF. Try again.');
        return;
      }
      setConfirmRemoval(false);
      setMessage('PDF removed.');
      router.refresh();
    } catch {
      setError('The connection was interrupted. Try removing the PDF again.');
    } finally {
      setBusy(null);
    }
  }

  return (
    <section className="catalogue-pdf" aria-labelledby={`pdf-title-${slug}`}>
      <h3 id={`pdf-title-${slug}`}><FileText aria-hidden="true" size={19} /> E-book PDF</h3>
      <p id={helpId}>Upload a PDF up to 30 MB without password protection.</p>
      {attached && (
        <a className="catalogue-button" href={endpoint} aria-label={`Download PDF for ${slug.replaceAll('-', ' ')}`}>
          <Download aria-hidden="true" size={17} /> Download PDF
        </a>
      )}
      {!attached && sample && (
        <>
          <p>A sample is attached for testing. Upload the final PDF here for customer delivery.</p>
          <a className="catalogue-button" href={`${endpoint}?sample=1`}>
            <Download aria-hidden="true" size={17} /> Download sample PDF
          </a>
        </>
      )}
      <form className="catalogue-form" onSubmit={upload} aria-busy={busy === 'upload'}>
        <label htmlFor={`pdf-${slug}`}>{attached ? 'Choose a replacement PDF' : 'Choose a PDF'}</label>
        <input id={`pdf-${slug}`} type="file" name="pdf" accept=".pdf,application/pdf" required
          disabled={!!busy} aria-describedby={helpId}
          onChange={() => { setMessage(''); setError(''); }} />
        {attached && <p>Uploading a replacement overwrites the current file.</p>}
        <button className="catalogue-button catalogue-button-primary" disabled={!!busy}>
          <Upload aria-hidden="true" size={17} />
          {busy === 'upload' ? 'Uploading…' : attached ? 'Replace PDF' : 'Upload PDF'}
        </button>
      </form>
      {attached && draft && (confirmRemoval ? (
        <div className="catalogue-pdf-removal">
          <p>Remove this draft’s PDF? You can upload another file later.</p>
          <button type="button" className="catalogue-button" onClick={remove} disabled={!!busy}>
            {busy === 'remove' ? 'Removing…' : 'Confirm removal'}
          </button>
          <button type="button" className="catalogue-button" onClick={() => setConfirmRemoval(false)} disabled={!!busy}>
            Cancel
          </button>
        </div>
      ) : (
        <button type="button" className="catalogue-button" onClick={() => setConfirmRemoval(true)} disabled={!!busy}>
          Remove PDF
        </button>
      ))}
      <div role="status" className="catalogue-success">
        {busy === 'upload' ? 'Uploading PDF. Keep this page open.' : busy === 'remove' ? 'Removing PDF…' : message}
      </div>
      {error && <p role="alert" className="catalogue-error">{error}</p>}
    </section>
  );
}
