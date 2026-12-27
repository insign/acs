'use strict';
const assert = require('node:assert/strict');
const data = require('./acs-data.json');
const {derive,traits} = require('./personality.js');
const {recalculate} = require('./acs-score.js');
const rows = data.records;
const names = new Map();
const ids = new Set();
function close(a,b,where) {
  assert.ok(Number.isFinite(a) && Number.isFinite(b) && Math.abs(a-b)<1e-5,where);
}
for (const r of rows) {
  const id = r.model+' · '+r.effort;
  assert(!ids.has(id),id);
  ids.add(id);
  if (names.has(r.model)) assert.equal(r.frontier,names.get(r.model),id);
  names.set(r.model,r.frontier);
  assert.equal(r.tb,r.tb_41??r.tb_40,id);
  if (r.tb!=null) assert.equal(r.tb_version,r.tb_41==null?'4.0':'4.1',id);
  if (r.accuracy!=null && r.anti!=null)
    close(r.r,(2*r.accuracy+100-(100-r.accuracy)*(100-r.anti)/100)/3,id);
  if (r.elo!=null) close(r.gdp,100/(1+10**((1600-r.elo)/400)),id);
  if (r.tokens_input_per_task!=null) {
    close(r.tokens,r.tokens_input_per_task+r.tokens_output_per_task,id);
    close(r.tokens_output_per_task,r.tokens_answer_per_task+r.tokens_reasoning_per_task,id);
  }
  if (r.cacheable_input_share!=null)
    close(r.cacheable_input_share,r.tokens_cacheable_input_per_task/r.tokens_input_per_task,id);
  for (const [key,value] of Object.entries(derive(r)))
    assert.equal(r[key],value,id+' · '+key);
}
const count=f=>rows.filter(f).length;
const c=data.personality.coverage;
assert.equal(c.configurations,rows.length);
assert.equal(c.models,names.size);
assert.equal(c.personality_complete,count(r=>r.personality!=null));
assert.equal(c.personality_trait_elo_complete,count(r=>traits.every(t=>Number.isFinite(r['pt_elo_'+t]))));
assert.equal(c.personality_traits_complete,count(r=>r.personality_trait_coverage===traits.length));
assert.equal(c.aa_personality_index_values,rows.reduce((n,r)=>n+r.personality_aa_coverage,0));
for(const k of ['mlcr','lcr','harvey_lab_aa','faithfulness','personality_faithfulness'])
  assert.equal(c[k],count(r=>r[k]!=null),k);
const full=count(r=>r.missing_metrics.length===0);
const acs=count(r=>r.acs!=null);
assert.deepEqual(data.score_policy.coverage,{
  total:rows.length,briefcase:count(r=>r.briefcase!=null),mlcr:c.mlcr,acs,full,redistributed:acs-full
});
assert.deepEqual(recalculate(structuredClone(data)),data);
console.log('Dados e cálculos verificados em '+rows.length+' configurações.');
