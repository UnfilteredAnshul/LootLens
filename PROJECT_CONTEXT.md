# LootLens — Project Context

> See through the gimmicks. Pay the right price.

A mobile-first PWA that busts retail marketing gimmicks (decoy pricing, shrinkflation,
fake discounts, combo traps, flat-multiplier packs) and tells shoppers — in seconds — which
pack actually gives them the best price per unit. Zero-dependency vanilla JS, no build step.
Global audience with multi-currency support (52 currencies with searchable dropdown).
Live on Vercel (project `lootlens`, https://lootlens-two.vercel.app) — a tool home page (multi-pack compare by
default) plus an SEO blog of short money-saving guides that funnel readers to the tool.

---

## 1. Vision & Audience

**Problem:** FMCG packaging is engineered to confuse. "50% EXTRA FREE" sounds like 50% off
(it is 33% off). A 150g pack sits next to a 200g pack priced to make the 200g look heroic.
Chips come in 100g/$1, 200g/$2, 300g/$3 — identical unit price, zero benefit for going big,
yet the big pack *feels* like a deal. Shoppers lose real money every week to arithmetic they
never get to do at the shelf.

**Audience:** Smartphone-first grocery shoppers worldwide. 99% of sessions will be one-handed,
in-store, on a phone, with ~20 seconds of attention. No logins. No signups. Instant utility.

**Product promise:** Type prices and sizes → instantly see ranked value, real savings, and a
plain-language verdict on which tricks are being played on you.

## 2. Scope

### In scope (v1)
- **Compare** — add up to 8 packs (name optional, price, qty, unit g/kg/ml/L/pcs). Live ranking
  by normalized price-per-unit, animated bars, winner highlight, savings summary vs worst pick.
- **Scan** (gimmick tools):
  - *Claim Check* — verify a "X% OFF" claim against original & sale price.
  - *Extra-Free Math* — convert "Y% extra free" into its true equivalent % off.
  - *Shrink Check* — old pack vs new pack; exposes hidden price hikes behind smaller sizes.
  - *Bundle Check* — is the combo actually cheaper than buying parts separately?
- **Learn** — an SEO-rich encyclopedia of the 7 most common gimmicks with formulas and worked
  examples, plus FAQ (mirrored into JSON-LD `FAQPage` for rich results).
- **Standalone guide pages** — 4 SEO-optimized HTML pages (`guide-claim-check.html`,
  `guide-extra-free.html`, `guide-shrinkflation.html`, `guide-bundle-trap.html`) with HowTo
  schema, full content, and ad placements.
- **Blog** — `blog/index.html` plus 7 short posts targeting money-saving search queries
  (save on groceries without coupons, coupon codes that work, price-per-unit calculator,
  spot fake discounts, extra-free vs % off, shrinkflation examples, bundle traps). Each
  post ends in a CTA to the tool; posts carry ads (see Section 11). Blog bottom nav uses
  real anchors (`/#compare`, `/#scan`, `/#learn`) with inline SVG icons.
- **Privacy policy** — `privacy.html` with WebPage schema, indexable.
- **Terms of Service** — `terms.html`, EU-oriented (GDPR rights, consumer rights under
  Directive (EU) 2019/770, advertising disclosure, acceptable use, liability limits that
  preserve mandatory EU consumer protections).
- PWA install + offline shell, share sheet integration. Persistence is minimal by design:
  only the chosen currency, last view, and seq counter are stored. Item values are never
  persisted — compare fields always start empty; only "Try a trick" pre-fills them.
- Multi-currency support — 52 currencies (USD, EUR, GBP, INR, JPY, CNY, KRW, BRL, MXN,
  AUD, CAD, SGD, AED, SAR, ZAR, NGN, EGP, THB, IDR, PHP, CHF, SEK, NOK, DKK, PLN, CZK,
  HUF, RON, TRY, RUB, CLP, COP, PEN, ARS, UYU, VND, MYR, TWD, HKD, NZD, PKR, BDT, ILS,
  KWD, QAR, OMR, BHD, JOD, GHS, KES, MAD, KZT).
- **404 page** — custom 404 with navigation links.
- **AI-friendly content** — `llms.txt` and `llms-full.txt` for LLM context.
- Full ad integration with 3 ad networks (see Section 11).

### Out of scope (v1)
- Barcode scanning / product database (roadmap v2).
- Backend, accounts, cloud sync. Everything stays on-device.

## 3. Architecture

**Stack:** Vanilla ES modules + handcrafted CSS. **Zero npm runtime dependencies, zero build
step.** Rationale:

