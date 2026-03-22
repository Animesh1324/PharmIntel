# 🌙 Dark Mode Component Patches - Apple Night Mode

## Overview

Comprehensive patches for all components to support the new Apple-style dark mode UI kit.

---

## 📋 PATCH 1: AuthPage.module.css (Login/Signup Forms)

**File:** `src/features/auth/AuthPage.module.css`

### Issue

- Light-mode gradients and colors bleeding into dark mode
- Inputs showing bright white backgrounds instead of deep dark
- Hero section not using the new dark gradient
- Badges and benefit cards using light backgrounds

### Solution

Replace the component-specific styles with dark-mode-aware rules:

```css
/* ✅ HERO SECTION - Fix gradient leaking */
.hero {
  position: relative;
  overflow: hidden;
  border-radius: var(--ui-radius-xl);
  background: var(--ui-gradient-hero); /* ✅ Now uses dark-mode-aware variable */
  box-shadow: var(--ui-shadow-lg);
  isolation: isolate;
}

/* ✅ EYEBROW - Light mode badge in hero */
.eyebrow {
  display: inline-flex;
  align-self: flex-start;
  align-items: center;
  min-height: 36px;
  padding: 0 var(--ui-space-4);
  border: 1px solid rgb(14 120 214 / 12%);
  border-radius: var(--ui-radius-pill);
  background: rgb(255 255 255 / 64%); /* Light mode only */
  color: var(--ui-color-indicator-trust);
  font-size: var(--ui-text-caption);
  font-weight: var(--ui-font-weight-bold);
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

/* ✅ EYEBROW - Dark mode override */
[data-theme='dark'] .eyebrow {
  background: rgba(74, 144, 255, 0.12);
  border-color: rgba(74, 144, 255, 0.25);
  color: #4A90FF;
}

/* ✅ BADGE - Light mode */
.badge {
  display: inline-flex;
  align-items: center;
  gap: var(--ui-space-2);
  min-height: 40px;
  padding: 0 var(--ui-space-4);
  border: 1px solid var(--ui-surface-border);
  border-radius: var(--ui-radius-pill);
  background: rgb(255 255 255 / 68%);
  color: var(--ui-color-text-primary);
  box-shadow: var(--ui-shadow-xs);
  font-size: var(--ui-text-body-sm);
  font-weight: var(--ui-font-weight-semibold);
}

/* ✅ BADGE - Dark mode override */
[data-theme='dark'] .badge {
  background: rgba(255, 255, 255, 0.08);
  border-color: var(--ui-surface-border-strong);
  color: #F2F5F7;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.55);
}

/* ✅ BENEFIT CARDS - Light mode */
.benefitCard {
  display: flex;
  flex-direction: column;
  gap: var(--ui-space-3);
  min-height: 168px;
  padding: var(--ui-space-5);
  border: 1px solid var(--ui-surface-border);
  border-radius: var(--ui-radius-lg);
  background: linear-gradient(180deg, rgb(255 255 255 / 74%), rgb(255 255 255 / 64%));
  box-shadow: var(--ui-shadow-glass);
  -webkit-backdrop-filter: blur(var(--ui-blur-surface));
  backdrop-filter: blur(var(--ui-blur-surface));
  transition:
    transform var(--ui-duration-base) var(--ui-ease-standard),
    box-shadow var(--ui-duration-base) var(--ui-ease-standard),
    border-color var(--ui-duration-base) var(--ui-ease-standard);
}

/* ✅ BENEFIT CARDS - Dark mode override */
[data-theme='dark'] .benefitCard {
  background: linear-gradient(135deg, rgba(17,20,24,0.8), rgba(14,17,22,0.6));
  border-color: rgba(255, 255, 255, 0.07);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255,255,255,0.06);
}

[data-theme='dark'] .benefitCard:hover {
  border-color: rgba(255, 255, 255, 0.12);
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(255,255,255,0.08);
  background: linear-gradient(135deg, rgba(20,23,28,0.85), rgba(17,20,24,0.75));
}

/* ✅ INPUT FIELDS - Light mode */
.input {
  width: 100%;
  min-height: 56px;
  padding: 0 20px;
  border: 1px solid var(--ui-surface-border);
  border-radius: var(--ui-radius-sm);
  background: linear-gradient(180deg, rgb(255 255 255 / 82%), rgb(255 255 255 / 74%));
  color: var(--ui-color-text-primary);
  box-shadow: var(--ui-shadow-glass);
  font-family: inherit;
  font-size: var(--ui-text-body-md);
  transition: all var(--ui-duration-base) var(--ui-ease-standard);
  -webkit-backdrop-filter: blur(12px);
  backdrop-filter: blur(12px);
}

/* ✅ INPUT FIELDS - Dark mode override */
[data-theme='dark'] .input {
  background: rgba(17, 20, 24, 0.60);
  border-color: rgba(255, 255, 255, 0.10);
  color: #F2F5F7;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255,255,255,0.05);
}

[data-theme='dark'] .input::placeholder {
  color: #7C828A;
}

[data-theme='dark'] .input:hover {
  border-color: rgba(255, 255, 255, 0.15);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.60), inset 0 1px 0 rgba(255,255,255,0.06);
}

[data-theme='dark'] .input:focus {
  outline: none;
  border-color: #4A90FF;
  background: rgba(20, 23, 28, 0.75);
  box-shadow: 0 0 0 4px rgba(74, 144, 255, 0.22), 0 8px 20px rgba(0, 0, 0, 0.65);
}

/* ✅ AUTH DIVIDER TEXT - Light mode */
.authDividerText {
  position: absolute;
  top: -12px;
  left: 50%;
  transform: translateX(-50%);
  padding: 0 8px;
  border-radius: var(--ui-radius-pill);
  background: rgb(255 255 255 / 95%);
  color: var(--ui-color-text-tertiary);
  font-size: var(--ui-text-body-sm);
  line-height: 1;
}

/* ✅ AUTH DIVIDER TEXT - Dark mode override */
[data-theme='dark'] .authDividerText {
  background: #0B0D10;
  border: 1px solid rgba(255, 255, 255, 0.10);
  color: #AAB0B7;
}

/* ✅ AUTH DIVIDER LINE - Dark mode override */
[data-theme='dark'] .authDividerLine {
  border-top-color: rgba(255, 255, 255, 0.08);
}

/* ✅ ERROR MESSAGE - Dark mode override */
[data-theme='dark'] .error {
  border-color: rgba(255, 107, 107, 0.25);
  background: rgba(255, 107, 107, 0.08);
  color: #FF8A9B;
  box-shadow: inset 0 1px 0 rgba(255, 107, 107, 0.10);
}
```

