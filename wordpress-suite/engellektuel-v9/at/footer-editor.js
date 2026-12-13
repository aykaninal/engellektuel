(()=>{
const form=document.getElementById('ef-form');
if(!form)return;
const q=s=>form.querySelector(s), doc=q('#ef-doc');
let dirty=false;
function update(){
 if(doc){
  doc.replaceChildren();
  const add=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;doc.append(e)};
  add('h2',q('input[name="eng[title]"]').value);
  for(const row of q('textarea').value.split('\n').map(x=>x.trim()).filter(Boolean))
   add(row.startsWith('### ')?'h4':row.startsWith('## ')?'h3':'p',row.replace(/^#{2,3} /,''));
  return;
 }
 const text=k=>q('[data-label="'+k+'"]').value;
 for(const k of ['copyright','about'])q('[data-out="'+k+'"]').textContent=text(k);
 q('[data-out="links"]').textContent=['privacy','cookies','access'].map(text).filter(Boolean).join(' · ');
 for(const field of form.querySelectorAll('fieldset')){
  const tile=q('[data-preview="'+field.dataset.network+'"]');
  tile.hidden=!field.querySelector('[type=checkbox]').checked;
  const custom=!!Number(field.querySelector('[type=hidden]').value);
  tile.querySelector('svg').style.display=custom?'none':'';
  tile.querySelector('img').hidden=!custom;
 }
}
for(const field of form.querySelectorAll('fieldset')){
 const input=field.querySelector('[type=hidden]');
 const link=field.querySelector('[type=url]');
 const label=field.querySelector('label').textContent.trim();
 function select(id,url){input.value=id;if(url)q('[data-preview="'+field.dataset.network+'"] img').src=url;dirty=true;update()}
 field.querySelector('.choose').onclick=()=>{
  const picker=wp.media({title:label+' simgesi',multiple:false,library:{type:['image/png','image/jpeg','image/webp']},button:{text:'Simgeyi kullan'}});
  picker.on('select',()=>{const img=picker.state().get('selection').first().toJSON();select(img.id,img.sizes?.thumbnail?.url||img.url)});
  picker.open()
 };
 field.querySelector('.reset').onclick=()=>select(0);
 for(const b of field.querySelectorAll('button'))b.setAttribute('aria-label',label+' · '+b.textContent);
}
form.addEventListener('input',()=>{dirty=true;update()});
form.addEventListener('submit',e=>{
 if(e.submitter?.value==='restore'&&!confirm('Bu dildeki özel yayın kaldırılacak. Devam edilsin mi?')){e.preventDefault();return}
 dirty=false
});
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});
update()
})();
