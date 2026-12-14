import test from 'node:test';
import assert from 'node:assert/strict';
import {fold,queryTerms,prepareShard,search,excerpt} from '../src/lib/site-search.ts';
const shard=prepareShard({project:'demo',modules:{journal:'Development journal',lore:'Lore'},segments:[
  ['journal',null,null,'2026-12-03 — A sun for the tile','The portal got a golden sun from the app icon. Später kam der Ring.'],
  ['journal',null,null,'2026-12-01 — Colours','Each project has its own colour.'],
  ['lore','lore/HEARTH.md','HEARTH','The hearth','Embers glow in the Hearth of Amberbrew.'],
]},'Demo Project');
test('folding keeps positions and ignores case and accents',()=>{
  assert.equal(fold('Später'),'spater');
  assert.equal(fold('Später').length,'Später'.length);
  assert.deepEqual(queryTerms('  Sun, später! a  sun'),['sun','spater']);
});
test('every term must match; titles and project name count',()=>{
  assert.deepEqual(search([shard],'sun icon').map(h=>h.heading),['2026-12-03 — A sun for the tile']);
  assert.equal(search([shard],'sun hearth').length,0);
  assert.equal(search([shard],'demo hearth')[0].doc,'lore/HEARTH.md','project name plus body');
  assert.equal(search([shard],'spater ring')[0].module,'journal','accents ignored');
  assert.deepEqual(search([shard],'a'),[],'one-letter queries do nothing');
});
test('excerpts mark every occurrence at the right place',()=>{
  const text='One two sun three sun four.',r=excerpt(text,fold(text),['sun']);
  assert.deepEqual(r.marks.map(([a,b])=>r.excerpt.slice(a,b)),['sun','sun']);
  const long='word '.repeat(80)+'target '+'word '.repeat(80);
  const cut=excerpt(long,fold(long),['target']);
  assert.ok(cut.excerpt.startsWith('…')&&cut.excerpt.endsWith('…'));
  assert.equal(cut.excerpt.slice(...cut.marks[0]),'target');
});
test('one module or document cannot fill the list',()=>{
  const many=prepareShard({project:'p',modules:{j:'J'},segments:Array.from({length:10},(_,i)=>['j',null,null,'h'+i,'match here'])},'P');
  assert.equal(search([many],'match').length,3);
  assert.equal(search([many],'match',40,5).length,5);
});
