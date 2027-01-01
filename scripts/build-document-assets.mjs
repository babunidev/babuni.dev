import {readFileSync,writeFileSync,mkdirSync,rmSync,renameSync} from 'node:fs';
import {join,resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {REPOSITORY_DOCUMENTS,repositoryDocuments,documentLocations,documentSelected,findDocument,standardDocumentPath,privateDocumentPath,documentPreview,characterStoryDocumentPath,CHARACTER_STORY_REPOSITORY,connectionFolders,folderDocumentPath,pairedImages,repositoryImageUrl} from '../src/lib/repository-content.ts';
import {existsSync} from 'node:fs';
import {readPublicationDocument} from './read-publication-document.mjs';
import {presentDocument} from '../src/lib/document-presentation.ts';
import {moduleIntro} from '../src/lib/big-bloom.ts';
import {demoProjects} from '../src/lib/demo-projects.ts';
import {prepareProjectActivity} from './sync-project-activity.mjs';
import {validateConnections,validateSnapshots} from './sync-repositories.mjs';

const root=fileURLToPath(new URL('..',import.meta.url));
const LOCAL='babunidev/babuni.dev';
/** Deterministic, allowlisted URL names; no path from repository Markdown is used. */
export function documentAssetName(repository,path,folders=[]){
  if(!/^babunidev\/[\w.-]+$/.test(repository) || privateDocumentPath(path) || !(standardDocumentPath(repository,path)||repository===CHARACTER_STORY_REPOSITORY&&characterStoryDocumentPath(path)||folderDocumentPath(path,folders)))
    throw new Error('Invalid public document asset mapping');
  return repository.replace('/','--')+'/'+path.replaceAll('/','--');
}
/** Pure indexing step; keep brief metadata in JS and Markdown outside JS.
 * Reorder presentation blocks without changing the preserved source snapshots.
 */
export function prepareDocumentAssets(connections,snapshots,localDocuments,{imageExists=url=>existsSync(join(root,'public',url))}={}){
  const errors=[
    ...validateConnections(connections,demoProjects.map(p=>p.id)),
    ...validateSnapshots(connections,snapshots)
  ];
  if(errors.length)throw new Error(errors.join('\n'));
  const index={},assets=new Map();
  const connected=[...new Map(Object.values(connections)
    .filter(c=>c.status==='connected')
    .map(c=>[c.repository,c])).values()];
  for(const connection of connected){
    const repository=connection.repository;
    const local=repository===LOCAL;
    const snapshot=local?null:snapshots[repository];
    const source=local
      ?REPOSITORY_DOCUMENTS.filter(d=>documentSelected(connection,d)).map(d=>{const found=findDocument(d,path=>localDocuments[path]);return {path:found?.path??d.path,body:found?.value};})
      :snapshot.documents;
    const documents=[];
    const folders=connectionFolders(connection);
    const pairs=pairedImages(source.map(d=>d.path).filter(p=>folderDocumentPath(p,folders)),(snapshot?.images??[]).map(i=>i.path));
    for(const {path,body} of source){
      if(!body?.trim())continue;
      const file=documentAssetName(repository,path,folders);
      const imagePath=pairs.get(path);
      const image=imagePath?repositoryImageUrl(repository,imagePath):undefined;
      if(image&&!imageExists(image))throw new Error(image+': paired image missing; run the repository pull with --write');
      const presented=presentDocument(body,path);
      assets.set(file,presented);
      documents.push({
        path,
        url:'/_project-docs/'+file,
        preview:documentPreview(presented,path)||repositoryDocuments(repository).find(d=>documentLocations(d).includes(path))?.title||path,
        intro:moduleIntro({body:presented,preview:''}),
        ...(image?{image}:{})
      });
    }
    index[repository]={
      repository,branch:connection.branch,commit:local?null:snapshot.commit,
      documents
    };
  }
  return {index,assets};
}
/** babuni.dev's own standard documents, each from its first existing location. */
export function readLocalDocuments(base=root){
  return Object.fromEntries(REPOSITORY_DOCUMENTS.flatMap(d=>{
    for(const path of documentLocations(d)){
      const body=readPublicationDocument(base,path);
      if(body!==undefined)return [[path,body]];
    }
    return [];
  }));
}
/** Build from checked-in snapshots only; no live GitHub calls or credentials.
 * Invoked by npm predev, pretest:grid and prebuild.
 */
export function writeDocumentAssets({base=root}={}){
  prepareProjectActivity({base});
  const readJson=path=>JSON.parse(readFileSync(join(base,path),'utf8'));
  const connections=readJson('src/content/project-repositories.json');
  const snapshots=readJson('src/content/repository-documents.json');
  const localDocuments=readLocalDocuments(base);
  const {index,assets}=prepareDocumentAssets(connections,snapshots,localDocuments,{imageExists:url=>existsSync(join(base,'public',url))});
  const destination=join(base,'public/_project-docs');
  const temporary=destination+'.tmp';
  const manifest=join(base,'src/generated/document-index.json');
  rmSync(temporary,{recursive:true,force:true});
  mkdirSync(temporary,{recursive:true});
  for(const [name,body] of assets){
    const file=join(temporary,name);
    mkdirSync(dirname(file),{recursive:true});
    writeFileSync(file,body);
  }
  mkdirSync(dirname(manifest),{recursive:true});
  const staging=manifest+'.tmp';
  writeFileSync(staging,JSON.stringify(index)+'\n');
  rmSync(destination,{recursive:true,force:true});
  renameSync(temporary,destination);
  renameSync(staging,manifest);
  console.log('Prepared '+assets.size+' source documents in '+Object.keys(index).length+
    ' project repositories for on-demand reading.');
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))
  try{writeDocumentAssets();}catch(error){console.error(error.message);process.exitCode=1;}
