'use strict';
window.BloomGoals = (() => {
  const key = 'bloom2027.goals.v1';
  const ids = ['innovate','prosper','grow','family','health','travel'];
  function init() {
    const cards = [...document.querySelectorAll('.cards article')];
    const dialog = document.querySelector('#goal-editor'), form = document.querySelector('#goal-form');
    const name = document.querySelector('#goal-name'), date = document.querySelector('#goal-date');
    let data = Object.fromEntries(ids.map(id=>[id,[]]));
    try { const raw=JSON.parse(localStorage.getItem(key)||'{}'); for(const id of ids) if(Array.isArray(raw?.[id])) data[id]=raw[id].filter(g=>g && typeof g.id==='string' && typeof g.title==='string' && g.title.trim() && typeof g.done==='boolean').map(g=>({...g,title:g.title.slice(0,120),date:typeof g.date==='string' ? g.date : ''})); } catch { window.BloomToast.show('Saved milestones could not be loaded.'); }
    let active, editing, opener;
    const panels = {};
    function save(message) { if(window.BloomStorage.save(key,data)) window.BloomToast.show(message); else window.BloomToast.show('Changes are available for this session only; storage unavailable.'); }
    function button(label, action, cls='goal-action') { const b=document.createElement('button');b.type='button';b.textContent=label;b.className=cls;b.addEventListener('click',action);return b; }
    function open(id, goal, trigger) {active=id;editing=goal?.id;opener=trigger;name.value=goal?.title||'';date.value=goal?.date||'';document.querySelector('#goal-heading').textContent=goal?'Edit milestone':'New milestone';dialog.showModal();name.focus();}
    function notify(id) { const goals=data[id]; document.dispatchEvent(new CustomEvent("bloom:progress", {detail:{id,total:goals.length,completed:goals.filter(g=>g.done).length}})); }
    function render(id) {
      const panel=panels[id], goals=data[id], completed=goals.filter(g=>g.done).length, percent=goals.length?Math.round(completed/goals.length*100):0;
      panel.replaceChildren();
      const summary=document.createElement('div');summary.className='goal-summary';summary.textContent=`${completed}/${goals.length} milestones · ${percent}%`;
      const progress=document.createElement('progress');progress.max=100;progress.value=percent;progress.setAttribute('aria-label','Milestone completion');panel.append(summary,progress);
      const list=document.createElement('ul');list.className='goal-list';
      for(const goal of goals){const li=document.createElement('li'), label=document.createElement('label'), check=document.createElement('input'), title=document.createElement('span');check.type='checkbox';check.checked=goal.done;title.textContent=goal.title;label.append(check,title);li.append(label);if(goal.date){const time=document.createElement('small');time.textContent=`Target: ${goal.date}`;li.append(time);}const actions=document.createElement('div');actions.className='goal-actions';const edit=button('Edit',()=>open(id,goal,edit));edit.dataset.goalId=goal.id;const del=button('Delete',()=>{if(!confirm(`Delete milestone “${goal.title}”?`))return;data[id]=data[id].filter(g=>g.id!==goal.id);save('Milestone deleted.');render(id);panels[id].querySelector('.add-goal').focus();});edit.setAttribute('aria-label',`Edit ${goal.title}`);del.setAttribute('aria-label',`Delete ${goal.title}`);actions.append(edit,del);li.append(actions);check.addEventListener('change',()=>{goal.done=check.checked;save('Progress saved.');summary.textContent=`${goals.filter(g=>g.done).length}/${goals.length} milestones · ${Math.round(goals.filter(g=>g.done).length/goals.length*100)}%`;progress.value=Math.round(goals.filter(g=>g.done).length/goals.length*100);notify(id);});list.append(li);}
      panel.append(list);const add=button('+ Add milestone',()=>open(id,null,add),'add-goal');panel.append(add);notify(id);
    }
    cards.forEach((card,i)=>{const panel=document.createElement('section');panel.className='goal-panel';panel.setAttribute('aria-label','Milestones');card.append(panel);panels[ids[i]]=panel;render(ids[i]);});
    form.addEventListener('submit',e=>{e.preventDefault();if(!name.value.trim()){name.setCustomValidity('Enter a milestone.');name.reportValidity();return;}const existing=data[active].find(g=>g.id===editing);if(existing){existing.title=name.value.trim();existing.date=date.value;}else data[active].push({id:globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random()}`,title:name.value.trim(),date:date.value,done:false});save('Milestone saved.');dialog.close();render(active);const restoredEdit=existing?[...panels[active].querySelectorAll('[data-goal-id]')].find(b=>b.dataset.goalId===existing.id):null;(restoredEdit||panels[active].querySelector('.add-goal')).focus();});
    name.addEventListener('input',()=>name.setCustomValidity(''));
    document.querySelector('#goal-cancel').addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>{name.setCustomValidity('');if(opener?.isConnected)opener.focus();});
  }
  return {init};
})();
