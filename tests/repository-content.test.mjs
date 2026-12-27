import {presentDocument} from '../src/lib/document-presentation.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {REPOSITORY_DOCUMENTS,repositoryDocuments,repositoryModules,composeProjectModules,documentPreview,findDocument,documentLocations} from '../src/lib/repository-content.ts';
import {readLocalDocuments} from '../scripts/build-document-assets.mjs';
import {moduleHasContent,selectModules} from '../src/lib/project-modules.ts';
import {demoProjects} from '../src/lib/demo-projects.ts';
import {validateConnections,validateSnapshots,fetchSnapshot,syncSnapshots} from '../scripts/sync-repositories.mjs';
const read=path=>JSON.parse(readFileSync(new URL('../src/content/'+path,import.meta.url),'utf8'));
const connections=read('project-repositories.json'),snapshots=read('repository-documents.json'),catalog=read('project-modules.json');
const local=readLocalDocuments();
const commit='a'.repeat(40),connection={status:'connected',repository:'babunidev/example',branch:'master'};
const metadata={private:false,visibility:'public',full_name:'babunidev/example'};
const json=(value,status=200)=>new Response(JSON.stringify(value),{status});
test('all active tiles have explicit status; all public source snapshots match their mapping',()=>{
 assert.deepEqual(validateConnections(connections,demoProjects.map(p=>p.id)),[]);
 assert.deepEqual(validateSnapshots(connections,snapshots),[]);
 assert.ok(Object.values(connections).some(c=>c.status==='connected'));
 assert.deepEqual(new Set(Object.keys(snapshots)),new Set(Object.values(connections).filter(c=>c.status==='connected'&&c.repository!=='babunidev/babuni.dev').map(c=>c.repository)));
 for(const [id,c] of Object.entries(connections)){
  const source=repositoryModules(c,snapshots[c.repository],local);
  if(c.status!=='connected'){assert.deepEqual(source,[]);continue;}
  assert.ok(source.length>0,id);
  const merged=composeProjectModules(catalog[id]??[],source,c.repository);
  assert.equal(new Set(merged.map(m=>m.id)).size,merged.length);
  assert.equal(selectModules(merged).length,Math.min(8,merged.filter(moduleHasContent).length));
  for(const module of source){
   const doc=repositoryDocuments(c.repository).find(d=>d.id===module.id);
   const bodies=c.repository==='babunidev/babuni.dev'?local:Object.fromEntries(snapshots[c.repository].documents.map(d=>[d.path,d.body]));
   const found=findDocument(doc,path=>bodies[path]);
   assert.equal(module.body,presentDocument(found.value,found.path));
   assert.ok(module.source.endsWith('/'+found.path));
   assert.ok(module.preview.trim());assert.ok(module.source.startsWith(`https://github.com/${c.repository}/blob/`));
  }
 }
});
test('ROARguild maps the community project separately from the WoW addon',()=>{
 const c=connections['roar-guild-and-community'];
 assert.equal(c.status,'connected');
 assert.equal(c.repository,'babunidev/ROARguild');
 assert.ok(connections['classic-wow-addons'].folders.includes('RoarGuildAddon'));
 assert.notEqual(connections['classic-wow-addons'].repository,c.repository);
 assert.equal(c.paths.length,12);
 assert.ok(!c.paths.includes('AGENTS.md'));
 assert.ok(!c.paths.includes('docs/PROJECT_STRUCTURE.md'));
 const docs=repositoryDocuments(c.repository);
 assert.ok(c.paths.every(path=>docs.some(doc=>documentLocations(doc).includes(path))));
 const source=repositoryModules(c,snapshots[c.repository]);
 assert.deepEqual(source.map(module=>module.id),[
  'overview','concept','journal','changes','decisions','roadmap',
  'charter','community','activities','governance','sunday-campfires','oracle'
 ]);
 assert.ok(source.every(module=>module.source.includes('/'+snapshots[c.repository].commit+'/')));
 assert.deepEqual(validateConnections(connections,demoProjects.map(p=>p.id)),[]);
 assert.deepEqual(validateSnapshots(connections,snapshots),[]);
});
test('ROARguild sync fetches only its explicit community-document selection at one pinned revision',async()=>{
 const c=connections['roar-guild-and-community'],calls=[];
 const snapshot=await fetchSnapshot(c,{
  resolveCommit:async(repository,branch)=>{assert.equal(repository,'babunidev/ROARguild');assert.equal(branch,'main');return commit;},
  fetcher:async url=>{
   calls.push(url);
   if(url.includes('api.github.com'))return json({private:false,visibility:'public',full_name:'babunidev/ROARguild'});
   return new Response('# Imported source\\n\\nPinned content.');
  }
 });
 // A legacy root path in `paths` selects the document; its docs/ location is still preferred.
 const preferred=c.paths.map(p=>REPOSITORY_DOCUMENTS.find(d=>d.legacyPath===p)?.path??p);
 assert.deepEqual(snapshot.documents.map(document=>document.path),preferred);
 assert.ok(calls.slice(1).every(url=>url.includes('/'+commit+'/')));
});
test('source text replaces curated bodies; existing media and meaningful previews survive',()=>{
 const c=connections['babuni-dev'];const sourced=repositoryModules(c,undefined,local);
 const merged=composeProjectModules(catalog['babuni-dev'],sourced,c.repository);
 assert.equal(merged.find(m=>m.id==='overview').body,presentDocument(local['README.md'],'README.md'));
 assert.equal(merged.find(m=>m.id==='overview').preview,catalog['babuni-dev'].find(m=>m.id==='overview').preview);
 assert.deepEqual(merged.find(m=>m.id==='videos').videos,catalog['babuni-dev'].find(m=>m.id==='videos').videos);
 assert.ok(merged.some(moduleHasContent));
});
test('explicit document subsets remain supported; missing docs do not create filler',()=>{
 const selected=repositoryModules({...connections['babuni-dev'],paths:['docs/DEVLOG.md','docs/DECISIONS.md','docs/AI_COLLABORATION.md']},undefined,local);
 assert.deepEqual(selected.map(m=>m.id),['journal','decisions','collaboration']);
 assert.equal(connections['human-ai-development-journal'],undefined);
 const sparse={repository:connection.repository,branch:'master',commit,documents:[{path:'README.md',body:'# Example\n\nA real source introduction.'}]};
 assert.deepEqual(repositoryModules(connection,sparse).map(m=>m.id),['overview']);
 assert.equal(repositoryModules(connection,{...sparse,branch:'main'}).length,0);
 assert.equal(documentPreview('# Title\n\n**Author:** Babuni.dev\n\nActual introduction.\n\nMore text.'),'Actual introduction.');
});
test('manifest and snapshots reject unknown IDs, private mappings, unsafe paths and stale branches',()=>{
 assert.ok(validateConnections({x:{status:'private-review',repository:'babunidev/private'}},['x']).length);
 assert.ok(validateConnections({x:{...connection,paths:['AGENTS.md']}},['x']).length);
 assert.ok(validateConnections({x:{...connection,branch:'../bad'}},['x']).length);
 assert.ok(validateConnections({},['missing']).length);
 assert.ok(validateConnections({a:connection,b:{...connection,branch:'different'}},['a','b']).some(e=>e.includes('same branch')));
 const bad=structuredClone(snapshots);bad['babunidev/ButtonGame'].branch='different';
 assert.ok(validateSnapshots(connections,bad).some(e=>e.includes('ButtonGame')));
});
test('sync resolves one revision per public repo, allows missing files and uses only pinned raw URLs',async()=>{
 const calls=[];let resolutions=0;
 const snapshot=await fetchSnapshot(connection,{resolveCommit:async(repo,branch)=>{assert.equal(branch,'master');resolutions++;return commit;},now:()=> '2026-10-27T00:00:00Z',fetcher:async url=>{
  calls.push(url);if(url.startsWith('https://api.github.com/'))return json(metadata);
  return url.endsWith('/README.md')?new Response('# Real\n\nSource text.'):new Response('',{status:404});
 }});
 assert.equal(resolutions,1);assert.equal(snapshot.commit,commit);assert.deepEqual(snapshot.documents,[{path:'README.md',body:'# Real\n\nSource text.'}]);
 assert.ok(calls.slice(1).every(url=>url.includes('/'+commit+'/')));
});
test('sync prefers docs/ locations and falls back to legacy root files',async()=>{
 const files={'docs/CONCEPT.md':'# Moved concept','CONCEPT.md':'# Stale root concept','ROADMAP.md':'# Root roadmap'};
 const snapshot=await fetchSnapshot(connection,{resolveCommit:async()=>commit,now:()=> '2026-11-19T00:00:00Z',fetcher:async url=>{
  if(url.startsWith('https://api.github.com/'))return json(metadata);
  const path=url.split('/'+commit+'/')[1];
  return files[path]?new Response(files[path]):new Response('',{status:404});
 }});
 assert.deepEqual(snapshot.documents,[{path:'docs/CONCEPT.md',body:'# Moved concept'},{path:'ROADMAP.md',body:'# Root roadmap'}]);
 const modules=repositoryModules(connection,snapshot);
 assert.ok(modules.find(m=>m.id==='concept').source.endsWith('/'+commit+'/docs/CONCEPT.md'));
 assert.ok(modules.find(m=>m.id==='roadmap').source.endsWith('/'+commit+'/ROADMAP.md'));
 assert.deepEqual(validateSnapshots({x:connection},{[connection.repository]:snapshot}),[]);
});
test('private repositories and failed fetches never yield a publishable snapshot',async()=>{
 let resolved=false;
 await assert.rejects(()=>fetchSnapshot(connection,{fetcher:async()=>json({...metadata,private:true,visibility:'private'}),resolveCommit:async()=>{resolved=true;return commit;}}),/public visibility/);
 assert.equal(resolved,false);
 await assert.rejects(()=>fetchSnapshot(connection,{fetcher:async url=>url.includes('api.github.com')?json(metadata):new Response('',{status:429}),resolveCommit:async()=>commit}),/429/);
 await assert.rejects(()=>fetchSnapshot(connection,{fetcher:async url=>url.includes('api.github.com')?json(metadata):new Response('',{status:404}),resolveCommit:async()=>commit}),/no nonempty/);
});
test('refresh deduplicates shared repositories and excludes private/local projects',async()=>{
 const calls=[];
 const result=await syncSnapshots({a:connection,b:connection,c:{status:'private-review'},d:connections['babuni-dev']},{fetchOne:async c=>{calls.push(c.repository);return {repository:c.repository,branch:c.branch,commit,documents:[]};}});
 assert.deepEqual(calls,['babunidev/example']);assert.deepEqual(Object.keys(result),calls);
 await assert.rejects(()=>syncSnapshots({a:connection},{fetchOne:async()=>{throw new Error('offline');}}),/offline/);
});

