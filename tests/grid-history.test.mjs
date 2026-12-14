import test from 'node:test';
import assert from 'node:assert/strict';
import {GridHistory,viewFromHash,viewUrl,sameView} from '../src/lib/grid-history.ts';

/** A minimal browser history: entries, a position, and async-free go(). */
class FakeHistory {
  constructor(){this.entries=[{state:null,url:'/'}];this.at=0;this.pops=[];}
  get state(){return this.entries[this.at].state;}
  get url(){return this.entries[this.at].url;}
  pushState(state,_,url){this.entries=this.entries.slice(0,this.at+1);this.entries.push({state,url});this.at++;}
  replaceState(state,_,url){this.entries[this.at]={state,url};}
  go(delta){this.at+=delta;this.pops.push(this.state);}
  /** The visitor presses Back/Forward. */
  press(delta){this.at+=delta;return this.state;}
}
const grid={depth:'grid'},small={depth:'small',project:'morkahja-rpg'};
const big={depth:'big',project:'morkahja-rpg',module:'overview'};
const reader={depth:'reader',project:'morkahja-rpg',module:'changes',doc:null};
const setup=(initial=grid)=>{const h=new FakeHistory();return {h,g:new GridHistory(h,()=>'/',initial,50)};};

test('each settled step adds one entry; Back and Forward walk them in order',()=>{
  const {h,g}=setup();
  g.report(small);g.report(big);g.report(reader);
  assert.equal(h.entries.length,4);
  assert.equal(h.url,'/#project=morkahja-rpg&bloom=big&read=changes');
  assert.deepEqual(g.popped(h.press(-1),''),big);
  g.report(big);
  assert.deepEqual(g.popped(h.press(-1),''),small);
  g.report(small);
  assert.deepEqual(g.popped(h.press(-1),''),grid);
  g.report(grid);
  assert.equal(h.at,0);assert.equal(h.entries.length,4,'Forward entries are kept');
  assert.deepEqual(g.popped(h.press(1),''),small);
  g.report(small);
  assert.equal(h.entries.length,4,'replaying Forward adds nothing');
});

test('closing inside the site steps back instead of adding entries',()=>{
  const {h,g}=setup();
  g.report(small);g.report(big);g.report(reader);
  g.report(big);                       // reader closed with its own button
  assert.equal(h.at,2);
  assert.equal(g.popped(h.state,''),null,'own traversal is not replayed');
  g.report(small);assert.equal(g.popped(h.state,''),null);
  g.report({depth:'grid'});
  assert.equal(h.at,0);assert.equal(g.popped(h.state,''),null);
  assert.equal(h.url,'/');
});

test('reports during a traversal wait for it, then continue',()=>{
  const {h,g}=setup();
  const other={depth:'small',project:'eldgrim'};
  g.report(small);g.report(big);g.report(reader);
  g.report(big);                       // reader closes while switching project
  g.report(other);                     // arrives before popstate
  assert.equal(h.at,2);
  g.popped(h.state,'');
  assert.equal(h.at,3);assert.deepEqual(h.state.babuniGrid.trail.at(-1),other);
});

test('a shared link replaces its arrival entry: one Back leaves the site',()=>{
  const {h,g}=setup(reader);
  assert.ok(g.replaying());
  g.report(small);g.report(big);g.report(reader);
  assert.equal(h.entries.length,1);assert.ok(!g.replaying());
  g.report(big);                       // closing the reader: nothing to step back to
  assert.equal(h.entries.length,1);assert.equal(h.url,'/#project=morkahja-rpg&bloom=big&card=overview');
  g.report(small);
  assert.equal(h.entries.length,1,'closing further also stays in place');
  g.report(big);
  assert.equal(h.entries.length,2,'opening again adds a normal entry');
});

test('a replay that cannot reach its target ends after the limit',async()=>{
  const {h,g}=setup({depth:'reader',project:'x',module:'missing',doc:null});
  g.report({depth:'big',project:'x',module:'a'});
  await new Promise(r=>setTimeout(r,80));
  assert.ok(!g.replaying());
  g.report({depth:'small',project:'eldgrim'});
  assert.equal(h.entries.length,2,'the visitor\'s next step is a normal entry');
});

test('refresh keeps the trail stored in the entry',()=>{
  const {h,g}=setup();
  g.report(small);g.report(big);
  const again=new GridHistory(h,()=>'/',viewFromHash('#project=morkahja-rpg&bloom=big'),50);
  again.endReplay();
  again.report(small);
  assert.equal(h.at,1,'closing after a refresh still steps back');
});

test('URLs and hashes round-trip, including the big bloom\'s leading card',()=>{
  for(const view of [grid,small,reader,{depth:'about'},{...reader,doc:'lore/HEARTH.md'}])
    assert.ok(sameView(viewFromHash(viewUrl(view,'').replace(/^[^#]*/,'')),view),JSON.stringify(view));
  assert.ok(sameView(viewFromHash('#project=morkahja-rpg&bloom=big'),big));
  assert.equal(viewUrl(big,'/'),'/#project=morkahja-rpg&bloom=big&card=overview');
  assert.ok(sameView(viewFromHash('#project=morkahja-rpg&bloom=big&card=overview'),big));
  assert.ok(!sameView(viewFromHash('#project=morkahja-rpg&bloom=big&card=other'),big));
  assert.ok(!sameView(big,{...big,module:'other'}));
});
