import {gridDeepLinkHash,parseGridDeepLink} from './grid-deep-link.ts';

/** Browser Back/Forward through the living grid (Babuni, 2026-12-14).
 * One history entry per settled step: grid → small bloom → big bloom → reader.
 * Panning, shifts, hover and redraws never create entries. Closing something
 * inside the site steps back through the entries it created, so Back never
 * reopens what the visitor just closed. Entries replayed from a shared link
 * replace the arrival entry: one Back from a shared link returns to the page
 * the visitor came from.
 */
export type GridView=
  |{depth:'grid'}
  |{depth:'small';project:string}
  |{depth:'big';project:string;module:string|null}
  |{depth:'reader';project:string;module:string;doc:string|null}
  |{depth:'about'};
export interface HistoryLike {
  readonly state:unknown;
  pushState(data:unknown,unused:string,url?:string):void;
  replaceState(data:unknown,unused:string,url?:string):void;
  go(delta:number):void;
}
interface Entry {index:number;trail:GridView[]}
const KEY='babuniGrid';
const DEPTH={grid:0,small:1,big:2,reader:3,about:3} as const;

export function sameView(a:GridView,b:GridView):boolean {
  if(a.depth!==b.depth)return false;
  if(a.depth==='grid'||a.depth==='about')return true;
  const other=b as typeof a;
  if(a.project!==other.project)return false;
  if(a.depth==='big'){const m=(other as typeof a).module;return a.module===null||m===null||a.module===m;}
  if(a.depth==='reader'){const o=other as typeof a;return a.module===o.module&&a.doc===o.doc;}
  return true;
}
/** The address bar shows the shareable hash of the current step. */
export function viewUrl(view:GridView,path:string):string {
  if(view.depth==='grid')return path;
  if(view.depth==='about')return path+'#about';
  if(view.depth==='small')return path+gridDeepLinkHash({project:view.project});
  if(view.depth==='big')return path+gridDeepLinkHash({project:view.project,bloom:'big',card:view.module});
  return path+gridDeepLinkHash({project:view.project,bloom:'big',read:view.module,doc:view.doc});
}
export function viewFromHash(hash:string):GridView {
  if(hash==='#about')return {depth:'about'};
  const link=parseGridDeepLink(hash);
  if(!link)return {depth:'grid'};
  if(link.read)return {depth:'reader',project:link.project,module:link.read,doc:link.doc};
  return link.bloom==='big'?{depth:'big',project:link.project,module:link.card??null}:{depth:'small',project:link.project};
}
export function entryOf(state:unknown):Entry|null {
  const entry=(state as Record<string,unknown>|null)?.[KEY] as Entry|undefined;
  return entry&&Number.isInteger(entry.index)&&entry.index>=0&&Array.isArray(entry.trail)&&entry.trail.length===entry.index+1?entry:null;
}

export class GridHistory {
  private index=0;
  private trail:GridView[]=[];
  /** Steps of a replay (shared link, refresh, Back/Forward) replace the entry. */
  private replayTarget:GridView|null=null;
  private replayTimer:ReturnType<typeof setTimeout>|null=null;
  /** A history.go() is under way; its popstate is ours, not the visitor's. */
  private traversing=false;
  private deferred:GridView|null=null;
  private readonly history:HistoryLike;
  private readonly path:()=>string;
  private readonly replayLimitMs:number;
  constructor(history:HistoryLike,path:()=>string,initial:GridView,replayLimitMs=15000){
    this.history=history;this.path=path;this.replayLimitMs=replayLimitMs;
    const existing=entryOf(history.state);
    if(existing){this.index=existing.index;this.trail=existing.trail.slice();}
    else this.trail=[initial];
    this.write('replace',this.trail[this.index]??initial,this.index);
    if(initial.depth!=='grid')this.beginReplay(initial);
  }
  current():GridView {return this.trail[this.index];}
  replaying():boolean {return this.replayTarget!==null;}
  beginReplay(target:GridView):void {
    this.replayTarget=target;
    if(this.replayTimer!==null)clearTimeout(this.replayTimer);
    this.replayTimer=setTimeout(()=>this.endReplay(),this.replayLimitMs);
  }
  endReplay():void {
    this.replayTarget=null;
    if(this.replayTimer!==null){clearTimeout(this.replayTimer);this.replayTimer=null;}
  }
  /** The grid settled at `view` after the visitor's own action or a replay. */
  report(view:GridView):void {
    if(this.traversing){this.deferred=view;return;}
    if(this.replayTarget){
      const done=sameView(view,this.replayTarget);
      this.write('replace',view,this.index);
      if(done)this.endReplay();
      return;
    }
    if(sameView(view,this.current())){this.write('replace',view,this.index);return;}
    // Closing inside the site: return to the entry that already shows it.
    for(let i=this.index-1;i>=0;i--){
      if(sameView(view,this.trail[i])){
        this.traversing=true;this.history.go(i-this.index);return;
      }
    }
    // Closing to a step this visit never had (arrived by link): swap in place.
    const now=this.current();
    const sameProject=view.depth==='grid'||('project' in view&&'project' in now&&view.project===now.project);
    if(sameProject&&DEPTH[view.depth]<DEPTH[now.depth]){this.write('replace',view,this.index);return;}
    this.write('push',view,this.index+1);
  }
  /** A visitor-typed hash created a new entry without our state. */
  adoptNewEntry(view:GridView):void {
    this.write('replace',view,this.index+1);
    this.beginReplay(view);
  }
  /** popstate: returns the view the grid must now show, or null when this
   * traversal was the site's own (closing inside the site). */
  popped(state:unknown,hash:string):GridView|null {
    const entry=entryOf(state);
    const own=this.traversing;
    this.traversing=false;
    if(entry){this.index=entry.index;this.trail=entry.trail.slice();}
    else this.write('replace',viewFromHash(hash),this.index);
    if(own){
      const next=this.deferred;this.deferred=null;
      if(next)this.report(next);
      return null;
    }
    const target=this.current();
    this.beginReplay(target);
    return target;
  }
  private write(mode:'push'|'replace',view:GridView,index:number):void {
    const trail=[...this.trail.slice(0,index),view];
    this.index=index;this.trail=trail;
    const data={...(typeof this.history.state==='object'&&mode==='replace'?this.history.state as object:{}),[KEY]:{index,trail}};
    try{
      if(mode==='push')this.history.pushState(data,'',viewUrl(view,this.path()));
      else this.history.replaceState(data,'',viewUrl(view,this.path()));
    }catch{}
  }
}