test('repository report follows current public mappings and excludes nonpublic sources',async()=>{
 const {repositoryReport}=await import('../scripts/repository-report.mjs');
 const report=repositoryReport(demoProjects,connections,snapshots);
 for(const c of Object.values(connections)){
  if(c.status==='connected')assert.ok(report.includes('https://github.com/'+c.repository),c.repository);
  else if(c.repository)assert.ok(!report.includes('https://github.com/'+c.repository),c.repository);
 }
});
test('imported documents follow current public repositories without freezing revisions or prose',()=>{
 for(const project of demoProjects){
  const c=connections[project.id];
  if(c.status!=='connected')continue;
  const isLocal=c.repository==='babunidev/babuni.dev';
  const snapshot=isLocal?undefined:snapshots[c.repository];
  if(!isLocal){
   assert.ok(snapshot,c.repository);
   assert.equal(snapshot.repository,c.repository);
   assert.equal(snapshot.branch,c.branch);
   assert.match(snapshot.commit,/^[a-f0-9]{40}$/);
  }
  const modules=repositoryModules(c,snapshot,local);
  assert.ok(modules.length>0,project.id);
  for(const module of modules){
   assert.ok(module.body.trim(),project.id+': '+module.id);
   assert.ok(module.source.startsWith('https://github.com/'+c.repository+'/blob/'+(snapshot?.commit??c.branch)+'/'),module.source);
  }
 }
});

