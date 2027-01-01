import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {privateDocumentPath,folderDocumentPath,characterStoryDocumentPath,pairedImages,CHARACTER_STORY_REPOSITORY} from '../src/lib/repository-content.ts';
import {fetchSnapshot,publicationPathAllowed,validateSnapshots} from '../scripts/sync-repositories.mjs';
import {documentAssetName} from '../scripts/build-document-assets.mjs';
import {readPublicationDocument} from '../scripts/read-publication-document.mjs';
import {importPrivateDocs} from '../scripts/import-private-docs.mjs';

const SHA='a'.repeat(40);
const PRIVATE=['docs/private/OPERATIONS.md','docs/private/deep/NOTES.md','addons/docs/private/OPERATIONS.md','addons/Docs/Private/OPERATIONS.md'];
const folderConnection={status:'connected',repository:'babunidev/ExampleFixture',branch:'main',folders:['addons']};
const storyConnection={status:'connected',repository:CHARACTER_STORY_REPOSITORY,branch:'main'};

test('docs/private is recognised at any depth; similar names stay publishable',()=>{
  for(const path of [...PRIVATE,'docs/private','docs\\private\\OPERATIONS.md'])assert.ok(privateDocumentPath(path),path);
  for(const path of ['docs/PRIVATE-LESSONS.md','docs/privateer/SHIP.md','addons/private/NOTES.md'])assert.ok(!privateDocumentPath(path),path);
});

test('no mapping, folder selection or image pairing accepts docs/private',()=>{
  for(const path of PRIVATE){
    assert.ok(!folderDocumentPath(path,['docs','addons']),path);
    assert.ok(!characterStoryDocumentPath(path),path);
    for(const connection of [folderConnection,storyConnection,{...folderConnection,folders:['docs','addons'],paths:[path]}]){
      assert.ok(!publicationPathAllowed(connection,path),path);
      assert.throws(()=>documentAssetName(connection.repository,path,['docs','addons']),/Invalid public document/);
    }
  }
  assert.equal(pairedImages(['addons/docs/private/MAP.md'],['addons/docs/private/MAP.png']).size,0);
  const snapshot={repository:folderConnection.repository,branch:'main',commit:SHA,syncedAt:'2026-01-01T00:00:00Z',
    documents:[{path:'README.md',body:'Fixture'},{path:'addons/docs/private/OPERATIONS.md',body:'Fictional note'}]};
  assert.equal(validateSnapshots({a:folderConnection},{[folderConnection.repository]:snapshot}).length,1);
});

test('the import never requests a docs/private file, even when the repository tracks one',async()=>{
  for(const connection of [folderConnection,storyConnection]){
    const requested=[];
    const json=value=>({ok:true,status:200,json:async()=>value});
    const snapshot=await fetchSnapshot(connection,{
      resolveCommit:async()=>SHA,
      fetcher:async url=>{
        requested.push(url);
        if(url.includes('/git/trees/'))return json({truncated:false,tree:[...PRIVATE,'addons/GUIDE.md','docs/CANON.md'].map(path=>({type:'blob',path,sha:SHA}))});
        if(url.startsWith('https://api.github.com/'))return json({private:false,visibility:'public',full_name:connection.repository});
        return new Response('# Fictional text');
      }
    });
    assert.ok(snapshot.documents.length);
    assert.ok(!requested.some(url=>/docs\/private/i.test(url)));
    assert.ok(!snapshot.documents.some(doc=>privateDocumentPath(doc.path)));
  }
});

test('local publication sources refuse docs/private and the folder import leaves it out',()=>{
  const root=mkdtempSync(join(tmpdir(),'babuni-private-'));
  try{
    mkdirSync(join(root,'docs/private'),{recursive:true});
    writeFileSync(join(root,'README.md'),'# Example overview');
    writeFileSync(join(root,'docs/private/OPERATIONS.md'),'Fictional operating note');
    assert.throws(()=>readPublicationDocument(root,'docs/private/OPERATIONS.md'),/never a publication source/);
    assert.ok(!JSON.stringify(importPrivateDocs('tidningsrundan',root)).includes('Fictional operating note'));
  }finally{rmSync(root,{recursive:true,force:true});}
});
