'use strict';
window.BloomGarden = (() => {
  const ids=['innovate','prosper','grow','family','health','travel'];
  // Each vision has its own flower silhouette and palette. Artwork is local,
  // generated from original geometric paths; no external assets required.
  const varieties=[
    {petals:7,rx:7,ry:16,color:'#6988bd',light:'#abbfe3',center:'#e2b45c'},
    {petals:12,rx:5,ry:17,color:'#d8a43f',light:'#f8d780',center:'#8b5a31'},
    {petals:5,rx:11,ry:16,color:'#c66a87',light:'#efa4b6',center:'#f4d877'},
    {petals:6,rx:10,ry:15,color:'#9b78be',light:'#d1bce5',center:'#f9d78b'},
    {petals:9,rx:6,ry:14,color:'#db9669',light:'#f9c29a',center:'#a95b41'},
    {petals:8,rx:7,ry:15,color:'#62a99a',light:'#a7d2be',center:'#e8c682'}
  ];
  function metrics(values){
    const n=values.length;
    let total=0,done=0,overall=0,full=0;
    for(const v of values){
      const fraction=v.total?v.completed/v.total:0;
      total+=v.total;done+=v.completed;overall+=fraction;
      if(v.total&&v.completed===v.total)full++;
    }
    return {vision:n?Math.round(overall/n*100):0,milestone:total?Math.round(done/total*100):0,total,done,full};
  }
  function stage(v){return !v.total?'Plant a milestone':!v.completed?'Seed':v.completed===v.total?'Full bloom':v.completed/v.total<.5?'Sprouting':'Budding';}
  function plantMarkup(v,i){
    const petals=Array.from({length:v.petals},(_,j)=>'<ellipse cy="-15" rx="'+v.rx+'" ry="'+v.ry+'" transform="rotate('+j*360/v.petals+')" fill="'+(j%2?v.light:v.color)+'"/>').join('');
    const veins='<path d="M70 112L40 93M70 91L98 72" stroke="#50764c" stroke-width="1.2" fill="none" opacity=".65"/>';
    return `<svg viewBox="0 0 140 170" aria-hidden="true" focusable="false">
    <ellipse cx="70" cy="146" rx="51" ry="12" fill="#b0a082" opacity=".42"/>
    <path d="M23 147Q70 133 117 147" fill="none" stroke="#a49172" stroke-width="1.4" stroke-linecap="round"/>
    <ellipse class="seed" cx="70" cy="144" rx="6.5" ry="4" fill="#896748" transform="rotate(-20 70 144)"/>
    <g class="plant"><path d="M70 146 Q59 111 70 57" fill="none" stroke="#46683d" stroke-width="4" stroke-linecap="round"/>
    <path d="M67 119Q34 119 33 91Q58 92 67 119M68 99Q102 101 105 72Q82 73 68 99M69 77Q49 79 46 62Q63 62 69 77" fill="#7c9d5c"/>${veins}
    <g transform="translate(70 57)"><g class="flower">${petals}<circle r="10" fill="${v.center}"/><circle r="5" fill="#f8e6a8" opacity=".65"/></g></g></g>
    </svg>`;
  }
  function init(){
    const root=document.querySelector('#garden-plants'), state=new Map();
    ids.forEach((id,i)=>{
      const card=document.querySelectorAll('.cards article')[i],el=document.createElement('div');
      el.className='garden-plot';card.id='vision-'+id;
      el.innerHTML=plantMarkup(varieties[i],i)+'<a class="garden-label" href="#vision-'+id+'"></a><strong class="garden-value"></strong><span class="garden-stage"></span>';
      el.querySelector('.garden-label').setAttribute('aria-label','Go to '+card.querySelector('h3').textContent+' vision');
      root.append(el);state.set(id,{el,total:0,completed:0,title:card.querySelector('h3').textContent});
    });
    function render(){
      for(const v of state.values()){
        const p=v.total?v.completed/v.total:0;
        v.el.style.setProperty('--growth',p===0?0:0.3+0.7*p);
        v.el.style.setProperty('--bloom',p===1?1:p>=.5?.35:0);
        v.el.dataset.stage=stage(v);
        const label=v.el.querySelector('.garden-label');label.textContent=v.title;label.setAttribute('aria-label','Go to '+v.title+' vision');
        v.el.querySelector('.garden-value').textContent=Math.round(p*100)+'%';
        v.el.querySelector('.garden-stage').textContent=stage(v);
      }
      const m=metrics([...state.values()]);
      document.querySelector('#garden-percent').textContent=m.vision+'%';
      document.querySelector('#vision-progress-bar').value=m.vision;
      document.querySelector('#milestone-percent').textContent=m.milestone+'%';
      document.querySelector('#garden-count').textContent=m.done+' of '+m.total+' milestones completed';
      document.querySelector('#garden-full').textContent=m.full+' / '+state.size;
    }
    document.addEventListener('bloom:progress',({detail:d})=>{const v=state.get(d.id);if(v){v.total=d.total;v.completed=d.completed;render();}});
    document.addEventListener('bloom:vision',({detail:d})=>{const v=state.get(d.id);if(v){v.title=d.title;render();}});render();
  }
  return {init,metrics,stage};
})();
