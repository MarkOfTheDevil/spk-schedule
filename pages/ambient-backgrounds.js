'use strict';
window.SpkBackdrop=(()=>{
 const key='spk.pwa.background.v1';
 const root=document.documentElement;
 const choices=[['plain','Обычный'],['aurora','Сияние'],['flow','Фирменный поток']];
 const lights=['ambient-glow','ambient-ray','ambient-ray ambient-middle','ambient-echo','ambient-echo echo-left','ambient-echo echo-right','ambient-bud','ambient-bud bud-right'];
 const valid=value=>choices.some(([id])=>id===value);
 let mode='plain';
 let layer=null;
 try{const saved=localStorage.getItem(key);if(valid(saved))mode=saved;}catch(_){}

 function apply(){
  if(layer?.dataset.scene===mode)return;
  if(mode==='plain'){
   layer?.remove();
   layer=null;
   delete root.dataset.spkBackdrop;
   return;
  }
  if(!layer){
   layer=document.createElement('div');
   layer.className='spk-ambient-scene';
   layer.setAttribute('aria-hidden','true');
   document.body.prepend(layer);
  }
  root.dataset.spkBackdrop=mode;
  layer.dataset.scene=mode;
  layer.innerHTML=mode==='aurora'
   ?lights.map(name=>'<i class="ambient-field '+name+'"></i>').join('')
   :'<i class="ambient-field"></i><i class="spk-ambient-arc"></i>';
 }

 function setting(){
  return '<div class="spk-backdrop-control"><label for="spkBackdrop">Фон приложения</label><select id="spkBackdrop">'+
   choices.map(([id,label])=>'<option value="'+id+'"'+(id===mode?' selected':'')+'>'+label+'</option>').join('')+
   '</select><div class="spk-backdrop-preview" data-scene="'+mode+'" aria-hidden="true"></div></div>';
 }

 document.addEventListener('change',event=>{
  const select=event.target;
  if(select.id!=='spkBackdrop'||!valid(select.value)||select.value===mode)return;
  mode=select.value;
  try{localStorage.setItem(key,mode);}catch(_){}
  apply();
  select.nextElementSibling.dataset.scene=mode;
 });
 apply();
 return Object.freeze({setting});
})();