---

## 📋 PATCH 2: GlassCard.module.css

**File:** `src/ui-kit/components/GlassCard.module.css`

### Issue

- Light mode radiant gradients in ::after pseudo-element don't work on dark backgrounds
- Border colors need adjusting for dark mode

```css
/* ✅ GLASSS CARD ROOT - Light mode base */
.root {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--ui-space-4);
  overflow: hidden;
  border: 1px solid var(--ui-surface-border);
  border-radius: var(--ui-radius-lg);
  background: var(--ui-surface-frosted);
  box-shadow: var(--ui-shadow-glass);
  -webkit-backdrop-filter: blur(var(--ui-blur-surface));
  backdrop-filter: blur(var(--ui-blur-surface));
  color: var(--ui-color-text-primary);
  isolation: isolate;
  transition: all var(--ui-duration-base) var(--ui-ease-standard);
}

/* ✅ GLOW LAYER */
.root::before {
  content: '';
  position: absolute;
  inset: -1px;
  border-radius: inherit;
  background: var(--ui-gradient-accent-glow);
  opacity: 0;
  pointer-events: none;
  transition: opacity var(--ui-duration-base) var(--ui-ease-standard);
}

/* ✅ LIGHT MODE SHINE - Light mode only */
.root::after {
  content: '';
  position: absolute;
  inset: 1px;
  border-radius: calc(var(--ui-radius-lg) - 2px);
  background:
    radial-gradient(circle at 24% 18%, rgb(255 255 255 / 38%), transparent 62%),
    radial-gradient(circle at 78% 82%, rgb(73 140 255 / 12%), transparent 68%);
  opacity: 0.5;
  pointer-events: none;
}

/* ✅ DARK MODE SHINE - Different effect for dark surfaces */
[data-theme='dark'] .root::after {
  background:
    radial-gradient(circle at 24% 18%, rgba(255, 255, 255, 0.08), transparent 62%),
    radial-gradient(circle at 78% 82%, rgba(74, 144, 255, 0.06), transparent 68%);
  opacity: 0.4;
}

/* ✅ INTERACTIVE HOVER - Light mode */
.interactive:hover {
  transform: translateY(-4px);
  border-color: rgb(100 135 175 / 28%);
  background: linear-gradient(180deg, rgb(255 255 255 / 82%), rgb(255 255 255 / 68%));
  box-shadow: var(--ui-shadow-lg), var(--ui-shadow-glass);
}

/* ✅ INTERACTIVE HOVER - Dark mode override */
[data-theme='dark'] .interactive:hover {
  border-color: rgba(255, 255, 255, 0.15);
  background: linear-gradient(180deg, rgba(20,23,28,0.8), rgba(17,20,24,0.7));
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.65), var(--ui-shadow-glass);
}

/* ✅ TONE VARIATIONS - Accent (light mode) */
.toneAccent {
  border-color: rgb(37 99 235 / 20%);
}

/* ✅ TONE VARIATIONS - Accent (dark mode) */
[data-theme='dark'] .toneAccent {
  border-color: rgba(74, 144, 255, 0.20);
}

/* ✅ TONE VARIATIONS - Success (light mode) */
.toneSuccess {
  border-color: rgb(5 150 105 / 20%);
}

/* ✅ TONE VARIATIONS - Success (dark mode) */
[data-theme='dark'] .toneSuccess {
  border-color: rgba(61, 214, 140, 0.20);
}
```

