# Kandidat dari generator ui-ux-pro-max

- Status: catatan kerja untuk C1 (kandidat, bukan keputusan)
- Tanggal: 2026-10-30
- Sumber: skill ui-ux-pro-max (basis data lokal skill; skrip scripts/search.py), dijalankan pada 2026-10-30
- Alat: Python 3.12.3

Keluaran mentah disalin apa adanya, kecuali tanda pisah panjang (em dash dan en dash) diganti koma atau tanda hubung biasa agar sesuai aturan tipografi proyek. Keputusan terhadap tiap kandidat ada pada docs/design/00-identitas.md bagian 9.

## Perintah

```
python3 scripts/search.py "web development agency freelance services Indonesia small business WhatsApp pricing modular assembly" --design-system --variance 8 --motion 8 --density 3 -p "Andika Putra Dev" -f markdown
python3 scripts/search.py "grotesque sans variable width technical friendly" --domain typography -n 4
python3 scripts/search.py "blueprint construction cobalt signal yellow workshop" --domain color -n 4
python3 scripts/search.py "neo-brutalist modular industrial hard shadow chamfer" --domain style -n 3
```

## Sistem desain (dial 8, 8, 3)

````text
## Design System: Andika Putra Dev

### Design Dials
- **Variance:** 8/10 ,  Bold / Asymmetric
- **Motion:** 8/10 ,  Complex
- **Density:** 3/10 ,  Spacious

### Pattern
- **Name:** Bento Grid Showcase
- **Conversion Focus:** Scannable value props. High information density without clutter. Mobile stack.
- **CTA Placement:** Floating Action Button or Bottom of Grid
- **Color Strategy:** Card backgrounds: #F5F5F7 or Glass. Icons: Vibrant brand colors. Text: Dark.
- **Sections:** 1. Hero, 2. Bento Grid (Key Features), 3. Detail Cards, 4. Tech Specs, 5. CTA

### Style
- **Name:** Bento Grids
- **Mode Support:** Light ✓ Full | Dark ✓ Full
- **Keywords:** Apple-style, modular, cards, organized, clean, hierarchy, grid, rounded, soft
- **Best For:** Product features, dashboards, personal sites, marketing summaries, galleries
- **Performance:** ⚡ Excellent | **Accessibility:** ✓ WCAG AA

### Colors
| Role | Hex | CSS Variable |
|------|-----|--------------|
| Primary | `#1E3A8A` | `--color-primary` |
| On Primary | `#FFFFFF` | `--color-on-primary` |
| Secondary | `#1E40AF` | `--color-secondary` |
| Accent/CTA | `#B45309` | `--color-accent` |
| Background | `#F8FAFC` | `--color-background` |
| Foreground | `#0F172A` | `--color-foreground` |
| Muted | `#E9EEF5` | `--color-muted` |
| Border | `#CBD5E1` | `--color-border` |
| Destructive | `#DC2626` | `--color-destructive` |
| Ring | `#1E3A8A` | `--color-ring` |

*Notes: Authority navy + trust gold*

### Typography
- **Heading:** Poppins
- **Body:** Open Sans
- **Mood:** modern, professional, clean, corporate, friendly, approachable
- **Best For:** SaaS, corporate sites, business apps, startups, professional services
- **Google Fonts:** https://fonts.googleapis.com/css2?family=Open+Sans:wght@300;400;500;600;700&family=Poppins:wght@400;500;600;700&display=swap
- **CSS Import:**
```css
@import url('https://fonts.googleapis.com/css2?family=Open+Sans:wght@300;400;500;600;700&family=Poppins:wght@400;500;600;700&display=swap');
```

### Key Effects
Hover scale (1.02), soft shadow expansion, smooth layout shifts, content reveal

### Motion
**Page Transition** (Complex) ,  Trigger: route change | Duration: 500-800ms | Easing: `expo.inOut`
```js
const state = Flip.getState('.hero-image'); navigate(); Flip.from(state, { duration: 0.6, ease: 'expo.inOut', absolute: true, zIndex: 100 });
```
*Framework notes: Requires the GSAP Flip plugin; the 'from' and 'to' route must render the same element with a shared data-flip-id*
- ✅ Verify the shared element exists in both DOM states before calling Flip.from to avoid a silent no-op
- ❌ Don't use shared-element transitions across more than one element pair per navigation; compounding Flips are hard to time correctly

### Avoid (Anti-patterns)
- No map
- Hidden reviews

