const assert = require('node:assert/strict');
const { GROUPS, FAITHFULNESS_WEIGHTS, INVERTED, traits, derive } = require('./personality.js');
const approx = (a,b) => assert.ok(Math.abs(a-b)<1e-8, String(a)+' != '+String(b));
assert.equal(traits.length,30);
assert.equal(new Set(traits).size,30);
approx(Object.values(GROUPS).reduce((s,g)=>s+g.weight,.2),1);
for (const g of Object.values(GROUPS)) approx(Object.values(g.traits).reduce((s,w)=>s+w,0),1);
approx(Object.values(FAITHFULNESS_WEIGHTS).reduce((s,w)=>s+w,0),1);
const row = (value=50) => ({ personality_traits: Object.fromEntries(traits.map(t=>[t,INVERTED.includes(t)?101-value:value])), mlcr:value, harvey_lab_aa:value, lcr:value, acs:87 });
for (const v of [1,50,100]) {
  const d=derive(row(v)); approx(d.personality,v); approx(d.faithfulness,v);
  assert.equal(d.personality_group_coverage,9);
  assert.equal(d.personality_trait_coverage,30);
  assert.equal(d.acs,undefined);
}
const missing=row(); delete missing.personality_traits.truthful;
assert.equal(derive(missing).ps_transparency,null); assert.equal(derive(missing).personality,null);
assert.equal(derive({...row(),mlcr:null}).faithfulness,null);
assert.equal(derive({...row(),mlcr:null}).personality,null);
const zero={...row(),mlcr:0,harvey_lab_aa:0,lcr:0};
assert.equal(derive(zero).faithfulness,0); assert.equal(derive(zero).personality_geometric,0);
for (const t of traits) {
  const r=row(),before=derive(r).personality; r.personality_traits[t]+=INVERTED.includes(t)?-1:1;
  assert.ok(derive(r).personality>before,t);
}
const original={aa_personality_indexes:{expressiveness:99,slop:8}};
assert.equal(derive(original).aa_ps_expressiveness,99);
assert.equal(derive(original).ps_expressiveness,null);
assert.equal(derive(original).personality,null);
console.log('Personality tests passed');
