const assert=require('node:assert/strict');
const {WEIGHTS,FAITHFULNESS_WEIGHTS,traits,derive}=require('./personality.js');
const approx=(a,b)=>assert.ok(Math.abs(a-b)<1e-8, String(a)+' != '+String(b));
assert.equal(traits.length,30);
assert.equal(new Set(traits).size,30);
approx(Object.values(WEIGHTS).reduce((s,w)=>s+w,0),1);
approx(Object.values(FAITHFULNESS_WEIGHTS).reduce((s,w)=>s+w,0),1);
const row=(v=50)=>({aa_personality_indexes:Object.fromEntries(Object.keys(WEIGHTS).map(k=>[k,k==='slop'?101-v:v])),mlcr:v,harvey_lab_aa:v,lcr:v,acs:87});
for(const v of [1,50,100]){
  const d=derive(row(v));approx(d.personality,v);approx(d.faithfulness,v);approx(d.personality_faithfulness,v);
  assert.equal(d.personality_aa_coverage,8);approx(d.personality_balance,100);
  assert.equal(d.acs,undefined);
}
for(const k of Object.keys(WEIGHTS)){
  const r=row(),before=derive(r).personality;r.aa_personality_indexes[k]+=k==='slop'?-1:1;
  assert.ok(derive(r).personality>before,k);
  delete r.aa_personality_indexes[k];assert.equal(derive(r).personality,null);approx(derive(r).faithfulness,50);assert.equal(derive(r).personality_faithfulness,null);
}
const independent=derive({...row(),mlcr:null});approx(independent.personality,50);assert.equal(independent.faithfulness,null);assert.equal(independent.personality_faithfulness,null);
const zero=derive({...row(80),mlcr:0,harvey_lab_aa:0,lcr:0});approx(zero.faithfulness,0);approx(zero.personality_faithfulness,64);
const mixed=derive({...row(80),mlcr:50,harvey_lab_aa:50,lcr:50});approx(mixed.personality_faithfulness,74);
const raw=derive({personality_trait_elo:{truthful:1200},personality_traits:{truthful:79}});assert.equal(raw.pt_elo_truthful,1200);assert.equal(raw.pt_truthful,79);assert.equal(raw.personality,null);
assert.equal(derive({aa_personality_indexes:{slop:8}}).ps_anti_slop,93);
console.log('Personality tests passed');

assert.equal(require('./personality.js').version, '1.1.1');
