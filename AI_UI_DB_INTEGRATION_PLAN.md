# AI + UI + DB INTEGRATION PLAN

## Gemin 3 Pro Upgrade Strategy

### Phase 1: Foundation & Data Layer (The "Brain")

**Goal:** Create a robust, locally-runnable knowledge base customized for the Indian Market.

1. **Refine SQL Schema:**
    * Add `indian_regulatory_info` table (Schedule H, H1, X, G, NDRS).
    * Add `food_interactions` table with specific Indian diet context (turmeric, milk, spice levels).
    * Add `substitutes` table for Brand vs Generic pricing.
    * Add `monitoring_guidelines` for lab tests (normal ranges in Indian context).
2. **Dataset Generation & Import:**
    * Generate `medicines_india.json` with 1MG/Apollo style data.
    * Create `import-orchestrator-v3.mjs` to populate SQLite from these JSONs.
    * Ensure "Offline First" capability by bundling critical datasets.

### Phase 2: AI Logic Core (The "Reasoning")

**Goal:** Upgrade the existing OCR and inference engines to be "Clinical Grade".

1. **OCR Pipeline Upgrade (`src/services/ocr.ts`):**
    * Implement "Preprocessing Pipeline" (Greyscale -> Contrast -> Deskew) using `html2canvas` / internal logic before sending to AI.
    * Structure prompt engineering to specifically extract "Doctor Name", "Patient Age", "Diagnosis", and "Rx Line Items" as distinct JSON fields.
2. **Medicine Intelligence Engine (`src/services/intelligence.ts`):**
    * Implement `checkContraindications(meds, conditions)`.
    * Implement `checkInteractions(medList)`.
    * Implement `getLifestyleQuotient(medList)` -> Dietary advice.
3. **Product Scanner (`src/services/scanner.ts`):**
    * Integrate Barcode/QR logic with the local DB lookup.
    * Add "Fake Detection" heuristics (batch number format validation).

### Phase 3: Premium UI/UX Polish (The "Face")

**Goal:** Achieve 100% UI Kit Compliance and "Premium" feel.

1. **Visual Overhaul:**
    * Standardize Glassmorphism using a single `GlassCard` component.
    * Fix gradients to be subtle (Apple Health style) rather than loud.
    * Typography hierarchy audit (ensure H1-H6 map correctly to `src/theme`).
2. **Accessibility:**
    * Add "Elder Mode" toggle (High contrast, 125% text size).
    * Ensure all inputs have `aria-labels`.

### Phase 4: Stability & Deployment

1. **Safety:**
    * Wrap core features in `ErrorBoundary` components.
    * Add `OfflineAlert` when AI features are accessed without net.
2. **Performance:**
    * Implement `React.memo` on list items (medicine search results).
    * Lazy load the `Dashboard` and `Scanner` routes.

---
**Execution Order:** DB -> AI Logic -> UI Polish -> Deployment Check.
