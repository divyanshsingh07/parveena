import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowUpRight, BookOpen, ChevronDown, LayoutDashboard, LogOut, Plus } from 'lucide-react';
import { adminClient, verifyAdmin } from '@/lib/supabase';
import { testAmount } from '@/lib/razorpay-test';
import { saveEbook, signOut } from '../actions';
import { listCataloguePdfs } from '../catalogue-files';
import { PdfUpload } from './pdf-upload';
import './catalogue.css';

type EditableEbook = {
  slug: string;
  title: string;
  description: string;
  category: string;
  title_hi: string;
  description_hi: string;
  category_hi: string;
  price_paise: number | null;
  published: boolean;
};

const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

function EbookForm({ book }: { book?: EditableEbook }) {
  return (
    <form action={saveEbook} className="catalogue-form catalogue-editor">
      <h3>Listing details</h3>
      <input type="hidden" name="mode" value={book ? 'edit' : 'create'} />
      {book && <input type="hidden" name="slug" value={book.slug} />}
      <div className="catalogue-fields">
        <label>English title
          <input name="title" maxLength={160} defaultValue={book?.title} required />
        </label>
        <label>Category
          <input name="category" maxLength={100} defaultValue={book?.category} required />
        </label>
      </div>
      <label>English description
        <textarea name="description" rows={3} maxLength={1200} defaultValue={book?.description} required />
      </label>
      <div className="catalogue-fields">
        <label>Price (INR)
          <input name="price" type="number" min="0.01" max="21474836.47" step="0.01"
            inputMode="decimal" defaultValue={book?.price_paise != null ? book.price_paise / 100 : undefined} />
        </label>
        {!book && (
          <label>Product URL slug
            <input name="slug" maxLength={80} pattern="[a-z0-9]+(-[a-z0-9]+)*" required
              autoCapitalize="none" spellCheck={false} aria-describedby="catalogue-slug-help" />
            <small id="catalogue-slug-help">Use lowercase letters, numbers, and hyphens.</small>
          </label>
        )}
      </div>
      <details className="catalogue-translation">
        <summary>Hindi translation <small>Optional</small><ChevronDown aria-hidden="true" size={17} /></summary>
        <div className="catalogue-fields">
          <label>Hindi title<input name="title_hi" lang="hi" maxLength={160} defaultValue={book?.title_hi} /></label>
          <label>Hindi category<input name="category_hi" lang="hi" maxLength={100} defaultValue={book?.category_hi} /></label>
        </div>
        <label>Hindi description
          <textarea name="description_hi" lang="hi" rows={3} maxLength={1200} defaultValue={book?.description_hi} />
        </label>
      </details>
      <label className="catalogue-publish">
        <input name="published" type="checkbox" defaultChecked={book?.published} /> Publish in the store
      </label>
      <button className="catalogue-button catalogue-button-primary">{book ? 'Save listing' : 'Create e-book'}</button>
    </form>
  );
}

