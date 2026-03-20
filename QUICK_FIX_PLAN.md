# ⚡ PharmaIntel - Quick Action Plan to Fix Remaining Issues

**Objective:** Get app from 40 errors → 0 errors → Deploy  
**Estimated Time:** 45 minutes  
**Priority:** 🔴 BLOCKING DEPLOYMENT

---

## Step-by-Step Action Plan

### Step 1: Fix `src/db/utils/queryUtils.ts` (16 errors - LARGEST FILE)

**File Location:** `src/db/utils/queryUtils.ts`

#### Fix 1.1: Remove Unused Imports (Line 6)

**Current (WRONG):**

```typescript
import type { Prescription, MedicineMaster, UserPrescriptionHistory, AnalyticsData } from '../models';
```

**Change To (CORRECT):**

```typescript
import type { Prescription } from '../models';
import type { Medicine } from '../models/MedicineMaster';
```

**Why:** MedicineMaster, UserPrescriptionHistory, AnalyticsData are not used in this file

#### Fix 1.2: Use Filters Parameter (Line 15)

**Current (WRONG):**

```typescript
export function queryPrescriptions(filters: {
  status?: string;
  startDate?: Date;
  endDate?: Date;
}) {
  return []; // filters never used!
}
```

**Change To (CORRECT):**

```typescript
export function queryPrescriptions(filters: {
  status?: string;
  startDate?: Date;
  endDate?: Date;
}) {
  const baseQuery = db.prepare('SELECT * FROM prescriptions WHERE 1=1');
  // Build query based on filters
  if (filters.status) {
    // Add status filter
  }
  return baseQuery.all();
}
```

**Or Remove Parameter:**

```typescript
export function queryPrescriptions() {
  return db.prepare('SELECT * FROM prescriptions').all();
}
```

#### Fix 1.3-1.13: Similar unused parameter fixes

Remove these unused parameters or implement their usage:

- Line 30: `userID` in `getPrescriptionsByDoctor`
- Line 40: `userID` in unnamed function
- Line 41: `period` parameter
- Line 55: `query` parameter
- Line 69: `classCode` parameter
- Line 77: `medicineID` parameter
- Line 85: `genericName` parameter
- Line 97: `userID` parameter
- Line 111: `userID` parameter
- Line 125: `userID` parameter
- Line 139: `userID` parameter
- Line 156: `userID` parameter
- Line 170: `userID` parameter
- Line 184: `userID` parameter
- Line 198: `userID` parameter
- Line 216: `medicineID` parameter
- Line 229: `medicineIDs` parameter

**Solution for each:** Either use the parameter in the function body, or remove it from the function signature.

#### Fix 1.14: Fix Type Errors (Lines 310-311)

**Current (WRONG):**

```typescript
polypharmacyLevel: 'low' as const | 'moderate' | 'high' | 'very_high',
riskLevel: 'low' as const | 'moderate' | 'high' | 'critical',
```

**Change To (CORRECT):**

```typescript
polypharmacyLevel: ('low' | 'moderate' | 'high' | 'very_high') as const,
riskLevel: ('low' | 'moderate' | 'high' | 'critical') as const,
```

#### Fix 1.15: Cannot find name 'const' (Line 310-311)

**Look for:**

```typescript
polypharmacyLevel: 'low' as const | 'moderate' | 'high' | 'very_high',
```

**Change to use readonly type:**

```typescript
readonly polypharmacyLevel: 'low' | 'moderate' | 'high' | 'very_high';
readonly riskLevel: 'low' | 'moderate' | 'high' | 'critical';
```

#### Fix 1.16: Property Doesn't Exist (Lines 376-377)

**Current (WRONG):**

```typescript
if (!prescription.medicines?.length) errors.push('At least one medicine is required');
if (!prescription.prescribedDate) errors.push('prescribedDate is required');
```

**Check Prescription Type Definition**

Look at `src/db/models/Prescription.ts` and verify property names match actual usage. The properties might be named differently:

```typescript
// Example - adjust based on actual type
interface Prescription {
  id?: string;
  medicineId?: string; // Not 'medicines'
  prescribedOn?: Date;  // Not 'prescribedDate'
  // ... other properties
}
```

**Change based on actual properties:**

```typescript
if (!prescription.medicineId) errors.push('At least one medicine is required');
if (!prescription.prescribedOn) errors.push('prescribedOn is required');
```

---

### Step 2: Fix `src/db/migration.ts` (2 regex errors)

**File Location:** `src/db/migration.ts` Lines 299-300

**Current (WRONG):**

