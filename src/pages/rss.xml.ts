import {projectFeedEntries,feedPath} from '../lib/server/project-feeds';
import {combineEntries,rssDocument} from '../lib/feeds';
import {SITE_URL} from '../lib/site';
/** The whole workshop: newest journal and changelog entries of every project. */
export function GET(){
  const entries=combineEntries([...projectFeedEntries.values()].flat(),60);
  const body=rssDocument({title:'Babuni.dev — development journals and changes',link:SITE_URL+'/',self:SITE_URL+feedPath(),
    description:'New entries from the development journals and changelogs of all Babuni.dev projects.'},entries);
  return new Response(body,{headers:{'Content-Type':'application/rss+xml; charset=utf-8'}});
}
