(()=>{
 const root=document.getElementById('ec-admin');
 if(!root)return;
 const people=root.querySelector('#ec-people'),lang=root.querySelector('#ec-lang'),link=root.querySelector('#ec-open');
 const cards=()=>[...people.children];
 let next=cards().length;
 function refresh(){
  const dest=new URL(link.href);dest.searchParams.set('dil',lang.value);link.href=dest.href;
  root.querySelectorAll('[data-copy]').forEach(box=>box.hidden=box.dataset.copy!==lang.value);
  cards().forEach((card,i)=>{
   card.querySelector('h2 span').textContent=i+1;
   card.querySelector('.ec-up').disabled=i===0;
   card.querySelector('.ec-down').disabled=i===people.children.length-1;
   card.querySelector('.ec-remove').disabled=people.children.length===1;
  })
 }
 lang.onchange=refresh;
 root.querySelector('#ec-add').onclick=()=>{
  const card=root.querySelector('#ec-template').content.firstElementChild.cloneNode(true);
  card.querySelectorAll('[name]').forEach(n=>n.name=n.name.replace('[NEW]','['+next+']'));next++;
  people.append(card);refresh();card.querySelector('input[type=text]').focus()
 };
 people.onclick=e=>{
  const btn=e.target.closest('button'),card=e.target.closest('.ec-person');
  if(!btn||!card)return;
  const img=card.querySelector('.ec-photo img'),value=card.querySelector('.ec-photo input');
  if(btn.matches('.ec-select')){
   const frame=wp.media({title:'Kişi fotoğrafı',library:{type:'image'},button:{text:'Bu fotoğrafı kullan'},multiple:false});
   frame.on('select',()=>{const item=frame.state().get('selection').first().toJSON();value.value=item.id;img.src=item.sizes?.medium?.url||item.url;img.hidden=false});
   frame.open();return
  }
  if(btn.matches('.ec-clear')){value.value='';img.hidden=true;img.removeAttribute('src');return}
  if(btn.matches('.ec-remove')){
   if(!confirm('Bu kişi ve tüm dil metinleri kaydettiğinizde silinecek. Devam edilsin mi?'))return;
   const target=card.nextElementSibling||card.previousElementSibling;
   card.remove();refresh();target.querySelector('h2').focus();return
  }
  if(btn.matches('.ec-up'))card.previousElementSibling.before(card);
  if(btn.matches('.ec-down'))card.nextElementSibling.after(card);
  refresh();card.querySelector('h2').focus()
 };
 root.addEventListener('invalid',e=>{const details=e.target.closest('details');if(details)details.open=true},true);
 refresh()
})();
