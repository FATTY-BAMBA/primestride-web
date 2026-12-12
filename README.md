# PrimeStride AI website

The Next.js App Router site serves English at `/en` and Traditional Chinese at `/zh`. Both versions include the company story, six product walkthroughs, StrideBrain and a contact form. Vercel builds branch previews from GitHub. Merging to `main` updates production.

## Run locally

Install the locked dependencies and start the development server.

```bash
npm ci
npm run dev
```

Open [the English homepage](http://localhost:3000/en) or [the Traditional Chinese homepage](http://localhost:3000/zh).

## Editing the website

| Area | Files |
| --- | --- |
| Product names, order, links and imagery | `src/content/catalog.ts`, `public/images/work/` |
| Homepage and directory | `src/app/[locale]/page.tsx`, `src/components/Solutions.tsx`, `WorkGallery.tsx` and `Portfolio.module.css` |
| Walkthrough copy and FAQs | `src/content/product-stories.ts` |
| Product details and illustrative views | Each named route in `src/app/[locale]/products/` and the shared `ProductDetail.tsx` and `ProductExperience.tsx` components |
| About and selected work | `src/app/[locale]/about/`, `public/images/company/` |
| Platform and footer | `src/content/pillars.ts` and `src/dictionaries/{en,zh}.ts` |
| Booking | `src/app/[locale]/contact/page.tsx` and `src/components/ContactForm.tsx` |

When adding a product, use the same slug in the catalog, product route, walkthrough, icon and contact preselection map. The six named routes take precedence over the legacy generic product route. The booking page accepts `?p=<slug>` and submits to the existing Formspree endpoint.

## EduSense film

The supplied v4 school demo is served as an 80-second 1080p MP4 with Mandarin audio. The browser loads it when a visitor opens the player. The homepage, directory and product page share `src/components/EduFilm.tsx`. The English page starts with English subtitles. The Chinese page starts with subtitles off. Both provide a language selector.

Keep the MP4, `en.vtt` and `zh-Hant.vtt` in `public/media/edusense/` in sync with the 11 chapter starts in `src/content/edusense-chapters.ts`. When replacing the cut, check the expected duration, cue counts and chapter times in `tests/marketing.browser.mjs`.

## Check the marketing pages

Run `npm run build` and `npm start` on port 3000. In another terminal, run the following checks with a Playwright installation that includes Chromium and supports H.264 playback. If Playwright is installed outside this repository, set `MARKETING_PLAYWRIGHT_MODULE` to the absolute path of its `index.mjs`.

```bash
node tests/marketing.browser.mjs
node --test tests/stridebrain-*.test.mjs
```

The marketing checks exercise both languages, film seeking and captions, About navigation, product examples, quote comparison and product preselection. They do not submit a live enquiry.

## StrideBrain / AI 營運大腦

- English product name: **StrideBrain**. Chinese product name: **AI 營運大腦**. PrimeStride AI is the company.
- Product pages: `/en/stridebrain` and `/zh/stridebrain`. Content and social images live in `src/app/[locale]/stridebrain/`.
- `/stridebrain` is a short share link to the English page. Old `ai-zhanggui` page and image URLs permanently redirect to their new counterparts, retaining query parameters.
- Product enquiries use `?p=stridebrain`; the old `?p=ai-zhanggui` alias still works. The submitted interest value remains `AI 營運大腦` so existing enquiry handling stays compatible.
- Product social previews bundle their Latin and Traditional Chinese fonts locally to avoid runtime font downloads. Noto Sans regular comes from Next.js's bundled OG font; the bold Latin subset comes from `notofonts/noto-fonts` (`hinted/ttf/NotoSans/NotoSans-Bold.ttf`). License notices are in `public/fonts/`.
