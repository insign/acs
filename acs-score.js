'use strict';
// ACS v1.9: dados do repositório, sem imputação.
function recalculate(data){
  const weights=data.score_weights,rows=data.records;
  const valid=x=>typeof x==="number"&&Number.isFinite(x);
  const bounded=x=>valid(x)&&x>=0&&x<=100;
  const ratio=(x,y)=>valid(x)&&valid(y)&&y>0?x/y:null;
  const order=["Sem raciocínio","Minimal","Low","Medium","High","XHigh","Max"];
  for(const r of rows){
    r.briefcase=valid(r.briefcase_elo)?Math.max(0,Math.min(100,(r.briefcase_elo-500)/20)):null;
    const missing=Object.keys(weights).filter(k=>!bounded(r[k]));
    r.missing_metrics=missing;
    const requiredMissing=missing.some(k=>k!=="mlcr");
    const present=Object.keys(weights).filter(k=>!missing.includes(k));
    const coverage=present.reduce((s,k)=>s+weights[k],0);
    r.acs_coverage=Math.round(100*coverage);
    r.acs=requiredMissing?null:present.reduce((s,k)=>s+r[k]*weights[k],0)/coverage;
    r.effective_score_weights=requiredMissing?null:Object.fromEntries(present.map(k=>[k,weights[k]/coverage]));
    const a=ratio(r.acs,r.tokens),f=ratio(r.fc,r.tokens);
    r.acs_per_million_tokens=a===null?null:a*1e6;
    r.fc_per_million_tokens=f===null?null:f*1e6;
    r.fc_per_dollar=ratio(r.fc,r.cost);
  }
  const families=new Map();
  for(const r of rows){if(!families.has(r.model))families.set(r.model,[]);families.get(r.model).push(r);}
  for(const [suffix,cost] of [["fc","cost"],["index","aa_index_v51_cost_usd"]]){
    for(const r of rows){
      r["acs_per_dollar_"+suffix]=ratio(r.acs,r[cost]);
      for(const k of ["marginal_acs","elasticity_acs","effort_from","delta_cost","delta_acs","sweet_spot","pareto"])r[k+"_"+suffix]=null;
    }
    for(const g of families.values()){
      const eligible=g.filter(r=>order.includes(r.effort)&&valid(r.acs)&&valid(r[cost])).sort((a,b)=>order.indexOf(a.effort)-order.indexOf(b.effort));
      const same=(a,b)=>a.missing_metrics.join("|")===b.missing_metrics.join("|");
      for(let i=1;i<eligible.length;i++){const p=eligible[i-1],r=eligible[i];if(!same(p,r))continue;const ds=r.acs-p.acs,dc=r[cost]-p[cost];r["effort_from_"+suffix]=p.effort;r["delta_acs_"+suffix]=ds;r["delta_cost_"+suffix]=dc;if(dc>0){r["marginal_acs_"+suffix]=ds/dc;if(p.acs>0&&p[cost]>0)r["elasticity_acs_"+suffix]=(ds/p.acs)/(dc/p[cost]);}}
      if(eligible.length>=2&&eligible.every(r=>same(r,eligible[0]))){const best=Math.max(...eligible.map(r=>r.acs));const choice=eligible.filter(r=>r.acs>=.95*best).sort((a,b)=>a[cost]-b[cost]||b.acs-a.acs)[0];for(const r of eligible)r["sweet_spot_"+suffix]=Number(r===choice);}
    }
    const pts=rows.filter(r=>valid(r.acs)&&valid(r[cost])&&r.missing_metrics.length===0);
    for(const r of pts)r["pareto_"+suffix]=Number(!pts.some(s=>s[cost]<=r[cost]&&s.acs>=r.acs&&(s[cost]<r[cost]||s.acs>r.acs)));
  }
  return data;
}
module.exports={recalculate};
if(require.main===module){
 const assert=require('node:assert/strict');
 const fs=require('node:fs');
 const path=require('node:path').join(__dirname,'acs-data.json');
 const data=JSON.parse(fs.readFileSync(path,'utf8'));
 if(process.argv.includes('--test')){
  const weights=data.score_weights;
  const fixture={score_weights:weights,records:[{model:'A',effort:'Max',fc:80,r:80,hle:80,tb:80,mlcr:null,briefcase_elo:2100},{model:'B',effort:'Max',fc:80,r:80,hle:80,tb:80,mlcr:20,briefcase_elo:2100},{model:'C',effort:'Max',fc:80,r:80,hle:80,tb:80,mlcr:20,briefcase_elo:null}]};
  recalculate(fixture);
  assert.ok(Math.abs(fixture.records[0].acs-80)<1e-9);
  assert.ok(Math.abs(fixture.records[1].acs-74)<1e-9);
  assert.equal(fixture.records[2].acs,null);
  const before=JSON.stringify(data);recalculate(data);assert.equal(JSON.stringify(data),before,'Materialized values must be reproducible');
  console.log('ACS v1.9 tests passed');
 }else{recalculate(data);fs.writeFileSync(path,JSON.stringify(data,null,2)+'\n');}
}
