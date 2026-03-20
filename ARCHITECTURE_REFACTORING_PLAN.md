# Architecture Refactoring Plan: Connecting All Layers

**Status**: Implementation Ready  
**Priority**: High  
**Timeline**: Phased (implement in 4 phases)

---

## Problem Statement

Currently, the app has disconnected layers:

- ❌ **Database layer** exists but is unused by hooks
- ❌ **API layer** is mock-only (Vite dev server)
- ❌ **Error handling** is duplicated in two places
- ❌ **Services layer** is incomplete and partially used
- ❌ **Production backend** doesn't exist

**Result**: Works in development with mock data, but won't work in production.

---

## Current Architecture (Broken)

```
┌──────────────────────────────────┐
│        Components                │  ✅ Working
│ (MedicineSearchPage, etc)        │
└─────────┬────────────────────────┘
          │ imports
          ↓
┌──────────────────────────────────┐
│        Hooks                     │  ✅ Working but broken pipeline
│ (useMedicineSearch, etc)         │
└─────────┬────────────────────────┘
          │ calls
          ↓
┌──────────────────────────────────┐
│     fetch('/api/...')            │  ⚠️ Mock API
│ (Vite dev middleware)            │
└─────────┬────────────────────────┘
          │ returns mockMedicines.json
          ↓
❌ DATABASE LAYER NEVER USED

┌──────────────────────────────────┐
│   @/db/ (Database Layer)         │  ❌ Initialized but unused
│ - Database service               │
│ - Utils (medicineUtils, etc)     │
│ - JSON data files                │
└──────────────────────────────────┘
```

---

## Target Architecture (Connected)

```
┌───────────────────────────────────────┐
│          Components                   │  ✅
│ (MedicineSearchPage, etc)             │
└────────────────┬──────────────────────┘
                 │ imports
                 ↓
┌───────────────────────────────────────┐
│            Hooks                      │  ✅
│ (useMedicineSearch, etc)              │
└────────────────┬──────────────────────┘
                 │ calls
                 ↓
┌───────────────────────────────────────┐
│        API/Service Layer              │  🔄 NEW
│ - Unified error handling              │
│ - Cache layer                         │
│ - Request deduplication               │
└────────────────┬──────────────────────┘
                 │ calls
                 ↓
┌───────────────────────────────────────┐
│      Database Service                 │  ✅ NOW USED
│ - Database singleton                  │
│ - Query optimization                  │
└────────────────┬──────────────────────┘
                 │ reads
                 ↓
┌───────────────────────────────────────┐
│        JSON Data Files                │  ✅
│ (medicineMasterDB.json, etc)          │
└───────────────────────────────────────┘

                 ↓ (or)
                 ↓
┌───────────────────────────────────────┐
│      Production Backend               │  🔄 NEW
│ - Real API server                     │
│ - Database (PostgreSQL/MongoDB)       │
└───────────────────────────────────────┘
```

---

## Phase 1: Unify Error Handling (HIGH PRIORITY)

### Goal

Remove duplicate errorLogger implementations and use single, consistent approach.

### Changes

#### 1.1: Keep services/errorLogger.ts, deprecate utils/errorLogger.ts

**Action**: Use `src/features/services/errorLogger.ts` everywhere

**Current issues**:

- MedicineSearchPage imports from `../utils/errorLogger`
- App.tsx imports from `./features/services/errorLogger`
- Two incompatible implementations

**Solution**:

Create `src/features/services/index.ts` (if not exists) to centralize exports:

```typescript
// src/features/services/index.ts
export { errorLogger } from './errorLogger';
export { healthCheckService } from './healthCheckService';
export { updateNotificationService } from './updateNotificationService';
export * from './aiInsights';
export * from './marketIntelligence';
```

**Then replace all imports**:

- Replace `from '../utils/errorLogger'` with `from '@/features/services'`
- Replace `from './features/services/errorLogger'` with `from '@/features/services'`

**Files to update**:

- `src/features/medicine-search/MedicineSearchPage.tsx` - Line 22
- `src/features/feedback/FeedbackModal.tsx` - Line 7
- `src/features/medicine-details/MedicineDetailsPage.tsx` - (if using it)
- Any other file importing errorLogger

#### 1.2: Remove utils/errorLogger.ts

Once all references are updated:

```bash
rm src/features/utils/errorLogger.ts
```

**Rationale**: Consolidates to one implementation with better features (Firebase, tracking IDs, etc.)

---

## Phase 2: Create API Bridge Layer (MEDIUM PRIORITY)

### Goal

Create a single gateway between components/hooks and data sources (database or backend).

### Changes

#### 2.1: Create src/features/api/gateway.ts

