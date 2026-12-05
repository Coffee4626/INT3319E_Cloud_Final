import { test } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';

const result = await build({
  stdin: {
    contents: `import React from 'react';
      import {renderToStaticMarkup} from 'react-dom/server';
      import {Architecture} from './src/studio/Visuals';
      export const render = stage => renderToStaticMarkup(
        <Architecture stage={stage} onStageChange={() => {}} />);`,
    resolveDir: new URL('..', import.meta.url).pathname,
    loader: 'tsx',
  },
  bundle: true, write: false, platform: 'node', format: 'cjs',
});
// Evaluate the bundled component with a public runtime configuration only.
const { createRequire } = await import('node:module');
const module = { exports: {} };
const previous = globalThis.window;
globalThis.window = { STRATUS_CONFIG: { local: true, apiUrl: '/api', region: 'ap-southeast-2', inferenceMode: 'ec2' } };
try {
  new Function('require', 'module', 'exports', result.outputFiles[0].text)(createRequire(import.meta.url), module, module.exports);
} finally {
  globalThis.window = previous;
}
const { render } = module.exports;
test('Architecture explorer starts with no selected data node', () => {
  const html = render(-1);
  assert.doesNotMatch(html, /aria-pressed="true"/);
  assert.doesNotMatch(html, /class="st-node active/);
  assert.doesNotMatch(html, /class="st-node-detail"/);
});
test('Every selected stage highlights exactly one matching node and detail', () => {
  const names = ['S3 · dữ liệu', 'Lambda điều khiển', 'Hàng đợi SQS', 'EC2 Auto Scaling', 'S3 · kho mô hình', 'EC2 dự đoán'];
  for (let stage = 0; stage < names.length; stage++) {
    const html = render(stage);
    assert.equal((html.match(/aria-pressed="true"/g) || []).length, 1);
    assert.equal((html.match(/class="st-node active/g) || []).length, 1);
    assert.ok(html.includes(`<strong>${names[stage]}.</strong>`));
    assert.doesNotMatch(html, /class="st-node [^"]*selected/);
  }
});
