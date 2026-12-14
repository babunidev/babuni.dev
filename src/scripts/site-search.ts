import {demoProjects} from '../lib/demo-projects';
import {prepareShard,search,type PreparedShard,type SearchHit,type SearchShard} from '../lib/site-search';
import type {GridView} from '../lib/grid-history';

/** Header search across everything the projects publish (roadmap item 2).
 * The index loads only when the panel first opens, one project at a time, and
 * results grow as projects arrive. Queries stay in the browser. */
export function installSiteSearch(open:(view:GridView)=>void):void {
  const toggle=document.querySelector<HTMLButtonElement>('#search-toggle');
  const panel=document.querySelector<HTMLElement>('#search-panel');
  const input=document.querySelector<HTMLInputElement>('#site-search');
  const status=document.querySelector<HTMLElement>('#search-status');
  const list=document.querySelector<HTMLElement>('#search-results');
  if(!toggle||!panel||!input||!status||!list)return;
  const shards:PreparedShard[]=[];
  let loading:Promise<void>|null=null,loaded=0,failed=0,timer:ReturnType<typeof setTimeout>|null=null;
  const total=demoProjects.length;
  function load():Promise<void> {
    if(loading)return loading;
    const queue=[...demoProjects];
    const worker=async()=>{
      for(let project=queue.shift();project;project=queue.shift()){
        try{
          const response=await fetch(`/search-index/${project.id}.json`);
          if(!response.ok)throw new Error(String(response.status));
          shards.push(prepareShard(await response.json() as SearchShard,project.name));
        }catch{failed++;}
        loaded++;schedule();
      }
    };
    loading=Promise.all(Array.from({length:6},worker)).then(()=>{});
    return loading;
  }
  function schedule(){if(timer!==null)clearTimeout(timer);timer=setTimeout(()=>{timer=null;render();},120);}
  function hitLabel(hit:SearchHit):string {return [hit.projectName,hit.moduleTitle,hit.docTitle].filter(Boolean).join(' · ');}
  function render():void {
    const query=input!.value.trim();
    list!.replaceChildren();
    const hits=search(shards,query);
    const pending=loaded<total?` Searching ${loaded} of ${total} projects…`:'';
    status!.textContent=!query?(loaded<total&&loading?`Loading the index… ${loaded} of ${total} projects.`:'Search all project pages, journals and documents.')
      :hits.length?`${hits.length} ${hits.length===1?'result':'results'}.${pending}`:`No results.${pending}`;
    if(failed&&loaded===total)status!.textContent+=` ${failed} project${failed===1?'':'s'} could not be searched.`;
    for(const hit of hits){
      const button=document.createElement('button');button.type='button';button.className='search-hit';
      const artwork=demoProjects.find(p=>p.id===hit.project)?.portalArtwork;
      const portal=document.createElement('span');portal.className='search-hit-portal';portal.setAttribute('aria-hidden','true');
      if(artwork){const img=document.createElement('img');img.src=artwork;img.alt='';img.loading='lazy';img.width=36;img.height=36;portal.append(img);}
      const body=document.createElement('span');body.className='search-hit-body';
      const where=document.createElement('strong');where.textContent=hitLabel(hit);
      body.append(where);
      if(hit.heading){const heading=document.createElement('span');heading.className='search-hit-heading';heading.textContent=hit.heading;body.append(heading);}
      const text=document.createElement('span');text.className='search-hit-text';
      let at=0;
      for(const [start,end] of hit.marks){
        text.append(hit.excerpt.slice(at,start));
        const mark=document.createElement('mark');mark.textContent=hit.excerpt.slice(start,end);text.append(mark);at=end;
      }
      text.append(hit.excerpt.slice(at));body.append(text);
      button.append(portal,body);
      button.addEventListener('click',()=>{close();open({depth:'reader',project:hit.project,module:hit.module,doc:hit.doc});});
      list!.append(button);
    }
  }
  function show(query?:string){
    if(query!==undefined)input!.value=query;
    panel!.hidden=false;toggle!.setAttribute('aria-expanded','true');
    input!.focus();input!.select();render();
    load().then(render);
  }
  function close(){panel!.hidden=true;toggle!.setAttribute('aria-expanded','false');}
  toggle.addEventListener('click',()=>{if(panel.hidden)show();else close();});
  input.addEventListener('input',schedule);
  input.addEventListener('keydown',event=>{
    if(event.key==='ArrowDown'){event.preventDefault();list.querySelector<HTMLButtonElement>('button')?.focus();}
    if(event.key==='Enter'){event.preventDefault();list.querySelector<HTMLButtonElement>('button')?.click();}
  });
  list.addEventListener('keydown',event=>{
    const buttons=[...list.querySelectorAll<HTMLButtonElement>('button')];
    const index=buttons.indexOf(document.activeElement as HTMLButtonElement);
    if(event.key==='ArrowDown'&&index>=0){event.preventDefault();buttons[Math.min(index+1,buttons.length-1)]?.focus();}
    if(event.key==='ArrowUp'&&index>=0){event.preventDefault();(index===0?input:buttons[index-1])?.focus();}
  });
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!panel.hidden){event.preventDefault();event.stopImmediatePropagation();close();toggle.focus();}
  },true);
  document.addEventListener('pointerdown',event=>{if(event.target instanceof Node&&!panel.contains(event.target)&&!toggle.contains(event.target))close();});
  // The missing page sends its search here as ?q=…; take it out of the address.
  const params=new URLSearchParams(location.search);
  const q=params.get('q');
  if(q!==null){
    params.delete('q');
    try{history.replaceState(history.state,'',location.pathname+(params.size?'?'+params:'')+location.hash);}catch{}
    show(q.slice(0,200));
  }
}
