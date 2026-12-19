# Salvation Streams Outreach Missions — Website

A React + Vite + Tailwind implementation of the Salvation Streams marketing site, built from the approved
Google Stitch design.

## Getting started

```bash
npm install
cp .dev.vars.example .dev.vars   # signs you in to /admin on localhost
npm run build                    # the Worker needs a dist folder to start
npm run db:migrate               # creates the local database
npm run seed                     # loads the sample content
```

Then run these in two terminals:

```bash
npm run dev:worker   # API and uploaded images, http://localhost:8787
npm run dev          # the site, http://localhost:5173 (admin at /admin)
```

None of this touches Cloudflare: the local database and images live in `.wrangler/`. Run the tests with `npm test`.

## Editing content (for editors)

Go to `/admin` and sign in with the code sent to your email.

- **Events, Sermons, Testimonies:** add or edit an item, then choose **Publish**, or **Save as draft** to keep it
  hidden. **Unpublish** hides something without deleting it.
- **Site photos:** replace any fixed photo on the site, and describe it for blind visitors. **Use original** undoes it.
- **Giving:** the bank accounts, online giving link, funds and spending breakdown on the Give page. Check account
  numbers carefully; the page shows who saved last.
- **Stats:** the lines under the Home headline, the Home impact counters and each activity's figure.
- Changes show on the site within about a minute. Events move to "Past Events" by themselves.
- RSVP and Watch buttons appear only when you fill in the link.

## Hosting (Cloudflare)

One Worker (`worker/`) serves the built site, the content API and uploaded images. Text is in D1, images are in R2.

### Use the right account

This project may belong to a different Cloudflare account from your usual wrangler login. Give it its own:

```bash
npx wrangler auth create salvation-streams        # sign in to the ministry's account
npx wrangler auth activate salvation-streams .    # use that login in this folder only
npx wrangler whoami                               # check before going further
```

Put the account ID in `wrangler.jsonc`. Wrangler then refuses to deploy anywhere else.

### First deployment

1. In the dashboard, add the domain and enable R2.
2. `npx wrangler d1 create salvation-streams`, and put the ID it prints in `wrangler.jsonc`.
3. `npx wrangler r2 bucket create salvationstreams` (skip if it already exists)
4. `npm run db:migrate:remote`, then `npm run seed:remote` for the sample content (optional).
5. In Zero Trust > Access, create one self-hosted application covering `<domain>/admin*` and `<domain>/api/admin*`.
   Use one-time PIN login and allow only the editors' email addresses. Put its AUD tag and your team domain in
   `wrangler.jsonc`. Until both are set, the admin API refuses everyone.
6. `npm run deploy`, attach the domain to the Worker, then set `workers_dev` to `false` and deploy again.

To add or remove an editor later, change the email list in that Access application.

## Tech stack (intentionally small)

- **React 18** + **React Router** — pages and navigation
- **Vite** — dev server / build tool
- **Tailwind CSS** — styling, using the exact color tokens from the approved design
- **lucide-react** — icon set (matches the icon style used throughout the Stitch design)

- **Cloudflare Workers, D1 and R2** — hosting, editable content and uploaded images

No state management library and no external CMS.

## Replacing placeholder images

**Every image in the site is a placeholder.** Replace them at `/admin`: fixed photos under **Site photos**, and the rest
on each event, sermon or testimony. Logos are the exception: they are files in `src/assets/images/`.

### Image inventory (what to shoot / source)

| Location in site | File | Suggested real photo |
|---|---|---|
| Home hero | `hero-crusade-crowd.jpg` | Wide shot of a crusade or outreach crowd |
| About hero | `about-hero-global-unity.jpg` | Diverse congregation / global gathering |
| Pastor portrait | `pastor-john-doe-portrait.jpg` | Professional portrait of the pastor |
| Leadership (x4) | `leader-*.jpg` | Headshots of ministry leadership |
| Activities (x4) | `activity-*.jpg` | Real photos from each program |
| Events (x3) | `event-*.jpg` | Photos from past/upcoming events |
| Testimonies (x4) | `testimony-*.jpg` | Photos/video stills of the people giving testimony |
| Sermons (x4) | `sermon-*.jpg` | Video thumbnails / pastor preaching stills |
| Give page | `give-hands-water.jpg` | Hands, water, or giving-themed image |
| Logo | `logo.webp`, `public/favicon.png` | Built from `scripts/logo/logo.jpg`: run `python3 scripts/logo/build.py` after replacing it |

## Editing text content

All other copy (headlines, bios, leadership names, activities, nav labels, social URLs) lives in
`src/data/siteContent.js` and needs a deployment to change.

## Project structure

```
src/
  assets/images/     placeholder images + logos (replace these)
  components/        shared UI: Header, Footer, Button, Section, SmartImage, Icon, AnimatedCounter
  admin/             the /admin page, loaded separately from the public site
  data/
    siteContent.js   fixed copy + default images
    ContentProvider  loads events, sermons, testimonies and replaced photos
  pages/             one file per route (Home, About, Activities, Events, Testimonies, Sermons, Give, ...)
  App.jsx            route definitions
  main.jsx           app entry point
shared/              content fields + photo slots, used by both the Worker and the admin page
worker/              content API, image uploads, sign-in check
migrations/          database schema
scripts/seed/        sample content, loaded once
```

## Design decisions carried over from the approved Stitch design

- Color palette: high-contrast **Black / Red / White** system — a near-black canvas (`#08080A`) with
  Signal Red (`#E50914`) as the single accent (links, icons, CTAs) and off-white (`#FAFAFA`) type.
  See `tailwind.config.js`.
- Fonts: Righteous (headings) + Inter (body), loaded via Google Fonts in `index.html`.
- Motion: subtle scroll reveals (`Reveal.jsx` / `Section`), staggered hero entrance, animated nav
  underline, card hover lift, button shine, and a red marquee ticker — all honoring
  `prefers-reduced-motion` (see `src/index.css`).
- Sticky nav with a visually distinct "Give" button, always reachable while scrolling.
- Testimony videos show "Captions on" by default instead of an "Enable Sound" toggle (accessibility fix).
- Impact counters include a visible "Updated [date] — see full impact report" line for credibility.
- Every partner/leadership/testimony image is distinct — no repeated placeholder logos.
- Single H1 per page, consistent heading hierarchy, no duplicated sections.
- Events page includes country/activity filters and a clear "RSVP" vs. "Book Pastor [Charles Owie]" split CTA.
- Give page shows fund designation, one-time/monthly toggle, and a transparent spending breakdown before payment.

## Known TODOs before going live

- Add the real bank accounts at `/admin/giving`. Until then the Give page asks donors to email.
- Wire the newsletter/subscribe forms (Sermons page) to a real email provider.
- Replace all placeholder images (see table above) and the sample events, sermons and testimonies.
- Replace the sample leadership names in `siteContent.js`.
- Replace `Privacy.jsx` / `Terms.jsx` placeholder text with real legal copy.
- The "Book" button on events has no destination yet.

All for now
