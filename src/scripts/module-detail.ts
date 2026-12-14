import {installReaderScroll} from './reader-scroll';
import {shrinkReader} from './reader-transition';
import {attachReaderHeader} from './site-navigation';
import {appendModuleQr} from './module-qr.ts';
import {videosForModule,type ProjectModule} from '../lib/project-modules';
import {renderVideo,stopPlayers} from './module-preview';
import {renderSignup} from './module-signup';
import {projectModuleLoader} from '../lib/project-module-loader';
import {renderDocument} from './document-reader';
import {createDocumentBody} from './document-body';
import {installReaderDismissal} from './reader-dismissal';
import {renderShareButton} from './module-share';
import {placeContactForm} from './contact-form';
import {renderProjectIcon} from './project-icon';
/** How the reader's share button links back to what is open. `doc` is the
 * folder document on screen, or null for the module itself. */
export interface ReaderShare {url:(doc:string|null)=>string;title:string;announce:(message:string)=>void}
/** The project's icon in the top-left corner; clicking it returns to the big bloom. */
export interface ReaderIcon {src:string;label:string}
export interface ReaderOptions {share?:ReaderShare;doc?:string|null;icon?:ReaderIcon;
  /** RSS feed of this project, shown on journal and changelog readers. */
  feed?:{url:string;label:string}}
