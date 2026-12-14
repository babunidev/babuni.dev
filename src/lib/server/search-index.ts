import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {publicProjects,moduleBody} from './public-projects';
import {plainText} from '../feeds';
import type {ProjectModule} from '../project-modules';

/** Build-time search shards (Babuni, 2026-12-14): the plain text of everything
 * a project publishes in the living grid, cut into heading sections. Only
 * public content already on the site is read; nothing is sent anywhere. */
import type {SearchSegment,SearchShard} from '../site-search';
const HEADING=/^(#{1,4})\s+(.+?)\s*#*\s*$/;

function publishedDocument(bodyUrl:string):string {
  if(!/^\/_project-docs\/babunidev--[\w.-]+\/[\w.-]+\.md$/.test(bodyUrl))throw new Error('Invalid generated document path: '+bodyUrl);
  return readFileSync(fileURLToPath(new URL('../../../public'+bodyUrl,import.meta.url)),'utf8');
}
/** Sections of a Markdown text, each with its nearest heading. */
export function sections(markdown:string):{heading:string;text:string}[] {
  const out:{heading:string;text:string}[]=[];
  let heading='',lines:string[]=[],fence=false;
  const flush=()=>{const text=plainText(lines.join('\n'));if(text)out.push({heading,text});lines=[];};
  for(const line of markdown.split('\n')){
    if(/^\s*(```|~~~)/.test(line))fence=!fence;
    const m=!fence&&HEADING.exec(line);
    if(m){flush();heading=plainText(m[2]);continue;}
    lines.push(line);
  }
  flush();
  return out;
}
function moduleSegments(module:ProjectModule):SearchSegment[] {
  const own=[module.preview,module.intro??'',
    ...(module.links??[]).map(link=>link.label),
    ...(module.images??[]).map(image=>[image.alt,image.caption].filter(Boolean).join(' ')),
  ].map(text=>plainText(text??'')).filter(Boolean).join(' · ');
  const segments:SearchSegment[]=own?[[module.id,null,null,'',own]]:[];
  const body=module.type==='document-list'?'':moduleBody(module);
  for(const s of sections(body))segments.push([module.id,null,null,s.heading,s.text]);
  for(const doc of module.documents??[]){
    if(!doc.bodyUrl)continue;
    const title=doc.title.replace(/\.md$/i,'');
    const parts=sections(publishedDocument(doc.bodyUrl));
    if(!parts.length)segments.push([module.id,doc.path,title,'',title]);
    for(const s of parts)segments.push([module.id,doc.path,title,s.heading,s.text]);
  }
  return segments;
}
export function projectSearchShard(projectId:string):SearchShard {
  const project=publicProjects.find(p=>p.id===projectId);
  if(!project)throw new Error('Unknown project '+projectId);
  return {project:project.id,
    modules:Object.fromEntries(project.modules.map(m=>[m.id,m.title])),
    segments:project.modules.filter(m=>m.type!=='signup').flatMap(moduleSegments)};
}
