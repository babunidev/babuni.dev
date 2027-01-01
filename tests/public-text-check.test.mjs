import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {credentialKinds,assertPublicSnapshots,scanPublicText} from '../scripts/check-public-text.mjs';

// Every value is invented and assembled at run time, so no credential-shaped
// text stands in this file and repository scanners have nothing to report.
const filler=(length,alphabet='aB3dE5gH7jK9')=>alphabet.repeat(Math.ceil(length/alphabet.length)).slice(0,length);
const upper=length=>filler(length,'QWERTY234567');
const invented=['Korv','42','Lampa','7'].join('');
const keyBlock=['-----BEGIN','OPENSSH PRIVATE','KEY-----'].join(' ')+'\n'+filler(70)+'\n'+filler(70);
const script=fileURLToPath(new URL('../scripts/check-public-text.mjs',import.meta.url));

test('recognises private keys and known token formats',()=>{
  const samples={
    'private key':keyBlock,
    'GitHub token':'gh'+'p_'+filler(36),
    'GitLab token':'glp'+'at-'+filler(20),
    'npm token':'np'+'m_'+filler(36),
    'AWS key':'AK'+'IA'+upper(16),
    'Google key':'AI'+'za'+filler(35),
    'AI service key':'sk-'+'ant-'+filler(40),
    'payment key':'sk'+'_live_'+filler(24),
    'mail service key':'S'+'G.'+filler(22)+'.'+filler(43),
    'chat token':'xo'+'xb-'+filler(24),
    'signed token':['ey'+'J'+filler(20),'ey'+'J'+filler(20),filler(30)].join('.'),
  };
  for(const [kind,value] of Object.entries(samples))assert.ok(credentialKinds('Fictional note: '+value+' end').includes(kind),kind);
});

test('recognises password assignments in prose, code, JSON and HTML, and logins in addresses',()=>{
  const word='pass'+'word';
  for(const text of [
    `${word}: ${invented}`,`**${word}:** \`${invented}\``,`SMTP_${word.toUpperCase()}=${invented}`,
    JSON.stringify({body:JSON.stringify({[word]:invented})}),`<code>${word}=&quot;${invented}&quot;</code>`,
  ])assert.deepEqual(credentialKinds(text),['password or key assignment']);
  assert.deepEqual(credentialKinds('postgres'+'ql://fixture:'+invented+'@db.invalid/app'),['address with a password']);
});

test('detects a key block stored with escaped line breaks',()=>{
  assert.deepEqual(credentialKinds(JSON.stringify({body:keyBlock})),['private key']);
});

test('ordinary documentation, placeholders and code do not match',()=>{
  const word='pass'+'word';
  for(const text of [
    `The ${word}: required, at least 12 characters.`,`${word}=changeme123`,`${word}: <your-${word}-1>`,
    `${word}: process.env.DB_PASS1`,`SMTP_${word.toUpperCase()}=\${SMTP_PASS_1}`,`{${word}:form.field1.value}`,
    'token: string','secret: Uint8Array','api_key = config.keys.v2main','Files start with -----BEGIN '+'PRIVATE KEY-----, never commit them.',
    'postgres'+'ql://user:'+word+'@localhost/app','https://www.babuni.dev:443/@name','Tokens begin with gh'+'p_ or github'+'_pat_.',
    'commit '+'0123456789abcdef'.repeat(2)+'01234567',
  ])assert.deepEqual(credentialKinds(text),[],text);
});

test('an import with a match stops without repeating the text; public logs get no location',()=>{
  const snapshots={a:{repository:'babunidev/ExampleFixture',documents:[{path:'README.md',body:'pass'+'word: '+invented}]}};
  for(const publicLog of [true,false])assert.throws(()=>assertPublicSnapshots(snapshots,{publicLog}),error=>
    !error.message.includes(invented)&&error.message.includes('README.md')===!publicLog);
  assert.doesNotThrow(()=>assertPublicSnapshots({a:{repository:'babunidev/ExampleFixture',documents:[{path:'README.md',body:'Fixture'}]}}));
});

test('the command scans nested text, skips media and never prints the match',()=>{
  const root=mkdtempSync(join(tmpdir(),'babuni-public-text-'));
  const run=(args,env={})=>{const r=spawnSync(process.execPath,[script,...args],{encoding:'utf8',env:{PATH:process.env.PATH,...env}});return {status:r.status,text:r.stdout+r.stderr};};
  try{
    mkdirSync(join(root,'deep'));
    writeFileSync(join(root,'index.html'),'Fictional page');
    writeFileSync(join(root,'image.webp'),'pass'+'word: '+invented);
    assert.equal(run([root]).status,0);
    writeFileSync(join(root,'deep/NOTE.md'),'pass'+'word: '+invented);
    assert.equal(scanPublicText([root]).findings.length,1);
    for(const [result,located] of [[run([root]),false],[run(['--locate',root],{CI:'true'}),false],[run(['--locate',root]),true]]){
      assert.equal(result.status,1);
      assert.ok(!result.text.includes(invented));
      assert.equal(result.text.includes('NOTE.md'),located);
    }
    assert.equal(run([]).status,1);
    assert.equal(run([join(root,'missing')]).status,1);
  }finally{rmSync(root,{recursive:true,force:true});}
});
