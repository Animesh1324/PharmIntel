# PharmaIntel Brand Guide

## Logo System

Primary assets:

- `src/assets/logo.svg` (light surfaces)
- `src/assets/logo-dark.svg` (dark surfaces)
- `public/icons/pharmaintel-icon-*.svg` (app icons)

## Clear Space and Padding

- Keep clear space equal to the icon corner radius (`24px` at base scale) on all sides.
- Inside cards, use `16px` minimum padding around the logo.
- For header usage, use `20px` vertical breathing space from surrounding controls.

## Minimum Size

- Wordmark logo minimum width: `126px`.
- Icon-only logo minimum size: `32px`.
- Favicon minimum source: `128x128` export.

## Color Rules

Brand gradient tokens (match `src/constants/colorSystem.js`):

- `#6cc8ff` highlight
- `#2f93ff` primary
- `#24b99f` secondary

Supporting text colors:

- Light mode wordmark: `#0f79e6` to `#24b99f` gradient.
- Dark mode wordmark: `#eaf5ff` to `#bdf5e6` gradient.

## Usage Do / Don't

Do:

- Use `logo.svg` on light backgrounds and `logo-dark.svg` on dark backgrounds.
- Keep logo proportions locked; scale uniformly only.
- Use icon variants from `public/icons` for PWA and app shells.

Do not:

- Change the gradient stops or reorder brand colors.
- Place logo on busy patterns without a glass or solid surface behind it.
- Add heavy shadows or glows beyond the subtle clinical neon edge used in assets.
- Stretch or condense the wordmark.

## Theme and UI Alignment

- Typography: SF Pro/Inter only.
- Geometry: rounded iOS-style corners.
- Motion: subtle hover lift and soft glow only.
- Tone: clean medical, premium, and low-noise.
