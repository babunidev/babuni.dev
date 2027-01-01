/** Import the standard documents of a private, documentation-only project from a local folder
 * into curated text modules in src/content/project-modules.json. Nothing else is read: no code,
 * no data. Relative links between the imported documents point to their babuni.dev module pages;
 * links to documents that are not imported keep their text only.
 *
 * Usage: node --experimental-strip-types scripts/import-private-docs.mjs <project-id> <local-folder>
 * Example: node --experimental-strip-types scripts/import-private-docs.mjs tidningsrundan ~/Projects/GillStallarholmenLogistics
 * Review the result (privacy, names, positions) before committing; then content:check, test:grid, build.
 */
import {readFileSync,writeFileSync} from 'node:fs';
import {readPublicationDocument} from './read-publication-document.mjs';
import {assertPublicSnapshots} from './check-public-text.mjs';
import {dirname,join,normalize,posix} from 'node:path';
import {fileURLToPath} from 'node:url';
import {REPOSITORY_DOCUMENTS,documentLocations,documentPreview} from '../src/lib/repository-content.ts';
import {presentDocument} from '../src/lib/document-presentation.ts';
import {modulePath} from '../src/lib/site.ts';

/** Projects that are published this way, with the credit shown under every module. */
export const PRIVATE_PROJECTS={
  tidningsrundan:{credit:"Babuni's project documentation, imported from the private project folder. Code and route data are not published."}
};
const root=fileURLToPath(new URL('..',import.meta.url));

/** Rewrite Markdown links: imported document → module page; other relative link → plain text. */
export function rewriteLinks(body,fromPath,projectId,imported){
  return body.replace(/(!?)\[([^\]]*)\]\(([^)\s]+)\)/g,(all,bang,text,href)=>{
    if(bang||/^(?:[a-z]+:|#|\/)/i.test(href))return all;
    const [file,anchor]=href.split('#');
    const target=posix.normalize(posix.join(posix.dirname(fromPath),file));
    const id=imported.get(target);
    return id?`[${text}](${modulePath(projectId,id)}${anchor?'#'+anchor:''})`:text;
  });
}

export function importPrivateDocs(projectId,folder){
  const config=PRIVATE_PROJECTS[projectId];
  if(!config)throw new Error(`${projectId} is not listed in PRIVATE_PROJECTS`);
  const found=REPOSITORY_DOCUMENTS.flatMap(doc=>{
    for(const path of documentLocations(doc)){
      const raw=readPublicationDocument(folder,path);
      if(raw?.trim())return [{doc,path,raw}];
    }
    return [];
  });
  const imported=new Map(found.map(({doc,path})=>[path,doc.id]));
  return found.map(({doc,path,raw})=>{
    const body=presentDocument(rewriteLinks(raw,path,projectId,imported),path);
    return {id:doc.id,type:'text',title:doc.title,preview:documentPreview(body,path)||doc.title,body,credit:config.credit};
  });
}

if(process.argv[1]&&normalize(process.argv[1])===fileURLToPath(import.meta.url)){
  const [projectId,folder]=process.argv.slice(2);
  if(!projectId||!folder){console.error('Usage: import-private-docs.mjs <project-id> <local-folder>');process.exit(2);}
  const catalogPath=join(root,'src/content/project-modules.json');
  const catalog=JSON.parse(readFileSync(catalogPath,'utf8'));
  const modules=importPrivateDocs(projectId,folder);
  assertPublicSnapshots({[projectId]:{repository:projectId,documents:modules.map(({id,body})=>({path:id,body}))}});
  // Non-text modules the site added by hand (galleries, links) stay after the documents.
  const kept=(catalog[projectId]??[]).filter(m=>m.type!=='text');
  catalog[projectId]=[...modules,...kept];
  writeFileSync(catalogPath,JSON.stringify(catalog,null,2)+'\n');
  console.log(`${projectId}: ${modules.length} documents imported (${modules.map(m=>m.id).join(', ')})`);
}