### Pre-Delivery Checklist
- [ ] No emojis as icons (use SVG: Heroicons/Lucide)
- [ ] cursor-pointer on all clickable elements
- [ ] Hover states with smooth transitions (150-300ms)
- [ ] Light mode: text contrast 4.5:1 minimum
- [ ] Focus states visible for keyboard nav
- [ ] prefers-reduced-motion respected
- [ ] Responsive: 375px, 768px, 1024px, 1440px
````

## Domain typography

```text
## UI Pro Max Search Results
**Domain:** typography | **Query:** grotesque sans variable width technical friendly
**Source:** typography.csv | **Found:** 4 results

### Result 1
- **Font Pairing Name:** Dashboard Data
- **Category:** Mono + Sans
- **Heading Font:** Fira Code
- **Body Font:** Fira Sans
- **Mood/Style Keywords:** dashboard, data, analytics, code, technical, precise
- **Best For:** Dashboards, analytics, data visualization, admin panels
- **Google Fonts URL:** https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500;600;700&family=Fira+Sans:wght@300;400;500;600;700&display=swap
- **CSS Import:** @import url('https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500;600;700&family=Fira+Sans:wght@300;400;500;600;700&display=swap');
- **Tailwind Config:** fontFamily: { mono: ['Fira Code', 'monospace'], sans: ['Fira Sans', 'sans-serif'] }
- **Notes:** Fira family cohesion. Code for data, Sans for labels.

### Result 2
- **Font Pairing Name:** Kids/Education
- **Category:** Display + Sans
- **Heading Font:** Baloo 2
- **Body Font:** Comic Neue
- **Mood/Style Keywords:** kids, education, playful, friendly, colorful, learning
- **Best For:** Children's apps, educational games, kid-friendly content
- **Google Fonts URL:** https://fonts.googleapis.com/css2?family=Baloo+2:wght@400;500;600;700&family=Comic+Neue:wght@300;400;700&display=swap
- **CSS Import:** @import url('https://fonts.googleapis.com/css2?family=Baloo+2:wght@400;500;600;700&family=Comic+Neue:wght@300;400;700&display=swap');
- **Tailwind Config:** fontFamily: { display: ['Baloo 2', 'sans-serif'], sans: ['Comic Neue', 'sans-serif'] }
- **Notes:** Fun, playful fonts for children. Comic Neue is readable comic style.

### Result 3
- **Font Pairing Name:** Soft Rounded
- **Category:** Sans + Sans
- **Heading Font:** Varela Round
- **Body Font:** Nunito Sans
- **Mood/Style Keywords:** soft, rounded, friendly, approachable, warm, gentle
- **Best For:** Children's products, pet apps, friendly brands, wellness, soft UI
- **Google Fonts URL:** https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@300;400;500;600;700&family=Varela+Round&display=swap
- **CSS Import:** @import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@300;400;500;600;700&family=Varela+Round&display=swap');
- **Tailwind Config:** fontFamily: { heading: ['Varela Round', 'sans-serif'], body: ['Nunito Sans', 'sans-serif'] }
- **Notes:** Both rounded and friendly. Perfect for soft UI designs.

### Result 4
- **Font Pairing Name:** Friendly SaaS
- **Category:** Sans + Sans
- **Heading Font:** Plus Jakarta Sans
- **Body Font:** Plus Jakarta Sans
- **Mood/Style Keywords:** friendly, modern, saas, clean, approachable, professional
- **Best For:** SaaS products, web apps, dashboards, B2B, productivity tools
- **Google Fonts URL:** https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap
- **CSS Import:** @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap');
- **Tailwind Config:** fontFamily: { sans: ['Plus Jakarta Sans', 'sans-serif'] }
- **Notes:** Single versatile font. Modern alternative to Inter.
```

## Domain color

