import {publicProjects} from './public-projects';
import {plainText,shorten} from '../feeds';
import {projectPath,modulePath} from '../site';
import {gridDeepLinkHash} from '../grid-deep-link';
/** Every shareable step: a project tile, a big-bloom card, a reader. */
export const shareProjects=publicProjects;
export const shareModules=publicProjects.flatMap(project=>project.modules.map(module=>({project,module})));
export const moduleSummary=(module:{preview:string;intro?:string})=>shorten(plainText(module.preview||module.intro||''),200);
export const sharePaths={
  tile:(project:string)=>`/s/${project}/`,
  card:(project:string,module:string)=>`/s/${project}/${module}/`,
  reader:(project:string,module:string)=>`/s/${project}/${module}/read/`,
  // One preview per project (2026-12-14): module and reader links reuse it and
  // carry their own title and summary in the preview text. Keeps each release small.
  tileImage:(project:string)=>`/s/${project}/preview.jpg`,
  moduleImage:(project:string,_module:string)=>`/s/${project}/preview.jpg`,
};
export const shareTargets={
  tile:(project:string)=>({hash:gridDeepLinkHash({project}),canonical:projectPath(project)}),
  card:(project:string,module:string)=>({hash:gridDeepLinkHash({project,bloom:'big',card:module}),canonical:modulePath(project,module)}),
  reader:(project:string,module:string)=>({hash:gridDeepLinkHash({project,bloom:'big',read:module}),canonical:modulePath(project,module)}),
};