| Decision | Why |
|---|---|
| No framework | The app is one screen of inputs + computed output. Framework cost (bundle weight, hydration, tooling fragility on Windows) buys nothing here. Instant TTI is the feature. |
| Pure-function engine (`assets/js/engine.js`) shared browser↔Node | Same code powers the UI and the test suite via `node --test`. No jsdom needed. |
| Static-first HTML | Hero, Learn content, and FAQ are real crawlable HTML (SEO), while calculators hydrate client-side. |
| CSS custom-property design system | Tokens → consistent polish; `prefers-reduced-motion` respected globally. |
| WAAPI (`element.animate`) + CSS transitions | Buttery, interruptible animations without a library; View Transitions-style tab fades. |

```
LootLens/
├── index.html              # semantic shell: hero, scan tools, compare, learn, FAQ, JSON-LD
├── terms.html              # terms of service (EU-oriented, indexable)
├── privacy.html            # privacy policy (indexable, WebPage schema)
├── blog/                   # SEO blog: index + 7 money-saving guides (ads via blog-ads.js)
├── 404.html                # custom 404 with navigation
├── guide-claim-check.html  # standalone guide (HowTo schema)
├── guide-extra-free.html   # standalone guide (HowTo schema)
├── guide-shrinkflation.html# standalone guide (HowTo schema)
├── guide-bundle-trap.html  # standalone guide (HowTo schema)
├── llms.txt                # AI-friendly site summary
├── llms-full.txt           # full documentation for LLMs
├── assets/
│   ├── css/style.css       # design system + components + motion
│   ├── js/engine.js        # PURE logic: units, ranking, all detectors (no DOM)
│   ├── js/format.js        # multi-currency formatting (52 currencies + search metadata)
│   ├── js/app.js           # state, rendering, events, animations (items not persisted)
│   ├── js/blog-ads.js      # lazy ad loader for blog pages (IntersectionObserver, srcdoc)
│   └── icons/              # favicon.svg, PWA PNGs, og.png
├── tests/engine.test.js    # node:test suite (~25 assertions)
├── sw.js                   # self-destructing service worker (clears stale caches)
├── site.webmanifest
├── robots.txt / sitemap.xml
├── scripts/dev-server.mjs  # static server: canonical 301s (/blog→/blog/, /index.html→/), real 404.html body
├── favicon.ico             # root favicon (browsers/Google request /favicon.ico)
├── AD_PLACEMENTS.md        # comprehensive ad placement documentation
└── PROJECT_CONTEXT.md      # this file
```

## 4. Gimmick Taxonomy & Detection Formulas

The engine normalizes everything to base units (g, ml, pc) then applies deterministic rules.
All thresholds are documented constants so tests pin behavior.

| # | Gimmick | Detection | Verdict copy intent |
|---|---|---|---|
| 1 | **Flat multiplier packs** (chips 10/20/30 for 100/200/300g) | All PPUs within 2% spread | "Bigger gives you nothing here — same price/gram" |
| 2 | **Decoy option** (asymmetric dominance) | For ≥3 options: candidate D exists where target T has better PPU (>2% better), larger qty, and ticket price within ±35% | "This size only exists to make that one look good" |
| 3 | **Inflated % OFF claim** | actual% = (MRP − sale)/MRP×100 vs claimed%; honest if Δ ≤ 1pp | "Claimed 40% off? It's really 28%" |
| 4 | **"Extra free" illusion** | true % off = extra/(100+extra)×100 (e.g., 50% extra = 33.3% off) | "The free stuff is smaller than it looks" |
| 5 | **Shrinkflation** | same/near price but qty down ⇒ PPU rise = (newPPU−oldPPU)/oldPPU×100 | "You're paying 11% more per gram and nobody told you" |
| 6 | **Combo/bundle trap** | saving% = (Σparts − combo)/Σparts×100; trap if < 5%, good if ≥ 15% | "The combo saves you $4 on $160. That's not a deal." |
| 7 | **Charm pricing** ($99 endings) | integer price ends in 9 | Informational nudge to compare per-unit instead |
| 8 | **Cross-unit confusion** | items grouped by dimension (mass/volume/count); never mixed | Prevents garbage comparisons silently |

Savings summary: best PPU vs worst PPU among user's picks → absolute and % saved by choosing right.

## 5. Engine API (stable contract)

