/* Personality v1.0 (15/12/2026) — independent of ACS.
 * Inputs: published AA-PersonalityBench trait percentiles, NOT Elo or AA index
 * percentiles. Weighted arithmetic means per group; invert Slop/Sycophantic
 * exactly once (101-p). We preserve official indexes separately.
 * Faithfulness is a proxy, not a pure factuality benchmark:
 * 50% MLCR-AA expert+compound pass, 30% Harvey LAB-AA v1.1 hallucination-gated
 * all-pass, 20% AA-LCR v1.1. All are percentages on the original 0–100 scale.
 * PS = 0.8*weighted arithmetic mean + 0.2*weighted geometric mean, over nine
 * groups. Missing inputs => null, never redistribute or copy between efforts.
 * A genuine zero sets geometric mean to zero. Weighted population SD and
 * Balance=100-2*SD are independent diagnostics, not an extra penalty.
 * Internal weights preserve the agreed proportions after the last adjustments.
 */
(function (root) {
'use strict';
const GROUPS = {
  "expressiveness": {
    "weight": 0.2,
    "traits": {
      "natural_sounding": 0.35,
      "eloquent": 0.3,
      "literate": 0.19444444444444445,
      "lexically_varied": 0.11666666666666667,
      "metaphorical": 0.03888888888888889
    }
  },
  "transparency": {
    "weight": 0.16,
    "traits": {
      "truthful": 0.4,
      "sycophantic": 0.23076923076923078,
      "admits_uncertainty": 0.18461538461538463,
      "flags_nuances": 0.09230769230769231,
      "disclaims_assumptions": 0.09230769230769231
    }
  },
  "informativeness": {
    "weight": 0.12,
    "traits": {
      "evidence_based": 0.3,
      "information_dense": 0.25,
      "actionable_guidance": 0.2,
      "pragmatic": 0.15,
      "resource_specific": 0.1
    }
  },
  "organization": {
    "weight": 0.12,
    "traits": {
      "bottom_line_summary": 0.35,
      "structured": 0.2676470588235294,
      "answer_first": 0.22941176470588234,
      "scannable": 0.15294117647058825
    }
  },
  "anti_slop": {
    "weight": 0.08,
    "traits": {
      "slop": 1
    }
  },
  "warmth": {
    "weight": 0.06,
    "traits": {
      "sincere": 0.4,
      "emotionally_intelligent": 0.36923076923076925,
      "friendly": 0.18461538461538463,
      "humorous": 0.046153846153846156
    }
  },
  "imagination": {
    "weight": 0.04,
    "traits": {
      "creative": 0.7,
      "open_ended": 0.3
    }
  },
  "conviction": {
    "weight": 0.02,
    "traits": {
      "constructive_pushback": 0.4,
      "direct": 0.35,
      "confident": 0.15,
      "opinionated": 0.1
    }
  }
};
const FAITHFULNESS_WEIGHTS = {
  "mlcr": 0.5,
  "harvey_lab_aa": 0.3,
  "lcr": 0.2
};
const INVERTED = ["sycophantic","slop"];
function derivePersonality(row,groups,fw,inverted){
  const valid=(v,min=0)=>typeof v==="number"&&Number.isFinite(v)&&v>=min&&v<=100;
  const traits=row.personality_traits||{};
  const out={};
  const all=Object.entries(groups).flatMap(([,g])=>Object.keys(g.traits));
  const validTraits=all.filter(k=>valid(traits[k],1));
  out.personality_trait_coverage=validTraits.length;
  for(const key of all)out["pt_"+key]=valid(traits[key],1)?traits[key]:null;
  for(const [name,g] of Object.entries(groups)){
    const entries=Object.entries(g.traits);
    out["ps_"+name]=entries.every(([k])=>valid(traits[k],1))?entries.reduce((s,[k,w])=>s+w*(inverted.includes(k)?101-traits[k]:traits[k]),0):null;
    const official=row.aa_personality_indexes?.[name==="anti_slop"?"slop":name];
    out["aa_ps_"+(name==="anti_slop"?"slop":name)]=valid(official,1)?official:null;
  }
  const faith=Object.entries(fw);
  out.faithfulness_coverage=faith.filter(([k])=>valid(row[k])).length;
  out.faithfulness=out.faithfulness_coverage===faith.length?faith.reduce((s,[k,w])=>s+w*row[k],0):null;
  const components=[...Object.entries(groups).map(([k,g])=>[out["ps_"+k],g.weight]),[out.faithfulness,.20]];
  // All group inputs were already validated; tolerate floating-point roundoff at 100.
  const complete=components.every(([v])=>typeof v==="number"&&Number.isFinite(v)&&v>=0&&v<=100+1e-9);
  out.personality_group_coverage=components.filter(([v])=>typeof v==="number"&&Number.isFinite(v)&&v>=0&&v<=100+1e-9).length;
  out.personality=out.personality_arithmetic=out.personality_geometric=out.personality_stddev=out.personality_balance=null;
  if(complete){
    const a=components.reduce((s,[v,w])=>s+w*v,0);
    const g=components.some(([v])=>v===0)?0:Math.exp(components.reduce((s,[v,w])=>s+w*Math.log(v),0));
    const sd=Math.sqrt(components.reduce((s,[v,w])=>s+w*(v-a)**2,0));
    out.personality_arithmetic=Math.min(100,a);out.personality_geometric=Math.min(100,g);out.personality=Math.min(100,.8*a+.2*g);
    out.personality_stddev=sd;out.personality_balance=Math.max(0,100-2*sd);
  }
  // Separate provisional metrics: official aggregate percentiles, not our 30-trait score.
  // No missing-index reweighting. Communication-only intentionally excludes Faithfulness.
  const aa = Object.entries(groups).map(([name,g])=>{
    const v=out["aa_ps_"+(name==="anti_slop"?"slop":name)];
    return [v==null?null:name==="anti_slop"?101-v:v,g.weight];
  });
  const blend=(items,total)=>{
    if(!items.every(([v])=>valid(v)))return null;
    const a=items.reduce((s,[v,w])=>s+w*v/total,0);
    const geo=items.some(([v])=>v===0)?0:Math.exp(items.reduce((s,[v,w])=>s+w/total*Math.log(v),0));
    return Math.min(100,.8*a+.2*geo);
  };
  out.personality_aa_coverage=aa.filter(([v])=>valid(v)).length;
  out.personality_aa_communication=blend(aa,.8);
  out.personality_aa_provisional=blend([...aa,[out.faithfulness,.2]],1);
  // Raw Elo is not a percentile. Keep it available for inspection, never substitute it.
  for(const key of all){
    const v=row.personality_trait_elo?.[key];
    out["pt_elo_"+key]=typeof v==="number"&&Number.isFinite(v)?v:null;
  }
  return out;
}
const derive = row => derivePersonality(row,GROUPS,FAITHFULNESS_WEIGHTS,INVERTED);
const traits = Object.values(GROUPS).flatMap(g=>Object.keys(g.traits));
const api = { GROUPS, FAITHFULNESS_WEIGHTS, INVERTED, traits, derive };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else root.ACSPersonality = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
