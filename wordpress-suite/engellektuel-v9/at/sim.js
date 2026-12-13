'use strict';
const $=id=>document.getElementById(id);
const t=simCopy;
const strengths=new Intl.NumberFormat(document.documentElement.lang,{style:'percent'});
const effects=['green','red','blue','grey','contrast','blur'].map((key,i)=>[
 t[key],['#be9843 50%,#7b673e 50%','#a88938 50%,#695832 50%','#52a499 50%,#de707b 50%','#333 50%,#ccc 50%','#91a0b7 50%,#ccd5e1 50%','#365a9c,#eff5ff'][i],
 t[key],t[key+'Tip'],[[.367,.861,-.228,.28,.673,.047,-.012,.043,.969],[.152,1.053,-.205,.115,.786,.099,-.004,-.048,1.052],[1.256,-.077,-.179,-.078,.931,.147,.005,.691,.304]][i]
]);
const normal=[1,0,0,0,1,0,0,0,1];
let fxOn=true,mode=0,localImage='';
function paint(){
 const power=Number($('strength').value)/100;
 $('pct').textContent=strengths.format(power);
 const [name,,title,body,m]=effects[mode];
 $('filteredLabel').textContent=name+' · '+strengths.format(power);
 if(m){
  const values=m.map((n,i)=>n*power+normal[i]*(1-power));
  $('matrix').setAttribute('values',[...values.slice(0,3),0,0,...values.slice(3,6),0,0,...values.slice(6),0,0,0,0,0,1,0].join(' '));
 }
 $('filtered').style.filter=!power?'none':m?'url(#vision)':mode===3?'grayscale('+power+')':mode===4?'contrast('+(1-power*.7)+')':'blur('+(power*3.5)+'px)';
 const live=$('comparison').hidden;
 $('liveFrame').style.filter=fxOn&&live?$('filtered').style.filter:'none';
 $('fxStatus').textContent=live&&!fxOn?t.on:name+' · '+strengths.format(power);
 $('better').hidden=live||!!localImage; $('tip').hidden=live;
 const head=document.createElement('strong');head.textContent=title;
 $('tip').replaceChildren(head,document.createTextNode(body));

}
function sample(){
 for(const id of ['original','filtered']){
  if(!localImage)$(id).replaceChildren($('scene').content.cloneNode(true));
  else {const img=new Image();img.alt=t.upload;img.src=localImage;$(id).replaceChildren(img)}
 }
 $('sampleTitle').textContent=localImage?t.upload:t.sample;
 $('remove').hidden=!localImage;paint();
}
effects.forEach(([name,color],i)=>{
 const label=document.createElement('label');label.className='choice';
 const radio=document.createElement('input');radio.type='radio';radio.name='effect';radio.value=i;radio.checked=i===0;
 radio.onchange=()=>{mode=i;filterPower(true)};
 const icon=document.createElement('span');icon.className='swatch';icon.style.background='linear-gradient(120deg,'+color+')';
 label.append(radio,icon,document.createTextNode(name));$('choices').append(label);
});
$('strength').oninput=()=>filterPower(true);
$('fix').onchange=()=>{
 document.querySelector('.pair').classList.toggle('tagged',$('fix').checked);

};
let selectId=0;
function removeImage(){
 selectId++;if(localImage)URL.revokeObjectURL(localImage);localImage='';$('file').value='';$('fileMessage').textContent='';sample();
}
$('remove').onclick=()=>{removeImage();$('pick').focus()};
$('reset').onclick=()=>{completed.clear();resetExercises();mode=0;$('choices').querySelector('input').checked=true;$('strength').value=100;$('fix').checked=false;$('fix').onchange();removeImage();startStory(0);filterPower(true)};
$('pick').onclick=()=>$('file').click();
$('file').onchange=async()=>{
 const file=$('file').files[0];if(!file)return;
 const current=++selectId;$('file').value='';$('fileMessage').textContent='';
 const err=t.imageNote;
 if(!['image/png','image/webp','image/jpeg'].includes(file.type)||file.size>8388608){$('fileMessage').textContent=err;return}
 const url=URL.createObjectURL(file);const img=new Image();img.src=url;
 try{await img.decode();if(img.naturalWidth*img.naturalHeight>16000000||current!==selectId)throw Error();
 if(localImage)URL.revokeObjectURL(localImage);localImage=url;sample()}
 catch{URL.revokeObjectURL(url);if(current===selectId)$('fileMessage').textContent=err}
};
sample();
const trips=[
 ['Büyükada',75,['10.00','13.00','16.00'],1],
 ['Heybeliada',60,['09.30','12.30','17.00'],0],
 ['Burgazada',50,['10.30','14.00','18.00'],2]
];
let island=0,guests=1,chosen=-1;
const drawing=$('scene').content.querySelector('svg').cloneNode(true);
drawing.setAttribute('preserveAspectRatio','xMidYMid slice');drawing.setAttribute('aria-hidden','true');$('view98').append(drawing);
function filterPower(on){
 fxOn=on;
 $('toggleFx').textContent=on?t.off:t.on;
 $('toggleFx').setAttribute('aria-pressed',String(on));
 paint();
}
$('toggleFx').onclick=()=>filterPower(!fxOn);
function stage(live){
 $('liveTab').setAttribute('aria-pressed',String(live));$('compareTab').setAttribute('aria-pressed',String(!live));
 $('demoStage').hidden=!live;$('comparison').hidden=live;
 paint();
}
$('liveTab').onclick=()=>stage(true);$('compareTab').onclick=()=>stage(false);
function dropdown(open){
 $('routeList').hidden=!open;$('routes').setAttribute('aria-expanded',String(open));
 if(open)$('routeList').querySelector('[aria-pressed=true]').focus();
}
$('routes').onclick=()=>dropdown($('routeList').hidden);
document.addEventListener('click',e=>{if(!e.target.closest('.drop'))dropdown(false)});
document.addEventListener('focusin',e=>{if(!e.target.closest('.drop'))dropdown(false)});
$('routeList').onkeydown=e=>{
 const buttons=[...$('routeList').querySelectorAll('button')];
 if(e.key==='Escape'){e.preventDefault();dropdown(false);$('routes').focus()}
 if(['ArrowDown','ArrowUp'].includes(e.key)){
  e.preventDefault();buttons[(buttons.indexOf(document.activeElement)+(e.key==='ArrowUp'?-1:1)+buttons.length)%buttons.length].focus();
 }
};
function warn(text){
 $('warning').textContent=text;
 $('travelDay').removeAttribute('aria-invalid');$('travelDay').removeAttribute('aria-describedby');
}
const stories=[
 {from:'Derya · '+t.today+' 08.15',title:t.wedding,msg:t.invitation,place:t.hall,day:t.tomorrow,n:2,to:1,walk:15,end:840,fx:0,aid:t.ferryAid,learn:t.ferryLearn},
 {from:'Deniz · '+t.library,title:t.reader,msg:t.readerNote,task:t.readerTask,fx:4,aid:t.joinAid,learn:t.joinLearn},
 {from:t.list,title:t.breakfast,msg:t.shopNote,task:t.shopTask,fx:5,aid:t.shopAid,learn:t.shopLearn}
];
let current=0;
const completed=new Set();
const tabs=[...$('stories').children];
const clock=m=>String(Math.floor(m/60)).padStart(2,'0')+'.'+String(m%60).padStart(2,'0');
function arrival(i){const [h,m]=trips[island][2][i].split('.').map(Number);return h*60+m+trips[island][1]}
function seats(i){return i===trips[island][3]?0:8-i}
function summary(){
 $('count').textContent=guests;
 $('minus').disabled=guests===1;$('plus').disabled=guests===6;
 $('summary98').textContent=t.passengers+' · '+guests+' · '+(chosen<0?t.noTrip:t.arrival+' '+clock(arrival(chosen)));
 [...$('timeList').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===chosen)));
}
function renderTrip(){
 const [name,duration,hours]=trips[island];
 $('destination').textContent='Kadıköy → '+name;$('duration').textContent=duration+' '+t.minutes;
 $('routeList').querySelectorAll('button').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===island)));
 $('timeList').replaceChildren();
 hours.forEach((h,i)=>{
  const b=document.createElement('button');b.type='button';
  const n=seats(i),label=n?t.available:t.full,detail=t.arrival+' '+clock(arrival(i));
  b.setAttribute('aria-label',h+' · '+label+' · '+detail);
  b.innerHTML='<i aria-hidden="true"></i>'+h+' <small>'+label+'</small><span>'+detail+'</span>';
  if(!n)b.className='full';
  b.onclick=()=>{
   if(n<guests){chosen=-1;summary();warn(h+' · '+label+'. '+t.chooseTrip);return}
   chosen=i;warn('');summary();
  };$('timeList').append(b);
 });
 $('booking').hidden=false;$('ticket').hidden=true;chosen=-1;warn('');summary();
}
$('routeList').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
 island=i;dropdown(false);renderTrip();$('routes').focus();
});
$('travelDay').onchange=renderTrip;
function resizeGroup(delta){guests+=delta;warn('');if(chosen>=0&&guests>seats(chosen)){chosen=-1;warn(t.chooseTrip)}summary()}
$('plus').onclick=()=>resizeGroup(1);
$('minus').onclick=()=>resizeGroup(-1);
$('booking').onsubmit=e=>{
 e.preventDefault();
 const c=stories[current];
 function problem(msg,el){warn(msg);el.focus()}
 if(island!==c.to)return problem(t.routes+' · '+trips[c.to][0],$('routes'));
 if($('travelDay').value!==c.day){problem(t.wrongDay+' '+c.day,$('travelDay'));$('travelDay').setAttribute('aria-invalid','true');$('travelDay').setAttribute('aria-describedby','warning');return}
 if(guests!==c.n)return problem(t.passengers+' · '+c.n,guests<c.n?$('plus'):$('minus'));
 if(chosen<0)return problem(t.chooseTrip,$('timeList').firstChild);
 const dock=arrival(chosen),finish=dock+c.walk,left=c.end-finish;
 if(left<0)return problem(t.arrival+' '+clock(finish)+' · '+t.tooLate,$('timeList').children[chosen]);
 finishScene(t.weddingDone,c.day+' · '+t.passengers+' '+guests+' · Kadıköy '+trips[island][2][chosen]+' → '+trips[island][0]+' '+clock(dock)+' → '+c.place+' '+clock(finish)+' · '+t.early+' '+left+' '+t.minutes);

};
function finishScene(head,body){
 const c=stories[current];
 completed.add(current);markTabs();
 $('ticketHeading').textContent=head;$('ticketText').textContent=body;
 $('lesson').textContent=t.support+' — '+c.aid+'. '+c.learn;
 $('newTrip').textContent=completed.size===3?t.restart:t.next+' →';
 $('liveFrame').hidden=true;$('ticket').hidden=false;document.querySelector('.trialhead').hidden=true;$('ticketHeading').focus();
};
function showDesk(){$('liveFrame').hidden=false;$('ticket').hidden=true;document.querySelector('.trialhead').hidden=false}
$('editTrip').onclick=()=>{showDesk();warn('');$(['travelDay','demoName','bagTitle'][current]).focus()};
function markTabs(){tabs.forEach((t,i)=>{t.setAttribute('aria-pressed',String(i===current));t.textContent=(completed.has(i)?'✓ ':'')+t.textContent.replace(/^✓ /,'')})}
function assist(){
 const on=$('help').checked;
 $('timeList').classList.toggle('labeled',on&&current===0);
 $('joinScene').classList.toggle('supported',on);if(current===1&&attempted)validateForm(false);
 $('shopScene').classList.toggle('supported',on);
}
$('help').onchange=assist;
function startStory(i){
 current=i;const c=stories[i];markTabs();
 $('sender').textContent=c.from;$('story').textContent=c.title;$('note').textContent=c.msg;
 $('walk').textContent=c.task||t.walk+' · '+c.walk+' '+t.minutes;
 $('aidName').textContent=c.aid;$('help').checked=false;assist();
 ['ferryScene','joinScene','shopScene'].forEach((id,n)=>$(id).hidden=n!==i);
 dropdown(false);showDesk();if(i===0){const old=chosen;renderTrip();chosen=old;summary()};if(i===2)updateCart();
 mode=c.fx;$('choices').querySelectorAll('input')[mode].checked=true;$('strength').value=i===2?30:i===1?45:100;filterPower(true);
}
tabs.forEach((t,i)=>t.onclick=()=>{if(i!==current){startStory(i);$('story').focus()}});
$('newTrip').onclick=()=>{if(completed.size===3){completed.clear();resetExercises();startStory(0)}else startStory([1,2,3].map(n=>(current+n)%3).find(i=>!completed.has(i)));$('story').focus()};
let attempted=false;
function validateForm(move){
 const name=$('demoName'),mail=$('demoEmail'),kind=$('joinDemo').elements.kind;
 const fields=[
 [name,'nameErr',name.value.trim().replace(/\s+/g,' ').toLocaleLowerCase('tr')==='deniz kaya',t.nameFix],
 [mail,'mailErr',mail.value.trim().toLowerCase()==='deniz@example.com',t.mailFix],
 [$('formats').querySelector('input'),'kindErr',kind.value==='audio',t.audioFix]
 ];
 let first=null,number=0;
 for(const [input,id,valid,hint] of fields){
  if(!valid){number++;if(!first)first=input}
  const nodes=id==='kindErr'?[...kind]:[input];
  nodes.forEach(n=>n.setAttribute('aria-invalid',String(!valid)));
  $(id).textContent=valid?'':$('help').checked?'⚠ '+hint:t.invalid;
 }
 $('joinError').textContent=number?t.invalid+' ('+number+')':'';
 if(first&&move)first.focus();
 return !first;
}
$('fillDemo').onclick=()=>{
 $('joinDemo').reset();$('demoName').value='Deniz Kaya';$('demoEmail').value='deniz.example.com';
 attempted=true;validateForm(true);
};
$('joinDemo').oninput=()=>{if(attempted)validateForm(false)};
$('joinDemo').onsubmit=e=>{
 e.preventDefault();attempted=true;
 if(validateForm(true))finishScene(t.readerDone,t.audio+' · '+t.disclaimer);
};
const products=[
 [t.milk,'500 ml',24,'🥛','#eff6ff'],
 [t.milk,'1 L',40,'🥛','#e2f6f7'],
 [t.bread,'400 g',25,'🍞','#fff2d5'],
 [t.eggs,'6 ×',48,'🥚','#f7ebde']
];
const cart=[0,0,0,0];
const money=n=>n+' TL';
const cost=()=>cart.reduce((sum,n,i)=>sum+n*products[i][2],0);
const fullName=i=>products[i][0]+' · '+products[i][1];
$('items').innerHTML=products.map(([name,size,price,emoji,color],i)=>
 '<div class="product"><div class="illustration" style="background:'+color+'"><span aria-hidden="true">'+emoji+'</span><strong>'+size+'</strong></div><h3>'+name+'</h3><b>'+money(price)+'</b><button type="button" aria-label="'+fullName(i)+' · '+t.add+'">'+t.add+'</button></div>').join('');