```typescript
// src/features/api/gateway.ts
import { DatabaseService } from '@/db/service';
import { errorLogger } from '@/features/services';

interface RequestOptions {
  timeout?: number;
  cache?: boolean;
  cacheTTL?: number;
}

class APIGateway {
  private db: DatabaseService;
  private cache: Map<string, { data: unknown; timestamp: number }> = new Map();
  private CACHE_DEFAULT_TTL = 5 * 60 * 1000; // 5 minutes

  constructor() {
    this.db = DatabaseService.getInstance();
  }

  /**
   * Get medicines with filtering
   * Dev: Uses database layer
   * Prod: Would use backend API
   */
  async getMedicines(
    query?: string,
    options?: RequestOptions
  ): Promise<Medicine[]> {
    const cacheKey = `medicines:${query || 'all'}`;
    
    if (options?.cache) {
      const cached = this.cache.get(cacheKey);
      if (cached && Date.now() - cached.timestamp < (options.cacheTTL || this.CACHE_DEFAULT_TTL)) {
        return cached.data as Medicine[];
      }
    }

    try {
      // Currently uses database layer
      const medicines = await this.db.getMedicines(query);
      
      if (options?.cache) {
        this.cache.set(cacheKey, { data: medicines, timestamp: Date.now() });
      }
      
      return medicines;
    } catch (error) {
      errorLogger.logError('Failed to fetch medicines', { context: { query } });
      throw error;
    }
  }

  /**
   * Get medicine details with related data
   */
  async getMedicineDetails(medicineID: string): Promise<MedicineDetails> {
    try {
      const medicine = await this.db.getMedicineById(medicineID);
      const interactions = await this.db.getDrugInteractions(medicineID);
      const pricing = await this.db.getPricing(medicineID);
      
      return {
        medicine,
        interactions,
        pricing,
        reviews: [], // Could fetch from backend or calculate
      };
    } catch (error) {
      errorLogger.logError('Failed to fetch medicine details', { context: { medicineID } });
      throw error;
    }
  }

  /**
   * Search with advanced filters
   */
  async searchMedicines(filters: SearchFilters): Promise<SearchResult> {
    try {
      return await this.db.search(filters);
    } catch (error) {
      errorLogger.logError('Search failed', { context: { filters } });
      throw error;
    }
  }

  // ... other methods
}

export const apiGateway = new APIGateway();
```

#### 2.2: Update hooks to use gateway

**Before (MedicineSearchPage)**:

```typescript
const response = await fetch('/api/medicines?query=' + query);
const data = await response.json();
```

**After**:

```typescript
import { apiGateway } from '@/features/api/gateway';

const data = await apiGateway.getMedicines(query, { cache: true });
```

**Files to update**:

- `src/features/medicine-search/useMedicineSearch.ts`
- `src/features/medicine-details/useMedicineDetails.ts`
- `src/features/comparison/useComparison.ts`

---

## Phase 3: Activate Database Layer (MEDIUM PRIORITY)

### Goal

Ensure database is properly initialized and used by all hooks.

### Changes

#### 3.1: Update DatabaseLoader.ts

**Current issue**: Initializes database but hooks don't use it

**Fix**:

```typescript
// src/features/db/DatabaseLoader.tsx
useEffect(() => {
  const initDb = async () => {
    try {
      // 1. Initialize database
      const db = DatabaseService.getInstance();
      
      // 2. Load JSON data files
      await db.initialize();
      
      // 3. Set global flag for other components
      (window as WindowWithDbInit).__databaseReady = true;
      
      setIsReady(true);
    } catch (err) {
      // ... error handling
    }
  };

  initDb();
}, []);
```

#### 3.2: Create database service singleton

**Ensure** `src/db/service.ts` properly exports:

```typescript
export class DatabaseService {
  private static instance: DatabaseService;
  
  static getInstance(): DatabaseService {
    if (!DatabaseService.instance) {
      DatabaseService.instance = new DatabaseService();
    }
    return DatabaseService.instance;
  }
  
  async initialize(): Promise<void> {
    // Load all JSON data files
    // Initialize indices for fast queries
  }
  
  // All query methods
}
```

---

## Phase 4: Remove Redundant Code (LOW PRIORITY)

### Goal

Clean up unused/duplicate code.

### Changes

#### 4.1: Audit and remove /src/api/ functions

**Current**: `src/api/` exports functions never imported anywhere

**Action**:

- Move useful functions to `src/features/api/gateway.ts`
- Remove or deprecate `src/api/`

**Files**:

- `src/api/index.js` - check all exports
- `src/api/interceptors.js` - check usage

#### 4.2: Consolidate test utilities

Check for duplicate test setup between:

- `src/test/setup.ts`
- `vitest.config.ts`

---

## Implementation Order (Recommended)

### Week 1: Phase 1 (Error Handling)

**Time**: 1-2 hours

- [ ] Create `src/features/services/index.ts`
- [ ] Update all errorLogger imports (search & replace)
- [ ] Remove `src/features/utils/errorLogger.ts`
- [ ] Run tests: `npm run test:run`
- [ ] Verify build: `npm run build`

