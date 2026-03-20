# PHARMANINTEL UI KIT - DEVELOPER QUICK REFERENCE

## ✓ DO THIS - COMPLIANT PATTERNS

### Using Theme Tokens in CSS
\\\css
.button {
  padding: 0 var(--ui-space-4);
  min-height: var(--ui-space-12);
  background: var(--ui-gradient-blue-mint);
  color: var(--ui-color-white);
  border-radius: var(--ui-radius-pill);
  box-shadow: var(--ui-shadow-sm);
  font-size: var(--ui-text-body-md);
  font-weight: var(--ui-font-weight-semibold);
  transition: background var(--ui-duration-base) var(--ui-ease-standard);
}

.button:hover {
  box-shadow: var(--ui-shadow-md);
}

.button:focus-visible {
  outline: none;
  box-shadow: var(--ui-focus-ring), var(--ui-shadow-md);
}
\\\

### Using CSS Modules
\\\	sx
import styles from './Button.module.css';

export function Button({ variant = 'primary', ...props }) {
  const classes = [
    styles['root'],
    styles[variant],
    props.className,
  ].filter(Boolean).join(' ');

  return <button className={classes} {...props} />;
}
\\\

### Proper Component Composition
\\\	sx
// ✓ GOOD: Use UI Kit components
<GlassCard depth="floating" padding="lg">
  <h2>Medicine Details</h2>
  <p>Description here</p>
  <NeoButton variant="primary">View More</NeoButton>
</GlassCard>

// ✓ GOOD: Use semantic HTML
<section className={styles['section']}>
  <header className={styles['header']}>
    <h2>Title</h2>
  </header>
  <main>Content</main>
</section>
\\\

### Accessibility Best Practices
\\\	sx
// ✓ GOOD: ARIA attributes
<div role="alert" aria-live="assertive">
  Error message
</div>

// ✓ GOOD: Form labels
<label htmlFor="search">Search</label>
<input id="search" type="search" />

// ✓ GOOD: Focus management
button:focus-visible {
  box-shadow: var(--ui-focus-ring);
}
\\\

### Dark Mode Support
\\\css
/* Light mode (default) */
.component {
  background: var(--ui-surface-panel);
  color: var(--ui-color-text-primary);
}

/* Dark mode automatically applied via data-theme attribute */
[data-theme='dark'] .component {
  /* All CSS variables automatically override */
  /* No additional CSS needed! */
}
\\\

---

## ✗ DON'T DO THIS - NON-COMPLIANT PATTERNS

### ✗ Hardcoded Colors
\\\	sx
// BAD: Hardcoded color
<div style={{ background: '#2f93ff' }}>

// BAD: Hardcoded RGB
.button {
  background: rgb(47 147 255 / 22%);
}

// GOOD: Use theme tokens
<div style={{ background: 'var(--ui-color-blue-500)' }}>
.button {
  background: var(--ui-surface-glow);
}
\\\

### ✗ Inline Styles
\\\	sx
// BAD: Inline styles
<button style={{
  padding: '16px 24px',
  background: '#2f93ff',
  borderRadius: '12px'
}}>

// GOOD: Use CSS module
import styles from './Button.module.css';
<button className={styles['root']}>
\\\

### ✗ Magic Numbers
\\\css
/* BAD */
.card {
  padding: 16px;
  margin-bottom: 24px;
  gap: 8px;
  border-radius: 12px;
}

/* GOOD */
.card {
  padding: var(--ui-space-4);
  margin-bottom: var(--ui-space-6);
  gap: var(--ui-space-2);
  border-radius: var(--ui-radius-md);
}
\\\

### ✗ Custom Animations
\\\css
/* BAD: Custom durations */
.element {
  animation: slide 500ms ease-in-out;
}

/* GOOD: Use theme tokens */
.element {
  animation: slide var(--ui-duration-base) var(--ui-ease-standard);
}
\\\

### ✗ Mixing Token Systems
\\\css
/* BAD: Two systems mixed */
.component {
  padding: var(--space-4);          /* design-system.css */
  background: var(--ui-color-blue); /* pharma-ui-kit.css */
  font-size: 16px;                  /* hardcoded */
}

/* GOOD: Single system */
.component {
  padding: var(--ui-space-4);
  background: var(--ui-color-blue-600);
  font-size: var(--ui-text-body-md);
}
\\\

### ✗ Missing Accessibility
\\\	sx
/* BAD: No ARIA, no labels */
<input type="search" placeholder="Search" />
<button>✓</button>

/* GOOD: Proper accessibility */
<label htmlFor="search">Search medicines</label>
<input id="search" type="search" aria-label="Search medicines" />
<button aria-label="Confirm search">✓</button>
\\\

---

## CSS VARIABLE REFERENCE

### Colors
\\\css
/* Semantic */
--ui-color-success: #1d9b72
--ui-color-warning: #f0a640
--ui-color-danger: #df5b67
--ui-color-info: #4f8ff7

/* Text */
--ui-color-text-primary: #112033 (light) / #eef7ff (dark)
--ui-color-text-secondary: #597088 (light) / #bfd0e2 (dark)
--ui-color-text-tertiary: #7a90a7 (light) / #8ea5bb (dark)

