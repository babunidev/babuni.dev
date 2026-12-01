import test from 'node:test';
import assert from 'node:assert/strict';
import {rewriteLinks} from '../scripts/import-private-docs.mjs';

const imported=new Map([['README.md','overview'],['docs/DEVLOG.md','journal'],['CHANGELOG.md','changes']]);
test('links between imported private documents point to their module pages',()=>{
  assert.equal(rewriteLinks('See the [journal](docs/DEVLOG.md).','README.md','example-project',imported),'See the [journal](/projects/example-project/journal/).');
  assert.equal(rewriteLinks('[Changes](../CHANGELOG.md#v2)','docs/DEVLOG.md','example-project',imported),'[Changes](/projects/example-project/changes/#v2)');
});
test('links to documents or files that are not published keep only their text',()=>{
  assert.equal(rewriteLinks('Read [the rules](../AGENTS.md) and [data](../data/points.json).','docs/DEVLOG.md','example-project',imported),'Read the rules and data.');
});
test('external, absolute and anchor links and images stay unchanged',()=>{
  const text='[site](https://example.org) [top](#top) [home](/) ![map](map.png)';
  assert.equal(rewriteLinks(text,'README.md','example-project',imported),text);
});
