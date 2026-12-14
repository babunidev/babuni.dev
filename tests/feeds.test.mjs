import test from 'node:test';
import assert from 'node:assert/strict';
import {datedEntries,combineEntries,rssDocument,shorten} from '../src/lib/feeds.ts';
const meta=(kind)=>({project:'demo',projectName:'Demo',kind,site:'https://example.test'});
const journal=`# Journal

Intro text.

## 2026-12-03 — A *new* tile

The tile got [a sun](https://x.test) & a ring.

## Unreleased

Not dated, never published.

## 2026-12-01 — First

\`\`\`
## 2026-11-30 inside code is not a heading
\`\`\`
Body.
`;
const changelog=`# Changelog
## [Unreleased]
### Added — Sun artwork (2026-12-03)
- Same day as the journal entry.
### Fixed — Ring (2026-12-02)
- Only in the changelog.
### Bad date (2026-02-30)
- Skipped.
`;
test('only dated headings become entries, with clean titles and plain excerpts',()=>{
  const entries=datedEntries(journal,meta('journal'));
  assert.deepEqual(entries.map(e=>[e.date,e.title]),[['2026-12-03','A new tile'],['2026-12-01','First']]);
  assert.equal(entries[0].excerpt,'The tile got a sun & a ring.');
  assert.ok(!entries.some(e=>e.excerpt.includes('never published')));
  assert.equal(entries[0].link,'https://example.test/#project=demo&bloom=big&read=journal');
  const changes=datedEntries(changelog,meta('changes'));
  assert.deepEqual(changes.map(e=>[e.date,e.title]),[['2026-12-03','Added — Sun artwork'],['2026-12-02','Fixed — Ring']]);
});
test('a changelog entry yields to the journal on the same day; order is newest first and stable',()=>{
  const all=[...datedEntries(journal,meta('journal')),...datedEntries(changelog,meta('changes'))];
  const combined=combineEntries(all,10);
  assert.deepEqual(combined.map(e=>e.kind+' '+e.date),['journal 2026-12-03','changes 2026-12-02','journal 2026-12-01']);
  assert.deepEqual(combineEntries(all,10),combined);
  assert.equal(combineEntries(all,2).length,2);
});
test('GUIDs are stable across builds and unique within a feed',()=>{
  const twice=`## 2026-12-01 — Same\nA\n## 2026-12-01 — Same\nB\n`;
  const a=datedEntries(twice,meta('journal')),b=datedEntries(twice,meta('journal'));
  assert.deepEqual(a.map(e=>e.guid),b.map(e=>e.guid));
  assert.equal(new Set(a.map(e=>e.guid)).size,2);
});
test('RSS output escapes text and is deterministic',()=>{
  const entries=combineEntries(datedEntries(journal,meta('journal')),10);
  const doc=rssDocument({title:'T & <x>',link:'https://example.test/',self:'https://example.test/rss.xml',description:'D'},entries);
  assert.ok(doc.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
  assert.ok(doc.includes('<title>T &amp; &lt;x&gt;</title>'));
  assert.ok(doc.includes('<title>Demo: A new tile</title>'));
  assert.ok(doc.includes('<pubDate>Thu, 03 Dec 2026 12:00:00 GMT</pubDate>'));
  assert.equal(doc,rssDocument({title:'T & <x>',link:'https://example.test/',self:'https://example.test/rss.xml',description:'D'},entries));
  assert.equal(shorten('word '.repeat(100),20).length<=20,true);
});