const FEED_ICON='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 11a8 8 0 0 1 8 8M5 5a14 14 0 0 1 14 14"/><circle cx="6" cy="18" r="1.4" fill="currentColor"/></svg>';
/** Detail is modal; big bloom itself belongs to the living grid. */
export function createModuleDetails(onChange:(open:boolean,title?:string)=>void){
  let detail:HTMLDialogElement|null=null;
  let disposeScroll:(()=>void)|null=null;
  let cancelClosing:(()=>void)|null=null;
  let closing=false;
  let dismissReader:(()=>void)|null=null;
  let restoreHeader:(()=>void)|null=null;
  let documentRequest:AbortController|null=null;
  function closeDetail(){disposeScroll?.();disposeScroll=null;cancelClosing?.();cancelClosing=null;closing=false;dismissReader=null;if(!detail)return;documentRequest?.abort();documentRequest=null;stopPlayers(detail);restoreHeader?.();restoreHeader=null;detail.close();detail.remove();detail=null;onChange(false);}
  function openDetail(module:ProjectModule,trigger:HTMLButtonElement,options:ReaderOptions={}){
    closeDetail();
    onChange(true,module.title);
    const view=document.createElement('dialog');view.className='module-detail';view.setAttribute('aria-label',module.title+' detail');detail=view;
    const title=document.createElement('h1');title.textContent=module.title;title.tabIndex=-1;
    const content=document.createElement('article');content.className='module-detail-content';
    if(module.id==='about')content.classList.add('about-content');
    if(module.type==='text'){
      if(module.bodyUrl){
        const request=new AbortController();
        documentRequest=request;
        const body=createDocumentBody(module.bodyUrl,{
          signal:request.signal,isCurrent:()=>detail===view,sourceUrl:module.source
        });
        content.append(body.element);
        void body.load();
      }else content.append(renderDocument(module.body??'',module.source));
      if(module.id==='about')placeContactForm(content);
    }
    if(module.type==='gallery')for(const item of module.images??[]){
      const figure=document.createElement('figure'),image=document.createElement('img'),caption=document.createElement('figcaption');
      image.src=item.src;image.alt=item.alt;image.loading='lazy';caption.textContent=item.caption??'';
      const fullscreen=document.createElement('button');fullscreen.type='button';fullscreen.className='bloom-action';fullscreen.textContent='View image fullscreen';
      if(!image.requestFullscreen){fullscreen.disabled=true;fullscreen.textContent='Fullscreen unavailable in this browser';}
      fullscreen.addEventListener('click',()=>{image.requestFullscreen?.().catch(()=>{fullscreen.textContent='Fullscreen unavailable in this browser';});});
      figure.append(image,caption,fullscreen);content.append(figure);
    }
    if(module.type==='video')for(const video of videosForModule(module))content.append(renderVideo(video));
    if(module.type==='resources')for(const item of module.links??[]){const link=document.createElement('a');link.href=item.href;link.textContent=item.label;link.className='bloom-action';if(module.id==='play'&&item.href==='https://www.babuni.dev/Morkahja/')link.classList.add('morkahja-play-action');link.target='_blank';link.rel='noopener noreferrer';content.append(link);}
    if(module.type==='resources')appendModuleQr(content,module);
    if(module.type==='resources'&&module.id==='play'&&module.links?.some(item=>item.href==='https://www.babuni.dev/Morkahja/')){
      const vote=document.createElement('a');
      vote.href='https://browsergames.cc/vote/253?code=bg-WGo3rtGy';
      vote.title='Browsergame Links';vote.textContent='Vote4Us';
      vote.style.cssText='display:inline-block;padding:4px 12px;background:#000;color:#08D97D;border:1px solid #08D97D;font-family:monospace;font-size:12px;text-decoration:none';
      vote.rel='nofollow noopener noreferrer';vote.target='_blank';
      const row=document.createElement('div');row.style.cssText='margin-top:16px;text-align:center';
      const secondVote=document.createElement('a');
      secondVote.href='https://browsermmorpg.com/vote.php?id=2067';
      secondVote.title='Vote on BrowserMMORPG';secondVote.textContent='Vote on BrowserMMORPG';
      secondVote.style.cssText='display:inline-block;padding:6px 12px;background:#6D28D9;color:#fff;border:1px solid #6D28D9;border-radius:6px;font-family:system-ui,sans-serif;font-size:12px;font-weight:600;text-decoration:none;margin-left:8px;margin-top:4px';
      secondVote.rel='nofollow noopener noreferrer';secondVote.target='_blank';
      row.append(vote,document.createComment(' bg-WGo3rtGy '),secondVote);content.append(row);
      const follow=projectModuleLoader.get('morkahja-rpg')?.find(item=>item.id==='follow'&&item.type==='signup');
      const signup=follow&&renderSignup(follow);
      if(signup){
        const heading=document.createElement('h2');heading.textContent=follow.title;
        const intro=document.createElement('p');intro.textContent=follow.preview;
        content.append(heading,intro,signup);
      }
    }
    if(module.type==='signup'){
      const intro=document.createElement('p');intro.textContent=module.preview;content.append(intro);
      const signup=renderSignup(module);if(signup)content.append(signup);
    }
    if(module.source&&module.type!=='document-list'){const source=document.createElement('a');source.href=module.source;source.textContent='View source';source.target='_blank';source.rel='noopener noreferrer';content.append(source);}
    if(module.credit){const credit=document.createElement('p');credit.className='module-credit';credit.textContent=module.credit;content.append(credit);}
    function backToBloom(){
      if(closing)return;closing=true;
      documentRequest?.abort();stopPlayers(view);
      cancelClosing=shrinkReader(panel,matchMedia('(prefers-reduced-motion: reduce)').matches,()=>{
        if(detail!==view)return;
        closeDetail();trigger.focus({preventScroll:true});
      });
    }
    dismissReader=backToBloom;
    const panel=document.createElement('div');panel.className='module-detail-panel';const scroller=document.createElement('div');scroller.className='reader-scroll-content';scroller.append(title,content);panel.append(scroller);
    // The document on screen inside a folder reader; null shows the module itself.
    let currentDoc:string|null=null;
    if(options.icon){
      panel.classList.add('has-icon');
      panel.append(renderProjectIcon(options.icon.src,options.icon.label,backToBloom,{focusable:true}));
    }
    const share=options.share;
    if(share){
      panel.classList.add('has-share');
      panel.append(renderShareButton(()=>({url:share.url(currentDoc),title:currentDoc?share.title+' · '+title.textContent:share.title}),share.title,share.announce,{focusable:true}));
    }
    if(options.feed){
      const feed=document.createElement('a');feed.className='bloom-action bloom-feed';feed.href=options.feed.url;
      feed.innerHTML=FEED_ICON;feed.setAttribute('aria-label',options.feed.label);feed.title=options.feed.label;
      panel.classList.add('has-feed');panel.append(feed);
    }
    installReaderDismissal(view,backToBloom,panel);
    view.append(panel);document.body.append(view);restoreHeader=attachReaderHeader(view);view.showModal();disposeScroll=installReaderScroll(panel,scroller,content);
    if(module.type==='document-list'){
      const anchorLink=(label:string,href:string):HTMLAnchorElement=>{
        const link=document.createElement('a');link.textContent=label;link.href=href;
        link.className='bloom-action';link.target='_blank';link.rel='noopener noreferrer';return link;
      };
      const showIndex=():void=>{
        documentRequest?.abort();documentRequest=null;currentDoc=null;
        title.textContent=module.title;
        const intro=document.createElement('p');intro.textContent=module.preview;
        const list=document.createElement('ul');list.className='module-document-list';
        if(module.documents?.some(item=>item.image))list.classList.add('has-images');
        for(const item of module.documents??[]){
          const li=document.createElement('li'),button=document.createElement('button');
          button.type='button';button.className='bloom-action';button.textContent=item.title;
          button.addEventListener('click',()=>showDocument(item));
          if(item.image){
            // Paired image sits centered above its document; small icons keep their size,
            // large images scale down to the reader width.
            const image=document.createElement('img');image.className='document-entry-image';
            image.src=item.image;image.alt='';image.loading='lazy';image.decoding='async';
            image.addEventListener('click',()=>showDocument(item));li.append(image);
          }
          li.append(button);list.append(li);
        }
        const children:HTMLElement[]=[intro];
        if(list.children.length)children.push(list);
        else{const empty=document.createElement('p');empty.textContent='No Markdown documents in this folder yet.';children.push(empty);}
        for(const link of module.links??[])children.push(anchorLink(link.label,link.href));
        if(module.source)children.push(anchorLink('Browse source folder',module.source));
        content.replaceChildren(...children);scroller.scrollTop=0;
      };
      const showDocument=(item:NonNullable<typeof module.documents>[number]):void=>{
        documentRequest?.abort();
        const controller=new AbortController();documentRequest=controller;
        title.textContent=item.title;currentDoc=item.path;
        const back=document.createElement('button');back.type='button';
        back.className='bloom-action';back.textContent='Back to '+module.title;
        back.addEventListener('click',()=>{showIndex();(content.querySelector('button')??title).focus({preventScroll:true});});
        const body=createDocumentBody(item.bodyUrl,{
          signal:controller.signal,isCurrent:()=>detail===view&&documentRequest===controller,
          sourceUrl:item.source
        });
        content.replaceChildren(back,body.element,anchorLink('View original Markdown',item.source));
        scroller.scrollTop=0;void body.load();
      };
      showIndex();
      const linked=options.doc?module.documents?.find(item=>item.path===options.doc):undefined;
      if(linked)showDocument(linked);
    }
    title.focus({preventScroll:true});
  }
  return {open:openDetail,close:()=>dismissReader?.(),isOpen:()=>detail!==null};
}