/* Blue Palette */
--ui-color-blue-50 through --ui-color-blue-800
\\\

### Spacing
\\\css
--ui-space-1: 4px   --ui-space-2: 8px   --ui-space-3: 12px
--ui-space-4: 16px  --ui-space-5: 20px  --ui-space-6: 24px
--ui-space-7: 28px  --ui-space-8: 32px  --ui-space-9: 36px
--ui-space-10: 40px --ui-space-11: 44px --ui-space-12: 48px
\\\

### Shadows
\\\css
--ui-shadow-xs: 0 2px 8px rgb(11 31 59 / 6%)
--ui-shadow-sm: 0 10px 26px rgb(20 54 98 / 9%)
--ui-shadow-md: 0 18px 40px rgb(18 52 95 / 12%)
--ui-shadow-lg: 0 28px 64px rgb(18 48 90 / 16%)
--ui-shadow-xl: 0 40px 84px rgb(14 39 76 / 20%)
--ui-shadow-surface: var(--ui-shadow-md), var(--ui-shadow-inset)
--ui-shadow-floating: var(--ui-shadow-xl), var(--ui-shadow-inset)
\\\

### Animations
\\\css
--ui-duration-instant: 120ms
--ui-duration-fast: 180ms
--ui-duration-base: 240ms
--ui-duration-slow: 360ms
--ui-duration-float: 520ms

--ui-ease-standard: cubic-bezier(0.2, 0.8, 0.2, 1)
--ui-ease-emphasized: cubic-bezier(0.22, 1, 0.36, 1)
--ui-ease-swift: cubic-bezier(0.32, 0.72, 0, 1)
\\\

### Borders & Radii
\\\css
--ui-radius-xs: 12px
--ui-radius-sm: 16px
--ui-radius-md: 20px
--ui-radius-lg: 28px
--ui-radius-xl: 36px
--ui-radius-pill: 999px
\\\

---

## COMPONENT USAGE EXAMPLES

### Button Component
\\\	sx
<NeoButton variant="primary" size="md">
  Click me
</NeoButton>

<NeoButton variant="secondary" leadingIcon={<IconEdit />}>
  Edit
</NeoButton>

<NeoButton variant="danger" size="sm" loading={isLoading}>
  Delete
</NeoButton>
\\\

### Glass Card Component
\\\	sx
<GlassCard depth="floating" padding="lg" tone="accent">
  <h3>Medicine Details</h3>
  <p>Content here</p>
</GlassCard>

<GlassCard interactive glow={isFavorite}>
  Hover me
</GlassCard>
\\\

### SearchBar Component
\\\	sx
<SearchBar
  value={query}
  onValueChange={setQuery}
  onSubmit={handleSearch}
  suggestions={suggestions}
  onSuggestionSelect={handleSelect}
  placeholder="Search medicines..."
/>
\\\

### Alert Component
\\\	sx
<Alert variant="success" title="Success">
  Operation completed successfully
</Alert>

<Alert variant="error" isDismissible onDismiss={handleDismiss}>
  An error occurred
</Alert>
\\\

---

## RESPONSIVE BREAKPOINTS

\\\css
/* Mobile First Approach */

/* Small (mobile) */
@media (width <= 640px) {
  /* Mobile-specific styles */
}

/* Medium (tablet) */
@media (width <= 768px) {
  /* Tablet-specific styles */
}

/* Large (desktop) */
@media (width > 1024px) {
  /* Desktop-specific styles */
}

/* Touch Targets */
min-height: 44px; /* Minimum for touch */
padding: var(--ui-space-4); /* 16px spacing */
\\\

---

## CHECKLIST FOR NEW COMPONENTS

- [ ] All colors use --ui-color-* variables
- [ ] All spacing uses --ui-space-* variables
- [ ] All shadows use --ui-shadow-* variables
- [ ] All animations use --ui-duration-* and --ui-ease-*
- [ ] No inline styles (use CSS modules)
- [ ] No hardcoded pixel values
- [ ] CSS module used for styling
- [ ] TypeScript props interface defined
- [ ] ARIA attributes where needed
- [ ] Focus states defined
- [ ] Dark mode support (via CSS variables)
- [ ] Mobile responsiveness included
- [ ] Touch targets >= 44px
- [ ] No magic numbers in CSS
- [ ] Prefers-reduced-motion support

---

## COMMON MISTAKES

1. ✗ Using --space-4 instead of --ui-space-4
2. ✗ Hardcoding colors like #2f93ff
3. ✗ Inline style={{ padding: '16px' }}
4. ✗ Custom animation durations (should use tokens)
5. ✗ No aria-label on icon buttons
6. ✗ Missing mobile breakpoints
7. ✗ Touch targets < 44px
8. ✗ No focus states on interactive elements
9. ✗ Forgetting dark mode styling
10. ✗ Not using CSS modules

---

## RESOURCES

- Full Audit Report: UI_KIT_COMPLIANCE_AUDIT.md
- Theme Tokens: src/ui-kit/theme.ts
- CSS Variables: src/ui-kit/pharma-ui-kit.css
- Component Examples: src/ui-kit/components/
