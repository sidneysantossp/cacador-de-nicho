import test from 'node:test';
import assert from 'node:assert/strict';
import { parseNvidiaJsonContent } from '../src/lib/nvidia-json';

test('parses a JSON object',()=>{
  assert.deepEqual(parseNvidiaJsonContent('{"ok":true,"count":2}'),{ok:true,count:2});
});

test('extracts JSON from a code fence',()=>{
  assert.deepEqual(parseNvidiaJsonContent('Result:\n```json\n{"ok":true}\n```'),{ok:true});
});

test('removes the optional reasoning block',()=>{
  assert.deepEqual(parseNvidiaJsonContent('<think>reasoning</think>\n{"answer":"ready"}'),{answer:'ready'});
});

test('rejects text without a JSON object',()=>{
  assert.throws(()=>parseNvidiaJsonContent('No structured result was returned.'));
});