test('a log preview shows its newest entry, not its introduction',()=>{
 const body=presentDocument('# Changelog\n\nWhat a changelog is.\n\n## [Unreleased]\n\n### Added — example (2026-11-19)\n\n- A new thing.\n\n## 2026-01-01\n\n- Old.\n','CHANGELOG.md');
 assert.equal(documentPreview(body,'CHANGELOG.md'),'**Added — example (2026-11-19)** · A new thing.');
 assert.match(documentPreview('# Overview\n\nAn addon.\n','README.md'),/^An addon/);
});
test('a register preview shows its newest dated entry even when the file runs oldest first',()=>{
 const body='## D-001 — Old idea\n\nUndated.\n\n## 2026-10-27 — Audit\n\nOlder.\n\n## 2026-11-13 — Licensing\n\nNewest.\n';
 assert.equal(documentPreview(body,'docs/DECISIONS.md'),'**2026-11-13 — Licensing** · Newest.');
});
test('previews skip "**Label:** value" metadata and bylines before the description',()=>{
 assert.equal(documentPreview('# Example\n\n**By:** Someone  \n**Target client:** 1.12\n\nA small addon that does one thing.\n'),'A small addon that does one thing.');
 assert.equal(documentPreview('**By Someone** · Formerly Other\n\nThe real description.\n'),'The real description.');
});

test('an explicitly excluded standard document cannot survive in a public snapshot',()=>{
 const selected={...connection,paths:['README.md']};
 const snapshot={repository:connection.repository,branch:connection.branch,commit,syncedAt:'2026-12-01T00:00:00Z',documents:[{path:'README.md',body:'# Reviewed'}]};
 assert.deepEqual(validateSnapshots({x:selected},{[connection.repository]:snapshot}),[]);
 const stale={...snapshot,documents:[...snapshot.documents,{path:'docs/ARCHITECTURE.md',body:'# Not selected'}]};
 assert.ok(validateSnapshots({x:selected},{[connection.repository]:stale}).length);
});
