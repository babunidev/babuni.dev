/** Fails when imported or generated public text contains something that looks like a real credential.
 * check-built-secrets.mjs compares against known configured values; this check knows only formats, so
 * it also covers credentials that were written into another repository's documents.
 *
 * Usage: node scripts/check-public-text.mjs [--locate] <file-or-folder ...>
 * It never prints matched text. `--locate` names the file and the kind of match, for private use on
 * your own computer; it is ignored in CI, whose logs are public.
 */
import {readFileSync,readdirSync,statSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const BINARY=/\.(?:webp|png|jpe?g|gif|avif|ico|mp4|webm|mp3|ogg|woff2?|ttf|otf|zip|gz|pdf|wasm)$/i;

const FORMATS=[
  // The header alone is ordinary documentation; key material must follow it.
  ['private key',/-----BEGIN (?:[A-Z]+ )*PRIVATE KEY(?: BLOCK)?-----\s*(?:[A-Za-z-]+: [^\n]*\n\s*)*[A-Za-z0-9+/=\s]{40,}/],
  ['GitHub token',/\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{60,})/],
  ['GitLab token',/\bglpat-[A-Za-z0-9_-]{20,}/],
  ['npm token',/\bnpm_[A-Za-z0-9]{36}\b/],
  ['AWS key',/\b(?:AKIA|ASIA)[A-Z2-7]{16}\b/],
  ['Google key',/\bAIza[A-Za-z0-9_-]{35}/],
  ['AI service key',/\bsk-(?:ant-|proj-)[A-Za-z0-9_-]{32,}|\bsk-[A-Za-z0-9]{40,}|\bhf_[A-Za-z0-9]{34}\b/],
  ['payment key',/\b[sr]k_live_[A-Za-z0-9]{20,}/],
  ['mail service key',/\bSG\.[A-Za-z0-9_-]{22}\.[A-Za-z0-9_-]{43}/],
  ['chat token',/\bxox[abeprs]-[A-Za-z0-9-]{20,}|hooks\.slack\.com\/services\/T[A-Z0-9]+\/B[A-Z0-9]+\/[A-Za-z0-9]{20,}|discord(?:app)?\.com\/api\/webhooks\/\d{17,}\/[A-Za-z0-9_-]{60,}|\b\d{8,10}:AA[A-Za-z0-9_-]{33}\b/],
  ['signed token',/\beyJ[A-Za-z0-9_-]{15,}\.eyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{20,}/],
];
const ASSIGNMENT=/(?:password|passwort|kennwort|passwd|pwd|passphrase|secret|secret[_-]?key|api[_-]?key|access[_-]?key|(?:access|auth|bearer|refresh|api)[_-]?token)(?:["'`*]|\s){0,4}[:=]((?:["'`*]|\s){0,4})([^\s"'`,;<>()|]{8,})/gi;
const URL_LOGIN=/\b[a-z][a-z0-9+.-]{1,20}:\/\/([^\s:@/"'`<>]*):([^\s@/"'`<>]{6,})@[A-Za-z0-9[]/gi;
const PLACEHOLDER=/example|sample|placeholder|change[_-]?me|replace|your|dummy|fictional|redacted|password|passwort|passwd|secret|token|postgres|x{4}|\*{3}|\.{3}|…|[$%{}[\]]|process\.env|import\.meta|^env\./i;

/** Generated JSON and HTML escape the characters that surround a value. */
function plain(text){
  return text.replace(/\\[nrt]/g,'\n').replace(/\\(["'`/\\])/g,'$1')
    .replace(/&quot;|&#34;|&#x22;/gi,'"').replace(/&#39;|&#x27;|&apos;/gi,"'").replace(/&amp;|&#38;|&#x26;/gi,'&');
}
/** Words, paths, code expressions and placeholders are not values; a real one mixes character kinds. */
function realLooking(value,quoted){
  if(PLACEHOLDER.test(value)||/^(.)\1+$/.test(value))return false;
  if(!quoted&&/^[\w$]+(?:[.?]+[\w$]+)+[.!?]*$/.test(value))return false;
  // Type, hash and encoding names such as Uint8Array or sha256Digest.
  if(!quoted&&/^(?:u?int|float|big(?:u?int)|sha|md|base|utf|argon)-?\d/i.test(value))return false;
  if(/^(?:https?:)?\.{0,2}\//i.test(value))return false;
  return /\d/.test(value)&&/[a-z]/i.test(value)&&new Set(value).size>=6;
}
/** Kinds of credential found in a text; never the text itself. */
export function credentialKinds(text){
  const body=plain(text),kinds=new Set();
  for(const [kind,pattern] of FORMATS)if(pattern.test(body))kinds.add(kind);
  for(const [,before,value] of body.matchAll(ASSIGNMENT))if(realLooking(value,/["'`]/.test(before)))kinds.add('password or key assignment');
  for(const [,user,value] of body.matchAll(URL_LOGIN))if(value!==user&&!PLACEHOLDER.test(value))kinds.add('address with a password');
  return [...kinds];
}
/** Called before imported documents are stored, so a match never reaches a commit. */
export function assertPublicSnapshots(snapshots,{publicLog=!!process.env.CI}={}){
  const found=Object.values(snapshots).flatMap(snapshot=>snapshot.documents
    .filter(doc=>credentialKinds(doc.body).length).map(doc=>snapshot.repository+'/'+doc.path));
  if(found.length)throw new Error('Import stopped, nothing written: a document may contain a credential. Investigate privately.'
    +(publicLog?'':'\n'+found.join('\n')));
}
function* textFiles(path){
  if(statSync(path).isFile()){if(!BINARY.test(path))yield path;return;}
  for(const entry of readdirSync(path,{withFileTypes:true})){
    const child=join(path,entry.name);
    if(entry.isDirectory())yield* textFiles(child);
    else if(entry.isFile()&&!BINARY.test(entry.name))yield child;
  }
}
export function scanPublicText(paths){
  let files=0;const findings=[];
  for(const path of paths)for(const file of textFiles(path)){
    files++;
    const kinds=credentialKinds(readFileSync(file,'utf8'));
    if(kinds.length)findings.push({file,kinds});
  }
  return {files,findings};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  try{
    const args=process.argv.slice(2),locate=args.includes('--locate')&&!process.env.CI;
    const paths=args.filter(arg=>!arg.startsWith('--'));
    if(!paths.length)throw new Error('no paths');
    const {files,findings}=scanPublicText(paths);
    if(!files)throw new Error('no files');
    if(findings.length){
      console.error('Public text check failed: text that looks like a credential is present. Investigate privately.');
      if(locate)for(const {file,kinds} of findings)console.error(file+': '+kinds.join(', '));
      process.exitCode=1;
    }else console.log('Public text check passed ('+files+' files).');
  }catch{
    console.error('Public text check could not complete.');
    process.exitCode=1;
  }
}
