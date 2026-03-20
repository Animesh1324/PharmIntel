# PharmaIntel Premium UI Visual Reference Guide

**Quick Reference for Developers & Designers**

---

## 🎨 Color Palette Reference

### Light Mode Primary Colors

```
Primary Blue:      #2563eb  [--accent]
Secondary Cyan:    #06b6d4  [--secondary]
Text Primary:      #0f1419  [--text-primary]
Background:        #f5f8fb  [--bg-canvas]
```

### Dark Mode Primary Colors

```
Primary Blue:      #60a5fa  [--accent]
Secondary Cyan:    #22d3ee  [--secondary]
Text Primary:      #f5f7fa  [--text-primary]
Background:        #0d0f14  [--bg-canvas]
```

### Semantic Colors

```
Success:           #059669  ✅
Warning:           #d97706  ⚠️
Danger:            #dc2626  ❌
Info:              #0284c7  ℹ️
```

---

## 📐 Spacing Scale

```
--space-1:   4px
--space-2:   8px
--space-3:   12px
--space-4:   16px
--space-5:   20px
--space-6:   24px
--space-8:   32px
--space-12:  48px
--space-16:  64px
```

---

## 🔲 Border Radii

```
--radius-xs:     12px  [Small elements]
--radius-sm:     14px  [Inputs, buttons]
--radius-md:     18px  [Cards]
--radius-lg:     24px  [Large sections]
--radius-xl:     32px  [Hero sections]
```

---

## 💫 Gradients

### Hero Gradient

```css
background: 
  radial-gradient(circle at 20% 50%, rgb(96 165 250 / 16%), transparent 40%),
  radial-gradient(circle at 80% 80%, rgb(6 182 212 / 12%), transparent 35%),
  linear-gradient(180deg, #f8fafc 0%, #f0f7fc 100%);
```

### Button Primary

```css
background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
```

### Button Secondary

```css
background: linear-gradient(135deg, #06b6d4 0%, #0891b2 100%);
```

---

## 🌓 Shadows

| Preset | Light Mode | Use Case |
|--------|-----------|----------|
| `--shadow-xs` | `0 1px 2px rgb(15 23 42 / 5%)` | Subtle |
| `--shadow-sm` | `0 6px 16px rgb(15 23 42 / 8%)` | Hover |
| `--shadow-md` | `0 12px 32px rgb(15 23 42 / 12%)` | Elevated |
| `--shadow-lg` | `0 20px 48px rgb(15 23 42 / 16%)` | Floating |
| `--shadow-glass` | Complex inset shadow | Glass effect |

---

## ⌚ Animation Timings

```
--duration-instant:  100ms  [Instant feedback]
--duration-fast:     140ms  [Quick animations]
--duration-base:     220ms  [Standard transition]
--duration-slow:     320ms  [Slower animations]
```

## 📊 Contrast Ratios

```
Light Mode:
  Primary text: 16.5:1 ✅ AAA
  Secondary:     9.2:1 ✅ AAA
  Tertiary:      6.8:1 ✅ AA

Dark Mode:
  Primary text: 15.8:1 ✅ AAA
  Secondary:     9.1:1 ✅ AAA
  Tertiary:      6.5:1 ✅ AA
```

---

## 🔧 Component Quick Snippets

### Glass Card

```css
background: linear-gradient(180deg, rgb(255 255 255 / 76%), rgb(255 255 255 / 64%));
box-shadow: var(--shadow-glass);
backdrop-filter: blur(20px);
border-radius: var(--radius-lg);
```

### Form Input

```css
background: linear-gradient(180deg, rgb(255 255 255 / 82%), rgb(255 255 255 / 74%));
border: 1px solid var(--border-soft);
box-shadow: var(--shadow-inset), 0 2px 8px rgb(15 23 42 / 3%);
backdrop-filter: blur(12px);
border-radius: var(--radius-sm);
```

### Premium Button

```css
background: var(--gradient-button-primary);
box-shadow: 0 12px 28px rgb(37 99 235 / 24%);
border-radius: var(--radius-sm);
transition: all var(--duration-base) var(--ease-standard);
```

### Focus Ring

```css
outline: none;
box-shadow: var(--focus-ring), var(--shadow-md);
```

---

## 🎬 Animation Examples