---

## 📋 PATCH 3: NeoButton.module.css

**File:** `src/ui-kit/components/NeoButton.module.css`

### Issue

- Primary button gradient doesn't pop on dark backgrounds
- Secondary button needs dark mode styling

```css
/* ✅ PRIMARY BUTTON - Light mode */
.primary {
  background: var(--ui-gradient-blue-mint);
  color: var(--ui-color-white);
  box-shadow: 0 14px 34px rgb(44 102 230 / 24%), inset 0 1px 0 rgb(255 255 255 / 18%);
}

.primary:hover {
  box-shadow: 0 18px 42px rgb(44 102 230 / 30%), inset 0 1px 0 rgb(255 255 255 / 22%);
}

/* ✅ PRIMARY BUTTON - Dark mode override (use bright blue) */
[data-theme='dark'] .primary {
  background: var(--ui-gradient-button-primary);
  box-shadow: 0 0px 24px rgba(74, 144, 255, 0.40), inset 0 1px 0 rgba(255,255,255,0.15);
}

[data-theme='dark'] .primary:hover {
  background: var(--ui-gradient-button-hover);
  box-shadow: 0 12px 32px rgba(74, 144, 255, 0.50), inset 0 1px 0 rgba(255,255,255,0.18);
}

/* ✅ SECONDARY BUTTON - Light mode */
.secondary {
  background: var(--ui-surface-frosted);
  color: var(--ui-color-text-primary);
  border-color: var(--ui-surface-border);
  box-shadow: var(--ui-shadow-surface);
}

.secondary:hover {
  background: var(--ui-surface-floating);
  border-color: var(--ui-surface-border-strong);
  box-shadow: var(--ui-shadow-floating);
}

/* ✅ SECONDARY BUTTON - Dark mode override */
[data-theme='dark'] .secondary {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 255, 255, 0.12);
  color: #F2F5F7;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.55);
}

[data-theme='dark'] .secondary:hover {
  background: rgba(255, 255, 255, 0.12);
  border-color: rgba(255, 255, 255, 0.18);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.60);
}

/* ✅ DANGER BUTTON - Dark mode override */
[data-theme='dark'] .danger {
  background: var(--ui-gradient-danger);
  box-shadow: 0 0px 24px rgba(255, 107, 107, 0.35);
}

[data-theme='dark'] .danger:hover {
  box-shadow: 0 12px 32px rgba(255, 107, 107, 0.45);
}

/* ✅ GHOST BUTTON - Dark mode override */
[data-theme='dark'] .ghost {
  background: transparent;
  color: #4A90FF;
  border-color: rgba(74, 144, 255, 0.25);
  box-shadow: none;
}

[data-theme='dark'] .ghost:hover {
  background: rgba(74, 144, 255, 0.10);
  border-color: rgba(74, 144, 255, 0.40);
  color: #6BA5FF;
}
```

