'use strict';
window.BloomStorage = (() => {
  const keys = ['bloom2027.visions.v1','bloom2027.goals.v1','bloom2027.savedAt.v1','bloom2027.reflections.v1'];
  const ids = ['innovate','prosper','grow','family','health','travel'];
  const object = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const validText = (v,n) => typeof v === 'string' && v.trim().length > 0 && v.length <= n;
  const validDate = v => v === '' || (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && Number.isFinite(Date.parse(v)) && new Date(v).toISOString().slice(0,10) === v);
  function validate(b) {
    if (!object(b) || b.format !== 'bloom2027' || ![1,2].includes(b.version) || !object(b.visions) || !object(b.goals)) throw Error('Unsupported or invalid backup.');
    const visions={}, goals={};
    for (const id of Object.keys(b.visions)) {
      const v=b.visions[id];
      if (!ids.includes(id) || !object(v) || !validText(v.title,40) || !validText(v.description,240)) throw Error('Invalid vision.');
      visions[id]={title:v.title,description:v.description};
    }
    if(Object.keys(b.goals).some(id=>!ids.includes(id))) throw Error('Unknown vision in milestones.');
    for(const id of ids){
      const list=Object.hasOwn(b.goals,id)?b.goals[id]:[];
      if(!Array.isArray(list)) throw Error('Invalid milestone list.');
      const seen=new Set();
      goals[id]=list.map(g=>{
        if(!object(g)||!validText(g.id,200)||seen.has(g.id)||!validText(g.title,120)||typeof g.done!=='boolean'||!validDate(g.date)) throw Error('Invalid or duplicate milestone.');
        seen.add(g.id);return {id:g.id,title:g.title,date:g.date,done:g.done};
      });
    }
    const result={format:'bloom2027',version:b.version,visions,goals};
    if(b.version===2) result.reflections=validateReflections(b.reflections);
    return result;
  }
  function validateReflections(value){
    if(!object(value)) throw Error('Invalid reflections.');
    const entries={};
    for(const [month, entry] of Object.entries(value)){
      if(!/^(0[1-9]|1[0-2])$/.test(month)||!object(entry)) throw Error('Invalid reflection month.');
      const clean={};
      for(const field of ['achievements','gratitude','next']){
        if(typeof entry[field]!=='string'||entry[field].length>2000) throw Error('Invalid reflection text.');
        clean[field]=entry[field];
      }
      if(!Object.values(clean).some(v=>v.trim())) throw Error('Empty reflection.');
      entries[month]=clean;
    }
    return entries;
  }
  function status(message){const el=document.querySelector('#storage-status');if(el)el.textContent=message;}
  function refresh(){try{const t=localStorage.getItem(keys[2]);status(t?'Last saved: '+new Date(t).toLocaleString():'No recorded save time yet.');}catch{status('Browser storage unavailable.');}}
  function save(key,value){try{localStorage.setItem(key,JSON.stringify(value));}catch{status('Save failed. Changes may be lost on reload.');return false;}try{localStorage.setItem(keys[2],new Date().toISOString());refresh();}catch{status('Data saved; timestamp unavailable.');}return true;}
  function snapshot(){return validate({format:'bloom2027',version:2,reflections:JSON.parse(localStorage.getItem(keys[3])??'{}'),visions:JSON.parse(localStorage.getItem(keys[0])??'{}'),goals:JSON.parse(localStorage.getItem(keys[1])??'{}')});}
  function restore(b){const clean=validate(b);const old=keys.map(k=>localStorage.getItem(k));try{localStorage.setItem(keys[0],JSON.stringify(clean.visions));localStorage.setItem(keys[1],JSON.stringify(clean.goals));if(clean.version===2)localStorage.setItem(keys[3],JSON.stringify(clean.reflections));localStorage.setItem(keys[2],new Date().toISOString());}catch(e){let failed=false;keys.forEach((k,i)=>{try{old[i]===null?localStorage.removeItem(k):localStorage.setItem(k,old[i]);}catch{failed=true;}});throw Error(failed?'Restore failed and rollback incomplete. Check browser storage.':'Restore failed; previous data retained.');}}
  function init(){refresh();document.querySelector('#backup-export').addEventListener('click',()=>{try{const b=snapshot();const url=URL.createObjectURL(new Blob([JSON.stringify({...b,exportedAt:new Date().toISOString()},null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='bloom-2027-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);window.BloomToast.show('Backup exported.');}catch(e){status('Export failed: '+e.message);}});const input=document.querySelector('#backup-file');document.querySelector('#backup-import').addEventListener('click',()=>input.click());input.addEventListener('change',async()=>{try{const file=input.files[0];if(!file)return;if(file.size>5*1024*1024)throw Error('Backup exceeds 5 MB.');const b=validate(JSON.parse(await file.text()));if(!confirm(b.version===1?'Replace visions and milestones? This older backup does not change your reflections.':'Replace visions, milestones and reflections? Export current data first if needed.'))return;restore(b);location.reload();}catch(e){status('Import failed: '+e.message);}finally{input.value='';}});}
  return {init,save,validate,validateReflections,snapshot,restore};
})();