```text
## UI Pro Max Search Results
**Domain:** color | **Query:** blueprint construction cobalt signal yellow workshop
**Source:** colors.csv | **Found:** 4 results

### Result 1
- **Product Type:** Construction/Architecture
- **Primary:** #64748B
- **On Primary:** #FFFFFF
- **Secondary:** #94A3B8
- **On Secondary:** #0F172A
- **Accent:** #EA580C
- **On Accent:** #FFFFFF
- **Background:** #F8FAFC
- **Foreground:** #334155
- **Card:** #FFFFFF
- **Card Foreground:** #334155
- **Muted:** #EBF0F5
- **Muted Foreground:** #64748B
- **Border:** #E2E8F0
- **Destructive:** #DC2626
- **On Destructive:** #FFFFFF
- **Ring:** #64748B
- **Notes:** Industrial grey + safety orange [Accent adjusted from #F97316 for WCAG 3:1]

### Result 2
- **Product Type:** Plant Care Tracker
- **Primary:** #15803D
- **On Primary:** #FFFFFF
- **Secondary:** #059669
- **On Secondary:** #FFFFFF
- **Accent:** #D97706
- **On Accent:** #FFFFFF
- **Background:** #F0FDF4
- **Foreground:** #0F172A
- **Card:** #FFFFFF
- **Card Foreground:** #0F172A
- **Muted:** #F0F7F3
- **Muted Foreground:** #64748B
- **Border:** #E2EFE7
- **Destructive:** #DC2626
- **On Destructive:** #FFFFFF
- **Ring:** #15803D
- **Notes:** Nature green + sun yellow

### Result 3
- **Product Type:** Meme & Sticker Maker
- **Primary:** #EC4899
- **On Primary:** #FFFFFF
- **Secondary:** #F59E0B
- **On Secondary:** #0F172A
- **Accent:** #2563EB
- **On Accent:** #FFFFFF
- **Background:** #FFFFFF
- **Foreground:** #0F172A
- **Card:** #FFFFFF
- **Card Foreground:** #0F172A
- **Muted:** #FDF4F8
- **Muted Foreground:** #64748B
- **Border:** #FCE9F2
- **Destructive:** #DC2626
- **On Destructive:** #FFFFFF
- **Ring:** #EC4899
- **Notes:** Viral pink + comedy yellow + share blue

### Result 4
- **Product Type:** Kids Learning (ABC & Math)
- **Primary:** #2563EB
- **On Primary:** #FFFFFF
- **Secondary:** #F59E0B
- **On Secondary:** #0F172A
- **Accent:** #EC4899
- **On Accent:** #FFFFFF
- **Background:** #EFF6FF
- **Foreground:** #0F172A
- **Card:** #FFFFFF
- **Card Foreground:** #0F172A
- **Muted:** #F1F5FD
- **Muted Foreground:** #64748B
- **Border:** #E4ECFC
- **Destructive:** #DC2626
- **On Destructive:** #FFFFFF
- **Ring:** #2563EB
- **Notes:** Learning blue + play yellow + fun pink
```

## Domain style

