---
name: "KICKLAB — Urban Sneaker Boutique"
description: "Minimalist, high-contrast urban streetwear design system for an authentic online sneaker boutique in Persian (RTL), putting sneaker photography center stage."
---

## Overview

KICKLAB is a specialized online sneaker boutique built around **Urban Streetwear Minimalism**. Rather than feeling like a crowded general sporting goods store, the interface behaves like a curated sneaker gallery: generous off-white space, stark charcoal typography, sharp architectural grid lines, and a disciplined cherry-red accent reserved for new drops, primary actions, and scarcity signals.

Every layout decision serves one goal: making the sneakers the undisputed visual hero. Product photography sits on clean, neutral studio surfaces with zero visual noise, while Persian RTL typography (`Vazirmatn`) pairs with monospace technical metadata (`Spline Sans Mono`) for SKUs, EU sizes, and pricing.

## Colors

The palette pairs a crisp gallery off-white surface (`#F9F9FA`) and deep charcoal ink (`#1A1C1D`) with a vivid cherry-crimson primary (`#A20026` / `#CC1236`) inspired by street culture and limited-edition sneaker drops. Neutral grey containers create subtle tonal separation without heavy borders or shadows.

- **Primary:** High-impact cherry red used for primary CTAs, active drop badges, and key interactive states.
- **Surfaces & Neutrals:** Cool gallery off-whites and near-black charcoal keep focus on sneaker colorways.
- **Semantic:** Reserved strictly for stock status (in stock, low stock, out of stock) and order states.

```yaml
colors:
  accent: "#CC1236"
  neutral-90: "#E2E2E3"
  neutral-95: "#F1F0F2"
  success: "#15803D"
  on-success: "#FFFFFF"
  warning: "#B45309"
  on-warning: "#FFFFFF"
  light:
    primary: "#A20026"
    on-primary: "#FFFFFF"
    primary-container: "#CC1236"
    on-primary-container: "#FFDFDE"
    secondary: "#5D5E60"
    on-secondary: "#FFFFFF"
    secondary-container: "#DFDFE0"
    on-secondary-container: "#1A1C1D"
    tertiary: "#00585E"
    on-tertiary: "#FFFFFF"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F9F9FA"
    on-background: "#1A1C1D"
    surface: "#F9F9FA"
    surface-dim: "#DADADB"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F3F3F4"
    surface-container: "#EEEEEF"
    surface-container-high: "#E8E8E9"
    surface-container-highest: "#E2E2E3"
    on-surface: "#1A1C1D"
    surface-variant: "#FFDAD9"
    on-surface-variant: "#5C3F3F"
    outline: "#767778"
    outline-variant: "#E2E2E3"
    inverse-surface: "#1A1C1D"
    inverse-on-surface: "#F9F9FA"
    inverse-primary: "#FFB3B3"
  dark:
    primary: "#FFB3B3"
    on-primary: "#680015"
    primary-container: "#CC1236"
    on-primary-container: "#FFDFDE"
    secondary: "#C6C6C7"
    on-secondary: "#2F3132"
    secondary-container: "#454748"
    on-secondary-container: "#E2E2E3"
    tertiary: "#7FD4DC"
    on-tertiary: "#00363B"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#121415"
    on-background: "#E2E2E3"
    surface: "#121415"
    surface-dim: "#0C0E0F"
    surface-bright: "#38393A"
    surface-container-lowest: "#0C0E0F"
    surface-container-low: "#1A1C1D"
    surface-container: "#1E2021"
    surface-container-high: "#282A2B"
    surface-container-highest: "#333536"
    on-surface: "#E2E2E3"
    surface-variant: "#5C3F3F"
    on-surface-variant: "#E5BDBC"
    outline: "#909192"
    outline-variant: "#2F3132"
    inverse-surface: "#F9F9FA"
    inverse-on-surface: "#1A1C1D"
    inverse-primary: "#BF002F"
```

