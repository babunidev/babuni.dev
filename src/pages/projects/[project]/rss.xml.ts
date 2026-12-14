import type {APIContext} from 'astro';
import {publicProjects} from '../../../lib/server/public-projects';
import {projectFeedEntries,feedPath,hasProjectFeed} from '../../../lib/server/project-feeds';
import {combineEntries,rssDocument} from '../../../lib/feeds';
import {SITE_URL} from '../../../lib/site';
import {gridDeepLinkHash} from '../../../lib/grid-deep-link';
export function getStaticPaths(){
  return publicProjects.filter(project=>hasProjectFeed(project.id)).map(project=>({params:{project:project.id},props:{name:project.name}}));
}
/** One project: its journal and changelog entries. */
export function GET({params,props}:APIContext<{name:string}>){
  const id=params.project!;
  const entries=combineEntries(projectFeedEntries.get(id)??[],40);
  const body=rssDocument({title:`${props.name} — Babuni.dev`,link:SITE_URL+'/'+gridDeepLinkHash({project:id}),self:SITE_URL+feedPath(id),
    description:`New development journal and changelog entries for ${props.name}.`},entries,false);
  return new Response(body,{headers:{'Content-Type':'application/rss+xml; charset=utf-8'}});
}
