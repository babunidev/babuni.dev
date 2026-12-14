/** Aggregate events only. No storage, identifiers, cookies, referrer or full URL. */
type Kind='page'|'project'|'section'|'reader'|'about';
const id=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export function countVisit(kind:Kind,project='',module=''):void {
  if(import.meta.env.PUBLIC_VISITOR_STATISTICS!=='true')return;
  if(location.protocol!=='https:'||location.hostname!=='www.babuni.dev')return;
  if((navigator as Navigator & {globalPrivacyControl?:boolean}).globalPrivacyControl===true||navigator.doNotTrack==='1')return;
  if(project&&!id.test(project)||module&&!id.test(module))return;
  // Credentials are omitted even if other features of the domain have cookies.
  void fetch('/_statistics/event',{
    method:'POST',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',keepalive:true,
    headers:{'Content-Type':'application/json'},body:JSON.stringify({kind,project,module})
  }).catch(()=>{}); // Analytics must never interrupt the portfolio.
}
export function countPage():void {
  const path=location.pathname;
  if(path==='/'){countVisit('page');return;}
  const match=/^\/projects\/([a-z0-9-]+)(?:\/([a-z0-9-]+))?\/$/.exec(path);
  if(!match)return;
  countVisit('page');
  if(match[2])countVisit('reader',match[1],match[2]);
  else countVisit('project',match[1]);
}
