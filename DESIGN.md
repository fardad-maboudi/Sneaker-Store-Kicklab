# KICKLAB — Design System Specification

> **Design Language Reference Document (`DESIGN.md`)**  
> Derived from [`design_system.md`](file:///c:/Users/Fardad/OneDrive/Desktop/gallery-projects/Sneaker-Store-Kicklab/design_system.md) and codified in [`src/styles/tokens.css`](file:///c:/Users/Fardad/OneDrive/Desktop/gallery-projects/Sneaker-Store-Kicklab/src/styles/tokens.css) for the React 19 + Vite + Tailwind CSS v4 storefront.

---

## 1. Design Principles & Philosophy

KICKLAB is a specialized online sneaker boutique built around **Urban Streetwear Minimalism**. Rather than behaving like a crowded general sporting goods store, the interface operates as a curated sneaker gallery where photography is the undisputed hero:

1. **Gallery Restraint**: Generous cool off-white space (`#F9F9FA`), stark charcoal ink (`#1A1C1D`), and disciplined cherry-crimson accents (`#A20026` / `#CC1236`) reserved for new drops, primary actions, and scarcity signals.
2. **Architectural Structure**: Hierarchy is achieved through tonal surface layering and crisp `1px` structural hairlines (`#E2E2E3`), never soft drop shadows or glassmorphism blurs.
3. **RTL-First Ergonomics with Bidi Isolation**: Native Persian right-to-left (`dir="rtl" lang="fa"`) flow paired with isolated LTR (`dir="ltr"`, `<bdi dir="ltr">`) for English model names, SKUs, EU sizes, and `XX // LABEL` section markers.
4. **Crisp, Mechanical Motion**: Controls respond in `120ms`; product hover zoom scales smoothly (`scale(1.05)`) over `220ms` without shifting layout geometry, and nothing loops or bounces.

---

## 2. Color Tokens & Semantic Usage

All color tokens are declared in Tailwind CSS v4 `@theme` inside [`src/styles/tokens.css`](file:///c:/Users/Fardad/OneDrive/Desktop/gallery-projects/Sneaker-Store-Kicklab/src/styles/tokens.css) and mapped directly to utility classes (`bg-light-primary`, `text-light-on-surface`, `border-light-outline-variant`, `bg-dark-surface-container-low`, etc.).

### 2.1. Core & Light Surface Palette

| Token | CSS Variable | Hex | Semantic Role |
| :--- | :--- | :--- | :--- |
| **Accent** | `--color-accent` | `#CC1236` | High-impact drop highlight |
| **Primary** | `--color-light-primary` | `#A20026` | Primary CTAs, active nav underline, section index numbers, active tab borders |
| **On Primary** | `--color-light-on-primary` | `#FFFFFF` | Text & icons on primary surfaces |
| **Primary Container** | `--color-light-primary-container` | `#CC1236` | Hover state for primary buttons, dark-band primary CTAs |
| **On Primary Container** | `--color-light-on-primary-container` | `#FFDFDE` | Text on primary-container surfaces |
| **Secondary** | `--color-light-secondary` | `#5D5E60` | Supporting descriptions, metadata, inactive prices |
| **Secondary Container** | `--color-light-secondary-container` | `#DFDFE0` | Secondary neutral container fills |
| **Tertiary** | `--color-light-tertiary` | `#00585E` | Complementary cool accent |
| **Background / Surface** | `--color-light-surface` | `#F9F9FA` | Default page canvas, sticky header, light bands |
| **Surface Container Lowest** | `--color-light-surface-container-lowest` | `#FFFFFF` | Product cards, interactive chips, switcher buttons |
| **Surface Container Low** | `--color-light-surface-container-low` | `#F3F3F4` | Studio image stages, anatomy band, lookbook band, filter bar |
| **Surface Container** | `--color-light-surface-container` | `#EEEEEF` | Stock & category pills |
| **Surface Container High / Highest** | `--color-light-surface-container-high` / `-highest` | `#E8E8E9` / `#E2E2E3` | Hover states for icon buttons & tonal controls |
| **On Surface** | `--color-light-on-surface` | `#1A1C1D` | Primary headings, body copy, and active chip borders |
| **Outline / Outline Variant** | `--color-light-outline` / `-variant` | `#767778` / `#E2E2E3` | `1px` structural hairlines, card borders, and section dividers |
| **Inverse Surface** | `--color-light-inverse-surface` | `#1A1C1D` | Ticker strip, Midnight Vault, Drop Club, active filter chips |
| **Inverse On Surface** | `--color-light-inverse-on-surface` | `#F9F9FA` | Text on dark inverse surfaces |
| **Inverse Primary** | `--color-light-inverse-primary` | `#FFB3B3` | Section labels and countdown digits on dark bands |

### 2.2. Dark Surface Palette (Midnight Vault & Drop Club)

| Token | CSS Variable | Hex | Semantic Role |
| :--- | :--- | :--- | :--- |
| **Dark Surface** | `--color-dark-surface` | `#121415` | Deep obsidian background |
| **Dark Surface Container Low** | `--color-dark-surface-container-low` | `#1A1C1D` | Countdown timer box and Drop Club input background |
| **Dark Secondary** | `--color-dark-secondary` | `#C6C6C7` | Supporting copy and placeholders on dark bands |
| **Dark Outline Variant** | `--color-dark-outline-variant` | `#2F3132` | `1px` dividers inside dark sections |

### 2.3. Semantic Status Palette

- **Success**: `--color-success` (`#15803D`) / `--color-on-success` (`#FFFFFF`)
- **Warning**: `--color-warning` (`#B45309`) / `--color-on-warning` (`#FFFFFF`)
- **Error**: `--color-light-error` (`#BA1A1A`) / `--color-light-error-container` (`#FFDAD6`)

### 2.4. Home Page Vertical Band Cadence

```
1. Sticky Architectural Header (bg-light-surface + 1px bottom hairline)
2. Editorial Gallery Hero + Live Sneaker Switcher (bg-light-surface)
3. Kinetic Streetwear Ticker Strip (bg-light-inverse-surface)
4. Architectural Categories Index (bg-light-surface)
5. Asymmetric Bento Lookbook Grid — The Drop Bento (bg-light-surface)
6. Interactive Sneaker Anatomy & Material Spotlight (bg-light-surface-container-low)
7. Dark "Midnight Vault" — Rare & Performance Drops (bg-light-inverse-surface)
8. Interactive Size & Category Matrix (bg-light-surface)
9. Bold Crimson Brands Roster & Trust Band (bg-light-primary)
10. On-Feet Streetwear Lookbook (bg-light-surface-container-low)
11. Sneaker Journal & FAQ Accordion (bg-light-surface; FAQ on -low on mobile)
12. Dark Drop Alert & VIP Club Banner (bg-light-inverse-surface)
13. Architectural Footer (bg-light-surface + 1px top hairline)
```

---

## 3. Typography Scale & RTL/Bidi Rules

### 3.1. Typefaces

- **Persian UI, Display, Headline & Body**: `Vazirmatn` (weights `400`–`900`, self-hosted in `public/fonts/vazirmatn-arabic.woff2` and `public/fonts/vazirmatn-latin.woff2`).
- **Technical Metadata, SKUs, EU Sizes & Index Markers**: `Spline Sans Mono` (weights `500`, `600`).

### 3.2. Type Scale

| Token | Font Family | Size | Line Height | Weight | Letter Spacing |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `display-lg` | Vazirmatn | `56px` | `64px` | `900` | `-1px` |
| `display-lg-mobile` | Vazirmatn | `32px` | `40px` | `900` | `-0.5px` |
| `display-md` | Vazirmatn | `40px` | `48px` | `800` | `-0.5px` |
| `display-md-mobile` | Vazirmatn | `28px` | `36px` | `800` | `-0.25px` |
| `headline-lg` | Vazirmatn | `32px` | `40px` | `800` | `-0.25px` |
| `headline-md` | Vazirmatn | `24px` | `32px` | `700` | `0px` |
| `headline-sm` | Vazirmatn | `20px` | `28px` | `700` | `0px` |
| `title-lg` | Vazirmatn | `18px` | `26px` | `700` | `0px` |
| `title-md` | Vazirmatn | `16px` | `24px` | `600` | `0px` |
| `body-lg` | Vazirmatn | `16px` | `26px` | `400` | `0px` |
| `body-md` | Vazirmatn | `14px` | `22px` | `400` | `0px` |
| `body-sm` | Vazirmatn | `12px` | `18px` | `400` | `0px` |
| `label-lg` | Vazirmatn | `14px` | `20px` | `600` | `0px` |
| `label-md` | Vazirmatn | `12px` | `16px` | `600` | `0px` |
| `label-sm` | Vazirmatn | `11px` | `14px` | `600` | `0px` |
| `mono-md` | Spline Sans Mono | `14px` | `20px` | `600` | `0.5px` |
| `mono-sm` | Spline Sans Mono | `12px` | `16px` | `500` | `0.5px` |

### 3.3. Bidi & Numerals Rules

- **Monospace Section Markers** (`01 // INDEX`, `SEASON 04 // 2026`, `09 // DROP ALERTS`): Always include `dir="ltr"` so numeric prefixes and `//` separators do not reorder inside RTL containers.
- **English Sneaker Titles with Quotes** (`Air Jordan 1 Low 'Reversed Bred'`): Wrap in `<bdi dir="ltr">` inside RTL headings so trailing apostrophes remain anchored to the English phrase.
- **Pricing & Tabular Numbers**: Apply `tabular-nums` with Persian numerals and `تومان` (`۲۸,۹۹۰,۰۰۰ تومان`); EU size chips use `Spline Sans Mono` (`36`–`45`).

---

## 4. Layout, Spacing, Elevation & Shapes

### 4.1. Responsive Grid & Gutters

- **Desktop (`lg:` / `1360px` max-width)**: 12-column grid with `32px` page margins (`px-gutter-xl`), `24px` gutters (`gap-gutter-lg`), and `64px` section padding (`py-section`).
- **Mobile (`< lg`)**: Single-column editorial flow or 2-column product/category grids with `16px` page margins (`px-gutter-md`), `8px`–`16px` gutters, and `32px` section padding (`py-gutter-xl`).

| Spacing Token | Value | Usage |
| :--- | :--- | :--- |
| `gutter-xs` | `4px` | Tight badge/switcher gaps |
| `gutter-sm` | `8px` | Mobile 2-col grids, header icon gaps |
| `gutter-md` | `16px` | Mobile page padding, card body padding |
| `gutter-lg` | `24px` | Desktop grid gutters, desktop card padding |
| `gutter-xl` | `32px` | Desktop page margins, mobile section padding |
| `section` | `64px` | Desktop vertical section rhythm |

### 4.2. Elevation & Radii

- **No Drop Shadows / No Backdrop Blur**: Sticky header uses solid `bg-light-surface` with `border-b border-light-outline-variant`. Cards use `1px` borders (`border-light-outline-variant`) and crisp `border-light-on-surface` hover states.
- **Architectural Radii**: `rounded-none` (`0px`), `rounded-sm` (`2px`, badges/counters), `rounded` (`4px`, buttons/inputs/size chips), `rounded-md` (`8px`, cards/panels), `rounded-lg` (`12px`), `rounded-full` (`9999px`).

---

## 5. Motion & Micro-Interaction

Declared in [`src/styles/tokens.css`](file:///c:/Users/Fardad/OneDrive/Desktop/gallery-projects/Sneaker-Store-Kicklab/src/styles/tokens.css) and [`src/styles/utilities.css`](file:///c:/Users/Fardad/OneDrive/Desktop/gallery-projects/Sneaker-Store-Kicklab/src/styles/utilities.css), with global `prefers-reduced-motion` support in [`src/styles/base.css`](file:///c:/Users/Fardad/OneDrive/Desktop/gallery-projects/Sneaker-Store-Kicklab/src/styles/base.css):

| Token | Duration | Timing Function | Usage |
| :--- | :--- | :--- | :--- |
| `state-change` | `120ms` | `ease-out` | Button, chip, tab, and link color/border transitions |
| `surface-enter` | `220ms` | `cubic-bezier(0.2, 0, 0, 1)` | Product image hover zoom (`scale(1.05)`), panel entry |
| `surface-exit` | `150ms` | `cubic-bezier(0.3, 0, 1, 1)` | Overlay dismissal |

---

## 6. Voice & Component Architecture

- **Tone**: Confident, authentic, concise Persian sneaker terminology (`کتونی اورجینال`, `دراپ‌های کلکسیونی هفته`, `۷۲ ساعت مهلت تعویض`, `ارسال سریع از انبار تهران`).
- **Component Mapping**:
  - **Shell & Overlays**: [`src/components/Layout.jsx`](file:///c:/Users/Fardad/OneDrive/Desktop/gallery-projects/Sneaker-Store-Kicklab/src/components/Layout.jsx) (Header, Nav, Search Modal, Cart Drawer, Responsive Footer)
  - **Home Sections**: [`src/pages/Home.jsx`](file:///c:/Users/Fardad/OneDrive/Desktop/gallery-projects/Sneaker-Store-Kicklab/src/pages/Home.jsx) composing modular sections under `src/components/home/`
  - **Catalog & Copy Source**: [`src/data/kicklab.js`](file:///c:/Users/Fardad/OneDrive/Desktop/gallery-projects/Sneaker-Store-Kicklab/src/data/kicklab.js) and [`src/config/site.js`](file:///c:/Users/Fardad/OneDrive/Desktop/gallery-projects/Sneaker-Store-Kicklab/src/config/site.js)
