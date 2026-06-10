# 🤖 Ollama Agent Swarm Handoff Brief

**Project**: redesigned-utsav (Temple Discovery App)  
**Handoff Date**: 2026-06-10  
**Current Status**: Token optimization complete, ready for next phase  
**Build Status**: ✅ All systems green  

---

## 📋 Project State Summary

### Recent Work
- ✅ Created `tailwind.config.ts` with centralized design tokens
- ✅ Added 5 text utility classes to `globals.css`
- ✅ Refactored 6 components (TempleCard, HomeClient, SectionHeader, etc.)
- ✅ Achieved 18-22% token reduction (~500-700 tokens saved)
- ✅ All tests passing, build successful

### Current Metrics
- **Components**: 13 in `/app/components`
- **Test Coverage**: 0% (no tests exist)
- **Console Statements**: 10+ (need cleanup)
- **Code Size**: 602K (app directory)
- **Build Time**: ~45s (acceptable)

---

## 🎯 Swarm Tasks (Priority Order)

### TIER 1: CRITICAL (Start Immediately)

#### Task 1.1: Console Statement Cleanup
**Agent**: code-simplifier or typescript-reviewer  
**Scope**: Remove all `console.log/error/warn` and replace with proper logger  
**Files**:
- `app/actions/karma.ts` (1 console.log)
- `app/bookings/page.tsx` (1 console.error)
- `app/hooks/*.ts` (8+ console statements across 6 files)

**Acceptance Criteria**:
- [ ] All console statements removed
- [ ] Winston or pino logger configured
- [ ] Error tracking integrated
- [ ] Build passes, no new warnings
- [ ] Types validated (tsc --noEmit)

**Expected Token Savings**: Minimal (cleanup only)

---

#### Task 1.2: Merge TempleCard + HeroCard into Generic Card Component
**Agent**: code-architect or code-reviewer  
**Scope**: Consolidate duplicate card logic using composition pattern

**Inputs**:
```typescript
// Before: Two separate components
TempleCard { id, name, city, rating, isExternal, distance, ... }
HeroCard { id, name, city, badgeLabel, heightClass, icon, ... }

// After: Single Card component with variants
Card { variant: 'compact' | 'hero', ...shared props }
```

**Files to Create**:
- `app/components/Card.tsx` (generic, 120-150 lines)

**Files to Update**:
- `app/components/HomeClient.tsx` (replace TempleCard + HeroCard usage)
- Delete: `TempleCard.tsx`, `HeroCard.tsx`

**Acceptance Criteria**:
- [ ] New `Card.tsx` created with `variant` prop system
- [ ] HomeClient updated to use new Card
- [ ] Visual output identical (no regression)
- [ ] All pages render correctly
- [ ] Types fully specified (no `any`)
- [ ] Build passes

**Expected Token Savings**: ~400 tokens

---

#### Task 1.3: Image Optimization Audit
**Agent**: performance-optimizer  
**Scope**: Verify all images have explicit dimensions and are optimized

**Checks**:
- [ ] Run `pnpm build` and capture Lighthouse report
- [ ] Verify all `<Image>` tags have `width` + `height`
- [ ] Check for uncompressed assets (>200KB)
- [ ] Audit `<img>` tags (should be rare, use `<Image>` instead)
- [ ] Check image formats (WebP + fallback?)

**Files to Audit**:
- `app/components/*.tsx` (all components with images)
- `public/` (static assets)

**Acceptance Criteria**:
- [ ] All images have explicit dimensions
- [ ] Lighthouse report generated and saved
- [ ] LCP < 2.5s, CLS < 0.1
- [ ] No console warnings about missing dimensions

**Expected Impact**: Improved LCP score, better performance

---

### TIER 2: HIGH (Run in Parallel with Tier 1)

#### Task 2.1: Core Unit Tests (tdd-guide Agent)
**Agent**: tdd-guide  
**Scope**: Write tests for critical paths (target 60%+ coverage on core logic)

**Priority Hooks to Test** (in order):
1. `useTempleDiscovery` - temple search/geolocation logic
2. `useFavourites` - favorite temple management
3. `useAdminStats` - admin dashboard metrics
4. `useNotificationPrefs` - notification settings

**Test Framework**: Vitest + @testing-library/react  

**For Each Hook**:
- [ ] Setup test file (`hook-name.test.ts`)
- [ ] Write 3-5 unit tests covering:
  - Happy path
  - Error handling
  - Edge cases
- [ ] Aim for 80%+ line coverage on that hook
- [ ] Mock Supabase calls appropriately

**Acceptance Criteria**:
- [ ] 4 test files created
- [ ] All tests passing (`pnpm test`)
- [ ] Coverage report shows 60%+ for app/hooks
- [ ] No broken imports

**Expected Output**:
- `app/hooks/*.test.ts` (4 files)
- Coverage report in `/coverage`

---

#### Task 2.2: Dead Code Cleanup
**Agent**: refactor-cleaner  
**Scope**: Identify and remove unused exports, imports, and files

**Steps**:
1. Run `npx ts-prune` and save output
2. Identify false positives (leave React/Next exports)
3. Remove unused exports from:
   - `app/hooks/*`
   - `app/components/*`
   - `utils/*`
4. Check for unused CSS in `globals.css`
5. Audit `public/` for unused images

**Acceptance Criteria**:
- [ ] ts-prune run, unused code documented
- [ ] All unused exports removed (except React/Next internals)
- [ ] No broken imports
- [ ] Build still passes

**Expected Token Savings**: ~150 tokens

---

#### Task 2.3: API Deduplication & Caching
**Agent**: code-architect  
**Scope**: Consolidate duplicate API calls, add request caching

