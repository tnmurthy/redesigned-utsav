#!/bin/bash
# 🤖 Ollama Swarm Agent Launcher
# How to invoke local agents for next-phase optimization

# ============================================
# SETUP
# ============================================
# 1. Ensure Ollama is running locally
#    $ ollama serve

# 2. Navigate to project
cd c:\tt-ai-stack\01_projects\redesigned-utsav

# ============================================
# TIER 1: CRITICAL (Run Sequentially)
# ============================================

echo "🔴 TIER 1: Critical Tasks"
echo "================================"

# Task 1.1: Console Cleanup
echo "Task 1.1: Console Cleanup"
ollama run mistral << 'EOF'
You are a TypeScript code cleanup specialist.
Task: Remove all console.log/error/warn statements from the project and replace with a proper logger.

Project: Temple Discovery App (redesigned-utsav)
Files to clean:
- app/actions/karma.ts (1 console.log)
- app/bookings/page.tsx (1 console.error)
- app/hooks/useAdminStats.ts (console.error)
- app/hooks/useDevoteeStats.ts (console.error)
- app/hooks/useFavourites.ts (console.error)
- app/hooks/useNotificationPrefs.ts (2x console.error)
- app/hooks/useTempleAdmin.ts (console.error)
- app/hooks/useTempleDiscovery.ts (2x console.warn)

Steps:
1. Read SWARM_HANDOFF.md for context
2. Create a logger utility at app/lib/logger.ts (use winston or pino)
3. Replace all console.* calls with logger.* equivalents
4. Update types and imports
5. Verify: pnpm tsc --noEmit passes
6. Verify: pnpm build passes

Acceptance Criteria:
- All console statements removed
- Logger configured and integrated
- Build passes with no warnings
- All types validated
EOF

# Task 1.2: Merge Card Components
echo "Task 1.2: Merge TempleCard + HeroCard"
ollama run neural-chat << 'EOF'
You are a React component architect.
Task: Merge TempleCard and HeroCard into a single generic Card component.

Current files:
- app/components/TempleCard.tsx (40 lines, compact card variant)
- app/components/HeroCard.tsx (45 lines, hero card variant)

Deliverable:
- Create: app/components/Card.tsx with variant prop system
- Delete: TempleCard.tsx, HeroCard.tsx
- Update: HomeClient.tsx to use new Card component

Card API:
<Card variant="compact" id={t.id} name={t.name} city={t.city} rating={4.9} isExternal={false} />
<Card variant="hero" id={t.id} name={t.name} city={t.city} badgeLabel="Featured" />

Steps:
1. Read both current card files
2. Extract shared props and logic
3. Create unified Card.tsx with:
   - Type definitions
   - Shared rendering logic
   - Variant-specific styling
4. Update HomeClient.tsx imports
5. Test visual output matches original
6. Verify: pnpm build passes

Token Savings: ~400 tokens
Acceptance: Visual output identical, types complete, build passes
EOF

# Task 1.3: Image Optimization
echo "Task 1.3: Image Optimization Audit"
ollama run llama2 << 'EOF'
You are a performance optimization specialist.
Task: Audit and optimize all images in the project.

Checks:
1. Verify all <Image> components have explicit width/height
2. Check for uncompressed assets (>200KB)
3. Audit image formats (prefer WebP with fallback)
4. Generate Lighthouse report

Files to audit:
- app/components/*.tsx (all Image usage)
- public/ (static assets)

Steps:
1. Grep for all <Image> and <img> tags
2. Verify width/height props on all
3. Run: pnpm build
4. Check build output for Lighthouse metrics
5. Document findings in SWARM_HANDOFF.md

Acceptance Criteria:
- All images have explicit dimensions
- Lighthouse report LCP < 2.5s, CLS < 0.1
- No console warnings
EOF

# ============================================
# TIER 2: HIGH (Can run in Parallel)
# ============================================

echo ""
echo "🟠 TIER 2: High Priority Tasks"
echo "================================"

# Task 2.1: Unit Tests
echo "Task 2.1: Core Unit Tests"
ollama run mistral << 'EOF'
You are a test-driven development specialist.
Task: Write unit tests for critical hooks (target 60%+ coverage).

Framework: Vitest + @testing-library/react

Priority hooks (in order):
1. useTempleDiscovery - temple search, geolocation
2. useFavourites - favorite management
3. useAdminStats - admin metrics
4. useNotificationPrefs - notification settings

For each hook:
1. Create [hook].test.ts in app/hooks/
2. Write tests covering:
   - Happy path
   - Error handling
   - Edge cases
3. Mock Supabase appropriately
4. Aim for 80%+ line coverage

Acceptance:
- 4 test files created
- pnpm test passes
- 60%+ overall coverage on hooks
EOF

# Task 2.2: Dead Code Cleanup
echo "Task 2.2: Dead Code Cleanup"
ollama run neural-chat << 'EOF'
You are a code quality specialist.
Task: Identify and remove unused exports and dead code.

Steps:
1. Run: npx ts-prune > unused.txt
2. Filter false positives (React, Next internals)
3. Remove unused exports from:
   - app/hooks/*
   - app/components/*
   - utils/*
4. Audit globals.css for unused styles
5. Check public/ for unused images
6. Update imports as needed

Acceptance:
- All unused code removed
- No broken imports
- Build passes
- Document removals

Token Savings: ~150 tokens
EOF

# Task 2.3: API Deduplication
echo "Task 2.3: API Deduplication & Caching"
ollama run mistral << 'EOF'
You are an API optimization specialist.
Task: Add React Query for request deduplication and caching.

Setup:
1. Create app/lib/queryClient.ts
2. Configure React Query with:
   - Default stale time: 5 minutes
   - Cache time: 10 minutes
3. Wrap app with QueryClientProvider
4. Update useTempleDiscovery and useFavourites to use useQuery

Steps:
1. Install: npm add @tanstack/react-query
2. Create queryClient setup
3. Refactor hooks to use useQuery instead of direct Supabase calls
4. Test in browser: verify no duplicate requests in Network tab
5. Verify build passes

Token Savings: ~100 tokens
EOF

# ============================================
# TIER 3: MEDIUM (Run After Tier 1+2)
# ============================================

echo ""
echo "🟡 TIER 3: Medium Priority Tasks"
echo "================================"

echo "Task 3.1 & 3.2: Hook Consolidation + Error Handling"
echo "(Run after Tier 2 completes)"

# ============================================
# FINAL VERIFICATION
# ============================================

echo ""
echo "✅ VERIFICATION COMMANDS"
echo "================================"
echo "After each task, run:"
echo "  pnpm tsc --noEmit    # Type check"
echo "  pnpm build           # Build check"
echo "  pnpm test            # Run tests"
echo "  pnpm eslint --fix app/  # Lint"

# ============================================
# HANDOFF DOCS
# ============================================

echo ""
echo "📋 REFERENCE DOCUMENTS"
echo "================================"
echo "For detailed specs, read:"
echo "  - SWARM_HANDOFF.md (full task details)"
echo "  - SWARM_MANIFEST.json (machine-readable)"
echo "  - OPTIMIZATION_REPORT.md (previous work)"
echo ""
echo "🚀 Ready to swarm!"
