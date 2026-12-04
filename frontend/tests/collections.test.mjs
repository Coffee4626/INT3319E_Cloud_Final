import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mergeRecords } from '../src/studio/collections.ts';
test('Overlapping pages update records without duplicating dataset identities', () => {
  assert.deepEqual(mergeRecords([{id:'source', name:'data.csv', status:'PROCESSING'}], [
    {id:'source', name:'data.csv', status:'READY'},
    {id:'prepared', name:'data.csv', source_id:'source'},
  ]), [{id:'source', name:'data.csv', status:'READY'}, {id:'prepared', name:'data.csv', source_id:'source'}]);
});
test('Repeated page delivery remains unique and preserves order', () => {
  const page = [{id:'a'}, {id:'b'}, {id:'a'}];
  assert.deepEqual(mergeRecords(mergeRecords([],page),page), [{id:'a'}, {id:'b'}]);
});
