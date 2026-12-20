import Link from 'next/link';
import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import { adminClient, getAdmin } from '@/lib/supabase';
import { paymentSimulationEnabled, razorpayTestConfig } from '@/lib/razorpay-test';
import { purchasedPdfStorage } from '@/lib/purchased-pdf';
import { signOut } from './actions';
import { listCataloguePdfs } from './catalogue-files';

const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });
const date = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'Asia/Kolkata' });

const pageSize = 25;

type OrderRow = {
  id: string;
  product_title: string;
  amount_paise: number;
  status: string;
  created_at: string;
  store_customers: { email: string | null } | null;
};

function pageNumber(value: string | undefined) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 && parsed <= 100000 ? parsed : 1;
}

function PageLinks({ tab, page, ordersPage, customersPage, hasNext }: {
  tab: 'orders' | 'customers'; page: number; ordersPage: number; customersPage: number; hasNext: boolean;
}) {
  const href = (number: number) => `/admin?orders=${tab === 'orders' ? number : ordersPage}&customers=${tab === 'customers' ? number : customersPage}#${tab}`;
  return (
    <nav className="flex gap-4" aria-label={`${tab} pages`}>
      {page > 1 && <Link className="text-link" href={href(page - 1)}>Previous page</Link>}
      {hasNext && <Link className="text-link" href={href(page + 1)}>Next page</Link>}
    </nav>
  );
}

export default async function AdminDashboard({ searchParams }: {
  searchParams: Promise<{ orders?: string; customers?: string }>;
}) {
  const client = await adminClient();
  if (!client) redirect('/admin/login');
  const admin = await getAdmin(client);
  if (!admin) redirect('/admin/login');

  const params = await searchParams;
  const ordersPage = pageNumber(params.orders);
  const customersPage = pageNumber(params.customers);
  const orderStart = (ordersPage - 1) * pageSize;
  const customerStart = (customersPage - 1) * pageSize;
  const [totals, orders, customers, published, files] = await Promise.all([
    client.from('store_admin_totals').select('*').single(),
    client.from('store_orders').select('id,product_title,amount_paise,status,created_at,store_customers(email)').order('created_at', { ascending: false }).order('id').range(orderStart, orderStart + pageSize).overrideTypes<OrderRow[], { merge: false }>(),
    client.from('store_customers').select('user_id,email,created_at').neq('user_id', admin.id).order('created_at', { ascending: false }).order('user_id').range(customerStart, customerStart + pageSize),
    client.from('store_ebooks').select('slug,price_paise').eq('published', true),
    listCataloguePdfs(client),
  ]);

  const missingPrices = published.data?.filter((book) => book.price_paise === null).length;
  const missingPdfs = files && published.data?.filter((book) => !files.has(`${book.slug}.pdf`)).length;
  const samplePdfs = files && published.data?.filter((book) =>
    files.has(`${book.slug}.sample.pdf`) && !files.has(`${book.slug}.pdf`)).length;
  const paymentSetup = razorpayTestConfig() ? 'Keys configured' : paymentSimulationEnabled((await headers()).get('host'))
    ? 'Local simulator enabled' : 'Test keys needed';
  return (
    <main className="container store-shell storefront">
      <div className="store-nav">
        <Link className="store-brand" href="/library">PRAVEENA HUB</Link>
        <div className="flex flex-wrap items-center gap-5">
          <Link className="text-link" href="/admin/catalogue">Manage catalogue</Link>
          <form action={signOut}><button className="text-link">Sign out</button></form>
        </div>
      </div>
      <header className="shop-heading"><h1>Store dashboard</h1></header>
      <section className="checkout-details mb-5" aria-labelledby="setup-heading">
        <h2 id="setup-heading">Store setup</h2>
        <dl className="mt-4 grid gap-0">
          {[
            ['Published e-books without an approved price', missingPrices ?? 'Unavailable'],
            ['Published e-books without a final PDF', missingPdfs ?? 'Unavailable'],
            ['Published e-books with sample PDFs only', samplePdfs ?? 'Unavailable'],
            ['Razorpay test checkout', paymentSetup],
            ['PDF delivery', purchasedPdfStorage() ? 'Storage key configured' : 'Supabase secret key needed'],
            ['Live checkout', 'Payment recording and webhooks pending'],
          ].map(([label, value]) => (
            <div className="flex flex-wrap justify-between gap-x-5 gap-y-1 border-b border-(--border) py-2.5" key={label}>
              <dt>{label}</dt><dd className="font-bold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <Link href="/admin/catalogue" className="button button-primary mt-4">Update prices and PDFs</Link>
      </section>
      {totals.error ? <p role="alert">Could not load dashboard totals. Refresh to try again.</p> : (
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ['Customer accounts', totals.data.customers],
            ['Paid orders', totals.data.paid_orders],
            ['Paid revenue', inr.format(Number(totals.data.paid_paise) / 100)],
            ['Refunded orders', totals.data.refunded_orders],
          ].map(([label, value]) => (
            <div key={label} className="checkout-details !p-4"><dt>{label}</dt><dd className="text-xl font-bold">{value}</dd></div>
          ))}
        </dl>
      )}
      <section className="checkout-details mt-5" id="orders" aria-labelledby="orders-heading">
        <h2 id="orders-heading">Orders</h2>
        {orders.error ? <p role="alert">Could not load orders. Refresh to try again.</p> :
          !orders.data.length ? <p>{ordersPage > 1 ? 'No orders on this page.' : 'No orders recorded yet.'}</p> : (
          <ul className="grid gap-3">
            {orders.data.slice(0, pageSize).map((order) => (
              <li key={order.id} className="border-b border-border pb-3">
                <strong>{order.product_title}</strong> · {inr.format(order.amount_paise / 100)} · {order.status}
                <p className="break-words">{date.format(new Date(order.created_at))} · {order.store_customers?.email ?? 'Buyer unavailable'}</p>
              </li>
            ))}
          </ul>
        )}
        <PageLinks tab="orders" page={ordersPage} ordersPage={ordersPage} customersPage={customersPage} hasNext={(orders.data?.length ?? 0) > pageSize} />
      </section>
      <section className="checkout-details mt-5" id="customers" aria-labelledby="customers-heading">
        <h2 id="customers-heading">Customer accounts</h2>
        {customers.error ? <p role="alert">Could not load customer accounts. Refresh to try again.</p> :
          !customers.data.length ? <p>{customersPage > 1 ? 'No customer accounts on this page.' : 'No customer accounts yet.'}</p> : (
          <ul className="grid gap-2">
            {customers.data?.slice(0, pageSize).map((customer) => (
              <li key={customer.user_id} className="break-words">{customer.email ?? 'No email'} · {date.format(new Date(customer.created_at))}</li>
            ))}
          </ul>
        )}
        <PageLinks tab="customers" page={customersPage} ordersPage={ordersPage} customersPage={customersPage} hasNext={(customers.data?.length ?? 0) > pageSize} />
      </section>
    </main>
  );
}
