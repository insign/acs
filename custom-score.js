// Personalização local. O ranking publicado e os registros de origem são somente leitura.
(function(root) {
  'use strict';
  const fields = {
    coding: ['fc', 'briefcase', 'r', 'hle', 'tb', 'mlcr'],
    indexes: ['organization', 'informativeness', 'transparency', 'slop',
              'expressiveness', 'warmth', 'conviction', 'imagination']
  };
  const column = (mode, key) => ({coding:'', indexes:'aa_ps_', traits:'pt_elo_'})[mode] + key;
  const keys = (mode, traits) => mode === 'traits' ? traits : fields[mode];

  // Profiles and links use field names, never row IDs or implicit column positions.
  function validate(profile, traits) {
    if (!profile || !['coding','indexes','traits'].includes(profile.mode)) return null;
    const {mode, weights} = profile;
    if (!weights || typeof weights !== 'object' || Array.isArray(weights)) return null;
    const allowed = keys(mode, traits);
    for (const [k,w] of Object.entries(weights)) {
      if (!allowed.includes(k) || !Number.isInteger(w) ||
          (mode === 'coding' ? w < 0 || w > 100 : Math.abs(w) > 2)) return null;
    }
    return {mode, weights:{...weights}};
  }

  function ranks(items, value, average = false) {
    const sorted = items.slice().sort((a,b) => value(b) - value(a));
    const result = new Map();
    for (let i=0, end; i < sorted.length; i=end) {
      end = i+1;
      while (end < sorted.length && value(sorted[end]) === value(sorted[i])) end++;
      const rank = average ? (i+1+end)/2 : i+1;
      for (let j=i; j<end; j++) result.set(sorted[j], rank);
    }
    return result;
  }

  function rank(rows, {mode,weights}) {
    const active = Object.entries(weights).filter(([,w]) => w)
      .sort(([a],[b]) => a.localeCompare(b))
      .map(([key,w]) => ({key, w, field:column(mode,key)}));
    if (!active.length) return [];
    const total = active.reduce((s,x) => s+Math.abs(x.w), 0);
    const base = mode === 'coding' ? 'acs' : 'personality';
    const items = rows.map(row => ({
      row, official:row[base], score:null, position:null, change:null,
      missing:active.filter(({field}) => !Number.isFinite(row[field])).map(x=>x.key)
    }));
    const eligible = items.filter(x => !x.missing.length);
    if (mode === 'traits') {
      // Standardize across the fixed snapshot, before any display filter.
      for (const a of active) {
        const vals = rows.map(r => r[a.field]).filter(Number.isFinite);
        if (!vals.length) continue;
        a.mean = vals.reduce((s,v)=>s+v,0)/vals.length;
        a.sd = Math.sqrt(vals.reduce((s,v)=>s+(v-a.mean)**2,0)/vals.length);
      }
    }
    for (const item of eligible) {
      item.score = active.reduce((s,{field,w,mean,sd}) => {
        const v = item.row[field];
        if (mode === 'traits') return s + (sd ? w*(v-mean)/sd : 0);
        return s + Math.abs(w)*(w < 0 ? 101-v : v);
      },0)/total;
    }
    if (mode === 'traits') {
      const mid = ranks(eligible, x=>x.score, true);
      for (const item of eligible) {
        item.score = eligible.length < 2 ? null : 1+99*(eligible.length-mid.get(item))/(eligible.length-1);
      }
    }
    const scored = eligible.filter(x=>Number.isFinite(x.score));
    const positions = ranks(scored,x=>x.score);
    for (const x of scored) x.position = positions.get(x);
    // Compare like for like: an excluded model must not generate a gain in positions.
    const common = scored.filter(x=>Number.isFinite(x.official));
    const oldRanks = ranks(common,x=>x.official);
    const newRanks = ranks(common,x=>x.score);
    for (const x of common) x.change = oldRanks.get(x)-newRanks.get(x);
    return items.sort((a,b)=>(a.position ?? Infinity)-(b.position ?? Infinity)
      || a.row.model.localeCompare(b.row.model) || a.row.effort.localeCompare(b.row.effort));
  }
  const api = {rank, keys, validate, column};
  if (typeof module !== 'undefined') module.exports = api;
  else root.ACSCustom = api;
})(globalThis);
