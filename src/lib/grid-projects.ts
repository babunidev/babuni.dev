import {demoProjects,type DemoProject} from './demo-projects.ts';
import {projectsByActivity,recentlyUpdatedProjectIds,type ActivityCache,type ActivityConnection} from './project-activity.ts';
import connections from '../content/project-repositories.json' with {type:'json'};
import activity from '../generated/project-activity.json' with {type:'json'};

/** Initial placement priority (Babuni, 2026-12-14): BABUNI.DEV keeps the centre, then the most
 * recently updated projects spiral outward. Order only decides where tiles start; shifts,
 * recycling and semantic project IDs are unchanged, and nothing waits for the network.
 */
export function orderProjectsForGrid(projects:readonly DemoProject[],links:Record<string,ActivityConnection>,cache:ActivityCache):DemoProject[]{
  const first=projects.find(p=>p.id==='babuni-dev');
  if(!first)throw new Error('BABUNI.DEV must remain first');
  return [first,...projectsByActivity(projects.filter(p=>p.id!==first.id),links,cache)];
}
export const gridProjects=orderProjectsForGrid(demoProjects,connections,activity);
export const recentlyUpdatedIds=recentlyUpdatedProjectIds(demoProjects,connections,activity);
