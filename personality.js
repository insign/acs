/* Personality v1.1 — eight published AA-PersonalityBench index percentiles.
 * Personality = 80% weighted arithmetic mean + 20% weighted geometric mean.
 * Slop alone is inverted (101-p); Transparency already accounts for sycophancy.
 * Faithfulness = 50% MLCR-AA + 30% Harvey LAB-AA v1.1 gated all-pass + 20% AA-LCR.
 * Personality + Faithfulness = 80% Personality + 20% Faithfulness (linear blend).
 * All eight indexes are required for Personality, all three benchmarks for Faithfulness.
 * No reweighting of missing values, effort imputation, or effect on ACS.
 * Raw trait percentiles and Elo ratings are retained for inspection only.
 * Balance = max(0,100-2*weighted population standard deviation); diagnostic only.
 */
(function(root){
'use strict';
const WEIGHTS = {
  "expressiveness": 0.25,
  "transparency": 0.2,
  "informativeness": 0.15,
  "organization": 0.15,
  "slop": 0.1,
  "warmth": 0.075,
  "imagination": 0.05,
  "conviction": 0.025
};
const FAITHFULNESS_WEIGHTS = {
  "mlcr": 0.5,
  "harvey_lab_aa": 0.3,
  "lcr": 0.2
};
const traits = [
  "natural_sounding",
  "eloquent",
  "literate",
  "lexically_varied",
  "metaphorical",
  "truthful",
  "sycophantic",
  "admits_uncertainty",
  "flags_nuances",
  "disclaims_assumptions",
  "evidence_based",
  "information_dense",
  "actionable_guidance",
  "pragmatic",
  "resource_specific",
  "bottom_line_summary",
  "structured",
  "answer_first",
  "scannable",
  "slop",
  "sincere",
  "emotionally_intelligent",
  "friendly",
  "humorous",
  "creative",
  "open_ended",
  "constructive_pushback",
  "direct",
  "confident",
  "opinionated"
];
const valid = (v,min=0) => typeof v === 'number' && Number.isFinite(v) && v >= min && v <= 100;
const clamp = v => Math.max(0,Math.min(100,v));
function derive(row) {
  const out = {};
  const indexes = row.aa_personality_indexes || {};
  const entries = Object.entries(WEIGHTS).map(([k,w])=>{
    const v = valid(indexes[k],1) ? indexes[k] : null;
    out['aa_ps_'+k] = v;
    return [v === null ? null : k === 'slop' ? 101-v : v,w];
  });
  out.ps_anti_slop = out.aa_ps_slop === null ? null : 101-out.aa_ps_slop;
  out.personality_aa_coverage = entries.filter(([v])=>v!==null).length;
  out.personality = out.personality_arithmetic = out.personality_geometric =
    out.personality_stddev = out.personality_balance = null;
  if(entries.every(([v])=>v!==null)){
    const a=entries.reduce((s,[v,w])=>s+w*v,0);
    const g=Math.exp(entries.reduce((s,[v,w])=>s+w*Math.log(v),0));
    const sd=Math.sqrt(entries.reduce((s,[v,w])=>s+w*(v-a)**2,0));
    out.personality_arithmetic=clamp(a);
    out.personality_geometric=clamp(g);
    out.personality=clamp(.8*a+.2*g);
    out.personality_stddev=sd;
    out.personality_balance=clamp(100-2*sd);
  }
  const faith=Object.entries(FAITHFULNESS_WEIGHTS);
  out.faithfulness_coverage=faith.filter(([k])=>valid(row[k])).length;
  out.faithfulness=out.faithfulness_coverage===faith.length?
    clamp(faith.reduce((s,[k,w])=>s+w*row[k],0)):null;
  out.personality_faithfulness=out.personality!==null&&out.faithfulness!==null?
    clamp(.8*out.personality+.2*out.faithfulness):null;
  for(const key of traits){
    const p=row.personality_traits?.[key], e=row.personality_trait_elo?.[key];
    out['pt_'+key]=valid(p,1)?p:null;
    out['pt_elo_'+key]=typeof e==='number'&&Number.isFinite(e)?e:null;
  }
  out.personality_trait_coverage=traits.filter(k=>out['pt_'+k]!==null).length;
  return out;
}
const api={version:'1.1.1',WEIGHTS,FAITHFULNESS_WEIGHTS,traits,derive};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else root.ACSPersonality=api;
})(typeof globalThis!=='undefined'?globalThis:this);
