# Praveena Hub admin

1. Catalogue and admin access. Manage e-book drafts and published listings, bilingual copy, and prices in Supabase. Keep public checkout disabled until payment verification is implemented.
2. Checkout and orders. Create Razorpay orders server side, verify payment and webhooks, and provide order and refund views.
3. Customer library and delivery. Link verified purchases to accounts, generate per-page buyer watermarks, and deliver private files.
4. Release requirements. Add free guide files and bundles, approved policies and giving copy, and verify permissions and purchase-to-delivery behavior.

The separate BRD referenced in the landing-page brief was unavailable. Confirm scope and approved product details against that document before release.

## Start the admin

1. Apply the migration in `supabase/migrations` to the chosen Supabase project.
2. Copy `.env.example` to `.env.local` and set `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` locally. Use the same server-only variables in production hosting.
3. Create an email/password user in Supabase Auth. Grant that user the role by inserting their Auth user UUID into `public.store_admins` using the SQL editor.
4. Restart Next.js and visit `/admin`. Add or update the e-books, then publish approved listings.

Use a publishable key and enable HTTPS in production. The app keeps both Supabase settings server-side and uses HTTP-only admin session cookies. Database policies grant catalogue writes only to users listed in `store_admins`.

## E-book PDFs

In **Admin → Catalogue**, expand a saved e-book and use **Upload PDF**. Each listing holds one private PDF up to 30 MB without password protection. Admins can download or replace it from the same panel. A PDF can be removed from a draft with no orders. The hosting server and any reverse proxy must accept a 30,000,000-byte request body on the upload route.

## Customer accounts

Set `STORE_ORIGIN` to the production site origin. In Supabase Auth URL Configuration, allow `<origin>/account/confirm` and `<origin>/account/confirm?lang=hi`. Keep email confirmation on and configure SMTP for customer confirmation emails. Customers use separate HTTP-only session cookies and do not receive admin membership on sign-up.

### Purchased e-books

Checkout requires an account with a confirmed email. My Library lists paid orders attached to that account. Upload an unencrypted final PDF for each title and set `SUPABASE_SECRET_KEY` to a server-only Supabase secret key. The reader checks the order on every page request and sends only a rendered image with an account watermark. External screen capture remains possible. Keep the Storage bucket private. Razorpay test payments leave My Library access unchanged.

### Google sign-in

Create a web OAuth client in Google Cloud and add the Supabase Google provider callback URL as an authorized redirect URI. Enable Google in Supabase Authentication → Sign In / Providers and enter the client ID and client secret there. Keep the secret in Supabase. The app uses the same allowlisted account confirmation URLs listed above for the final sign-in redirect.

## Owner login and reporting

Set server-only `PRAVEENA_ADMIN_EMAIL` to the confirmed owner's Supabase Auth email. The owner can use `Praveena.business` or that email at admin sign-in. A database constraint permits one admin membership. Set the password privately through Supabase Auth.

The dashboard lists customer accounts and recorded orders. Paid revenue sums the amounts of orders currently marked paid in INR. Refunded orders are counted separately.

## Razorpay test checkout

Set `RAZORPAY_TEST_KEY_ID` and `RAZORPAY_TEST_KEY_SECRET` in `.env.local`, then restart Next.js. Use an `rzp_test_` key and keep the secret server-side. Open any published e-book and choose **Pay with test UPI**. Use `success@razorpay` or `failure@razorpay` in the Test Mode payment window. If verification reports a pending payment, check its status again or check capture in the Razorpay test dashboard.

The sandbox uses the catalogue price with a ₹1 minimum, or a test-only ₹99 amount while approval is pending. Test transactions appear in Razorpay Test Mode and stay separate from store orders and downloads.

For local checks without Razorpay credentials, set `STORE_ENABLE_PAYMENT_SIMULATION=true` in `.env.local`. On a loopback address, checkout offers simulated success, decline, cancellation, and pending states. Rechecking a pending simulation resolves that same attempt. Configured Razorpay test keys take precedence over the local simulator.

Sample PDFs use a separate private filename. Admins can download them from the catalogue while the final manuscript is pending. Customer delivery only uses the final PDF.
