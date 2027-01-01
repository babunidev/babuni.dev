import {presentDocument,isLogDocument} from './document-presentation.ts';
import {Lexer} from 'marked';
import {markdownExcerpt} from './markdown-excerpt.ts';
import {type ProjectModule} from './project-modules.ts';
import connectionMap from '../content/project-repositories.json' with {type:'json'};
/** Public documentation contract; path overrides must select from this list.
 * Only README, AGENTS, LICENSE and CHANGELOG stay in a repository root; all other
 * documentation lives in docs/. `legacyPath` is the earlier root location, read
 * only when the docs/ file is absent, so repositories can move one at a time.
 */
export const REPOSITORY_DOCUMENTS=[
  {path:'README.md',id:'overview',title:'Overview'},
  {path:'docs/CONCEPT.md',legacyPath:'CONCEPT.md',id:'concept',title:'Concept'},
  {path:'docs/DEVLOG.md',id:'journal',title:'Development journal'},
  {path:'CHANGELOG.md',id:'changes',title:'Changelog'},
  {path:'docs/ARCHITECTURE.md',id:'architecture',title:'Architecture'},
  {path:'docs/DESIGN.md',id:'design',title:'Design'},
  {path:'docs/DECISIONS.md',id:'decisions',title:'Decisions'},
  {path:'docs/AI_COLLABORATION.md',id:'collaboration',title:'Human–AI collaboration'},
  {path:'docs/ROADMAP.md',legacyPath:'ROADMAP.md',id:'roadmap',title:'Roadmap'},
  {path:'docs/CONTENT.md',id:'content',title:'Content'},
] as const;

export const ROAR_GUILD_REPOSITORY='babunidev/ROARguild';
export const ROAR_GUILD_DOCUMENTS=[
  {path:'guild/CHARTER.md',id:'charter',title:'Guild charter'},
  {path:'guild/COMMUNITY.md',id:'community',title:'Community principles'},
  {path:'guild/ACTIVITIES.md',id:'activities',title:'Activities and shared rituals'},
  {path:'guild/GOVERNANCE.md',id:'governance',title:'Governance and responsibilities'},
  {path:'events/sunday-campfires/README.md',id:'sunday-campfires',title:'Sunday road bonfires'},
  {path:'community-tools/ORACLE.md',id:'oracle',title:'The Oracle'},
] as const;
export type RepositoryDocument={path:string;legacyPath?:string;id:string;title:string};
export function repositoryDocuments(repository:string):readonly RepositoryDocument[]{
  return repository===ROAR_GUILD_REPOSITORY
    ?[...REPOSITORY_DOCUMENTS,...ROAR_GUILD_DOCUMENTS]
    :REPOSITORY_DOCUMENTS;
}
/** Where a standard document may be found, preferred location first. */
export function documentLocations(doc:RepositoryDocument):string[]{
  return doc.legacyPath?[doc.path,doc.legacyPath]:[doc.path];
}
/** `docs/private/` holds git-ignored operating notes (AGENTS.md). It is never publishable, at any
 * depth and in any spelling, whatever folders or paths a connection selects. */
export function privateDocumentPath(path:string):boolean{
  return /(?:^|[\\/])docs[\\/]+private(?:[\\/]|$)/i.test(path);
}
/** True for a current or legacy location of one of the repository's standard documents. */
export function standardDocumentPath(repository:string,path:string):boolean{
  return repositoryDocuments(repository).some(doc=>documentLocations(doc).includes(path));
}
/** A connection's optional `paths` override may name either location of a document. */
export function documentSelected(connection:{paths?:readonly string[]},doc:RepositoryDocument):boolean{
  return !connection.paths||documentLocations(doc).some(path=>connection.paths!.includes(path));
}
/** The first location of `doc` that holds a nonempty body, if any. */
export function findDocument<T>(doc:RepositoryDocument,lookup:(path:string)=>T|undefined):{path:string;value:T}|undefined{
  for(const path of documentLocations(doc)){const value=lookup(path);if(value!==undefined)return {path,value};}
  return undefined;
}
/** The Buxbrew story's public lore folders are indexed, not individual bloom cards. */
export const CHARACTER_STORY_REPOSITORY='babunidev/AmberbrewStory';
export const CHARACTER_STORY_FOLDERS=['assets','character','docs','family','journal','lore','places','relationships','stories'] as const;
/** Root-level writing references. CANON, TIMELINE and WRITING-GUIDE moved to docs/ on 2026-11-19 and are
 * imported through the docs folder; their root names stay allowed as legacy locations. */
