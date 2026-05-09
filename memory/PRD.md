# PRD — SOOHOW CENTRAL ASIA

## Original Problem
Build a complete, production-ready, visually extraordinary website for SOOHOW CENTRAL ASIA — Central Asia's leading B2B supplier of industrial measurement instruments, chemical reagents, and laboratory equipment. Serious B2B feel — like Shimadzu, Mettler Toledo, Endress+Hauser. Single long-scroll React SPA with sections HOME, ABOUT, PRODUCTS, CONTACT. EN/RU bilingual. Telegram + MongoDB lead capture.

## User Choices
- Telegram + MongoDB lead storage
- React SPA + FastAPI backend
- Tech-style placeholders (Unsplash unreliable)
- English + Russian
- Domain: soohowcentralasia.com

## Architecture
- Backend: FastAPI + Motor + httpx → Telegram Bot API
- Frontend: React SPA, Three.js molecular network, GSAP-style animations (CSS), vanilla-tilt cards, react-fast-marquee, react-countup, custom 2-part cursor
- Design tokens: Industrial Precision palette (#061A2E / #00A8E8 / #00D4AA / #F5A623), Bebas Neue + Plus Jakarta + Inter + JetBrains Mono

## Implemented (2026-05-09)
- Loading screen with split reveal
- Sticky navbar w/ scroll progress, blur backdrop, EN/RU toggle, theme toggle, search, quote CTA
- Hero: Three.js molecular network (160 nodes + lines + ripple + parallax), asymmetric split, glassmorphism featured card, scroll indicator
- Stats strip with CountUp (5 metrics)
- About: ghost section number, story + mission card, 4 stat cards, vertical timeline (6 milestones), certifications grid (6), partners marquee (2 rows)
- Products: ghost number, filter pills (6 categories), 12-product grid, vanilla-tilt cards w/ tech placeholders, NEW/BESTSELLER badges
- Product Modal: hero with model+brand, specs table, related products, quote CTAs
- Quote Modal: full form, validation, Telegram submission, success state
- Contact: 4 info cards (location/phone/email/hours), social links, form, embedded Tashkent map, FAQ accordion (5 questions)
- Footer: 4 columns, brand+description, navigation, categories, contact details, socials, bottom bar
- Search Overlay: full-screen, debounced filter across products, popular tags, ESC-to-close
- Custom 2-part cursor (dot + ring) — desktop only
- Dark/light theme (default dark) with system pref + localStorage
- Noise overlay, hex grid, floating orbs, scroll progress bar
- Backend: /api/quote-request, /api/contact, /api/leads, /api/health (Telegram + MongoDB confirmed working)

## Backlog (Future)
- P1: Product detail PDF datasheet generation
- P1: Admin dashboard for leads
- P2: Multi-image gallery in product modal
- P2: Cart / multi-item quote builder
- P2: Uzbek language (currently EN+RU only)
- P2: SEO sitemap, JSON-LD product schema
- P2: Real partner brand logos (currently text in marquee)

## Next Action Items
- Replace tech placeholders with real product photography when client provides
- Add Google Analytics / conversion tracking
- Configure custom domain soohowcentralasia.com
