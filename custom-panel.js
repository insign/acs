(function () {
  'use strict';
  const {ref, computed, watch, nextTick} = Vue;
  if (!window.ACSCustom || !window.ACSCriteria) return;
  const {rank, validate, keys} = ACSCustom;
  const storageKey = 'acs.custom.v1';
  const modes = {coding:'Programação', indexes:'8 índices', traits:'30 traços'};
  const {catalog, source} = ACSCriteria;
  const format = new Intl.NumberFormat('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
  const normalize = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const hashPrefix = '#custom=';
  const serial = p => JSON.stringify({mode:p.mode,weights:p.weights});
  const same = (a,b) => a.mode===b.mode && [...Object.keys(a.weights),...Object.keys(b.weights)]
    .every(k=>(a.weights[k]||0)===(b.weights[k]||0));

  window.CustomPanel = {
    template:'#custom-template',
    props:['rows','selection','data','colors'],
    setup(props) {
      const traits = ACSPersonality.traits;
      const presets = props.data.custom_score.presets;
      const initial = mode => presets.find(p=>p.mode===mode);
      const modesList = Object.keys(modes);
      const mode = ref('coding');
      const drafts = ref(Object.fromEntries(modesList.map(k=>[k,{...initial(k).weights}])));
      const weights = computed(()=>drafts.value[mode.value]);
      const profile = computed(()=>({mode:mode.value,weights:weights.value}));
      const saved = ref([]);
      const warning = ref('');
      const notice = ref('');
      const fallback = ref('');
      const saving = ref(false);
      const deleting = ref(false);
      const name = ref('');
      const nameInput = ref(null);
      const showMissing = ref(false);
      const selectedOnly = ref(false);
      const expanded = ref(true);
      const search = ref('');
      const query = ref('');
      const order = ref('position');
      const reverse = ref(false);
      const list = ref(null);
      const preferred = ref('');
      const custom = computed(()=>{
        const i=saved.value.findIndex(p=>p.name===preferred.value);
        return i>=0 && same(saved.value[i],profile.value) ? i : saved.value.findIndex(v=>same(v,profile.value));
      });
      const preset = computed(()=>presets.findIndex(v=>same(v,profile.value)));
      const selected = computed(()=>custom.value>=0 ? 's'+custom.value : preset.value>=0 ? 'p'+preset.value : '');
      const allKeys = computed(()=>keys(mode.value,traits));
      const active = computed(()=>allKeys.value.filter(k=>weights.value[k]));
      const label = key => catalog[mode.value][key].name;
      const dialog = ref(null);
      const detail = ref(null);
      function explain(key) {
        detail.value={...catalog[mode.value][key],source:source(mode.value,key)};
        nextTick(()=>dialog.value.showModal());
      }
      const shownKeys = computed(()=>{
        if (mode.value!=='traits') return allKeys.value;
        const term=normalize(query.value.trim()).replace(/[-_]/g,' ');
        return allKeys.value.filter(k=>normalize(label(k)).includes(term) || k.replaceAll('_',' ').includes(term))
          .sort((a,b)=>label(a).localeCompare(label(b),'pt-BR'));
      });
      const baseline = computed(()=>mode.value==='coding' ? 'ACS' : 'Personality');
      const total = computed(()=>active.value.reduce((s,k)=>s+Math.abs(weights.value[k]),0));
      const ranking = computed(()=>rank(props.rows,profile.value));
      const count = computed(()=>ranking.value.filter(x=>x.position!==null).length);
      const visible = computed(()=>{
        const needle=normalize(search.value.trim());
        const ids = selectedOnly.value ? new Set(props.selection.map(r=>r._id)) : null;
        const result = ranking.value.filter(({row,position}) =>
          (showMissing.value || position!==null) && (!ids || ids.has(row._id)) &&
          normalize(row.model+' '+row.lab+' '+row.effort).includes(needle));
        const k=order.value;
        return result.sort((a,b)=>{
          if (a[k]==null || b[k]==null) return (a[k]==null)-(b[k]==null);
          return (reverse.value ? -1 : 1)*(k==='position' ? a[k]-b[k] : b[k]-a[k]);
        });
      });
      const view = ref('table');
      const views = {table:'Tabela',radar:'Radar',heat:'Mapa de calor'};
      // Keep manual choices through searches and weight changes, separately for each mode.
      const picks = ref({coding:[],indexes:[],traits:[]});
      const pinned = computed(()=>picks.value[mode.value]);
      const byId = computed(()=>new Map(ranking.value.map(x=>[x.row._id,x])));
      const top = computed(()=>{
        const models=new Set(), result=[];
        for (const x of visible.value) {
          if (x.position==null || models.has(x.row.model)) continue;
          result.push(x);
          models.add(x.row.model);
          if (result.length===3) break;
        }
        return result;
      });
      const compared = computed(()=>pinned.value.length
        ? pinned.value.map(id=>byId.value.get(id)).filter(Boolean) : top.value);
      const options = computed(()=>visible.value.filter(x=>!compared.value.includes(x)));
      const modelName = r => r.model+(r.effort==='Não informado'?'':' · '+r.effort);
      function toggle(id) {
        const ids=pinned.value;
        if (ids.includes(id)) picks.value[mode.value]=ids.filter(v=>v!==id);
        else if (ids.length<3) picks.value[mode.value]=[...ids,id];
      }
      function unpin() { picks.value[mode.value]=[]; }
      function removeModel(id) {
        picks.value[mode.value]=compared.value.map(x=>x.row._id).filter(v=>v!==id);
      }
      function changeModel(event, index) {
        const ids=compared.value.map(x=>x.row._id);
        ids[index]=Number(event.target.value);
        picks.value[mode.value]=ids;
      }
      const axes = computed(()=>ACSCustom.dimensions(props.rows,mode.value,traits));
      const matrix = computed(()=>ACSCustom.compare(axes.value,compared.value,weights.value));
      const spokes = computed(()=>mode.value==='traits' ? matrix.value.filter(d=>d.weight) : matrix.value);
      const canPlot = computed(()=>spokes.value.length>=3 && spokes.value.length<=8);
      const codes = ['A','B','C'];
      const shortLabels = {fc:'FC',briefcase:'Briefcase',r:'Confiab.',hle:'Diamond',tb:'TB',mlcr:'MLCR',
        transparency:'Transpar.',informativeness:'Valor inform.'};
      const axisName = d => (d.inverse?'↓ ':'')+(shortLabels[d.key]||label(d.key));
      // SVG coordinates in a fixed viewBox. Missing vertices break the line.
      function point(i,v) {
        const angle=2*Math.PI*i/spokes.value.length;
        return [200+v*1.06*Math.sin(angle),145-v*1.06*Math.cos(angle)];
      }
      const ring = v=>spokes.value.map((_,i)=>point(i,v).join(',')).join(' ');
      const lines = computed(()=>compared.value.map((_,j)=>{
        const points=spokes.value.map(({values},i)=>values[j]==null ? null : point(i,values[j]));
        const complete=points.every(Boolean);
        const segments=points.map((p,i)=>{
          const q=points[(i+1)%points.length];
          return p && q ? 'M'+p+'L'+q : '';
        });
        const path=complete?'M'+points.join('L')+'Z':segments.join('');
        return {points,complete,path};
      }));
      const chartRows=computed(()=>view.value==='radar' && canPlot.value ? spokes.value : matrix.value);
      const fmtCell = n=>n==null?'—':String(Math.round(n));
      function resetList() {
        if (list.value) list.value.scrollTop=0;
      }
      watch([search,selectedOnly,order,reverse,showMissing],resetList);
      function sort(k) {
        reverse.value = order.value===k ? !reverse.value : false;
        order.value=k;
      }
      function edit() {
        notice.value=''; fallback.value=''; warning.value='';
        saving.value=false; deleting.value=false;
        if (location.hash.startsWith(hashPrefix)) history.replaceState(null,'','#custom');
      }
      function switchMode(m) {
        edit();
        mode.value=m;
        query.value='';
        expanded.value=true;
        showMissing.value=false;
        resetList();
      }
      function apply(p) {
        preferred.value=p.name || '';
        switchMode(p.mode);
        drafts.value[p.mode]={...p.weights};
      }
      function choose(id) {
        if (id) apply((id[0]==='s'?saved.value:presets)[Number(id.slice(1))]);
      }
      function setWeight(k,value) {
        edit();
        weights.value[k]=Math.max(mode.value==='coding'?0:-2,Math.min(mode.value==='coding'?100:2,Math.round(Number(value)||0)));
      }
      function fill(all) {
        edit();
        drafts.value[mode.value]=all ? Object.fromEntries(allKeys.value.map(k=>[k,1])) : {};
        query.value='';
      }
      function load() {
        try {
          const data = JSON.parse(localStorage.getItem(storageKey)||'[]');
          if (!Array.isArray(data)) throw Error();
          saved.value = data.filter(p=>validate(p,traits) && typeof p.name==='string' && p.name.length<=48);
        } catch {warning.value='Não foi possível ler os perfis locais.';}
      }
      function readLink() {
        if (location.hash.startsWith(hashPrefix)) {
          saving.value=deleting.value=false;
          notice.value=fallback.value='';
          query.value=search.value='';
          selectedOnly.value=showMissing.value=false;
          view.value='table';
          expanded.value=true;
          resetList();
          try {
            const parsed=JSON.parse(decodeURIComponent(location.hash.slice(hashPrefix.length)));
            const p=validate(parsed,traits);
            if (!p || !Object.values(p.weights).some(Boolean)) throw Error();
            if (warning.value.startsWith('Link')) warning.value='';
            mode.value=p.mode;
            drafts.value[p.mode]=p.weights;
          } catch {warning.value='Link de pesos inválido. Escolha outro perfil.';}
        }
      }
      load();
      readLink();
      window.addEventListener('hashchange',readLink);
      Vue.onBeforeUnmount(()=>window.removeEventListener('hashchange',readLink));
      function storeProfiles(items) {
        try {
          localStorage.setItem(storageKey,JSON.stringify(items));
          saved.value=items;
          return true;
        } catch {
          warning.value='Não foi possível salvar neste navegador. Copie o link para guardar os pesos.';
          return false;
        }
      }
      function startSave() {
        name.value=custom.value>=0 ? saved.value[custom.value].name : '';
        deleting.value=false; saving.value=true; notice.value=''; fallback.value='';
        nextTick(()=>nameInput.value?.focus());
      }
      const duplicate = computed(()=>saved.value.findIndex(p=>normalize(p.name)===normalize(name.value.trim())));
      function save() {
        if (!name.value.trim() || !total.value) return;
        const s=saved.value.slice();
        s[duplicate.value<0?s.length:duplicate.value]={name:name.value.trim(),mode:mode.value,weights:{...weights.value}};
        if (storeProfiles(s)) {
          preferred.value=name.value.trim();
          saving.value=false; notice.value='Perfil salvo neste navegador.'; warning.value='';
        }
      }
      function remove() {
        if (storeProfiles(saved.value.filter((_,i)=>i!==custom.value))) {
          deleting.value=false; notice.value='Perfil excluído. Os pesos continuam em uso.';
        }
      }
      async function share() {
        const url = location.href.split('#')[0]+hashPrefix+encodeURIComponent(serial(profile.value));
        try {await navigator.clipboard.writeText(url); notice.value='Link dos pesos copiado.';}
        catch {fallback.value=url;}
      }
      return {dialog,detail,explain,mode,modes,presets,weights,saved,notice,warning,fallback,selected,custom,
        saving,deleting,name,nameInput,duplicate,showMissing,selectedOnly,expanded,search,query,
        view,views,pinned,compared,options,modelName,toggle,unpin,removeModel,changeModel,
        codes,axisName,point,ring,lines,spokes,canPlot,chartRows,fmtCell,
        order,reverse,sort,list,visible,count,active,total,baseline,shownKeys,label,switchMode,
        choose,setWeight,fill,startSave,save,remove,share,reset:()=>apply(initial(mode.value)),
        restore:()=>apply({mode:'coding',weights:Object.fromEntries(Object.entries(props.data.score_weights).map(([k,v])=>[k,Math.round(v*100)]))}),
        fmt:n=>n==null?'—':format.format(n)};
    }
  };
})();
