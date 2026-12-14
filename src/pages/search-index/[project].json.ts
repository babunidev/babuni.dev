import type {APIContext} from 'astro';
import {publicProjects} from '../../lib/server/public-projects';
import {projectSearchShard} from '../../lib/server/search-index';
export function getStaticPaths(){return publicProjects.map(project=>({params:{project:project.id}}));}
/** One project's search shard, fetched only when a visitor searches. */
export function GET({params}:APIContext){
  return new Response(JSON.stringify(projectSearchShard(params.project!)),{headers:{'Content-Type':'application/json; charset=utf-8'}});
}