---

## 📋 PATCH 4: SearchBar.module.css

**File:** `src/ui-kit/components/SearchBar.module.css`

```css
/* ✅ SEARCH INPUT - Dark mode override */
[data-theme='dark'] .input {
  background: rgba(17, 20, 24, 0.60);
  border-color: rgba(255, 255, 255, 0.10);
  color: #F2F5F7;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.55);
}

[data-theme='dark'] .input::placeholder {
  color: #7C828A;
}

[data-theme='dark'] .input:focus {
  border-color: #4A90FF;
  background: rgba(20, 23, 28, 0.75);
  box-shadow: 0 0 0 4px rgba(74, 144, 255, 0.22), 0 8px 20px rgba(0, 0, 0, 0.65);
}

/* ✅ SUGGESTIONS PANEL - Dark mode override */
[data-theme='dark'] .suggestionsPanel {
  background: rgba(17, 20, 24, 0.95);
  border-color: rgba(255, 255, 255, 0.12);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.80);
}

/* ✅ SUGGESTION ITEM - Dark mode override */
[data-theme='dark'] .suggestionItem {
  color: #F2F5F7;
  hover: rgba(255, 255, 255, 0.08);
}

[data-theme='dark'] .suggestionItem:hover {
  background: rgba(255, 255, 255, 0.08);
}

[data-theme='dark'] .suggestionItem.active {
  background: rgba(74, 144, 255, 0.15);
  color: #4A90FF;
}
```

---

## 🎯 Quick Implementation Steps

### Step 1: Update CSS Files

1. Copy the patches above into their respective component CSS files
2. Add data-theme selectors for dark mode overrides
3. Test in both light and dark modes

### Step 2: Verify Color Variables

Ensure these CSS variables are defined in `pharma-ui-kit.css`:

- `--ui-color-text-primary`: #F2F5F7
- `--ui-surface-border`: rgba(255,255,255,0.07)
- `--ui-gradient-button-primary`: linear-gradient(90deg, #4A90FF, #357BFF)
- `--ui-shadow-glass`: premium dark shadow

### Step 3: Test Toggle

1. Go to any page with forms/cards
2. Toggle dark mode
3. Verify:
   - No light gradients visible ✅
   - Text is clearly readable ✅
   - Cards have proper glass effect ✅
   - Buttons pop with blue accent ✅
   - Shadows have proper depth ✅

---

## 📊 Color Palette Reference

### Dark Mode Primitives

```
Background: #0B0D10
Surface: #111418
Text Primary: #F2F5F7
Text Secondary: #AAB0B7
Accent: #4A90FF
Success: #3DD68C
Error: #FF6B6B
```

### Glass Layers

```
Light: rgba(255,255,255,0.05)
Medium: rgba(255,255,255,0.08)
Heavy: rgba(255,255,255,0.12)
```

### Shadows

```
Small: 0 4px 12px rgba(0,0,0,0.55)
Medium: 0 8px 20px rgba(0,0,0,0.60)
Large: 0 15px 25px rgba(0,0,0,0.70)
```

---

## ✅ Verification Checklist

- [ ] AuthPage forms use dark background inputs
- [ ] GlassCard shine effect works in dark mode
- [ ] Buttons use bright blue gradient in dark mode
- [ ] No light-mode colors visible in dark theme
- [ ] All text meets WCAG AA contrast requirements
- [ ] Hover and focus states work correctly
- [ ] Glass effects have proper blur and transparency
- [ ] Light mode unaffected and still works perfectly
