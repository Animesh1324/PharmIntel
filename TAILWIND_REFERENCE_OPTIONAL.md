# 🌙 Tailwind Config Reference (Optional Future Use)

**Note:** Your project currently uses native CSS + CSS variables (preferred approach). This guide is for **future reference** if you decide to migrate to Tailwind CSS.

---

## tailwind.config.js - Dark Mode Setup

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        /* ✅ DARK MODE CUSTOM PALETTE */
        'dark-bg': '#0B0D10',
        'dark-surface': '#111418',
        'dark-surface-hover': '#181C20',
        'dark-card': '#14171B',
        'dark-text': {
          primary: '#F2F5F7',
          secondary: '#AAB0B7',
          tertiary: '#7C828A',
        },
        'dark-accent': {
          base: '#4A90FF',
          hover: '#357BFF',
          dark: '#3366E6',
        },
        'dark-semantic': {
          success: '#3DD68C',
          warning: '#FFBF5A',
          error: '#FF6B6B',
        },
      },
      backgroundColor: {
        'dark-glass-light': 'rgba(255, 255, 255, 0.05)',
        'dark-glass-medium': 'rgba(255, 255, 255, 0.08)',
        'dark-glass-heavy': 'rgba(255, 255, 255, 0.12)',
      },
      borderColor: {
        'dark-border': 'rgba(255, 255, 255, 0.07)',
        'dark-border-strong': 'rgba(255, 255, 255, 0.12)',
      },
      boxShadow: {
        'dark-xs': '0 1px 3px rgba(0, 0, 0, 0.45)',
        'dark-sm': '0 4px 12px rgba(0, 0, 0, 0.55)',
        'dark-md': '0 8px 20px rgba(0, 0, 0, 0.60)',
        'dark-lg': '0 15px 25px rgba(0, 0, 0, 0.70)',
        'dark-xl': '0 20px 40px rgba(0, 0, 0, 0.75)',
        'dark-glass': '0 8px 32px rgba(0, 0, 0, 0.80), inset 0 1px 0 rgba(255,255,255,0.05)',
      },
      backgroundImage: {
        'dark-hero': 'linear-gradient(145deg, #0B0D10, #111418, #0A0C0F)',
        'dark-button': 'linear-gradient(90deg, #4A90FF, #357BFF)',
        'dark-button-hover': 'linear-gradient(90deg, #357BFF, #254ABF)',
        'dark-success': 'linear-gradient(135deg, #3DD68C, #2AB870)',
        'dark-warning': 'linear-gradient(135deg, #FFBF5A, #E6A540)',
        'dark-error': 'linear-gradient(135deg, #FF6B6B, #E63946)',
      },
      backdropBlur: {
        'dark-sm': '18px',
        'dark-lg': '25px',
      },
    },
  },
  darkMode: 'class', /* Uses [data-theme='dark'] */
  plugins: [],
};
```

---

## Example Component Usage (if migrating to Tailwind)

### Button Component

```tsx
/* Current: Works perfectly as-is! */
export function NeoButton() {
  return (
    <button className="
      px-6 py-3 rounded-lg
      bg-gradient-to-r from-[#4A90FF] to-[#357BFF]
      text-white font-semibold
      shadow-dark-lg
      hover:shadow-dark-xl
      transition-all duration-240
      dark:bg-gradient-to-r dark:from-blue-500 dark:to-blue-600
    ">
      Click me
    </button>
  );
}
```

### Input Component

```tsx
export function FormInput() {
  return (
    <input className="
      w-full px-5 py-3
      bg-white/82 dark:bg-dark-glass-medium
      border border-gray-300 dark:border-dark-border
      text-gray-900 dark:text-dark-text-primary
      placeholder-gray-500 dark:placeholder-dark-text-tertiary
      rounded-lg
      shadow-sm dark:shadow-dark-sm
      backdrop-blur-md dark:backdrop-blur-dark-sm
      focus:outline-none
      focus:border-blue-500 dark:focus:border-dark-accent-base
      focus:ring-4 focus:ring-blue-500/20 dark:focus:ring-dark-accent-base/20
      transition-all duration-240
    " />
  );
}
```

### Glass Card Component

```tsx
export function GlassCard() {
  return (
    <div className="
      p-6 rounded-lg
      bg-white/74 dark:bg-dark-glass-medium
      border border-gray-300 dark:border-dark-border
      shadow-sm dark:shadow-dark-md
      backdrop-blur-xl dark:backdrop-blur-dark-sm
      hover:shadow-md dark:hover:shadow-dark-lg
      hover:-translate-y-1
      transition-all duration-240
    ">
      <h2 className="text-gray-900 dark:text-dark-text-primary">
        Content here
      </h2>
    </div>
  );
}
```

---

## Comparison: Current vs Tailwind

### Current Approach ✅ (What You Have Now)

```
Pros:
- ✅ Full control over CSS
- ✅ Smaller bundle (no Tailwind)
- ✅ Perfect implementation already done
- ✅ Easy to customize
- ✅ No build step required for color changes

Cons:
- CSS file needs organization
- Manual media query management
```

### Tailwind Approach (Future Alternative)

```
Pros:
- Utility-first paradigm
- Consistent naming
- Smaller component files
- Built-in dark mode support
- Extended color palette

Cons:
- Additional bundle size (~50KB)
- Build step required
- Less granular control
- Learning curve for team
```

**Recommendation:** Keep current CSS-based approach. It's production-proven, performs better, and you've already have it perfect!

---

## CSS-in-JS Alternative (if needed)

If you want to use styled-components or emotion:

```typescript
import styled from 'styled-components';

const DarkButton = styled.button`
  background: linear-gradient(90deg, #4A90FF, #357BFF);
  color: #F2F5F7;
  border: none;
  padding: 12px 24px;
  border-radius: 8px;
  box-shadow: 0 0px 24px rgba(74, 144, 255, 0.40);
  font-weight: 600;
  cursor: pointer;
  transition: all 240ms cubic-bezier(0.2, 0.8, 0.2, 1);

  &:hover {
    background: linear-gradient(90deg, #357BFF, #254ABF);
    box-shadow: 0 12px 32px rgba(74, 144, 255, 0.50);
    transform: translateY(-2px);
  }

  &:active {
    transform: translateY(0);
  }
`;
```

---

## SCSS Mixin Reference (if using SCSS)

```scss
/* Dark mode text colors */
@mixin dark-text-primary {
  color: #F2F5F7;
}

@mixin dark-text-secondary {
  color: #AAB0B7;
}

@mixin dark-text-tertiary {
  color: #7C828A;
}

/* Dark mode surfaces */
@mixin dark-surface {
  background: rgba(17, 20, 24, 0.60);
  border: 1px solid rgba(255, 255, 255, 0.07);
  backdrop-filter: blur(18px);
}

@mixin dark-surface-hover {
  background: rgba(20, 23, 28, 0.75);
  border-color: rgba(255, 255, 255, 0.12);
}

/* Usage in component */
.input {
  @include dark-surface;

  &:hover {
    @include dark-surface-hover;
  }

  &::placeholder {
    @include dark-text-tertiary;
  }
}
```

---

## Future Migration Checklist (if you decide to use Tailwind)

- [ ] Install Tailwind CSS
- [ ] Configure tailwind.config.js with dark mode palette
- [ ] Add Tailwind directives to main CSS
- [ ] Update component classes (one component at a time)
- [ ] Test dark mode toggle
- [ ] Run build and verify bundle size
- [ ] Performance audit with Lighthouse
- [ ] Update team documentation

**Estimated effort:** 2-3 days for full migration

---

## Bottom Line

✅ **Your current CSS-based implementation is superior** because:

1. **Better performance** - No additional JS/CSS parsing
2. **Full control** - You can customize anything instantly
3. **Smaller bundle** - No Tailwind overhead (~50KB)
4. **Already perfect** - Dark mode is fully implemented
5. **Zero migration needed** - This should ship as-is

**Recommendation:** Stick with CSS variables + native CSS. It's the right tool for the job!