function updateCart(msg=''){
 const qty=cart.reduce((a,b)=>a+b,0);
 $('goCart').textContent=t.basket+' ('+qty+')';
 $('cartRows').innerHTML=qty?cart.map((n,i)=>n?
 '<div class="lineItem"><span>'+fullName(i)+'</span><div class="qty"><button data-i="'+i+'" data-step="-1" aria-label="'+fullName(i)+' −">−</button><b>'+n+'</b><button data-i="'+i+'" data-step="1" aria-label="'+fullName(i)+' +">+</button></div><strong>'+money(n*products[i][2])+'</strong><button class="removeOne" data-i="'+i+'" data-step="0" aria-label="'+fullName(i)+' · '+t.remove+'">'+t.remove+'</button></div>':'').join(''):'<p>'+t.empty+'</p>';
 $('total').textContent=money(cost());
 $('checkout').disabled=!qty;
 $('shopNotice').textContent=msg+(cost()>110?' · '+t.budget+' 110 TL (+'+money(cost()-110)+')':'');
}
function changeQty(i,step,returnFocus){
 if(step===1&&cart[i]>=9){$('shopNotice').textContent=t.limit;return}
 cart[i]=step?cart[i]+step:0;
 updateCart(fullName(i)+' · '+cart[i]+' · '+t.total+' '+money(cost()));
 if(returnFocus)($('cartRows').querySelector('[data-i="'+i+'"][data-step="'+step+'"]')||$('bagTitle')).focus();
}
$('items').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>changeQty(i,1,false));
$('cartRows').onclick=e=>{const b=e.target.closest('button');if(b)changeQty(+b.dataset.i,+b.dataset.step,true)};
$('goCart').onclick=()=>{$('bagTitle').focus();$('bagTitle').scrollIntoView({block:'center'})};
$('checkout').onclick=()=>{
 const problems=[];
 if(cart[0]||cart[3]||cart[1]!==2||cart[2]!==1)problems.push(t.listError+' '+t.shopNote);
 if(cost()>110)problems.push(t.budget+' 110 TL (+'+money(cost()-110)+')');
 if(problems.length){$('shopNotice').textContent=problems.join(' ');$('shopNotice').focus();return}
 finishScene(t.shopDone,t.total+' '+money(cost())+' · '+t.budget+' 110 TL · '+t.disclaimer);

};
$('shopNotice').tabIndex=-1;
function resetExercises(){
 island=0;guests=1;chosen=-1;$('travelDay').value='';cart.fill(0);updateCart();attempted=false;
 $('joinDemo').reset();$('joinDemo').querySelectorAll('[aria-invalid]').forEach(n=>n.removeAttribute('aria-invalid'));
 $('joinDemo').querySelectorAll('.errorText,#joinError').forEach(n=>n.textContent='');
}
startStory(0);