export const CHARACTER_STORY_ROOT_FILES=['AGENTS.md','CANON.md','TIMELINE.md','WRITING-GUIDE.md'] as const;
export function characterStoryDocumentPath(path:string):boolean {
  if(privateDocumentPath(path))return false;
  return (CHARACTER_STORY_ROOT_FILES as readonly string[]).includes(path)
    ||/^(?:assets|character|docs|family|journal|lore|places|relationships|stories)\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-]+\.md$/.test(path);
}
export interface RepositoryConnection {
  status:'connected'|'needs-repository'|'private-review'|'needs-confirmation';
  repository?:string;branch?:string;paths?:string[];note?:string;
  /** Top-level folders whose Markdown appears as folder modules (opt-in per repository). */
  folders?:string[];
}
export interface RepositorySnapshot {
  repository:string;branch:string;commit:string;syncedAt:string;
  documents:{path:string;body:string}[];
  /** Images paired with a folder document by name; stored as WebP under public/media/repositories/. */
  images?:{path:string;sha:string}[];
}
export const FOLDER_NAME=/^[A-Za-z0-9_-]+$/;
export const FOLDER_IMAGE_EXTENSIONS=['webp','png','jpg','jpeg'] as const;
/** Folders imported for a connection. AmberbrewStory keeps its reviewed folder list. */
export function connectionFolders(connection:{repository?:string;folders?:readonly string[]}|undefined):readonly string[]{
  if(connection?.repository===CHARACTER_STORY_REPOSITORY)return CHARACTER_STORY_FOLDERS;
  return connection?.folders??[];
}
/** A Markdown file inside one of the given folders (any depth, conservative names). */
export function folderDocumentPath(path:string,folders:readonly string[]):boolean {
  if(privateDocumentPath(path))return false;
  const top=path.split('/')[0];
  return folders.includes(top)&&/^[A-Za-z0-9_-]+\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-]+\.md$/.test(path);
}
/** Same folder, same name, image extension: `lore/HEARTH.png` belongs to `lore/HEARTH.md`. */
export function pairedImages(markdownPaths:readonly string[],imagePaths:readonly string[]):Map<string,string>{
  const byStem=new Map<string,string>();
  const rank=(path:string)=>FOLDER_IMAGE_EXTENSIONS.indexOf(path.slice(path.lastIndexOf('.')+1).toLowerCase() as typeof FOLDER_IMAGE_EXTENSIONS[number]);
  for(const image of imagePaths){
    if(rank(image)<0||privateDocumentPath(image)||!/^(?:[A-Za-z0-9_-]+\/)+[A-Za-z0-9_-]+\.[A-Za-z]+$/.test(image))continue;
    const stem=image.slice(0,image.lastIndexOf('.'));
    const current=byStem.get(stem);
    if(current===undefined||rank(image)<rank(current))byStem.set(stem,image);
  }
  const pairs=new Map<string,string>();
  for(const doc of markdownPaths){const image=byStem.get(doc.slice(0,-3));if(image)pairs.set(doc,image);}
  return pairs;
}
/** Deterministic public URL of a paired image's WebP derivative. */
export function repositoryImageUrl(repository:string,imagePath:string):string{
  if(!/^babunidev\/[\w.-]+$/.test(repository)||!/^(?:[A-Za-z0-9_-]+\/)+[A-Za-z0-9_-]+\.[A-Za-z]+$/.test(imagePath))
    throw new Error('Invalid repository image mapping');
  return '/media/repositories/'+repository.replace('/','--')+'/'+imagePath.slice(0,imagePath.lastIndexOf('.')).replaceAll('/','--')+'.webp';
}
/** A log's newest entry: its heading in bold, then its first paragraph or bullet.
 * A heading that only groups sub-entries (e.g. "Unreleased") yields to the first
 * sub-entry that has text. */
