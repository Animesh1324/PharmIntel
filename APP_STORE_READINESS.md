# App Store / Play Store Readiness Checklist

## Web/PWA baseline

- Verify HTTPS everywhere; no mixed content.
- Manifest: name, short_name, start_url, scope, display=standalone, theme/background colors, orientation, icons 192/512, shortcuts (optional), lang.
- Service worker: offline cache, navigation fallback, versioned caching, graceful 404/500, skipWaiting/clientsClaim.
- Lighthouse: pass PWA installable + performance (LCP <2.5s), accessibility, best practices.
- Security: set CSP, crossOrigin on fonts, avoid eval, sanitize HTML, dompurify in use.

## Android (Trusted Web Activity)

- Install bubblewrap: `npm i -g @bubblewrap/cli`.
- Init from live manifest: `bubblewrap init --manifest=https://YOUR_DOMAIN/manifest.webmanifest`.
- Configure packageId, app name, signing key, orientation, theme.
- Build bundle: `bubblewrap build` (produces .aab) or open in Android Studio.
- Host Digital Asset Links at `/.well-known/assetlinks.json` with signing key fingerprint.
- Play Console: create app, upload .aab, set category/content rating/Data Safety/privacy policy URL, screenshots (phone/tablet), 512x512 icon, 1024x500 feature graphic.

## Android (Capacitor alternative)

- `npm i @capacitor/core @capacitor/cli` then `npx cap init`.
- `npx cap add android`; build web `npm run build`; `npx cap copy android`.
- Open Android Studio: set packageId, icons (mipmap), splash, signing config; build .aab.

## iOS (Capacitor)

- `npx cap add ios`; `npm run build`; `npx cap copy ios`; `npx cap open ios`.
- Set bundle identifier, app name, version/build, icons and launch screens in Assets.xcassets.
- Configure signing: App ID, provisioning profiles; set capabilities only if needed.
- Archive in Xcode and upload via Organizer.
- App Store Connect: screenshots (6.7"/6.5"/5.5"), description, keywords, support URL, privacy policy URL, App Privacy responses.

## Assets

- Icons: 512x512 (Play), 1024x1024 source (App Store), adaptive foreground/background for Android.
- Splash: per-density Android; iOS launch assets (or vector background with branding).
- Screenshots: Android phone/tablet; iOS required sizes.
- Feature graphic (Play): 1024x500.

## Data Safety / Privacy

- Inventory data collection and sharing; document purposes and retention.
- Provide privacy policy URL hosted on your domain.
- Align runtime behavior with declared data handling.

## QA before release

- Test offline/poor network; back navigation; deep links; camera/upload flows.
- Verify no console errors; no mixed content; permissions prompts are purposeful.
- Run `npm run build` and smoke-test `npm run preview`.

## Build commands quick ref

- Web build: `npm run build`
- Sync Capacitor: `npx cap sync`
- TWA build: `bubblewrap init --manifest=https://YOUR_DOMAIN/manifest.webmanifest && bubblewrap build`
- Android bundle: build .aab in Android Studio
- iOS archive: Xcode Archive -> Distribute -> App Store Connect
