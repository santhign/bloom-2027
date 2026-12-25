'use strict';
// Vision management owns only vision text; milestones are a separate module.
window.BloomVisions = (() => {
  const key = 'bloom2027.visions.v1';
  const ids = ['innovate','prosper','grow','family','health','travel'];
  function init() {
    const cards = [...document.querySelectorAll('.cards article')];
    const dialog = document.querySelector('#vision-editor');
    const form = document.querySelector('#vision-form');
    const name = document.querySelector('#vision-name');
    const description = document.querySelector('#vision-description');
    const defaults = Object.fromEntries(cards.map((card,i)=>[ids[i],{title:card.querySelector('h3').textContent,description:card.querySelector('p').textContent}]));
    let saved = {};
    let storageAvailable = true;
    try { const raw = JSON.parse(localStorage.getItem(key) || '{}'); for(const id of ids) { const v=raw?.[id]; if(typeof v?.title==='string' && v.title.trim() && typeof v.description==='string' && v.description.trim()) saved[id]={title:v.title.slice(0,40),description:v.description.slice(0,240)}; } } catch { storageAvailable=false; }
    let active, opener;
    function render() { cards.forEach((card,i)=>{const v=saved[ids[i]] || defaults[ids[i]];card.querySelector('h3').textContent=v.title;card.querySelector('p').textContent=v.description;card.querySelector('button').setAttribute('aria-label',`Edit ${v.title}`);document.dispatchEvent(new CustomEvent("bloom:vision",{detail:{id:ids[i],title:v.title}}));}); }
    function persist() { storageAvailable=window.BloomStorage.save(key,saved); }
    cards.forEach((card,i)=>{const button=document.createElement('button');button.type='button';button.className='edit-vision';button.textContent='Edit vision ↗';card.append(button);button.addEventListener('click',()=>{active=ids[i];opener=button;const v=saved[active]||defaults[active];name.value=v.title;description.value=v.description;dialog.showModal();name.focus();});});
    form.addEventListener('submit',event=>{event.preventDefault();if(!name.value.trim()||!description.value.trim()){const field=!name.value.trim()?name:description;field.setCustomValidity('Please enter text.');field.reportValidity();return;}saved[active]={title:name.value.trim(),description:description.value.trim()};persist();render();dialog.close();window.BloomToast.show(storageAvailable?'Vision saved on this device.':'Vision updated for this session; browser storage is unavailable.');});
    for(const field of [name,description])field.addEventListener('input',()=>field.setCustomValidity(''));
    document.querySelector('#vision-reset').addEventListener('click',()=>{name.setCustomValidity('');description.setCustomValidity('');name.value=defaults[active].title;description.value=defaults[active].description;name.focus();});
    document.querySelector('#vision-cancel').addEventListener('click',()=>dialog.close());
    dialog.addEventListener('close',()=>{name.setCustomValidity('');description.setCustomValidity('');opener?.focus();});
    render();
    if(!storageAvailable) window.BloomToast.show('Saved visions could not be loaded. You can still edit them.');
  }
  return {init};
})();
