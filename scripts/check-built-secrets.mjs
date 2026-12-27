import {createReadStream} from 'node:fs';
import {readdir} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

// Only server-side credential variables; public client configuration is not
// classified as a secret merely because its name contains "token".
const SECRET_ENV=[
  'GITHUB_TOKEN','GH_TOKEN','GITHUB_PAT','NPM_TOKEN','NODE_AUTH_TOKEN',
  'CONTACT_SMTP_PASSWORD','SMTP_PASSWORD','BABUNI_DEPLOY_SSH_KEY','DEPLOY_SSH_KEY',
  'DATABASE_URL','DATABASE_PASSWORD','SESSION_SECRET','API_SECRET'
];

export function secretNeedles(env){
  const values=new Set();
  for(const name of SECRET_ENV){
    const value=env[name];
    // Very short values would match ordinary text; the history scanner is a
    // separate layer. Never print the values, matching paths or snippets.
    if(typeof value!=='string'||value.trim().length<8)continue;
    values.add(value);
    values.add(JSON.stringify(value).slice(1,-1));
    try{values.add(encodeURIComponent(value));}catch{}
  }
  return [...values].map(value=>Buffer.from(value,'utf8'));
}

async function* regularFiles(directory){
  for(const entry of await readdir(directory,{withFileTypes:true})){
    const path=join(directory,entry.name);
    if(entry.isDirectory())yield* regularFiles(path);
    else if(entry.isFile())yield path;
    // Publishing does not follow arbitrary symlinks during this scan.
  }
}

export async function containsBuiltSecret(directory,needles){
  if(!needles.length)return false;
  const overlap=Math.max(...needles.map(needle=>needle.length))-1;
  for await(const file of regularFiles(directory)){
    let tail=Buffer.alloc(0);
    for await(const chunk of createReadStream(file)){
      const bytes=tail.length?Buffer.concat([tail,chunk]):chunk;
      if(needles.some(needle=>bytes.includes(needle)))return true;
      tail=overlap?bytes.subarray(Math.max(0,bytes.length-overlap)):Buffer.alloc(0);
    }
  }
  return false;
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  try{
    const needles=secretNeedles(process.env);
    if(!needles.length){
      console.log('Build credential check: no configured credential values to compare.');
    }else if(await containsBuiltSecret(resolve(process.argv[2]??'dist'),needles)){
      console.error('Build credential check failed: a configured secret may be present in public output. Investigate privately.');
      process.exitCode=1;
    }else{
      console.log('Build credential check passed.');
    }
  }catch{
    console.error('Build credential check could not complete.');
    process.exitCode=1;
  }
}
