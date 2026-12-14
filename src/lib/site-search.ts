/** Full-content search in the visitor's browser (Babuni, 2026-12-14).
 * Shards come from /search-index/<project>.json; queries never leave the page.
 */
export type SearchSegment=[module:string,doc:string|null,docTitle:string|null,heading:string,text:string];
export interface SearchShard {project:string;modules:Record<string,string>;segments:SearchSegment[]}
export interface PreparedShard extends SearchShard {name:string;folded:string[];foldedTitles:string[];foldedName:string}
export interface SearchHit {
  project:string;projectName:string;module:string;moduleTitle:string;doc:string|null;docTitle:string|null;
  heading:string;excerpt:string;marks:[number,number][];score:number;
}
/** Lower case without accents, one character per character, so positions in
 * the folded text are positions in the original. */
export function fold(text:string):string {
  let out='';
  for(const ch of text){
    const base=ch.normalize('NFKD').replace(/[̀-ͯ]/g,'').toLowerCase();
    out+=base.length===ch.length?base:(base[0]??ch).padEnd(ch.length,' ').slice(0,ch.length);
  }
  return out;
}
export function queryTerms(query:string):string[] {
  return [...new Set(fold(query).split(/[^\p{L}\p{N}]+/u).filter(term=>term.length>=2))].slice(0,6);
}
export function prepareShard(shard:SearchShard,name:string):PreparedShard {
  return {...shard,name,foldedName:fold(name),
    folded:shard.segments.map(s=>fold(s[4])),
    foldedTitles:shard.segments.map(s=>fold([shard.modules[s[0]]??'',s[2]??'',s[3]].join(' ')))};
}
const count=(haystack:string,term:string)=>{let n=0,i=haystack.indexOf(term);while(i>=0&&n<5){n++;i=haystack.indexOf(term,i+term.length);}return n;};
/** Around the first match: whole words, about 180 characters, with every
 * term occurrence marked as [start,end) inside the excerpt. */
export function excerpt(text:string,folded:string,terms:readonly string[],width=180):{excerpt:string;marks:[number,number][]} {
  const first=Math.min(...terms.map(t=>{const i=folded.indexOf(t);return i<0?Infinity:i;}));
  let start=Number.isFinite(first)?Math.max(0,first-60):0;
  let end=Math.min(text.length,start+width);
  if(start>0){const space=text.lastIndexOf(' ',start);start=space>start-20&&space>=0?space+1:start;}
  if(end<text.length){const space=text.indexOf(' ',end);end=space>=0&&space<end+20?space:end;}
  const prefix=start>0?'…':'',suffix=end<text.length?'…':'';
  const piece=folded.slice(start,end);
  const marks:[number,number][]=[];
  for(const term of terms){
    let i=piece.indexOf(term);
    while(i>=0){marks.push([i+prefix.length,i+prefix.length+term.length]);i=piece.indexOf(term,i+term.length);}
  }
  marks.sort((a,b)=>a[0]-b[0]);
  const merged:[number,number][]=[];
  for(const mark of marks){const last=merged.at(-1);if(last&&mark[0]<=last[1])last[1]=Math.max(last[1],mark[1]);else merged.push([...mark]);}
  return {excerpt:prefix+text.slice(start,end)+suffix,marks:merged};
}
/** Every term must appear in the section, its titles or the project name.
 * At most `perPlace` hits per module or document keep one long journal from
 * filling the list. */
export function search(shards:readonly PreparedShard[],query:string,limit=40,perPlace=3):SearchHit[] {
  const terms=queryTerms(query);
  if(!terms.length)return [];
  const hits:SearchHit[]=[];
  for(const shard of shards){
    shard.segments.forEach((segment,index)=>{
      const body=shard.folded[index],titles=shard.foldedTitles[index];
      let score=0;
      for(const term of terms){
        const inName=shard.foldedName.includes(term),inTitle=titles.includes(term),inBody=count(body,term);
        if(!inName&&!inTitle&&!inBody){score=-1;break;}
        score+=(inName?6:0)+(inTitle?8:0)+inBody;
      }
      if(score<0)return;
      const [module,doc,docTitle,heading,text]=segment;
      const {excerpt:snippet,marks}=excerpt(text,body,terms);
      hits.push({project:shard.project,projectName:shard.name,module,moduleTitle:shard.modules[module]??module,doc,docTitle,heading,excerpt:snippet,marks,score});
    });
  }
  hits.sort((a,b)=>b.score-a.score);
  const perKey=new Map<string,number>(),out:SearchHit[]=[];
  for(const hit of hits){
    const key=hit.project+'|'+hit.module+'|'+(hit.doc??'');
    const n=perKey.get(key)??0;if(n>=perPlace)continue;
    perKey.set(key,n+1);out.push(hit);if(out.length>=limit)break;
  }
  return out;
}