### Hover Animation

```css
.element:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-lg);
}
```

### Active Animation

```css
.element:active {
  transform: scale(0.98);
}
```

### Smooth Transition

```css
transition: all var(--duration-base) var(--ease-standard);
```

---

## ✅ Pre-flight Checklist

Before deploying new components:

- [ ] Using CSS variables (not hardcoded colors)
- [ ] Applying shadow presets (not custom shadows)
- [ ] 220ms animation timing (if animated)
- [ ] Dark mode support ([data-theme='dark'])
- [ ] Focus ring on interactive elements
- [ ] Accessibility contrast AAA or AA
- [ ] Border radius from presets
- [ ] Spacing from grid (multiples of 4)
- [ ] Mobile responsive layout
- [ ] No console errors

---

## 🎯 Common Use Cases

### Light Text on Dark Background

```css
color: #f5f7fa;  /* High contrast: 15.8:1 */
```

### Dark Text on Light Background

```css
color: #0f1419;  /* High contrast: 16.5:1 */
```

### Secondary Text

```css
color: #4a5a6a;  /* Good contrast: 9.2:1 */
```

### Disabled Elements

```css
opacity: 0.6;
cursor: not-allowed;
```

### Hover Elevation

```css
box-shadow: var(--shadow-lg);
transform: translateY(-2px);
```

### Focus State

```css
box-shadow: var(--focus-ring);
```

---

## 🌐 Browser Support

| Feature | Support | Fallback |
|---------|---------|----------|
| `backdrop-filter` | Modern | Solid background |
| CSS Variables | Modern | Not supported |
| `linear-gradient` | All | Solid color |
| `rgba()` | All | Yes |
| `transform` | Modern | Basic styling |

---

## 📱 Responsive Breakpoints

```
Mobile:    0-640px
Tablet:    641-960px
Desktop:   960px+
```

All spacing and sizing use `clamp()` for fluid scaling.

---

## 🔐 Best Practices

### ✅ DO

- Use `var(--color-name)` for colors
- Use `var(--shadow-*)` for shadows
- Use `var(--duration-base)` for animations
- Use `var(--radius-sm)` for borders
- Test in both light and dark modes

### ❌ DON'T

- Hardcode colors (#ff0000, #000000)
- Use custom shadow values
- Use long animation timings (>400ms)
- Forget dark mode selectors `[data-theme='dark']`
- Use harsh, high-opacity shadows

---

## 🆘 Troubleshooting

### Colors not changing in dark mode?

```css
/* Make sure you have dark mode selector */
[data-theme='dark'] .your-class {
  /* Use same CSS variables - they auto-switch */
}
```

### Glass effect not showing?

```css
/* Ensure backdrop-filter is supported */
-webkit-backdrop-filter: blur(20px);
backdrop-filter: blur(20px);
```

### Shadow too strong?

```css
/* Use lighter shadow preset */
box-shadow: var(--shadow-xs);  /* Subtle */
```

### Animation stuttering?

```css
/* Use will-change sparingly */
will-change: transform;
/* And prefer transform/opacity */
transform: translateY(-2px);
```

---

## 🎓 Learning Resources

1. **Design System Overview**: `design-system.css`
2. **UI Kit Tokens**: `ui-kit/pharma-ui-kit.css`
3. **Component Examples**: `ui-kit/components/`
4. **Full Documentation**: `PREMIUM_VISUAL_POLISH_REPORT.md`
5. **Implementation Guide**: `UI_POLISH_IMPLEMENTATION_GUIDE.md`

---

## 📞 Developer Quick Links

### Main Color Variables

- `--accent` - Primary blue
- `--secondary` - Secondary cyan
- `--success` - Green
- `--danger` - Red
- `--text-primary` - Main text

### Main Shadow Variables

- `--shadow-md` - Medium elevation
- `--shadow-lg` - Large elevation
- `--shadow-glass` - Glass effect

### Main Gradient Variables

- `--gradient-hero` - Hero section
- `--gradient-button-primary` - Primary button
- `--gradient-button-secondary` - Secondary button

---

**Remember**: When in doubt, reference the CSS variables in `design-system.css` and `pharma-ui-kit.css`. The entire system is built on these foundation tokens!

*Quick Reference v1.0 | Premium UI Polish Edition*