## Typography

All Persian (RTL) display, headline, and body copy uses **Vazirmatn** for its crisp geometric proportions and high legibility across heavy display weights and compact UI labels. **Spline Sans Mono** is used for sneaker model codes (SKUs), EU sizing badges, and tabular prices.

```yaml
typography:
  display-lg:
    fontFamily: "Vazirmatn"
    fontSize: 56px
    fontWeight: 900
    lineHeight: 64px
    letterSpacing: -1px
  display-lg-mobile:
    fontFamily: "Vazirmatn"
    fontSize: 32px
    fontWeight: 900
    lineHeight: 40px
    letterSpacing: -0.5px
  display-md:
    fontFamily: "Vazirmatn"
    fontSize: 40px
    fontWeight: 800
    lineHeight: 48px
    letterSpacing: -0.5px
  display-md-mobile:
    fontFamily: "Vazirmatn"
    fontSize: 28px
    fontWeight: 800
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Vazirmatn"
    fontSize: 32px
    fontWeight: 800
    lineHeight: 40px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Vazirmatn"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: 0px
  headline-sm:
    fontFamily: "Vazirmatn"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Vazirmatn"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 26px
    letterSpacing: 0px
  title-md:
    fontFamily: "Vazirmatn"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Vazirmatn"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  body-md:
    fontFamily: "Vazirmatn"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Vazirmatn"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Vazirmatn"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Vazirmatn"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Vazirmatn"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0px
  mono-md:
    fontFamily: "Spline Sans Mono"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.5px
  mono-sm:
    fontFamily: "Spline Sans Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.5px
```

## Layout & Spacing

The entire storefront and admin experience uses **Right-to-Left (`dir="rtl"`)** layout. Desktop layouts use a **12-column grid** inside a `1360px` max-width container with `32px` page margins and `24px` grid gutters. Mobile layouts collapse cleanly to a single-column or 2-column product grid with `16px` page margins and `12px` gutters.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 64px
  page-margin: 32px
```

## Elevation & Depth

Hierarchy is achieved through **tonal surface layering** and **crisp 1px structural hairlines** (`outline-variant`), never soft drop shadows or glassmorphism blurs. Product cards rest on `surface-container-low` (`#F3F3F4`) or `surface-container-lowest` (`#FFFFFF`) with subtle `1px` borders, letting the sneaker photography pop cleanly. Sticky headers use solid `surface` backgrounds with a crisp `1px` bottom hairline—never `backdrop-blur`.

## Shapes

The shape language is **sharp and architectural**, reflecting urban streetwear editorial design. Buttons, cards, and inputs use tight `4px` (`DEFAULT`) or `8px` (`md`) radii, while EU size chips and status pills use `4px` or `full` (`9999px`) sparingly.

```yaml
rounded:
  none: 0px
  sm: 2px
  DEFAULT: 4px
  md: 8px
  lg: 12px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, immediate, and mechanical. Interactive controls respond in `120ms`; product image zoom on hover uses `transform: scale(1.03)` without shifting layout geometry. Nothing loops or bounces.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of Voice:** Confident, authentic, and concise—written for sneakerheads and streetwear buyers in natural Persian (`کتونی اورجینال`, `دراپ جدید`, `سایزبندی موجود`, `ارسال فوری`). Avoid generic marketing fluff.
- **Product Naming:** Pair Persian category labels with authentic Latin brand & model names (`کتونی Nike Air Jordan 1 Low`, `New Balance 9060`).
- **Numbers & Currency:** Use Persian digits or clean `tabular-nums` with `تومان` (`۲۸,۹۹۰,۰۰۰ تومان`) and standard EU sizes (`۳۶` تا `۴۷`).
- **Actions:** Verb-driven, outcome-focused labels (`افزودن به سبد`, `مشاهده همه مدل‌ها`, `انتخاب سایز`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