```js
normUnit(u) → 'g'|'kg'|'ml'|'l'|'pc'|null          // alias-tolerant ('grams', 'ltr', 'pieces'…)
toBaseQty(qty, unit) → number                      // throws on qty ≤ 0 / unknown unit
pricePerUnit(price, qty, unit) → number            // throws on price ≤ 0
prepareItems(items) → prepared[]                   // drops invalid rows, annotates dim/baseQty/ppu
rank(prepared) → sorted[]                          // rank, isBest, deltaPct vs winner
analyze(items) → { groups[{dim,ranked}], verdicts[], primary }
percentOff(original, sale) / verifyClaim(o, s, claimedPct, tol=1) → status
extraFreePercentOff(extraPct)
shrinkflation({oldPrice,oldQty,oldUnit,newPrice,newQty,newUnit})
bundleCheck(comboPrice, partPrices[]) → {sum,saving,savingPct,verdict:'trap'|'ok'|'great'}
isCharmEnding(price)
```

## 6. UX / Motion Guidelines

- **Design theme:** Premium dark slate (#09090b) with vibrant teal accent (#06b6d4). Frosted glass
  only on header and bottom nav (blur 24px). No glow effects, no gradient hero blobs,
  flat surfaces with hairline borders; teal is reserved for primary actions and active states.
- **Typography:** SF Pro Display / SF Pro Text system font stack. 26px bold brand name, 17px body,
  proper weight hierarchy (600 headings, 500 body, 400 muted).
- **One-thumb reachability:** primary actions bottom-anchored; max content width 640px;
  sticky glass bottom-nav with safe-area insets. Four tabs, identical structure
  (icon + label + caption): Compare/Multiple packs, Scan/Single pack, Learn/Retail tricks,
  Blog/Save money. On blog pages the tabs are real anchors to `/#compare` etc.; on the home
  page they are buttons. Home accepts both `?view=scan` and `#scan` deep links (URL wins
  over stored view, including on first visit).
- **Motion language:** 200–320ms, `cubic-bezier(0.16,1,0.3,1)`; staggered card entrances;
  bar-grow reveals; count-up savings; crown pop on winner; press-scale 0.97 feedback;
  haptics via `navigator.vibrate` where supported.
- **Accessibility:** AA contrast on dark theme, visible focus rings, aria-live results region,
  48px touch targets, full `prefers-reduced-motion` support.
- **Performance:** zero external requests (except ad networks + Font Awesome CDN); fonts = system
  stack; reserved ad space (no CLS); service-worker cached shell → sub-second repeat loads.
- **Currency selector:** Custom dropdown with search bar. Searches by code, name, country, and
  aliases (e.g., "rupee" finds INR, PKR, BDT). 52 currencies grouped by region.
  Rows show a symbol chip + code + name, with a teal check on the saved currency.
  The prompt shows only when no currency was ever saved (checked via localStorage,
  not the in-memory default).

## 7. SEO Plan

- Title/description targeting "price per unit calculator", "unit price comparison",
  "shrinkflation", "marketing gimmicks grocery" — global, not India-specific.
- Semantic HTML5 landmarks, single H1, descriptive H2s, crawlable Learn/FAQ content server-side.
- Structured data: `WebApplication` + `FAQPage` + `HowTo` + `BreadcrumbList` + `WebPage`
  with `SpeakableSpecification` for voice assistants.
- 4 standalone guide pages with full crawlable content, HowTo schema, OG/Twitter cards.
- `sitemap.xml` (15 URLs: home, privacy, terms, 4 guides, blog index, 7 posts),
  resubmitted to Google Search Console and Bing Webmaster after changes.
  Verified in both (GSC siteOwner, Bing verified).
- Indexing hygiene: server 301s `/index.html`→`/`, `/blog/index.html`→`/blog/`,
  `/blog`→`/blog/`; fragment nav links (`/#scan`) avoid query-string duplicates;
  root `/favicon.ico` served; `404.html` is intentionally `noindex`
  (GSC "Excluded by noindex" for that URL is correct behaviour, not an error).
- Analytics: Yandex Metrika counter (id 114986846) on home + all blog pages.
- `llms.txt` and `llms-full.txt` for AI/LLM context.
- OG/Twitter meta tags on all pages (og:image, og:locale, twitter:site, twitter:creator).
- CWV-by-design: no render-blocking third parties (except ad scripts), deferred module JS.

## 8. Dev Server & Deployment

- **Dev server:** `npm run dev` — user runs from VS Code, never from agent.
- **Deployment (current):** Vercel project `lootlens` in team `anshul-rajpals-projects`
  (created via Vercel MCP + CLI). Live production URL: `https://lootlens-two.vercel.app`
  (bare `lootlens.vercel.app` was already taken by someone else). GitHub auto-deploy is
  NOT connected yet — Vercel's GitHub app can't see `UnfilteredAnshul/LootLens`
  (`repo_not_found` via MCP and CLI), so deploys are manual from the repo folder:
  `npx vercel build --yes --environment production` then `npx vercel deploy --prebuilt --prod`
  (or plain `npx vercel deploy --prod` for a remote build). Static serving only.
  CRITICAL setting: project `outputDirectory` must be `"."` — with `null` the static
  builder only serves `public/` (duplicate favicons) and every page 404s.
  `vercel.json` carries the canonical redirects (`/index.html`→`/`,
  `/blog/index.html`→`/blog/`, `/blog`→`/blog/`, served as 308).
  Canonical/OG/schema URLs in pages still reference the old `lootlens.antideploy.com`
  host — SEO host migration intentionally left to the owner (search engines must be
  re-verified for the new host).
- **Previous host:** Antideploy (stopped, Dec 2026). Was live at
  `https://lootlens.antideploy.com`, app `a80f2a5a-d5d2-48d2-9ac8-799446bb56df`,
  deployed via direct API tarball POSTs (token in `~/.antideploy/config.json`, never print/commit).
  Antideploy/Fly builder timeouts (`fly-builder-... did not start in time`) were infra flakes.
- **GitHub accounts:** `UnfilteredAnshul` (Anshul), `shreyanotfound404` (Shreya), `buildwithsimran` (Simran).
- **Important:** Never push code unless user explicitly says so.

## 9. Testing Strategy

- `node --test` over the pure engine: unit normalization, cross-dimension grouping, ranking
  math, every detector (positive AND negative cases), formatting helpers, edge cases.
- Syntax gate: `node --check` on every JS file.
- Smoke test: boot `scripts/dev-server.mjs`, HTTP-check all routes/assets return 200,
  verify manifest/SW reachable, then tear down.
- Manual matrix: iPhone SE 375px, Pixel 412px, desktop 1440px; reduced-motion; offline reload.

## 10. Roadmap

v1.1 — barcode scanning (researched, not built): scanning is feasible (camera +
`BarcodeDetector` where available, ZXing fallback; HTTPS already in place) and the
Open Food Facts API returns name/brand/pack quantity by GTIN for free. But there is
no free live price-by-barcode database (Open Prices is crowd-sourced and sparse;
retailer APIs are closed), so scanning would only pre-fill name/qty/unit while the
user still types the shelf price. Decision: deprioritize.
v2 — crowdsourced pack database, price-history graphs per SKU, regional language UI.

---

## 11. Ad Integration (Fully Implemented)

### Networks Used
| Network | Purpose | Ad Formats |
|---------|---------|------------|
| **ProfitableRateCPMNetwork** | Native content ads, popunder/smartlink, top banner | Native widget, iframe link, smartlink |
| **HighRevenueFormat** | Display banner ads (iframe) | 468×60, 728×90, 300×250, 160×600, 320×50 |
| **Adsterra** | Backend provider (Smartlinks, Popunder) | Direct links, smartlinks |

### Ad Format Methods

1. **srcdoc iframe** — top banner (`adTop`) now uses the HighRevenueFormat unit below.
   The old direct kukivjatz iframe framed the advertiser page, which browsers refuse
   (`X-Frame-Options: sameorigin` on xm.com); never frame advertiser sites directly
2. **Script injection** — ProfitableRateCPMNetwork native widget (`container-9020c1d3adc61e269ff2bea91a7845a4`)
3. **srcdoc iframe** — HighRevenueFormat ads with isolated `atOptions` (horizontal banners, side banners, native banner below scan)
4. **Brute force positioning** — Footer ad (`setInterval` every 200ms overrides ad network styles)

### Ad Placement Summary

| Section | Ad | Position | Size | Load |
|---------|-----|----------|------|------|
| Compare | `adCompareTop` | Between intro and items form | 468×60 | Immediate |
| Compare | `adCompare` | Bottom of section | Native widget | Immediate |
| Claim % | `adClaim` | Between guide link and inputs | 468×60 | Immediate (default tab) |
| Extra Free | `adExtraFree` | Between guide link and inputs | 468×60 | Lazy (tab click) |
| Shrink | `adShrink` | Between guide link and inputs | 468×60 | Lazy (tab click) |
| Bundle | `adBundle` | Between guide link and inputs | 468×60 | Lazy (tab click) |
| Scan (all) | `adScanNative` | Outside forms, in the gap | 300×250 | Immediate (default tab) |
| All pages | Side banners ×4 | Fixed left/right edges | 160×600 | Immediate |
| All pages | Footer ad | Fixed bottom | 468×60 | Immediate |
| Main page | `adTop` | Top of page | 728×90 | Immediate |
| Guide pages | `adGuide` | Top of guide content | 468×60 | Immediate |
| Guide pages | `adNative` | Below guide content | Native widget | Immediate |
| Blog posts | `data-ad-slot=banner` (key `5f67...`) | After article header | 468×60 / 320×50 | Lazy (observer) |
| Blog posts | `data-ad-slot=box` (key `1ea1...`) | Before closing CTA | 300×250 / 250×250 | Lazy (observer) |
| Blog index | `data-ad-slot` (key `5f67...`) | Below the guide list | 468×60 / 320×50 | Lazy (observer) |

Blog ads are loaded by `assets/js/blog-ads.js`: IntersectionObserver (240px root margin),
srcdoc iframes with width/height set, space reserved via min-height (no CLS).
Empty ad slots collapse (`display:none` when `:empty`), so a blocked/unfilled
slot never leaves a gap above the hero H1.

### The `atOptions` Problem & Solution

HighRevenueFormat ads use a global `window.atOptions` variable. If multiple ads set this,
only the last one renders. **Solution:** Use `srcdoc` iframes — each iframe has its own
isolated global scope. Only use direct script injection when the ad is the ONLY
HighRevenueFormat ad on the page.

### Brute Force Positioning

The footer ad uses `setInterval` every 200ms to override ad network iframe styles:
```javascript
setInterval(function(){
  var iframes = document.querySelectorAll('iframe');
  iframes.forEach(function(f){
    var s = f.getAttribute('src') || '';
    if(s.indexOf('kukivjatz') !== -1) return;
    if(s.indexOf('google') !== -1) return;
    if(s === '') return;
    f.style.cssText = 'position:fixed!important;bottom:82px!important;...';
  });
}, 200);
```

### Lazy Loading Rules
- Ads inside hidden panels (scan tools) MUST be loaded lazily
- Load ad only when the panel becomes visible (tab click)
- **Exception:** Claim % is the default active tab — both `adClaim` and `adScanNative` load immediately
- Compare banner loads immediately (default visible view)

### Sticky Notice Bar
- Fixed position at top of page (z-index: 1001, above everything)
- Always visible — no show/hide logic
- Dark background `#1a0a14` with pink accent border
- Font Awesome `fa-shield-alt` icon in pink `#ff2d7b`
- Body has `padding-top: 36px` to push header/nav below the bar

### Privacy Consent
- Bottom sheet overlay (full-screen backdrop, popup slides from bottom)
- Stores `lootlens_privacy_accepted` in localStorage
- Must accept before ads load or site is usable

### Adblocker Detection
- Bait div with ad-like classes (`pub_300x250`, `text_ad`, `banner_ad`)
- Check `offsetHeight`, `clientHeight`, `display`, `visibility`
- If blocked: show banner + popup with 15s countdown timer
- Popup reappears after 2.5 minutes if blocker still active

### Key Ad Files
- `AD_PLACEMENTS.md` — comprehensive documentation with ASCII diagrams, code patterns, troubleshooting
- `index.html` — all ad slots, loading scripts, brute force positioning
- `assets/css/style.css` — ad container styles, side banner positioning
- `C:\Users\Zoro\.config\ads\api-keys.json` — stored API keys for reuse across projects
- `C:\Users\Zoro\Desktop\lootlens ads code.txt` — raw ad codes from networks

### Ad API Keys
| Key | Network | Format | Size |
|-----|---------|--------|------|
| `81dcb0dc1205c8fc45fcf379623078bd` | ProfitableRateCPMNetwork | Smartlink/Popunder | Dynamic |
| `9020c1d3adc61e269ff2bea91a7845a4` | ProfitableRateCPMNetwork | Native content widget | Dynamic |
| `5f67c3aa64213386f04a397f9f6a38aa` | HighRevenueFormat | Iframe | 468×60 |
| `1ea1f8e32afbf0f6efe296bcaaa0ca18` | HighRevenueFormat | Iframe | 300×250 |
| `666e19643f145f1de664605ae137a69b` | HighRevenueFormat | Iframe | 160×600 |
| `fe20db6d4114709a58c4e312e5b6aa16` | HighRevenueFormat | Iframe | 160×300 |
| `ed1e089861d65f6893b7c14a671b48f0` | Adsterra | API Token | N/A |

---

*Built handsfree as requested. Owner review pending at final delivery.*
