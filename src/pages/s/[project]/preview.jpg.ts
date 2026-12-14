import type {APIContext} from 'astro';
import {shareProjects} from '../../../lib/server/share-pages';
import {sharePreview} from '../../../lib/server/share-preview';
export function getStaticPaths(){return shareProjects.map(project=>({params:{project:project.id},props:{project}}));}
export async function GET({props}:APIContext<{project:(typeof shareProjects)[number]}>){
  return new Response(new Uint8Array(await sharePreview(props.project)),{headers:{'Content-Type':'image/jpeg'}});
}
