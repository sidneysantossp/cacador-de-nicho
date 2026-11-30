import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';

const source=()=>readFileSync(resolve(process.cwd(),'src/lib/server/visual-image-verification.ts'),'utf8');

test('Pre-Render Visual QA uses the image-capable provider first and OpenAI as fallback',()=>{
  const s=source();
  assert.ok(s.includes('async function verifyVisualFramesPrimary'));
  assert.ok(s.includes('verifyVisualFramesWithAI'));
  assert.ok(s.includes('return await verifyVisualFramesWithGoogle(input)'));
  assert.ok(s.includes('if(!visualQaProviderFailure(error))throw error'));
  assert.ok(s.includes('return verifyVisualFramesPrimary(input)'));
  assert.ok(s.includes('Nemotron 3.5 Lightning is the primary text model and does not accept image inputs'));
});

test('Vision primary uses the structured visual review contract',()=>{
  const s=source();
  assert.ok(s.includes('imageVerificationSchema.parse(parsed)'));
  assert.ok(s.includes("responseMimeType:'application/json'"));
  assert.ok(s.includes('responseSchema:googleResponseSchema'));
  assert.ok(s.includes("model:'googleai:'+model"));
  assert.ok(s.includes('resolveGoogleVisionModel'));
});

test('fallback is provider-failure based and keeps the two model paths explicit',()=>{
  const s=source();
  assert.ok(s.includes('visualQaProviderFailure'));
  assert.ok(s.includes('verifyVisualFramesWithGoogle(input)'));
  assert.ok(s.includes('verifyVisualFramesPrimary(input)'));
});
