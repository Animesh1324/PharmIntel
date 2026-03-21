# FUTURE-SAFE FEATURES CHECKLIST

## 🛡️ Architecture Safety

- [ ] **Type Safety:** All database entities have corresponding TypeScript interfaces.
- [ ] **Schema Versioning:** Database migrations are tracked (e.g., `v1_init.sql`, `v2_indian_context.sql`).
- [ ] **API Abstraction:** AI calls are wrapped in a service layer, not direct in components (allowing switch between OpenAI/Gemini/Local LLMs).

## 🧠 AI & Intelligence

- [ ] **Confidence Scoring:** Every AI extraction returns a `confidence_score` (0-100).
- [ ] **Human-in-the-Loop:** UI allows users to manually correct OCR errors before saving.
- [ ] **Context Window Management:** Large prescriptions are chunked or summarized to fit token limits.
- [ ] **Fallback Mode:** Basic keyword search works even if the LLM is down.

## 🏥 Clinical Safety

- [ ] **Disclaimer System:** "Consult a Doctor" warning appears on all critical insights.
- [ ] **Data Freshness:** DB has a `last_updated` field to flag outdated medicine info.
- [ ] **Unit Conversion:** System handles `mg`, `g`, `mcg`, `ml` standardization automatically.

## 📱 User Experience (Elder Friendly)

- [ ] **Touch Targets:** All buttons are at least 44x44px.
- [ ] **Feedback:** Every action (scanning, saving) provides haptic or visual feedback.
- [ ] **Legibility:** Contrast ratio meets WCAG AA standards (4.5:1).

## 🚀 Deployment & Scalability

- [ ] **Bundle Size:** Core app loads < 300kb (Gzipped).
- [ ] **PWA:** Manifest is valid, works offline for basic features.
- [ ] **Secrets Management:** API keys are in `.env`, not committed.
