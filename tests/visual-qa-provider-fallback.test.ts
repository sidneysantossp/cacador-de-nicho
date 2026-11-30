import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';

const source=()=>readFileSync(resolve(process.cwd(),'src/lib/server/visual-image-verification.ts'),'utf8');

test('Pre-Render Visual QA uses the image-capable provider first and OpenAI as fallback',()=>{
  const s=source();
  assert.match(s,/async function verifyVisualFramesPrimary/);
  assert.match(s,/verifyVisualFramesWithAI/);
  assert.match(s,/return await verifyVisualFramesWithGoogle\\(input\\)/);
  assert.match(s,/if\\(!visualQaProviderFailure\\(error\\)\\)throw error/);
  assert.match(s,/return verifyVisualFramesPrimary\\(input\\)/);
  assert.match(s,/Nemotron 3\\.5 Lightning is the primary text model and does not accept image inputs/);
});

test('Vision primary uses the structured visual review contract',()=>{
  const s=source();
  assert.match(s,/imageVerificationSchema\\.parse\\(parsed\\)/);
  assert.match(s,/responseMimeType:'application\\/json'/);
  assert.match(s,/responseSchema:googleResponseSchema/);
  assert.match(s,/model:'googleai:'\\+model/);
  assert.match(s,/resolveGoogleVisionModel/);
});

test('fallback is provider-failure based and cannot replace a valid reject result',()=>{
  const s=source();
  assert.match(s,/visualQaProviderFailure/);
  assert.doesNotMatch(s,/status\\s*===?\\s*['"]reject['"][\\s\\S]{0,180}verifyVisualFramesPrimary/);
});
