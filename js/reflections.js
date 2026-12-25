'use strict';
window.BloomReflections = (() => {
  const key='bloom2027.reflections.v1';
  const months=Array.from({length:12},(_,i)=>String(i+1).padStart(2,'0'));
  const names=months.map((_,i)=>new Intl.DateTimeFormat('en',{month:'long',timeZone:'UTC'}).format(new Date(Date.UTC(2027,i,1))));
  const fields=['achievements','gratitude','next'];
  function init(){
    const form=document.querySelector('#reflection-form'), root=document.querySelector('#reflection-months');
    const status=document.querySelector('#reflection-status'), del=document.querySelector('#reflection-delete');
    const inputs=Object.fromEntries(fields.map(f=>[f,document.querySelector('#reflection-'+f)]));
    let entries={},month=new Date().getFullYear()===2027?months[new Date().getMonth()]:'01',dirty=false;
    let loadError=false;
    try{entries=BloomStorage.validateReflections(JSON.parse(localStorage.getItem(key)??'{}'));}
    catch{loadError=true;}
    const buttons=months.map((m,i)=>{
      const b=document.createElement('button');b.type='button';
      b.addEventListener('click',()=>{
        if(m===month)return;
        if(dirty&&!confirm('Discard unsaved changes to this reflection?'))return;
        month=m;render();
      });root.append(b);return b;
    });
    function updateMonths(){
      buttons.forEach((b,i)=>{
        const saved=Object.hasOwn(entries,months[i]);
        b.textContent=names[i].slice(0,3)+(saved?' ✓':'');
        b.setAttribute('aria-label',names[i]+' 2027'+(saved?', saved reflection':''));
        b.setAttribute('aria-pressed',String(months[i]===month));
      });
      document.querySelector('#reflection-count').textContent=Object.keys(entries).length+' / 12 months';
      del.disabled=!Object.hasOwn(entries,month);
    }
    function render(){
      fields.forEach(f=>inputs[f].value=entries[month]?.[f]??'');
      document.querySelector('#reflection-month-heading').textContent=names[months.indexOf(month)]+' 2027';
      dirty=false;
      status.textContent=loadError?'Saved reflections could not be loaded. Check browser storage before saving.':Object.hasOwn(entries,month)?'Saved on this device.':'';
      updateMonths();
    }
    form.addEventListener('input',()=>{dirty=true;status.textContent='Unsaved changes.';});
    form.addEventListener('submit',e=>{
      e.preventDefault();
      const entry=Object.fromEntries(fields.map(f=>[f,inputs[f].value.trim()]));
      if(!Object.values(entry).some(Boolean)){status.textContent='Write something before saving.';return;}
      if(loadError&&!confirm('Existing reflections could not be loaded. Replace them with this reflection?'))return;
      const next={...entries,[month]:entry};
      if(!BloomStorage.save(key,next)){status.textContent='Unable to save. Your draft is still here; try again.';return;}
      entries=next;loadError=false;render();BloomToast.show('Reflection saved.');
    });
    del.addEventListener('click',()=>{
      if(!confirm('Delete this month’s reflection?'))return;
      const next={...entries};delete next[month];
      if(!BloomStorage.save(key,next)){status.textContent='Unable to delete. Please try again.';return;}
      entries=next;render();BloomToast.show('Reflection deleted.');
    });
    window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});
    render();
  }
  return {init};
})();
