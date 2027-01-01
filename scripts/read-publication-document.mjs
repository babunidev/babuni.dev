import {lstatSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
import {privateDocumentPath} from '../src/lib/repository-content.ts';

// Source paths come from the explicit publication allowlist. Refuse linked
// files/directories and special files rather than reading unrelated local data.
export function readPublicationDocument(folder,path){
  const parts=path.split('/');
  if(!parts.length||parts.some(part=>!part||part==='.'||part==='..'||part.includes('\\')))throw new Error('Invalid publication document path');
  // docs/private/ holds git-ignored operating notes; it is never a publication source.
  if(privateDocumentPath(path))throw new Error('Private documents are never a publication source');
  let file=folder;
  for(let i=0;i<parts.length;i++){
    file=join(file,parts[i]);
    let stat;
    try{stat=lstatSync(file);}catch(error){
      if(error.code==='ENOENT')return undefined;
      throw new Error('Cannot inspect publication document');
    }
    const last=i===parts.length-1;
    if(stat.isSymbolicLink()||(last?!stat.isFile():!stat.isDirectory()))throw new Error('Publication source must be a regular file in a real directory');
    if(last&&stat.size>2*1024*1024)throw new Error('Publication document exceeds size limit');
  }
  return readFileSync(file,'utf8');
}