```text
## UI Pro Max Search Results
**Domain:** style | **Query:** neo-brutalist modular industrial hard shadow chamfer
**Source:** styles.csv | **Found:** 3 results

### Result 1
- **Style Category:** Neo Brutalism (Mobile)
- **Type:** Mobile
- **Keywords:** neo brutalism, pop art, stickers, thick borders, cream background, hot red, vivid yellow, soft violet, hard offset shadow, mechanical press, collage
- **Primary Colors:** Cream #FFFDF5, Hot Red #FF6B6B, Vivid Yellow #FFD93D
- **Effects & Animation:** Thick 4px black borders on all major elements, hard offset shadows (4-8px, no blur), mechanical press: translateX/Y equal to shadow offset, slightly rotated cards/badges (-2deg/2deg), high-saturation color blocking, spring/linear animations only
- **Best For:** Creative tools, collab platforms, Gen Z marketing & e-commerce, portfolio sites, sticker-book style content apps
- **Light Mode ✓:** ✓ Light-first
- **Dark Mode ✓:** ✗ Dark
- **Performance:** ⚠ Moderate (shadows + transforms)
- **Accessibility:** ⚠ Requires careful contrast tuning
- **Framework Compatibility:** React Native 10/10, Expo 10/10, NativeWind 9/10
- **Complexity:** High
- **AI Prompt Keywords:** Design a Mobile Neo-Brutalist app. Background: Cream #FFFDF5. All content blocks: white or violet with borderWidth 4 borderColor #000. Shadows are solid offset blocks (no blur) using an extra View behind offset by 4px or 8px. Typography: Space Grotesk Bold/Black only (700-900). Buttons: 56px tall, 4...
- **CSS/Technical Keywords:** borderWidth: 4 (primary), 2 (secondary), borderRadius: 0 or 999 (badges only), backgroundColor: '#FFFDF5', shadow implemented as offset View, transform: [{translateX:4},{translateY:4}] on PressIn, fontFamily: 'SpaceGrotesk-Bold', fontWeight: '700/900', transform: [{ rotate: '-1deg' }] on cards, padd...
- **Implementation Checklist:** ☐ 4px borders on major elements, ☐ Hard offset shadow implemented via extra View, ☐ Mechanical press hides shadow, ☐ Cream canvas background, ☐ Pop-art color palette used, ☐ Cards/badges slightly rotated, ☐ No gradients or soft shadows, ☐ Only bold/black type weights, ☐ Badges slapped with absolute positioning, ☐ Anti-patterns (no subtle gray, no blur) avoided
- **Design System Variables:** --bg: #FFFDF5, --ink: #000000, --accent-primary: #FF6B6B, --accent-secondary: #FFD93D, --accent-muted: #C4B5FD, --white: #FFFFFF, --border-primary: 4px solid #000000, --shadow-offset-small: 4px, --shadow-offset-medium: 8px, --radius: 0px, --radius-pill: 999px, --font: Space Grotesk

### Result 2
- **Style Category:** Bauhaus (包豪斯)
- **Type:** Mobile
- **Keywords:** bauhaus, geometric, constructivist, primary colors, hard shadow, bold, tactile, functional, poster, mechanical, architectural
- **Primary Colors:** Primary Red #D02020, Primary Blue #1040C0, Primary Yellow #F0C020
- **Effects & Animation:** Hard offset shadows (4px 4px 0px black), mechanical press active:translate, no smooth hover ,  instant 0ms transitions, dot grid pattern on sections, slide-over transitions
- **Best For:** Mobile-first apps needing high personality, onboarding flows, branding-forward product screens, artisan/design brands, editorial mobile experiences
- **Light Mode ✓:** ✓ Full
- **Dark Mode ✓:** ◐ Partial (primary palette only)
- **Performance:** ⚡ Excellent
- **Accessibility:** ⚠ WCAG AA (high contrast primaries; verify yellow text separately)
- **Framework Compatibility:** React Native 10/10, Expo 10/10, SwiftUI 9/10, Flutter 9/10, Tailwind 9/10
- **Complexity:** Medium
- **AI Prompt Keywords:** Design a Bauhaus mobile app. Use strict geometric shapes (circles and squares only), primary color blocking (Red #D02020, Blue #1040C0, Yellow #F0C020), hard 4px offset black shadows, OFF-WHITE canvas (#F0F0F0), massive bold uppercase headlines (Outfit Black 900), rectangular full-width buttons with...
- **CSS/Technical Keywords:** border-radius: 0px (cards/inputs) or 9999px (buttons/FAB), box-shadow: 4px 4px 0px 0px #121212, active:translate-x-[2px] active:translate-y-[2px] active:shadow-none, border: 2px solid #121212, font-family: Outfit, font-weight: 900 uppercase tracking-tighter (headlines)
- **Implementation Checklist:** ☐ Geometric shapes only (circle/square), ☐ Primary color blocking applied, ☐ Hard offset shadows 4px, ☐ border-2 border-black on all elements, ☐ Mechanical press active state, ☐ Outfit Black 900 uppercase headlines, ☐ Safe area (pt-safe pb-safe) respected, ☐ Thumb-friendly h-12/h-14 touch targets, ☐ No hover states (mobile-only), ☐ Vertical rhythm single-column stack
- **Design System Variables:** --color-red: #D02020, --color-blue: #1040C0, --color-yellow: #F0C020, --color-bg: #F0F0F0, --color-fg: #121212, --border-width: 2px, --shadow-hard: 4px 4px 0px 0px #121212, --radius-block: 0px, --radius-pill: 9999px, --font-display: Outfit, --font-weight-hero: 900

### Result 3
- **Style Category:** Bento Grids
- **Type:** General
- **Keywords:** Apple-style, modular, cards, organized, clean, hierarchy, grid, rounded, soft
- **Primary Colors:** Off-white #F5F5F7, Clean White #FFFFFF, Text #1D1D1F
- **Effects & Animation:** Hover scale (1.02), soft shadow expansion, smooth layout shifts, content reveal
- **Best For:** Product features, dashboards, personal sites, marketing summaries, galleries
- **Light Mode ✓:** ✓ Full
- **Dark Mode ✓:** ✓ Full
- **Performance:** ⚡ Excellent
- **Accessibility:** ✓ WCAG AA
- **Framework Compatibility:** CSS Grid 10/10, Tailwind 10/10
- **Complexity:** Low
- **AI Prompt Keywords:** Design a Bento Grid layout. Use: modular grid system, rounded corners (16-24px), different card sizes (1x1, 2x1, 2x2), card-based hierarchy, soft backgrounds (#F5F5F7), subtle borders, content-first, Apple-style aesthetic.
- **CSS/Technical Keywords:** display: grid, grid-template-columns: repeat(auto-fit, minmax(...)), gap: 1rem, border-radius: 20px, background: #FFF, box-shadow: subtle
- **Implementation Checklist:** ☐ Grid layout (CSS Grid), ☐ Rounded corners 16-24px, ☐ Varied card spans, ☐ Content fits card size, ☐ Responsive re-flow, ☐ Apple-like aesthetic
- **Design System Variables:** --grid-gap: 20px, --card-radius: 24px, --card-bg: #FFFFFF, --page-bg: #F5F5F7, --shadow: soft
```