const DATED=/\b20\d{2}-\d{2}-\d{2}\b|\b(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2}\b|\b\d{1,2}\s+(?:January|February|March|April|May|June|July|August|September|October|November|December)\b|\bunreleased\b/i;
const MONTHS=['january','february','march','april','may','june','july','august','september','october','november','december'];
/** Sortable date of an entry heading, or null; "Unreleased" counts as newest. */
function headingDate(text:string):number|null {
  if(/\bunreleased\b/i.test(text))return Infinity;
  const iso=text.match(/\b(20\d{2})-(\d{2})-(\d{2})\b/);if(iso)return +iso[1]*1e4+ +iso[2]*100+ +iso[3];
  const a=text.match(/\b(\d{1,2})\s+([A-Za-z]+)\s+(20\d{2})\b/),b=text.match(/\b([A-Za-z]+)\s+(\d{1,2}),?\s+(20\d{2})\b/);
  const m=a?{d:+a[1],m:MONTHS.indexOf(a[2].toLowerCase()),y:+a[3]}:b?{d:+b[2],m:MONTHS.indexOf(b[1].toLowerCase()),y:+b[3]}:null;
  return m&&m.m>=0?m.y*1e4+(m.m+1)*100+m.d:null;
}
function logEntryPreview(body:string):string {
  const tokens=Lexer.lex(body,{gfm:true});
  // Start at the entry with the latest date (the first one on a tie), so an undated
  // opening story or an oldest-first register still previews its newest entry.
  let start=-1,best=-1;
  tokens.forEach((token,i)=>{if(token.type!=='heading'||token.depth<2)return;const date=headingDate(token.text);if(date!==null&&date>best){best=date;start=i;}});
  if(start<0)start=tokens.findIndex(token=>token.type==='heading'&&token.depth>=2&&DATED.test(token.text));
  let heading='';
  for(const token of start>=0?tokens.slice(start):tokens){
    if(token.type==='heading'){if(token.depth>=2)heading=token.text;continue;}
    if(!heading||token.type==='space'||token.type==='hr')continue;
    const text=token.type==='list'?(token.items[0]?.text??''):(token as {text?:string}).text??'';
    if(!text.trim())continue;
    return markdownExcerpt('**'+heading.replace(/\*\*/g,'')+'** · '+text.replace(/\s+/g,' ').trim(),180);
  }
  return '';
}
/** Deterministic source excerpt, not an AI-authored factual summary. Logs show
 * their newest entry instead of the text that introduces them. */
export function documentPreview(body:string,path=''):string {
  if(isLogDocument(path)){const entry=logEntryPreview(body);if(entry)return entry;}
  const lines=body.split(/\r?\n/);let fenced=false;const paragraph:string[]=[];
  for(const line of lines){
    if(/^\s*```/.test(line)){fenced=!fenced;continue;}
    if(fenced)continue;
    const text=line.trim();
    if(!text){if(paragraph.length)break;continue;}
    // Headings, tables, quotes, lists and "**Label:** value" metadata lines are not a description.
    if(/^(?:#|\||>|[-*]\s|\d+\.\s|---|\*\*(?:Author|Owner|State|Status|Recorded|Origin|Edition))/i.test(text)||/^\*\*[^*\n]{1,60}:\*\*/.test(text)||/^\*\*By\b/i.test(text))continue;
    paragraph.push(text);
  }
  return markdownExcerpt(paragraph.join(' ')||body,180);
}
export function repositoryModules(connection:RepositoryConnection|undefined,snapshot:RepositorySnapshot|undefined,localDocuments:Record<string,string>={}):ProjectModule[]{
  if(connection?.status!=='connected'||!connection.repository||!connection.branch)return [];
  const local=connection.repository==='babunidev/babuni.dev';
  if(!local&&(!snapshot||snapshot.repository!==connection.repository||snapshot.branch!==connection.branch))return [];
  const documents=local?localDocuments:Object.fromEntries(snapshot!.documents.map(d=>[d.path,d.body]));
  const ref=local?connection.branch:snapshot!.commit;
  return repositoryDocuments(connection.repository).filter(doc=>documentSelected(connection,doc)).flatMap(doc=>{
    const found=findDocument(doc,path=>documents[path]?.trim()?documents[path]:undefined);if(!found)return [];
    const body=presentDocument(found.value,found.path);
    return [{id:doc.id,type:'text' as const,title:doc.title,preview:documentPreview(body,found.path)||doc.title,body,
      source:`https://github.com/${connection.repository}/blob/${ref}/${found.path}`}];
  });
}
const LOG_MODULES=new Set(['changes','journal','decisions']);
/** Source text replaces matching curated text; manually authored media stays intact. */
export function composeProjectModules(curated:ProjectModule[],sourced:ProjectModule[],repository?:string):ProjectModule[]{
  const result=curated.map(module=>{
    const source=sourced.find(item=>item.id===module.id);
    // A log's newest entry beats a curated description of what the log is.
    const preview=LOG_MODULES.has(module.id)?source?.preview||module.preview:module.preview.trim()||source?.preview;
    return source?{...module,...source,preview:preview??''}:module;
  });
  for(const module of sourced)if(!result.some(item=>item.id===module.id))result.push(module);
  if(repository&&!result.some(module=>module.id==='source'))result.push({id:'source',type:'resources',title:'Project source',preview:'Read the project repository and its documentation.',links:[{label:'Repository',href:`https://github.com/${repository}`} ]});
  return result;
}

