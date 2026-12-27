import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,mkdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {containsBuiltSecret,secretNeedles} from '../scripts/check-built-secrets.mjs';

const fictionalValue='fictional test value ! with spaces';
const needles=secretNeedles({GITHUB_TOKEN:fictionalValue});

async function fixture(fn){
  const root=await mkdtemp(join(tmpdir(),'babuni-build-check-'));
  try{await fn(root);}finally{await rm(root,{recursive:true,force:true});}
}

test('ignores unrelated public configuration and empty credentials',()=>{
  assert.equal(secretNeedles({PUBLIC_EXAMPLE_TOKEN:fictionalValue,GITHUB_TOKEN:''}).length,0);
});

test('accepts clean public files and detects a nested output containing a credential',()=>fixture(async root=>{
  await mkdir(join(root,'assets'));
  await writeFile(join(root,'index.html'),'Example public page');
  await writeFile(join(root,'assets','example.js'),'console.log("hello");');
  assert.equal(await containsBuiltSecret(root,needles),false);
  await writeFile(join(root,'assets','example.js'),encodeURIComponent(fictionalValue));
  assert.equal(await containsBuiltSecret(root,needles),true);
}));

test('detects a value across a read-stream chunk boundary',()=>fixture(async root=>{
  await writeFile(join(root,'example.bin'),Buffer.concat([Buffer.alloc(65534,120),Buffer.from(fictionalValue)]));
  assert.equal(await containsBuiltSecret(root,needles),true);
}));

test('detects JSON-escaped multiline values',()=>fixture(async root=>{
  const value='fictional line one\nfictional line two';
  await writeFile(join(root,'example.json'),JSON.stringify({value}));
  assert.equal(await containsBuiltSecret(root,secretNeedles({DEPLOY_SSH_KEY:value})),true);
}));
