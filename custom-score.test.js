'use strict';
const assert = require('node:assert/strict');
const {rank, validate} = require('./custom-score.js');
const {traits, derive} = require('./personality.js');
const data = require('./acs-data.json');

const idx = {mode:'indexes', weights:{slop:-2, warmth:1, imagination:0}};
const rows = [
  {model:'A', aa_ps_slop:1, aa_ps_warmth:70, personality:20},
  {model:'B', aa_ps_slop:100, aa_ps_warmth:1, personality:80},
  {model:'C', aa_ps_slop:1, aa_ps_warmth:null, personality:100},
  {model:'D', aa_ps_slop:1, aa_ps_warmth:100, personality:null}
].map(Object.freeze);
assert.deepEqual(rank(rows,idx).map(x=>[x.row.model,x.score,x.position,x.change,x.missing]),[
  ['D',100,1,null,[]], ['A',90,2,1,[]], ['B',1,3,-1,[]], ['C',null,null,null,['warmth']]
]);
assert.deepEqual(rank(rows,{mode:'indexes',weights:{slop:0}}),[]);
assert.deepEqual(validate(idx,traits),idx);
for (const bad of [null, {mode:'bad',weights:{}}, {mode:'traits',weights:{fake:1}},
  {mode:'coding',weights:{fc:-1}}, {mode:'coding',weights:{tb:101}},
  ...['1',3,NaN,Infinity,1.5,null].map(slop=>({mode:'indexes',weights:{slop}}))]) {
  assert.equal(validate(bad,traits),null);
}
const elo = {mode:'traits',weights:{slop:-1,truthful:1}};
const tied = [1,1,4].map((v,i)=>({model:String(i),pt_elo_slop:v,pt_elo_truthful:7}));
assert.deepEqual(rank(tied,elo).map(x=>[x.score,x.position]),[[75.25,1],[75.25,1],[1,3]]);
assert.equal(rank(tied.slice(0,1),elo)[0].score,null);

const snapshot = data.records.map(r=>Object.freeze({...r,...derive(r)}));
for (const p of data.custom_score.presets) {
  assert.ok(validate(p,traits),p.name);
  const scored = rank(snapshot,p).filter(x=>x.position);
  assert.ok(scored.length && scored.every(x=>x.score>=0 && x.score<=100),p.name);
  console.log(p.name,scored.length);
}
const weights = Object.fromEntries(Object.entries(data.score_weights).map(([k,v])=>[k,Math.round(v*100)]));
const comparable = rank(snapshot,{mode:'coding',weights}).filter(x=>x.position && Number.isFinite(x.official));
assert.ok(comparable.length);
for (const x of comparable) assert.ok(Math.abs(x.score-x.official)<1e-8,x.row.model);
console.log('ACS verificado em',comparable.length,'configurações completas.');

// Chart transforms never change the official measurements or recompute against a filter.
const {dimensions,compare}=require('./custom-score.js');
const elos=dimensions(tied,'traits',['slop','truthful']);
const short=[{row:tied[0]},{row:tied[2]}];
assert.deepEqual(compare(elos,short,{}).map(x=>x.values),[[75.25,1],[50.5,50.5]]);
assert.deepEqual(compare(elos,short,{slop:1})[0].values,[25.75,100]);
assert.deepEqual(compare(elos,short.slice(0,1),{slop:-2})[0].values,[75.25]);
const indexCharts=compare(dimensions(rows,'indexes'),rows.map(row=>({row})),{warmth:-1});
assert.deepEqual(indexCharts.find(d=>d.key==='warmth').values,[31,100,null,1]);
assert.deepEqual(indexCharts.find(d=>d.key==='slop').values,[100,1,100,100]);
const single = {pt_elo_sycophantic:2};
assert.deepEqual(compare(dimensions([single],'traits',['sycophantic']),[{row:single}],{})[0].values,[null]);
const pair = [single,{pt_elo_sycophantic:1}];
assert.deepEqual(compare(dimensions(pair,'traits',['sycophantic']),pair.map(row=>({row})),{})[0].values,[1,100]);
assert.deepEqual(compare(dimensions([],'coding'),[{row:{fc:0}}],{})[0].values,[0]);

// The glossary must cover the same keys as the scorer and the public table.
const {catalog,source,metricLabels} = require('./criteria.js');
const {keys} = require('./custom-score.js');
for (const mode of ['coding','indexes','traits']) {
  assert.deepEqual(Object.keys(catalog[mode]).sort(),[...keys(mode,traits)].sort());
  for (const [key,{name,description,high,low}] of Object.entries(catalog[mode])) {
    assert.ok(name.trim() && description.trim(),key);
    if (mode==='coding') continue;
    assert.ok(high?.trim() && low?.trim() && high !== low,key);
    assert.ok(source(mode,key).startsWith('https://artificialanalysis.ai/evaluations/aa-personalitybench/'+mode+'/'));
    for (const prefix of mode==='traits' ? ['pt_','pt_elo_'] : ['aa_ps_']) {
      assert.ok(metricLabels[prefix+key].startsWith(name+' ('),prefix+key);
    }
  }
}
assert.equal(catalog.indexes.slop.name,catalog.traits.slop.name);
