import {publicProjects,moduleBody} from './public-projects';
import {datedEntries,type FeedEntry,type FeedKind} from '../feeds';
import {SITE_URL} from '../site';
const KINDS:readonly FeedKind[]=['journal','changes'];
/** Dated entries of every published journal and changelog, per project. */
export const projectFeedEntries:ReadonlyMap<string,FeedEntry[]>=new Map(publicProjects.map(project=>[project.id,
  project.modules.filter(module=>(KINDS as readonly string[]).includes(module.id)).flatMap(module=>
    datedEntries(moduleBody(module),{project:project.id,projectName:project.name,kind:module.id as FeedKind,site:SITE_URL}))
]));
export const feedPath=(project?:string)=>project?`/projects/${project}/rss.xml`:'/rss.xml';
export const hasProjectFeed=(project:string)=>(projectFeedEntries.get(project)?.length??0)>0;