const messages: Record<string, string> = {
  saved: 'E-book saved.',
  invalid: 'Check the title, category, description, slug, and price.',
  failed: 'The e-book could not be saved. Check your entries and try again.',
  duplicate: 'That URL slug is already in use. Choose a different slug or edit the existing e-book.',
};

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ status?: string; edit?: string }> }) {
  const client = await adminClient();
  if (!client || !(await verifyAdmin(client))) redirect('/admin/login');
  const { status, edit } = await searchParams;
  const [{ data, error }, files] = await Promise.all([
    client.from('store_ebooks').select('*').order('title'),
    listCataloguePdfs(client),
  ]);
  const books: EditableEbook[] = data ?? [];
  const published = books.filter((book) => book.published);
  const missingPrices = published.filter((book) => book.price_paise === null).length;
  const missingPdfs = files && books.filter((book) => !files.has(`${book.slug}.pdf`)).length;
  const message = status && Object.hasOwn(messages, status) ? messages[status] : null;
  const feedback = message && (
    <p className={status === 'saved' ? 'catalogue-success' : 'catalogue-error'}
      role={status === 'saved' ? 'status' : 'alert'}>{message}</p>
  );

  return (
    <div className="catalogue-admin">
      <header className="catalogue-nav">
        <Link className="catalogue-brand" href="/library">
          <span className="brand-symbol" aria-hidden="true">P<span>.</span></span> Praveena Hub
        </Link>
        <nav aria-label="Admin navigation">
          <Link href="/admin"><LayoutDashboard aria-hidden="true" size={17} /> Dashboard</Link>
          <Link href="/admin/catalogue" aria-current="page">Catalogue</Link>
          <Link href="/library" className="catalogue-store-link">View store <ArrowUpRight aria-hidden="true" size={16} /></Link>
          <form action={signOut}><button><LogOut aria-hidden="true" size={17} /> Sign out</button></form>
        </nav>
      </header>

      <main className="catalogue-sheet" id="main-content">
        <div className="catalogue-heading">
          <div><h1>E-book catalogue</h1><p>Manage listings, prices, and private PDF files.</p></div>
          {!error && <Link className="catalogue-button catalogue-button-primary" href="/admin/catalogue?edit=new-book#new-book">
            <Plus aria-hidden="true" size={19} /> Add an e-book
          </Link>}
        </div>
        {error ? <p role="alert" className="catalogue-error">Could not load the catalogue. Refresh the page to try again.</p> : (
          <>
            <dl className="catalogue-totals">
              <div><dt>Published</dt><dd>{published.length}</dd></div>
              <div><dt>Drafts</dt><dd>{books.length - published.length}</dd></div>
              <div><dt>Published without an approved price</dt><dd>{missingPrices}</dd></div>
              <div><dt>Without a final PDF</dt><dd>{missingPdfs ?? 'Unavailable'}</dd></div>
            </dl>

            {files === null && <p role="alert" className="catalogue-error">Could not check PDF storage. Refresh the page to try again.</p>}

            {edit === 'new-book' && (
              <section id="new-book" className="catalogue-new" aria-labelledby="new-book-title" tabIndex={-1}>
                <div className="catalogue-list-heading"><h2 id="new-book-title">Add an e-book</h2>
                  <Link className="catalogue-button" href="/admin/catalogue">Cancel</Link>
                </div>
                <p>Save the listing first, then attach its PDF.</p>
                {feedback}
                <EbookForm />
              </section>
            )}

            <section className="catalogue-list" aria-labelledby="catalogue-list-title">
              <div className="catalogue-list-heading"><h2 id="catalogue-list-title">All e-books</h2><span>{books.length} total</span></div>
              {books.length === 0 && <p className="catalogue-empty">Add your first e-book to start the catalogue.</p>}
              {books.map((book) => {
                const id = `book-${book.slug}`;
                const attached = files?.has(`${book.slug}.pdf`) ?? false;
                const sample = files?.has(`${book.slug}.sample.pdf`) ?? false;
                return (
                  <details key={book.slug} className="catalogue-book" id={id} open={edit === id}>
                    <summary>
                      <BookOpen className="catalogue-book-icon" aria-hidden="true" size={20} />
                      <span className="catalogue-book-name"><strong>{book.title}</strong><small>{book.category}</small></span>
                      <span className="catalogue-book-meta">
                        <span className={book.published ? 'catalogue-published' : ''}>{book.published ? 'Published' : 'Draft'}</span>
                        <span className={book.price_paise === null ? 'catalogue-missing' : ''}>
                          {book.price_paise === null ? `${inr.format(testAmount() / 100)} test price` : inr.format(book.price_paise / 100)}
                        </span>
                        <span className={attached ? 'catalogue-published' : ''}>
                          {files === null ? 'PDF status unavailable' : attached ? 'PDF attached' : sample ? 'Sample PDF' : 'No PDF'}
                        </span>
                      </span>
                      <ChevronDown className="catalogue-chevron" aria-hidden="true" size={19} />
                    </summary>
                    <div className="catalogue-book-body">
                      {edit === id && feedback}
                      <div className="catalogue-edit-grid">
                        <EbookForm book={book} />
                        {files !== null && <PdfUpload slug={book.slug} attached={attached} sample={sample} draft={!book.published} />}
                      </div>
                    </div>
                  </details>
                );
              })}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