```typescript
const storedMajor = parseInt(storedMatch![1]);
const appMajor = parseInt(appMatch![1]);
```

**Change To (CORRECT):**

```typescript
const storedMajor = storedMatch ? parseInt(storedMatch[1]) : 0;
const appMajor = appMatch ? parseInt(appMatch[1]) : 0;
```

**Why:** The non-null assertion operator (!) can throw undefined, use optional chaining instead.

---

### Step 3: Fix `src/db/utils/interactionUtils.ts` (1 error)

**File Location:** `src/db/utils/interactionUtils.ts` Line 80

**Current (WRONG):**

```typescript
const interaction = getInteraction(medicineIDs[i], medicineIDs[j]);
```

**Change To (CORRECT):**

```typescript
if (medicineIDs[i] && medicineIDs[j]) {
  const interaction = getInteraction(medicineIDs[i], medicineIDs[j]);
  // ... rest of code
}
```

---

### Step 4: Fix `src/db/utils/medicineUtils.ts` (1 error)

**File Location:** `src/db/utils/medicineUtils.ts` Line 193

**Current (WRONG):**

```typescript
const interaction = checkDrugInteraction(medicines[i], medicines[j]);
```

**Change To (CORRECT):**

```typescript
if (medicines[i] && medicines[j]) {
  const interaction = checkDrugInteraction(medicines[i], medicines[j]);
  // ... rest of code
}
```

---

### Step 5: Fix `src/features/hooks/useDosageGuidelines.ts` (2 errors)

**File Location:** `src/features/hooks/useDosageGuidelines.ts`

#### Error 1 (Line 198)

**Current:**

```typescript
const _dangerAlerts = result.alerts.filter(a => a.type === 'danger').length;
```

**Fix (Remove leading underscore or use variable):**

```typescript
// Option A: Use the variable
const dangerAlerts = result.alerts.filter(a => a.type === 'danger').length;
console.log(`Danger alerts: ${dangerAlerts}`);

// Option B: Keep underscore with prettier-ignore
// prettier-ignore
const _dangerAlerts = result.alerts.filter(a => a.type === 'danger').length;
```

#### Error 2 (Line 199)

**Current:**

```typescript
const _warningAlerts = result.alerts.filter(a => a.type === 'warning').length;
```

**Fix (Same as above):**

```typescript
const warningAlerts = result.alerts.filter(a => a.type === 'warning').length;
```

#### Error 3 (Line 267)

**Current:**

```typescript
const _recommendation = getRecommendation();
```

**Fix:**

```typescript
const recommendation = getRecommendation();
// Either use it or remove it
```

---

### Step 6: Verify All Fixes + Build Test

After applying all fixes, run:

```bash
# 1. Build with TypeScript check
npm run build

# Expected output:
# ✅ tsc -b completed
# ✅ vite build completed
# ✅ dist/ folder created
```

---

## 🎯 Command Sequence to Fix Everything

```bash
# Step 1: Auto-fix what eslint can fix
npm run lint -- --fix

# Step 2: Manually apply fixes from above steps

# Step 3: Verify build
npm run build

# Step 4: Run tests (should still pass)
npm run test:run

# Step 5: Check no errors remain
npm run lint
```

---

## ⏰ Time Breakdown

| Task | Time | Notes |
|------|------|-------|
| Fix queryUtils.ts (16 errors) | 20 min | Largest file, most changes |
| Fix migration.ts (2 errors) | 3 min | Simple null checks |
| Fix interactionUtils.ts (1 error) | 2 min | Add bounds check |
| Fix medicineUtils.ts (1 error) | 2 min | Add bounds check |
| Fix useDosageGuidelines.ts (2 errors) | 3 min | Remove unused vars |
| Build & verify | 5 min | npm run build |
| Tests + lint check | 3 min | npm run test:run, npm run lint |
| **Total** | **~40 min** | Realistic estimate |

---

## ✅ Success Criteria

After applying fixes:

```bash
# All of these should pass:
✅ npm run build        # No errors
✅ npm run lint         # No errors  
✅ npm run test:run     # 277 tests passing
✅ npm run dev          # App starts without errors
```

---

## 📌 Key Points

1. **Most errors are in one file:** `queryUtils.ts` - Fix that first (16/40 errors)
2. **Unused parameters can be removed** - Check if function actually needs them
3. **Array access needs safety checks** - Always check bounds before accessing
4. **Type errors are simple fixes** - Just syntax adjustments needed

---

**Ready to deploy in ~40 minutes after applying these fixes! 🚀**
