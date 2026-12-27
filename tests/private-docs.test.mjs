import test from 'node:test';
import assert from 'node:assert/strict';
import {rewriteLinks,importPrivateDocs} from '../scripts/import-private-docs.mjs';
import {mkdtempSync,mkdirSync,writeFileSync,symlinkSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';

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

test('private import rejects linked publication documents and directories',()=>{
  const root=mkdtempSync(join(tmpdir(),'publication-fixture-'));
  try{
    const source=join(root,'source'),outside=join(root,'outside');
    mkdirSync(source);mkdirSync(outside);
    writeFileSync(join(outside,'CONCEPT.md'),'# Not approved for publication');
    symlinkSync(join(outside,'CONCEPT.md'),join(source,'README.md'));
    assert.throws(()=>importPrivateDocs('tidningsrundan',source),/regular file/);
    rmSync(join(source,'README.md'));
    writeFileSync(join(source,'README.md'),'# Reviewed overview');
    symlinkSync(outside,join(source,'docs'),'dir');
    assert.throws(()=>importPrivateDocs('tidningsrundan',source),/real directory/);
    rmSync(join(source,'docs'));
    assert.equal(importPrivateDocs('tidningsrundan',source).length,1);
  }finally{rmSync(root,{recursive:true,force:true});}
});
