import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

test('approved Universe model discovery uses YouTube-only route in Operator-first mode',()=>{
  const route=readFileSync('src/app/api/universe-priority-discovery/route.ts','utf8');
  const dashboard=readFileSync('src/components/dashboard.tsx','utf8');

  assert.match(route,/runPriorityUniverseDiscovery/);
  assert.match(route,/YouTube Data API/);
  assert.doesNotMatch(route,/CACADORES_AI_AUTORUN|assertProviderAiAllowed|runUniverseIntelligence|runUniverseMarketIntelligence/);
  assert.match(dashboard,/onPriorityDiscover=\{discoverApprovedUniverseModels\}/);
  assert.match(dashboard,/fetch\('\/api\/universe-priority-discovery'/);
});
