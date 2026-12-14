import {marked} from 'marked';
import {gridDeepLinkHash} from './grid-deep-link.ts';

/** RSS for published development journals and changelogs (Babuni, 2026-12-14).
 * Only dated headings become entries; no date is ever invented. A changelog
 * entry is left out when the same project's journal already has an entry on
 * that day, so one piece of work does not arrive twice.
 */
export type FeedKind='journal'|'changes';
export interface FeedEntry {project:string;projectName:string;kind:FeedKind;date:string;title:string;excerpt:string;guid:string;link:string}
const DATE=/\b(20\d{2})-(\d{2})-(\d{2})\b/;
const HEADING=/^(#{2,3})\s+(.+?)\s*#*\s*$/;

export function plainText(markdown:string):string {
  const html=marked.parse(markdown,{async:false,gfm:true}) as string;
  return html.replace(/<(script|style)[\s\S]*?<\/\1>/gi,' ').replace(/<[^>]+>/g,' ')
    .replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&')
    .replace(/\s+/g,' ').trim();
}
export function shorten(text:string,limit=320):string {
  if(text.length<=limit)return text;
  const cut=text.slice(0,limit-1).replace(/\s+\S*$/,'');
  return cut+'…';
}
function validDate(y:string,m:string,d:string):boolean {
  const t=new Date(`${y}-${m}-${d}T00:00:00Z`);
  return !Number.isNaN(t.getTime())&&t.toISOString().slice(0,10)===`${y}-${m}-${d}`;
}
const slug=(text:string)=>text.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,80)||'entry';

/** Dated `##`/`###` sections of one document. Undated headings ("Unreleased")
 * are skipped, and so is their text. */
export function datedEntries(markdown:string,meta:{project:string;projectName:string;kind:FeedKind;site:string}):FeedEntry[] {
  const lines=markdown.split('\n');
  const heads:{line:number;level:number;text:string}[]=[];
  let fence=false;
  lines.forEach((line,index)=>{
    if(/^\s*(```|~~~)/.test(line)){fence=!fence;return;}
    const m=!fence&&HEADING.exec(line);
    if(m)heads.push({line:index,level:m[1].length,text:m[2]});
  });
  const {site,...info}=meta;
  const seen=new Map<string,number>();
  const entries:FeedEntry[]=[];
  heads.forEach((head,i)=>{
    const d=DATE.exec(head.text);
    if(!d||!validDate(d[1],d[2],d[3]))return;
    const next=heads.slice(i+1).find(h=>h.level<=head.level);
    const body=lines.slice(head.line+1,next?next.line:lines.length).join('\n');
    const date=d[0];
    const title=plainText(head.text).replace(DATE,'').replace(/\(\s*\)/g,'').replace(/^[\s—–:-]+|[\s—–:-]+$/g,'').trim()||(meta.kind==='journal'?'Development journal':'Changes');
    const base=`${meta.project}/${meta.kind}/${date}/${slug(title)}`;
    const count=(seen.get(base)??0)+1;seen.set(base,count);
    entries.push({...info,date,title,
      excerpt:shorten(plainText(body)),
      guid:`${site}/#${base}${count>1?'-'+count:''}`,
      link:`${site}/${gridDeepLinkHash({project:meta.project,bloom:'big',read:meta.kind})}`});
  });
  return entries;
}
/** Newest first; changelog entries yield to a journal entry of the same project and day. */
export function combineEntries(entries:readonly FeedEntry[],limit:number):FeedEntry[] {
  const journalDays=new Set(entries.filter(e=>e.kind==='journal').map(e=>e.project+'|'+e.date));
  return entries.filter(e=>e.kind==='journal'||!journalDays.has(e.project+'|'+e.date))
    .map((entry,index)=>({entry,index}))
    .sort((a,b)=>b.entry.date.localeCompare(a.entry.date)||a.index-b.index)
    .slice(0,limit).map(item=>item.entry);
}
const xml=(text:string)=>text.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'');
const rfc822=(date:string)=>new Date(date+'T12:00:00Z').toUTCString();
export function rssDocument(channel:{title:string;link:string;self:string;description:string},entries:readonly FeedEntry[],showProject=true):string {
  const items=entries.map(e=>`<item><title>${xml((showProject?e.projectName+': ':'')+e.title)}</title><link>${xml(e.link)}</link><guid isPermaLink="false">${xml(e.guid)}</guid><pubDate>${rfc822(e.date)}</pubDate><category>${e.kind==='journal'?'Development journal':'Changelog'}</category><description>${xml(e.excerpt)}</description></item>`).join('\n');
  const latest=entries[0]?`<lastBuildDate>${rfc822(entries[0].date)}</lastBuildDate>`:'';
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel><title>${xml(channel.title)}</title><link>${xml(channel.link)}</link><description>${xml(channel.description)}</description><language>en</language>${latest}<atom:link href="${xml(channel.self)}" rel="self" type="application/rss+xml"/>
${items}
</channel>
</rss>
`;
}