**Audit**:
- [ ] Check if `useTempleDiscovery` called multiple times on same page
- [ ] Trace Supabase `.select()` queries for redundancy
- [ ] Identify cacheable endpoints

**Solution**:
- [ ] Implement React Query (TanStack Query) for automatic caching
- [ ] Add stale-while-revalidate pattern to temple list
- [ ] Cache favorites list for 5 minutes
- [ ] Document cache strategy in comment

**Files**:
- Create: `app/lib/queryClient.ts` (React Query setup)
- Update: `app/hooks/useTempleDiscovery.ts`
- Update: `app/hooks/useFavourites.ts`

**Acceptance Criteria**:
- [ ] React Query configured and wired
- [ ] Duplicate requests eliminated (check Network tab)
- [ ] Cache TTLs reasonable (5-10 min for lists)
- [ ] No stale data issues
- [ ] Build passes

---

### TIER 3: MEDIUM (Run After Tier 1+2)

#### Task 3.1: Hook Consolidation & Testing
**Agent**: code-architect + tdd-guide  
**Scope**: Extract shared hook logic, add comprehensive tests

**Current Hooks** (`app/hooks/`):
- useTempleDiscovery
- useFavourites
- useAdminStats
- useDevoteeStats
- useNotificationPrefs
- useTempleAdmin

**Check**:
- [ ] Are there duplicate patterns? (error handling, Supabase queries)
- [ ] Can shared logic be extracted to `useSupabaseQuery`?
- [ ] Are types properly defined/exported?

**Deliverables**:
- [ ] `app/hooks/useSupabaseQuery.ts` (shared base hook)
- [ ] Updated hooks to use base hook
- [ ] Full test coverage for all hooks (80%+)

---

#### Task 3.2: Error Handling Standardization
**Agent**: code-reviewer  
**Scope**: Implement consistent error handling across app

**Pattern**:
```typescript
// Before: scattered catch blocks
} catch (err) {
  console.error(err)
}

// After: structured errors
} catch (error: unknown) {
  const message = error instanceof Error ? error.message : 'Unknown error'
  notifyUser(message)
  logger.error('Operation failed', { error, context })
}
```

**Files to Update**:
- All `useXxx` hooks
- Server actions (`app/actions/*`)
- Page components

**Acceptance Criteria**:
- [ ] Consistent error handling pattern everywhere
- [ ] User-facing error messages (not stack traces)
- [ ] All errors logged to logger (not console)
- [ ] No silent failures

---

### TIER 4: NICE-TO-HAVE (Lower Priority)

#### Task 4.1: SEO + Structured Data
- Add schema.org markup (JSON-LD) for temples
- Optimize meta tags per route
- Generate sitemap

#### Task 4.2: Accessibility Audit
- Keyboard navigation test (Tab through entire app)
- WCAG color contrast check
- ARIA labels review

#### Task 4.3: Analytics Integration
- Add event tracking for key flows
- Setup Lighthouse CI

---

## 🔧 Swarm Coordination Instructions

### Agent Deployment Order

```
TIER 1 (Sequential - Foundation):
├─ Agent 1: Console Cleanup (30 min)
├─ Agent 2: Card Merge (2 hours)
└─ Agent 3: Image Audit (1 hour)

TIER 2 (Parallel - Can run simultaneously):
├─ Agent 4: Unit Tests (4 hours) 
├─ Agent 5: Dead Code Cleanup (1 hour)
└─ Agent 6: API Deduplication (2 hours)

TIER 3 (Sequential - Depends on Tier 2):
├─ Agent 7: Hook Consolidation (2 hours)
└─ Agent 8: Error Handling Standardization (1.5 hours)
```

### Success Criteria (All Tasks)

**Must Pass**:
- ✅ `pnpm tsc --noEmit` (no type errors)
- ✅ `pnpm build` (successful build)
- ✅ `pnpm test` (all tests pass)
- ✅ No console warnings/errors
- ✅ No regression in UI/UX

**Performance Targets**:
- LCP < 2.5s
- CLS < 0.1
- INP < 200ms

---

## 📁 Key Files & Paths

```
Project Root: c:\tt-ai-stack\01_projects\redesigned-utsav

Critical Paths:
├── app/
│   ├── components/ ← Component optimizations
│   ├── hooks/ ← Testing + consolidation
│   ├── actions/ ← Console cleanup
│   └── globals.css ← Design tokens (already done)
├── tailwind.config.ts ← Theme config (already created)
└── OPTIMIZATION_REPORT.md ← Previous work summary
```

---

## 🚀 Commands for Agents

```bash
# Type check
pnpm tsc --noEmit

# Build
pnpm build

# Run tests (after setup)
pnpm test

# Find unused code
npx ts-prune

# Lint
pnpm eslint --fix app/

# View test coverage
pnpm test --coverage
```

---

## 📊 Expected Outcomes

**After Tier 1 Completion** (3-4 hours):
- Clean, production-ready code
- 400+ additional tokens saved
- Improved performance

**After Tier 2 Completion** (6-8 hours):
- 60%+ test coverage
- Dead code removed
- API calls optimized
- ~550 tokens total saved

**After Tier 3 Completion** (10-12 hours):
- Fully tested, maintainable codebase
- Standardized error handling
- ~700 total tokens saved
- Ready for production

---

## 🔗 Related Resources

- Previous optimization: `OPTIMIZATION_REPORT.md`
- Design tokens: `tailwind.config.ts`
- UI Rules: `/rules/web/coding-style.md`
- Testing rules: `/rules/common/testing.md`

---

**Handoff Complete ✅**  
Ready for Ollama swarm to execute. Good luck! 🚀