/** Compact, build-generated source metadata. The full Markdown is a separate
 * static asset fetched only if its detail reader is opened.
 */
export interface IndexedDocument {path:string;url:string;preview:string;intro:string;image?:string}
export interface IndexedRepository {
  repository:string;branch:string;commit:string|null;documents:IndexedDocument[];
}
export function indexedRepositoryModules(
  connection:RepositoryConnection|undefined,index:IndexedRepository|undefined
):ProjectModule[]{
  if(connection?.status!=='connected'||!connection.repository||!connection.branch
    ||!index||index.repository!==connection.repository||index.branch!==connection.branch)
    return [];
  const local=connection.repository==='babunidev/babuni.dev';
  if(!local&&!/^[a-f0-9]{40}$/.test(index.commit??''))return [];
  return REPOSITORY_DOCUMENTS
    .filter(doc=>documentSelected(connection,doc))
    .flatMap(doc=>{
      const found=findDocument(doc,path=>index.documents.find(item=>item.path===path));
      if(!found)return [];
      const document=found.value;
      const source='https://github.com/'+connection.repository+'/blob/'+
        (local?connection.branch:index.commit)+'/'+found.path;
      return [{
        id:doc.id,type:'text' as const,title:doc.title,preview:document.preview,
        intro:document.intro,body:'',bodyUrl:document.url,source
      }];
    });
}
/** The folder modules refer exclusively to already snapshotted Markdown assets.
 * Root-level writing guides and canon live in Docs so no separate bloom tiles
 * are needed. Assets currently exposes its three empty image directories.
 */
export function indexedCharacterStoryFolders(
  connection:RepositoryConnection|undefined,index:IndexedRepository|undefined
):ProjectModule[]{
  if(connection?.status!=='connected'||connection.repository!==CHARACTER_STORY_REPOSITORY
     ||!index||index.repository!==connection.repository||index.branch!==connection.branch
     ||!/^[a-f0-9]{40}$/.test(index.commit??''))return [];
  return CHARACTER_STORY_FOLDERS.map(folder=>{
    const documents=index.documents.filter(doc=>
      doc.path.startsWith(folder+'/')||
      folder==='docs'&&(CHARACTER_STORY_ROOT_FILES as readonly string[]).includes(doc.path)
    ).sort((a,b)=>a.path.localeCompare(b.path));
    const source='https://github.com/'+CHARACTER_STORY_REPOSITORY+'/tree/'+index.commit+'/'+folder;
    const entries=documents.map(doc=>({
      title:doc.path.startsWith(folder+'/')?doc.path.slice(folder.length+1):doc.path,
      path:doc.path,bodyUrl:doc.url,...(doc.image?{image:doc.image}:{}),
      source:'https://github.com/'+CHARACTER_STORY_REPOSITORY+'/blob/'+index.commit+'/'+doc.path
    }));
    const links=folder==='assets'?['illustrations','references','screenshots'].map(name=>({
      label:name[0].toUpperCase()+name.slice(1),
      href:source+'/'+name
    })):[];
    const title=folder[0].toUpperCase()+folder.slice(1);
    const preview=entries.length
      ?entries.length+' Markdown '+(entries.length===1?'document':'documents')+' in '+title+'. Select a file to read its complete text.'
      :'Illustrations, references and screenshots. No Markdown files or published artwork in these folders yet.';
    return {
      id:'folder-'+folder,type:'document-list' as const,title,
      preview,intro:entries.length?'## '+title+' documents\n\n'+entries.map(e=>'- '+e.title).join('\n'):preview,
      documents:entries,links,source
    };
  });
}
/** Folder modules for any repository that opts in with `folders`. Each folder with
 * Markdown becomes one document list; a paired image is shown above its document.
 */
