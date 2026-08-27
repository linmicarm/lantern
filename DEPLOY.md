# Deploying Lantern

Lantern runs on two hosts:

- **Supabase** — Postgres database, Auth, and Storage (already hosted once you
  create a project).
- **Vercel** — the Next.js app.

Work through these in order. A few steps have ordering traps, called out inline.

---

## 1. Push the code to GitHub

From the project root:

```bash
git init
git add .
git commit -m "Lantern: multilingual community platform"
git branch -M main
```

Create an empty repo at https://github.com/new named `lantern` (do **not** add a
README or .gitignore — the project already has them). Then, using the URL GitHub
shows you:

```bash
git remote add origin https://github.com/<you>/lantern.git
git push -u origin main
```

> **Git Bash on Windows:** if pasting a multi-line block inserts `[200~`
> markers, paste/type these one line at a time.

---

## 2. Set up the database (do this BEFORE Vercel)

Prisma migrations run **from your own machine**, pointed at your remote Supabase
database via `.env`. So this whole step happens locally, in the project folder.

### 2a. Fill in the two database URLs in `.env`

If you haven't already:

```bash
cp .env.example .env
```

In Supabase → your project → **Settings → Database → Connection string**, there's
a dropdown:

- Copy the **Transaction pooler** string → `DATABASE_URL` (port 6543)
- Copy the **Direct connection** string → `DIRECT_URL` (port 5432)

Replace `[YOUR-PASSWORD]` in each with your actual database password. (Forgot it?
Same page has "Reset database password".)

Also fill the two auth values from **Settings → API**:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### 2b. Create the tables

```bash
npx prisma migrate dev --name init
```

This connects via `DIRECT_URL` and creates all seven tables (`User`,
`Community`, `Membership`, `Board`, `Post`, `Event`, `Resource`). It finishes
with "Your database is now in sync with your schema."

### 2c. Run the two SQL files in the Supabase dashboard

These are raw SQL, not Prisma migrations. In Supabase → **SQL Editor** → New
query, paste and **Run** each:

1. `supabase/migrations/0001_mirror_auth_users.sql` — the signup trigger that
   mirrors new auth users into the `User` table.
2. `supabase/migrations/0002_resources_bucket.sql` — the `resources` Storage
   bucket and its upload/read policies.

> **Ordering trap:** 2b MUST come before 2c. The trigger in `0001` inserts into
> `User`, so that table has to exist first. Running `0001` before `migrate dev`
> fails with "relation User does not exist".

---

## 3. Import the repo into Vercel

At https://vercel.com/new, import the `lantern` repo. Vercel auto-detects
Next.js (framework preset, build command, output dir all fill in). **Don't click
Deploy yet** — add env vars first (step 4), or the first build succeeds but the
running app crashes on missing Supabase config.

---

## 4. Environment variables in Vercel

Project Settings → **Environment Variables**. Add the same four from your `.env`:

| Name | Value |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | from Supabase Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | from Supabase Settings → API |
| `DATABASE_URL` | the **pooler** URL (port 6543) |
| `DIRECT_URL` | the **direct** URL (port 5432) |

> **Why the pooler/direct split matters on Vercel:** serverless functions open
> many short-lived connections and would exhaust a direct connection pool. The
> transaction pooler (`DATABASE_URL`) handles that; the direct URL is only for
> migrations. Hardcode both fully — don't rely on any injected reference.

Now trigger a deploy (Vercel does this automatically on push, or hit Redeploy).

---

## 5. Point Supabase Auth at the deployed URL

Once Vercel gives you a URL (`lantern-xxx.vercel.app`), go to Supabase →
**Authentication → URL Configuration**:

- Set **Site URL** to `https://lantern-xxx.vercel.app`
- Add `https://lantern-xxx.vercel.app/auth/callback` to **Redirect URLs**

> Without this, email-confirmation links redirect to `localhost` and fail in
> production.
>
> **Sharing a Supabase project with another app?** Use a wildcard redirect
> (e.g. `https://lantern-xxx.vercel.app/**`) so you don't clobber the other
> app's existing auth config.

---

## 6. First real test

This is where "typechecks" becomes "runs" — including flows nothing could
exercise until now.

For a smooth first test, temporarily turn **off** email confirmation in Supabase
→ Authentication → Providers → Email (signup then gives a session immediately,
no inbox round-trip). Turn it back on for real use.

Walk the loop:

- [ ] Visit the deployed URL → landing page loads (no auth needed)
- [ ] Sign up → **proves the trigger** (a `User` row gets mirrored)
- [ ] `/new` → create a community → **proves the `createCommunity` transaction**
      (community + owner + General board, atomically)
- [ ] Open the board, write a post → proves the guard + write chain
- [ ] `/c/<slug>/resources` → upload a file → **proves the Storage flow**

### If something breaks

- **Build fails:** check Vercel's build logs. The usual culprit is `prisma
  generate` not running — but `package.json`'s `build` script chains it, so
  you're covered.
- **App loads but every page errors:** almost always a missing or wrong env var
  (step 4).
- **Signup works but pages crash on first load:** the trigger didn't run, so
  there's no `User` row (step 2c).
- **Uploads fail:** the Storage bucket/policies didn't run (step 2c, file 2).
- **Runtime errors:** Vercel → your project → the deployment → **Functions** tab
  shows server-side logs.
