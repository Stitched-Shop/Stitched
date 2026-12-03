# stitched. — going live and editing the site

The site is plain files: no server, no database, no monthly fee.
Everything you can change lives in the `content/` folder, and photos go in `images/uploads/`.
You edit all of it through the admin page at **stitchedshop.co.uk/admin**.

Total cost: £0 (you already own the domain).

---

## 1. Put the site on GitHub (once, ~10 min)

1. Make a free account at github.com (one person, or a shared company account).
2. Create a new **public** repository called `stitched`.
3. Upload everything in this folder to it (on the repository page: *Add file → Upload files*, drag the whole folder contents in, *Commit changes*).
4. Nothing to edit: `admin/config.yml` already points at `Stitched-Shop/Stitched`.

## 2. Turn on hosting with your domain (once, ~10 min + DNS wait)

1. In the repository: *Settings → Pages*. Source: **Deploy from a branch**, branch **main**, folder **/ (root)**. Save.
2. Under *Custom domain*, type `stitchedshop.co.uk` and save. (The `CNAME` file in this folder already says this.)
3. Where you bought the domain, open its DNS settings and add:

   | Type  | Name | Value                        |
   |-------|------|------------------------------|
   | A     | @    | 185.199.108.153              |
   | A     | @    | 185.199.109.153              |
   | A     | @    | 185.199.110.153              |
   | A     | @    | 185.199.111.153              |
   | CNAME | www  | Stitched-Shop.github.io |

   Remove any other A records for `@` first.
4. DNS can take up to a day. Once GitHub shows the domain as working, tick **Enforce HTTPS**.

## 3. Let each person sign in to the admin (once per person, ~3 min)

1. Each editor needs a GitHub account added to the repository (*Settings → Collaborators*).
2. Go to **stitchedshop.co.uk/admin** and click **Sign In Using Access Token**.
   The box links straight to GitHub's token page. Make a *fine-grained* token for the `stitched`
   repository with **Contents: Read and write**, copy it, paste it in.
3. The token is saved in that browser, so you only do this once per device.
   Treat it like a password. Don't share it or post it.

(Ignore the "Sign In with GitHub" button; it needs an extra login server that isn't set up.)

---

## Everyday use

**Add a piece:** Products → All pieces → *Add piece*. Fill in name, type, size, price, and drag in
photos. Photos are shrunk and converted automatically as they upload. Click **Save**.
The live site updates about a minute later.

**Mark a piece as sold:** open it, tick *Sold*, Save. It gets the "rehomed" stamp and can't be bought.

**Change wording:** Site text → pick the page → edit → Save. In headings, press Enter for a line break.

**Next drop date:** Site text → Drops page → *Next drop date and time*.

Tips
- Each piece needs a different name; the name becomes its web address.
- Portrait photos (4:5, like 1600 × 2000) look best. Main photo, a stitching close-up, and a "before" shot of the original.
- Every save is kept in GitHub's history, so nothing is ever lost. Undo by asking whoever set this up.

## Still to do before selling
- **Taking payment (Stripe Payment Links).** An adult (18+) must own the Stripe account. For each piece:
  1. In Stripe go to **Payment Links → New**, add the piece as a product at its price, quantity 1.
  2. Under **Options**, turn on **Limit the number of payments** and set it to **1**, so a 1 of 1 can't be bought twice.
  3. Turn on **Collect customers' addresses** (shipping, United Kingdom only) and add two shipping rates: **Royal Mail Tracked 48** at £4.00 and **Collect at Cockermouth School** at £0.00. Turn on **Require phone number**.
  4. Under **After payment**, choose **Don't show confirmation page** and enter `https://stitchedshop.co.uk/?paid=1`.
  5. Copy the link (starts `https://buy.stripe.com/`), paste it into the piece's **Stripe payment link** box in /admin, and save.
  6. When it sells, **Sold** ticks itself within about 5–15 minutes (see below).

- **Marking pieces sold automatically.** `.github/workflows/mark-sold.yml` runs every 5 minutes. It asks Stripe for new sales and ticks **Sold** on the matching piece, then the site rebuilds. One-time setup:
  1. In Stripe: **Developers → API keys → Create restricted key**. Name it `stitched website`. Set **Checkout Sessions: Read** and **Payment Links: Read**, leave everything else as **None**, and create it. The key starts `rk_`.
  2. In GitHub: **Stitched-Shop/Stitched → Settings → Secrets and variables → Actions → New repository secret**. Name it `STRIPE_KEY`, paste the key and save. Never share it anywhere else.
  3. In GitHub: **Actions → mark sold pieces → Run workflow** to check it. It should say "No new sales".
  - If you refund a sale, untick **Sold** in /admin. It stays unticked.
  - GitHub can run scheduled jobs a few minutes late. Stripe's one-payment limit already stops anyone buying the same piece twice in the meantime.
- The email sign-up and contact form don't send anywhere yet.