export function indexedFolderModules(
  connection:RepositoryConnection|undefined,index:IndexedRepository|undefined
):ProjectModule[]{
  if(connection?.status!=='connected'||!connection.repository||connection.repository===CHARACTER_STORY_REPOSITORY
     ||!connection.folders?.length||!index||index.repository!==connection.repository||index.branch!==connection.branch
     ||!/^[a-f0-9]{40}$/.test(index.commit??''))return [];
  const repository=connection.repository;
  return connection.folders.flatMap(folder=>{
    const documents=index.documents.filter(doc=>folderDocumentPath(doc.path,[folder])).sort((a,b)=>a.path.localeCompare(b.path));
    if(!documents.length)return [];
    const title=folder[0].toUpperCase()+folder.slice(1);
    const entries=documents.map(doc=>({
      title:doc.path.slice(folder.length+1),path:doc.path,bodyUrl:doc.url,...(doc.image?{image:doc.image}:{}),
      source:'https://github.com/'+repository+'/blob/'+index.commit+'/'+doc.path
    }));
    // The folder's own README says what is inside; the document count is the fallback.
    const readme=documents.find(doc=>doc.path===folder+'/README.md');
    const preview=readme?.preview||entries.length+' Markdown '+(entries.length===1?'document':'documents')+' in '+title+'. Select a file to read its complete text.';
    return [{
      id:'folder-'+folder.toLowerCase(),type:'document-list' as const,title,preview,
      intro:'## '+title+' documents\n\n'+entries.map(e=>'- '+e.title).join('\n'),
      documents:entries,source:'https://github.com/'+repository+'/tree/'+index.commit+'/'+folder
    }];
  });
}
const folderUrlPatterns=Object.values(connectionMap as Record<string,RepositoryConnection>)
  .filter(c=>c.status==='connected'&&c.repository&&c.repository!==CHARACTER_STORY_REPOSITORY&&c.folders?.length)
  .map(c=>new RegExp('^/_project-docs/'+c.repository!.replace('/','--').replace(/[.]/g,'\\.')+'/(?:'+c.folders!.join('|')+')(?:--[A-Za-z0-9_-]+)+\\.md$'));
/** The allowed source is local, generated and same-origin. Never fetch a
 * remote repository or follow Markdown-provided URLs to display its body.
 */
export async function loadIndexedBody(url:string,fetcher:typeof fetch=fetch,signal?:AbortSignal):Promise<string>{
  const standard=/^\/_project-docs\/babunidev--[\w.-]+\/(?:README\.md|CONCEPT\.md|CHANGELOG\.md|ROADMAP\.md|docs--[A-Z_]+\.md)$/; // root CONCEPT/ROADMAP are legacy locations
  const story=/^\/_project-docs\/babunidev--AmberbrewStory\/(?:AGENTS|CANON|TIMELINE|WRITING-GUIDE|(?:assets|character|docs|family|journal|lore|places|relationships|stories)--[A-Za-z0-9_-]+(?:--[A-Za-z0-9_-]+)*)\.md$/;
  const roarGuild=/^\/_project-docs\/babunidev--ROARguild\/(?:guild--(?:CHARTER|COMMUNITY|ACTIVITIES|GOVERNANCE)\.md|events--sunday-campfires--README\.md|community-tools--ORACLE\.md)$/;
  if(!standard.test(url)&&!story.test(url)&&!roarGuild.test(url)&&!folderUrlPatterns.some(pattern=>pattern.test(url)))
    throw new Error('Invalid project document URL');
  const response=await fetcher(url,{signal});
  if(!response.ok)throw new Error('Document unavailable (HTTP '+response.status+')');
  return response.text();
}
