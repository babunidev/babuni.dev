import sharp from 'sharp';
import {fileURLToPath} from 'node:url';
import type {DemoProject} from '../demo-projects.ts';
import {projectTileColors} from '../project-tile-colors.ts';

/** 1200×630 preview cards for shared links (Babuni, 2026-12-14): the project's
 * engraved stone tile with its portal artwork, and the project and module
 * name beside it. Built from the site's own artwork at build time. */
const W=1200,H=630,TILE=470,TX=70,TY=(H-TILE)/2;
const PORTAL=TILE*0.56,PX=TX+(TILE-PORTAL)/2,PY=TY+TILE*0.14;
const esc=(text:string)=>text.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const SERIF="'Noto Serif', Georgia, 'DejaVu Serif', serif";
const SANS="'Noto Sans', 'DejaVu Sans', system-ui, sans-serif";

/** hsl(268 30% 79%) → #rrggbb, so every SVG renderer understands it. */
export function hslToHex(value:string|undefined,fallback='#d8cfbf'):string {
  const m=/hsl\(\s*([\d.]+)\s+([\d.]+)%\s+([\d.]+)%\s*\)/.exec(value??'');
  if(!m)return fallback;
  const h=Number(m[1])/360,s=Number(m[2])/100,l=Number(m[3])/100;
  const q=l<.5?l*(1+s):l+s-l*s,p=2*l-q;
  const channel=(t:number)=>{t=(t+1)%1;const v=t<1/6?p+(q-p)*6*t:t<.5?q:t<2/3?p+(q-p)*(2/3-t)*6:p;return Math.round(v*255).toString(16).padStart(2,'0');};
  return '#'+channel(h+1/3)+channel(h)+channel(h-1/3);
}
/** Greedy line breaking by an average glyph width; at most `lines` lines. */
export function wrap(text:string,maxChars:number,lines:number):string[] {
  const words=text.trim().split(/\s+/).filter(Boolean),out:string[]=[];
  let line='';
  for(const word of words){
    if(!line){line=word;continue;}
    if((line+' '+word).length<=maxChars){line+=' '+word;continue;}
    out.push(line);line=word;
    if(out.length===lines)break;
  }
  if(out.length<lines&&line)out.push(line);
  const used=out.join(' ').split(/\s+/).length;
  if(used<words.length&&out.length){let last=out[out.length-1];while(last.length>maxChars-1)last=last.replace(/\s*\S+$/,'');out[out.length-1]=last.replace(/[,.;:]$/,'')+'…';}
  return out;
}
function svg(project:DemoProject,heading:string,subheading:string|null,summary:string):string {
  const ground=hslToHex(projectTileColors[project.id]);
  const name=project.name.length>22?project.name.slice(0,21)+'…':project.name;
  const titleLines=wrap(heading,20,2),summaryLines=wrap(summary,46,3);
  const tx=TX+TILE+70;
  let y=subheading?250:215;
  const text:string[]=[`<text x="${tx}" y="120" font-family="${SANS}" font-size="22" letter-spacing="6" fill="#b9a98f">BABUNI.DEV</text>`];
  if(subheading){text.push(`<text x="${tx}" y="172" font-family="${SANS}" font-size="28" fill="#d8c7a8">${esc(subheading)}</text>`);}
  for(const line of titleLines){text.push(`<text x="${tx}" y="${y}" font-family="${SERIF}" font-size="50" fill="#f1e2c8">${esc(line)}</text>`);y+=60;}
  y+=18;
  for(const line of summaryLines){text.push(`<text x="${tx}" y="${y}" font-family="${SANS}" font-size="25" fill="#cbbda6">${esc(line)}</text>`);y+=36;}
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
  <radialGradient id="bg" cx="35%" cy="40%" r="80%"><stop offset="0" stop-color="#2a2830"/><stop offset="1" stop-color="#121316"/></radialGradient>
  <linearGradient id="stone" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".22"/><stop offset="1" stop-color="#000000" stop-opacity=".16"/></linearGradient>
</defs>
<rect width="${W}" height="${H}" fill="url(#bg)"/>
<rect x="${TX+6}" y="${TY+14}" width="${TILE}" height="${TILE}" rx="8" fill="#000" opacity=".45"/>
<rect x="${TX}" y="${TY}" width="${TILE}" height="${TILE}" rx="8" fill="${ground}"/>
<rect x="${TX}" y="${TY}" width="${TILE}" height="${TILE}" rx="8" fill="url(#stone)"/>
<rect x="${TX+14}" y="${TY+14}" width="${TILE-28}" height="${TILE-28}" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="2"/>
<rect x="${TX+17}" y="${TY+17}" width="${TILE-34}" height="${TILE-34}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1"/>
${[[TX+TILE/2,TY+38],[TX+38,PY+PORTAL/2],[TX+TILE-38,PY+PORTAL/2]].map(([x,y])=>`<rect x="${x-6}" y="${y-6}" width="12" height="12" transform="rotate(45 ${x} ${y})" fill="none" stroke="#000" stroke-opacity=".4" stroke-width="2"/>`).join('')}
<circle cx="${PX+PORTAL/2}" cy="${PY+PORTAL/2}" r="${PORTAL/2+16}" fill="#6d6862"/>
<circle cx="${PX+PORTAL/2}" cy="${PY+PORTAL/2}" r="${PORTAL/2+16}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="3"/>
<circle cx="${PX+PORTAL/2}" cy="${PY+PORTAL/2}" r="${PORTAL/2}" fill="#15161a"/>
<text x="${TX+TILE/2}" y="${TY+TILE-44}" text-anchor="middle" font-family="${SERIF}" font-size="${name.length>16?30:36}" letter-spacing="2" fill="#000" fill-opacity=".62">${esc(name)}</text>
${text.join('\n')}
</svg>`;
}
const circle=(size:number)=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><circle cx="${size/2}" cy="${size/2}" r="${size/2}"/></svg>`);
/** JPEG bytes for a project's card (or, unused for now, one module's). */
export async function sharePreview(project:DemoProject,module?:{title:string;summary:string}):Promise<Buffer> {
  const base=sharp(Buffer.from(svg(project,module?module.title:project.name,module?project.name:null,module?module.summary:project.shortSummary??'')));
  const layers:sharp.OverlayOptions[]=[];
  if(project.portalArtwork){
    const size=Math.round(PORTAL);
    const file=fileURLToPath(new URL('../../../public'+project.portalArtwork,import.meta.url));
    const art=await sharp(file).resize(size,size,{fit:'cover'}).composite([{input:circle(size),blend:'dest-in'}]).png().toBuffer();
    layers.push({input:art,left:Math.round(PX),top:Math.round(PY)});
  }
  return base.composite(layers).jpeg({quality:84,mozjpeg:true,chromaSubsampling:'4:4:4'}).toBuffer();
}
