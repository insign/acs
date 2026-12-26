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