### Week 2: Phase 2 (API Gateway)

**Time**: 3-4 hours

- [ ] Create `src/features/api/gateway.ts`
- [ ] Create `src/features/api/types.ts` (interfaces)
- [ ] Update `useMedicineSearch.ts` to use gateway
- [ ] Update `useMedicineDetails.ts` to use gateway
- [ ] Update `useComparison.ts` to use gateway
- [ ] Run tests to ensure no regressions
- [ ] Manual testing: Search, view details, compare

### Week 3: Phase 3 (Database)

**Time**: 2-3 hours

- [ ] Audit `src/db/service.ts` - ensure complete
- [ ] Update `DatabaseLoader.tsx` with proper initialization
- [ ] Verify database is used by gateway
- [ ] Test with development data
- [ ] Check performance with larger datasets

### Week 4: Phase 4 (Cleanup)

**Time**: 1-2 hours

- [ ] Remove unused `src/api/` code
- [ ] Update documentation
- [ ] Performance audit
- [ ] Production build test

---

## Testing Strategy

### After Each Phase

```bash
# Unit tests
npm run test:run

# Build check
npm run build

# Lint check
npm run lint

# Manual testing
npm run dev
# Test: Search → Details → Compare flow
```

### Regression Testing

Create test file: `src/test/integration.test.ts`

```typescript
import { describe, it, expect } from 'vitest';
import { apiGateway } from '@/features/api/gateway';

describe('Integration: Components → Gateway → Database', () => {
  it('should fetch medicines from database layer', async () => {
    const medicines = await apiGateway.getMedicines('aspirin');
    expect(medicines.length).toBeGreaterThan(0);
    expect(medicines[0]).toHaveProperty('medicineID');
  });

  it('should fetch medicine details with interactions', async () => {
    const details = await apiGateway.getMedicineDetails('med_aspirin');
    expect(details).toHaveProperty('medicine');
    expect(details).toHaveProperty('interactions');
  });

  it('should use cache for repeated requests', async () => {
    const start = performance.now();
    await apiGateway.getMedicines('aspirin', { cache: true });
    const firstRun = performance.now() - start;
    
    const cacheStart = performance.now();
    await apiGateway.getMedicines('aspirin', { cache: true });
    const cachedRun = performance.now() - cacheStart;
    
    expect(cachedRun).toBeLessThan(firstRun * 0.5); // At least 2x faster
  });
});
```

---

## Production Deployment

### After all phases are complete

1. **Switch to production backend** (when ready):

   ```typescript
   // In APIGateway constructor:
   if (process.env.VITE_BACKEND_URL) {
     this.backendUrl = process.env.VITE_BACKEND_URL;
     this.useBackend = true;
   }
   ```

2. **Update gateway methods** to call backend:

   ```typescript
   async getMedicines(query?: string): Promise<Medicine[]> {
     if (this.useBackend) {
       const res = await fetch(`${this.backendUrl}/medicines?q=${query}`);
       return res.json();
     }
     // Fallback to database layer
     return this.db.getMedicines(query);
   }
   ```

3. **Environment variables**:

   ```env
   # .env.production
   VITE_BACKEND_URL=https://api.pharmaintel.com
   VITE_USE_DATABASE_FALLBACK=true  # Use local DB if API fails
   ```

---

## Checklist

### Phase 1: Error Handling

- [ ] Create services index file
- [ ] Update all imports (8+ files)
- [ ] Delete utils/errorLogger.ts
- [ ] Tests passing
- [ ] Build successful

### Phase 2: API Gateway

- [ ] Create gateway.ts
- [ ] Create types.ts
- [ ] Update 3 main hooks
- [ ] Add caching logic
- [ ] Add error logging
- [ ] Integration tests added
- [ ] Manual testing completed

### Phase 3: Database

- [ ] DatabaseService properly structured
- [ ] DatabaseLoader initializes correctly
- [ ] Gateway uses database layer
- [ ] Performance acceptable
- [ ] All queries working

### Phase 4: Cleanup

- [ ] Audit /api/ folder
- [ ] Remove duplicate code
- [ ] Update README
- [ ] Production deployment ready

---

## Success Criteria

✅ **All layers connected**:

- Component → Hook → Gateway → Database

✅ **Single error handling** throughout

✅ **Production-ready structure** (can swap to real backend)

✅ **All tests passing** (unit + integration)

✅ **Performance** meets targets:

- Initial load: < 2s
- Search: < 500ms
- Cached requests: < 100ms

✅ **Documentation** updated

---

## Questions Before Implementation?

1. Want to start with Phase 1 (quick win)?
2. Need help with any specific phase?
3. Should I create the gateway.ts template file?
4. Any specific backend framework preference (Node/Express, Python/Django, etc.)?
