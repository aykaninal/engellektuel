'use strict';
const $=id=>document.getElementById(id);
const effects=[
['Yeşil duyarlılığı','#be9843 50%,#7b673e 50%','Kırmızı ve yeşil işaretler benzeşebilir.','Müsait ve dolu saatleri nokta renklerine bakmadan ayırabiliyor musunuz? Durum etiketi ekleyip yeniden deneyin.',[.367,.861,-.228,.28,.673,.047,-.012,.043,.969]],
['Kırmızı duyarlılığı','#a88938 50%,#695832 50%','Bazı kırmızı tonlar daha koyu görünebilir.','Hata metinlerini bir uyarı simgesi ve açık bir açıklamayla destekleyin.',[.152,1.053,-.205,.115,.786,.099,-.004,-.048,1.052]],
['Mavi duyarlılığı','#52a499 50%,#de707b 50%','Bazı mavi ve yeşil tonlar yaklaşabilir.','Harita ve grafiklerde renklerle birlikte desenler veya doğrudan etiketler kullanın.',[1.256,-.077,-.179,-.078,.931,.147,.005,.691,.304]],
['Gri tonlar','#333 50%,#ccc 50%','Renk bilgisini kaldırınca ne kalıyor?','Yalnızca renkle verilen durum bilgisini sınayın. Metin veya şekille ikinci bir ipucu sunun.'],
['Düşük kontrast','#91a0b7 50%,#ccd5e1 50%','İnce yazılar arka planda kaybolabilir.','Kartın alt metnini kontrol edin. Metin ve zemin renklerinin kontrastını ayrıca ölçün.'],
['Bulanıklık','#365a9c,#eff5ff','Küçük ayrıntılar seçilemeyebilir.','Harflerin ve saatlerin birbirine karışıp karışmadığına bakın. Yazı büyütmeyi engellemeyin.']
];
const normal=[1,0,0,0,1,0,0,0,1];
let fxOn=true,mode=0,localImage='';
function paint(){
 const power=Number($('strength').value)/100;
 $('pct').textContent='%'+$('strength').value;
 const [name,,title,body,m]=effects[mode];
 $('filteredLabel').textContent=name+' · %'+$('strength').value;
 if(m){
  const values=m.map((n,i)=>n*power+normal[i]*(1-power));
  $('matrix').setAttribute('values',[...values.slice(0,3),0,0,...values.slice(3,6),0,0,...values.slice(6),0,0,0,0,0,1,0].join(' '));
 }
 $('filtered').style.filter=!power?'none':m?'url(#vision)':mode===3?'grayscale('+power+')':mode===4?'contrast('+(1-power*.7)+')':'blur('+(power*3.5)+'px)';
 const live=$('comparison').hidden;
 $('liveFrame').style.filter=fxOn&&live?$('filtered').style.filter:'none';
 $('fxStatus').textContent=live&&!fxOn?'Filtre kapalı':name+' · %'+$('strength').value;
 $('better').hidden=live||!!localImage; $('tip').hidden=live;
 const head=document.createElement('strong');head.textContent=title;
 $('tip').replaceChildren(head,document.createTextNode(live?(mode===0?'Dolu seferi seçmeyi deneyin. Ardından saatlerin altına durum etiketlerini ekleyin. Dolu seferi bu kez tıklamadan bulabiliyor musunuz?':body):localImage?['Önemli bilgileri renkten bağımsız ayırt edebiliyor musunuz?',...effects.slice(1).map(e=>e[3])][mode]:body));
}
function sample(){
 for(const id of ['original','filtered']){
  if(!localImage)$(id).replaceChildren($('scene').content.cloneNode(true));
  else {const img=new Image();img.alt='Seçtiğiniz ekran görüntüsü';img.src=localImage;$(id).replaceChildren(img)}
 }
 $('sampleTitle').textContent=localImage?'Ekran görüntünüz':'Örnek etkinlik sayfası';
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
 const err='En fazla 8 MB ve 16 megapiksel boyutunda PNG, JPEG veya WebP seçin.';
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
 $('toggleFx').textContent=on?'Filtreyi kapat':'Filtreyi aç';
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
 {from:'Derya · Bugün 08.15',title:'Nikâha yetişebilecek misiniz?',msg:'“Yarın Heybeliada’da evleniyoruz! Ece’yle birlikte geliyorsunuz, değil mi? Saat 14.00’te kapılar kapanıyor. İkinizi de ön sırada görmek istiyorum.”',place:'Nikâh salonu',day:'Yarın',n:2,to:1,walk:15,end:840,fx:0,aid:'Sefer durumunu yazıyla göster',learn:'Kırmızı ve yeşil noktalar birbirine benzeyebilir. “Dolu” ve “Müsait” etiketleri, seferi renge bakmadan seçmeyi sağlar.'},
 {from:'Deniz · Kütüphane kaydı',title:'İlk sesli kitabımı dinlemek istiyorum',msg:'“Kütüphaneye üye olmama yardım eder misin? Başvuru formunu doldurdum ama bir yerde hata var.”',task:'Örneği doldur düğmesine basın. E-postayı deniz@example.com olarak düzeltin ve sesli kitabı seçin.',fx:4,aid:'Etiketleri belirginleştir ve hataları açıkla',learn:'Kalıcı etiketler ve alanın hemen yanındaki düzeltme önerileri, bilgileri tekrar girmeden hatayı bulmayı kolaylaştırır.'},
 {from:'Ev arkadaşınız · Alışveriş listesi',title:'Kahvaltı için eksikleri tamamlayın',msg:'“İki kutu 1 litrelik süt ve bir tam buğday ekmeği alır mısın? Evde yumurta var. En fazla 110 TL harcayabiliriz.”',task:'Sepete yalnızca listedekileri ekleyin. Paket boyutunu ve toplam tutarı kontrol edin.',fx:5,aid:'Paket boyutlarını ve sepet düğmelerini büyüt',learn:'Büyük paket etiketleri benzer ürünleri ayırmayı kolaylaştırır. Geniş ve aralıklı düğmelerle miktarı daha rahat değiştirebilirsiniz.'}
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
 $('summary98').textContent=guests+' yolcu · '+(chosen<0?'Sefer seçilmedi':'İskeleye varış '+clock(arrival(chosen)));
 [...$('timeList').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===chosen)));
}
function renderTrip(){
 const [name,duration,hours]=trips[island];
 $('destination').textContent='Kadıköy → '+name;$('duration').textContent=duration+' dakika';
 $('routeList').querySelectorAll('button').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===island)));
 $('timeList').replaceChildren();
 hours.forEach((h,i)=>{
  const b=document.createElement('button');b.type='button';
  const n=seats(i),label=n?'Müsait':'Dolu',detail='Varış '+clock(arrival(i));
  b.setAttribute('aria-label',h+' · '+label+' · '+detail);
  b.innerHTML='<i aria-hidden="true"></i>'+h+' <small>'+label+'</small><span>'+detail+'</span>';
  if(!n)b.className='full';
  b.onclick=()=>{
   if(n<guests){chosen=-1;summary();warn(h+(n?' seferinde sadece '+n+' yer kaldı.':' seferi dolu.')+' Başka bir saat seçin.'+(current===0&&!$('help').checked?' Gişenin üstünden sefer durumunu yazıyla gösterebilirsiniz.':''));return}
   chosen=i;warn('');summary();
  };$('timeList').append(b);
 });
 $('booking').hidden=false;$('ticket').hidden=true;chosen=-1;warn('');summary();
}
$('routeList').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
 island=i;dropdown(false);renderTrip();$('routes').focus();
});
$('travelDay').onchange=renderTrip;
function resizeGroup(delta){guests+=delta;warn('');if(chosen>=0&&guests>seats(chosen)){chosen=-1;warn('Bu seferde grubunuz için yeterli yer kalmadı. Başka bir saat seçin.')}summary()}
$('plus').onclick=()=>resizeGroup(1);
$('minus').onclick=()=>resizeGroup(-1);
$('booking').onsubmit=e=>{
 e.preventDefault();
 const c=stories[current];
 function problem(msg,el){warn(msg);el.focus()}
 if(island!==c.to)return problem('Bu vapur '+trips[island][0]+' yönüne gidiyor. Rotalar menüsünden '+trips[c.to][0]+' seferlerine bakın.',$('routes'));
 if($('travelDay').value!==c.day){problem('Mesajdaki yolculuk gününü seçin. Doğru seçenek “'+c.day+'”.',$('travelDay'));$('travelDay').setAttribute('aria-invalid','true');$('travelDay').setAttribute('aria-describedby','warning');return}
 if(guests!==c.n)return problem('Bu yolculuk için '+c.n+' kişilik yer gerekiyor. Yolcu sayısını değiştirin.',guests<c.n?$('plus'):$('minus'));
 if(chosen<0)return problem('Grubunuza uygun bir sefer seçin.',$('timeList').firstChild);
 const dock=arrival(chosen),finish=dock+c.walk,left=c.end-finish;
 if(left<0)return problem('İskeleye varış saatiniz '+clock(dock)+'. '+c.walk+' dakikalık yürüyüşle saat '+clock(finish)+' oluyor. '+(Math.floor(-left/60)?Math.floor(-left/60)+' saat ':'')+(-left%60?(-left%60)+' dakika ':'')+'geç kalıyorsunuz. Daha erken bir sefer deneyin.',$('timeList').children[chosen]);
 finishScene('Ön sıradaki yerinize yetiştiniz!',c.day+' · '+guests+' yolcu · Kadıköy '+trips[island][2][chosen]+' → '+trips[island][0]+' '+clock(dock)+' → '+c.place+' '+clock(finish)+'. '+left+' dakika erken vardınız.');
};
function finishScene(head,body){
 const c=stories[current];
 completed.add(current);markTabs();
 $('ticketHeading').textContent=head;$('ticketText').textContent=body;
 $('lesson').textContent=($('help').checked?'Kullandığınız destek':'Tekrar denerken açabileceğiniz destek')+' — '+c.aid+'. '+c.learn;
 $('newTrip').textContent=completed.size===3?'Baştan oyna':'Sonraki görev →';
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
 $('walk').textContent=c.task||'İskeleden yürüyüş · '+c.walk+' dakika';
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
 [name,'nameErr',name.value.trim().replace(/\s+/g,' ').toLocaleLowerCase('tr')==='deniz kaya','Ad soyad alanına Deniz Kaya yazın.'],
 [mail,'mailErr',mail.value.trim().toLowerCase()==='deniz@example.com','E-posta adresi deniz@example.com olmalı.'],
 [$('formats').querySelector('input'),'kindErr',kind.value==='audio','İçerik türü olarak Sesli kitap seçin.']
 ];
 let first=null,number=0;
 for(const [input,id,valid,hint] of fields){
  if(!valid){number++;if(!first)first=input}
  const nodes=id==='kindErr'?[...kind]:[input];
  nodes.forEach(n=>n.setAttribute('aria-invalid',String(!valid)));
  $(id).textContent=valid?'':$('help').checked?'⚠ '+hint:'Bu alanı kontrol edin.';
 }
 $('joinError').textContent=number?number+' alanı düzeltin.'+($('help').checked?'':' Yardım için yukarıdaki hata açıklamalarını açın.'):'';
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
 if(validateForm(true))finishScene('Deniz’in kütüphane kaydı hazır','Örnek başvuruyu tamamladınız. Deniz artık sesli kitap seçebilir. Gerçek bir hesap oluşturulmadı.');
};
const products=[
 ['Günlük süt','500 ml',24,'🥛','#eff6ff'],
 ['Günlük süt','1 litre',40,'🥛','#e2f6f7'],
 ['Tam buğday ekmeği','400 g',25,'🍞','#fff2d5'],
 ['Yumurta','6 adet',48,'🥚','#f7ebde']
];
const cart=[0,0,0,0];
const money=n=>n+' TL';
const cost=()=>cart.reduce((sum,n,i)=>sum+n*products[i][2],0);
const fullName=i=>products[i][0]+' · '+products[i][1];
$('items').innerHTML=products.map(([name,size,price,emoji,color],i)=>
 '<div class="product"><div class="illustration" style="background:'+color+'"><span aria-hidden="true">'+emoji+'</span><strong>'+size+'</strong></div><h3>'+name+'</h3><b>'+money(price)+'</b><button type="button" aria-label="'+fullName(i)+' sepete ekle">Sepete ekle</button></div>').join('');
function updateCart(msg=''){
 const qty=cart.reduce((a,b)=>a+b,0);
 $('goCart').textContent='Sepetim ('+qty+')';
 $('cartRows').innerHTML=qty?cart.map((n,i)=>n?
 '<div class="lineItem"><span>'+fullName(i)+'</span><div class="qty"><button data-i="'+i+'" data-step="-1" aria-label="'+fullName(i)+' azalt">−</button><b>'+n+'</b><button data-i="'+i+'" data-step="1" aria-label="'+fullName(i)+' artır">+</button></div><strong>'+money(n*products[i][2])+'</strong><button class="removeOne" data-i="'+i+'" data-step="0" aria-label="'+fullName(i)+' sepetten çıkar">Çıkar</button></div>':'').join(''):'<p>Sepetiniz boş.</p>';
 $('total').textContent=money(cost());
 $('checkout').disabled=!qty;
 $('shopNotice').textContent=msg+(cost()>110?' Bütçeyi '+money(cost()-110)+' aştınız.':'');
}
function changeQty(i,step,returnFocus){
 if(step===1&&cart[i]>=9){$('shopNotice').textContent='Her üründen en fazla 9 adet ekleyebilirsiniz.';return}
 cart[i]=step?cart[i]+step:0;
 updateCart(fullName(i)+(cart[i]?' · '+cart[i]+' adet.':' sepetten çıkarıldı.')+' Toplam '+money(cost())+'.');
 if(returnFocus)($('cartRows').querySelector('[data-i="'+i+'"][data-step="'+step+'"]')||$('bagTitle')).focus();
}
$('items').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>changeQty(i,1,false));
$('cartRows').onclick=e=>{const b=e.target.closest('button');if(b)changeQty(+b.dataset.i,+b.dataset.step,true)};
$('goCart').onclick=()=>{$('bagTitle').focus();$('bagTitle').scrollIntoView({block:'center'})};
$('checkout').onclick=()=>{
 const problems=[];
 if(cart[0])problems.push('500 ml yerine 1 litrelik süt seçin.');
 if(cart[3])problems.push('Yumurta listede yok.');
 if(cart[1]!==2)problems.push('1 litrelik sütten iki kutu gerekli.');
 if(cart[2]!==1)problems.push('Tam buğday ekmeğinden bir tane gerekli.');
 if(cost()>110)problems.push('Bütçeyi '+money(cost()-110)+' aştınız.');
 if(problems.length){$('shopNotice').textContent=problems.join(' ');$('shopNotice').focus();return}
 finishScene('Kahvaltı sepeti hazır','İki kutu 1 litrelik süt ve bir tam buğday ekmeği toplam '+money(cost())+' tuttu. Bütçenizden '+money(110-cost())+' kaldı. Ödeme alınmadı.');
};
$('shopNotice').tabIndex=-1;
function resetExercises(){
 island=0;guests=1;chosen=-1;$('travelDay').value='';cart.fill(0);updateCart();attempted=false;
 $('joinDemo').reset();$('joinDemo').querySelectorAll('[aria-invalid]').forEach(n=>n.removeAttribute('aria-invalid'));
 $('joinDemo').querySelectorAll('.errorText,#joinError').forEach(n=>n.textContent='');
}
startStory(0);

;(()=>{
const $=id=>document.getElementById(id),select=$('language'),words={"tr": {"8": "Dil", "10": "Simülatör", "11": "Eğitim"}, "en": {"8": "Language", "10": "Simulator", "11": "Course"}, "de": {"8": "Sprache", "10": "Simulator", "11": "Kurs"}, "fr": {"8": "Langue", "10": "Simulateur", "11": "Formation"}, "ru": {"8": "Язык", "10": "Симулятор", "11": "Курс"}, "az": {"8": "Dil", "10": "Simulyator", "11": "Təlim"}, "tk": {"8": "Dil", "10": "Simulýator", "11": "Okuw"}, "ar": {"8": "اللغة", "10": "المحاكي", "11": "التدريب"}, "fa": {"8": "زبان", "10": "شبیه‌ساز", "11": "آموزش"}, "zh": {"8": "语言", "10": "模拟器", "11": "课程"}, "el": {"8": "Γλώσσα", "10": "Προσομοιωτής", "11": "Εκπαίδευση"}, "es": {"8": "Idioma", "10": "Simulador", "11": "Curso"}};
let t;
const shellWords={"tr": {"brandLogo": "4862389aa96c54e353fc.png", "navServices": "Çözümler", "navBlog": "Blog", "navGuide": "Kullanım kılavuzu", "navContact": "İletişim", "navDemo": "Canlı demo", "login": "Giriş yap", "signup": "Üye ol", "footerLogo": "4e90bdf76de2484a5172.png", "waText": "WhatsApp ile iletişim", "footGroup0": "Çözümler", "foot0a": "Erişilebilirlik menüsü", "foot0b": "Çerez yönetimi", "foot0c": "İki hizmet birlikte", "footGroup1": "Kaynaklar", "foot1a": "Canlı demo", "foot1b": "Sitene ekle", "foot1c": "Kullanım kılavuzu", "foot1d": "Blog", "footGroup2": "Engellektüel", "foot2a": "Hakkımızda", "foot2b": "İletişim", "foot2c": "Gizlilik politikası", "foot2d": "Çerez politikası", "copyright": "© Engellektüel", "policy": "Gizlilik · Çerez tercihleri · Erişilebilirlik"}, "en": {"brandLogo": "01c05966b94e0019c7be.png", "navServices": "Solutions", "navBlog": "Blog", "navGuide": "User guide", "navContact": "Contact", "navDemo": "Live demo", "login": "Log in", "signup": "Sign up", "footerLogo": "9520e73e4282afded307.png", "waText": "WhatsApp ile iletişim", "footGroup0": "Solutions", "foot0a": "Accessibility menu", "foot0b": "Cookie management", "foot0c": "Use both services", "footGroup1": "Resources", "foot1a": "Live demo", "foot1b": "Add to your site", "foot1c": "User guide", "foot1d": "Blog", "footGroup2": "Engellektuel", "foot2a": "About us", "foot2b": "Contact", "foot2c": "Privacy policy", "foot2d": "Cookie policy", "copyright": "© Engellektüel", "policy": "Privacy · Cookie choices · Accessibility"}, "de": {"brandLogo": "00f39f7e4848ffa55ce7.png", "navServices": "Lösungen", "navBlog": "Blog", "navGuide": "Benutzerhandbuch", "navContact": "Kontakt", "navDemo": "Live-Demo", "login": "Anmelden", "signup": "Registrieren", "footerLogo": "24bec6de4925221d937b.png", "waText": "WhatsApp ile iletişim", "footGroup0": "Lösungen", "foot0a": "Barrierefreiheitsmenü", "foot0b": "Cookie-Verwaltung", "foot0c": "Beide Dienste", "footGroup1": "Ressourcen", "foot1a": "Live-Demo", "foot1b": "Auf Ihrer Website einbinden", "foot1c": "Benutzerhandbuch", "foot1d": "Blog", "footGroup2": "Engellektuel", "foot2a": "Über uns", "foot2b": "Kontakt", "foot2c": "Datenschutz", "foot2d": "Cookie-Richtlinie", "copyright": "© Engellektüel", "policy": "Datenschutz · Cookie-Auswahl · Barrierefreiheit"}, "fr": {"brandLogo": "7d89aa47d2ee751a0b75.png", "navServices": "Solutions", "navBlog": "Blog", "navGuide": "Guide d’utilisation", "navContact": "Contact", "navDemo": "Démo en direct", "login": "Connexion", "signup": "Créer un compte", "footerLogo": "bf74cab14b613dd1186c.png", "waText": "WhatsApp ile iletişim", "footGroup0": "Solutions", "foot0a": "Menu d’accessibilité", "foot0b": "Gestion des cookies", "foot0c": "Les deux services", "footGroup1": "Ressources", "foot1a": "Démo en direct", "foot1b": "Ajouter à votre site", "foot1c": "Guide d’utilisation", "foot1d": "Blog", "footGroup2": "Engellektuel", "foot2a": "À propos", "foot2b": "Contact", "foot2c": "Confidentialité", "foot2d": "Politique cookies", "copyright": "© Engellektüel", "policy": "Confidentialité · Choix des cookies · Accessibilité"}, "ru": {"brandLogo": "14e0a982171bda40a830.png", "navServices": "Решения", "navBlog": "Блог", "navGuide": "Руководство", "navContact": "Контакты", "navDemo": "Демо", "login": "Войти", "signup": "Регистрация", "footerLogo": "2a44788e62eaa77170a0.png", "waText": "WhatsApp ile iletişim", "footGroup0": "Решения", "foot0a": "Меню доступности", "foot0b": "Управление cookie", "foot0c": "Обе услуги", "footGroup1": "Материалы", "foot1a": "Демо", "foot1b": "Добавить на сайт", "foot1c": "Руководство", "foot1d": "Блог", "footGroup2": "Engellektuel", "foot2a": "О проекте", "foot2b": "Контакты", "foot2c": "Конфиденциальность", "foot2d": "Политика cookie", "copyright": "© Engellektüel", "policy": "Конфиденциальность · Настройки cookie · Доступность"}, "az": {"brandLogo": "449260880c44628fcc48.png", "navServices": "Həllər", "navBlog": "Bloq", "navGuide": "İstifadəçi bələdçisi", "navContact": "Əlaqə", "navDemo": "Canlı demo", "login": "Daxil ol", "signup": "Qeydiyyatdan keç", "footerLogo": "49767df967d766718702.png", "waText": "WhatsApp ile iletişim", "footGroup0": "Həllər", "foot0a": "Əlçatanlıq menyusu", "foot0b": "Kuki idarəetməsi", "foot0c": "Hər iki xidmət", "footGroup1": "Resurslar", "foot1a": "Canlı demo", "foot1b": "Saytınıza əlavə edin", "foot1c": "İstifadəçi bələdçisi", "foot1d": "Bloq", "footGroup2": "Engellektuel", "foot2a": "Haqqımızda", "foot2b": "Əlaqə", "foot2c": "Məxfilik siyasəti", "foot2d": "Kuki siyasəti", "copyright": "© Engellektüel", "policy": "Məxfilik · Kuki seçimləri · Əlçatanlıq"}, "tk": {"brandLogo": "60ff0a60332719794a5b.png", "navServices": "Çözüwler", "navBlog": "Blog", "navGuide": "Ulanyjy gollanmasy", "navContact": "Habarlaşmak", "navDemo": "Göni synag", "login": "Giriş", "signup": "Agza bol", "footerLogo": "3f18ebd649abb57cbe08.png", "waText": "WhatsApp ile iletişim", "footGroup0": "Çözüwler", "foot0a": "Elýeterlilik menýusy", "foot0b": "Cookie dolandyryşy", "foot0c": "Iki hyzmat bile", "footGroup1": "Çeşmeler", "foot1a": "Göni synag", "foot1b": "Saýtyňyza goşuň", "foot1c": "Ulanyjy gollanmasy", "foot1d": "Blog", "footGroup2": "Engellektuel", "foot2a": "Biz barada", "foot2b": "Habarlaşmak", "foot2c": "Gizlinlik syýasaty", "foot2d": "Cookie syýasaty", "copyright": "© Engellektüel", "policy": "Gizlinlik · Cookie saýlawlary · Elýeterlilik"}, "ar": {"brandLogo": "d8a19349d5f0aea38610.png", "navServices": "الحلول", "navBlog": "المدونة", "navGuide": "دليل الاستخدام", "navContact": "اتصل بنا", "navDemo": "عرض مباشر", "login": "تسجيل الدخول", "signup": "إنشاء حساب", "footerLogo": "5aa63b0d726f6d5ca22f.png", "waText": "WhatsApp ile iletişim", "footGroup0": "الحلول", "foot0a": "قائمة إمكانية الوصول", "foot0b": "إدارة ملفات تعريف الارتباط", "foot0c": "الخدمتان معًا", "footGroup1": "المصادر", "foot1a": "عرض مباشر", "foot1b": "أضفه إلى موقعك", "foot1c": "دليل الاستخدام", "foot1d": "المدونة", "footGroup2": "Engellektuel", "foot2a": "من نحن", "foot2b": "اتصل بنا", "foot2c": "سياسة الخصوصية", "foot2d": "سياسة ملفات تعريف الارتباط", "copyright": "© Engellektüel", "policy": "الخصوصية · خيارات ملفات تعريف الارتباط · إمكانية الوصول"}, "fa": {"brandLogo": "0aa5a0ec4551ee23b7af.png", "navServices": "راهکارها", "navBlog": "وبلاگ", "navGuide": "راهنمای استفاده", "navContact": "تماس با ما", "navDemo": "نمایش زنده", "login": "ورود", "signup": "ثبت‌نام", "footerLogo": "52453660021e473b8a22.png", "waText": "WhatsApp ile iletişim", "footGroup0": "راهکارها", "foot0a": "منوی دسترس‌پذیری", "foot0b": "مدیریت کوکی", "foot0c": "هر دو خدمت", "footGroup1": "منابع", "foot1a": "نمایش زنده", "foot1b": "افزودن به سایت", "foot1c": "راهنمای استفاده", "foot1d": "وبلاگ", "footGroup2": "Engellektuel", "foot2a": "درباره ما", "foot2b": "تماس", "foot2c": "حریم خصوصی", "foot2d": "سیاست کوکی", "copyright": "© Engellektüel", "policy": "حریم خصوصی · انتخاب کوکی · دسترس‌پذیری"}, "zh": {"brandLogo": "417af1a3858e814d9a10.png", "navServices": "解决方案", "navBlog": "博客", "navGuide": "使用指南", "navContact": "联系我们", "navDemo": "在线演示", "login": "登录", "signup": "注册", "footerLogo": "cdebd3cb060af680ccc4.png", "waText": "WhatsApp ile iletişim", "footGroup0": "解决方案", "foot0a": "无障碍菜单", "foot0b": "Cookie 管理", "foot0c": "两项服务", "footGroup1": "资源", "foot1a": "在线演示", "foot1b": "添加到网站", "foot1c": "使用指南", "foot1d": "博客", "footGroup2": "Engellektuel", "foot2a": "关于我们", "foot2b": "联系", "foot2c": "隐私政策", "foot2d": "Cookie 政策", "copyright": "© Engellektüel", "policy": "隐私 · Cookie 选项 · 无障碍"}, "el": {"brandLogo": "4bad3d32a4068f699582.png", "navServices": "Λύσεις", "navBlog": "Ιστολόγιο", "navGuide": "Οδηγός χρήσης", "navContact": "Επικοινωνία", "navDemo": "Ζωντανή επίδειξη", "login": "Σύνδεση", "signup": "Εγγραφή", "footerLogo": "d86b215517f894496a9a.png", "waText": "WhatsApp ile iletişim", "footGroup0": "Λύσεις", "foot0a": "Μενού προσβασιμότητας", "foot0b": "Διαχείριση cookies", "foot0c": "Και οι δύο υπηρεσίες", "footGroup1": "Πόροι", "foot1a": "Ζωντανή επίδειξη", "foot1b": "Προσθήκη στον ιστότοπό σας", "foot1c": "Οδηγός χρήσης", "foot1d": "Ιστολόγιο", "footGroup2": "Engellektuel", "foot2a": "Σχετικά", "foot2b": "Επικοινωνία", "foot2c": "Απόρρητο", "foot2d": "Πολιτική cookies", "copyright": "© Engellektüel", "policy": "Απόρρητο · Επιλογές cookies · Προσβασιμότητα"}, "es": {"brandLogo": "07a15d2c08652fb7cdf0.png", "navServices": "Soluciones", "navBlog": "Blog", "navGuide": "Guía de uso", "navContact": "Contacto", "navDemo": "Demo interactiva", "login": "Iniciar sesión", "signup": "Registrarse", "footerLogo": "82d6154ab7b9e3f88f9b.png", "waText": "WhatsApp ile iletişim", "footGroup0": "Soluciones", "foot0a": "Menú de accesibilidad", "foot0b": "Gestión de cookies", "foot0c": "Ambos servicios", "footGroup1": "Recursos", "foot1a": "Demo interactiva", "foot1b": "Instalación", "foot1c": "Guía de uso", "foot1d": "Blog", "footGroup2": "Engellektüel", "foot2a": "Quiénes somos", "foot2b": "Contacto", "foot2c": "Política de privacidad", "foot2d": "Política de cookies", "copyright": "© Engellektüel", "policy": "Privacidad · Cookies · Accesibilidad"}};
const menu=$('mainNav'),hamb=$('hamb'),services=menu.querySelector('details');
function closeNav(){menu.classList.remove('open');hamb.setAttribute('aria-expanded','false');services.open=false}
hamb.onclick=()=>{if(menu.classList.contains('open'))closeNav();else{menu.classList.add('open');hamb.setAttribute('aria-expanded','true');menu.querySelector('summary').focus()}};
document.addEventListener('click',e=>{if(!menu.contains(e.target)&&!hamb.contains(e.target))closeNav()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(services.open){services.open=false;services.querySelector('summary').focus()}else if(menu.classList.contains('open')){closeNav();hamb.focus()}}});
function siteLocale(l){
 const w=shellWords[l];
 for(const [key,value] of Object.entries(w)){
 const el=$(key);if(!el)continue;
 if(el.tagName==='IMG')el.src=new URL(value,el.src).href;else el.textContent=value;
 }
 document.querySelectorAll('[data-nav]').forEach(el=>el.textContent=w[el.dataset.nav]);
 document.querySelectorAll('#siteHead a,#footer a,#sim .after a').forEach(el=>{if(el.closest('.footbrand'))return;const dest=new URL(el.href);dest.searchParams.set('dil',l);el.href=dest.href});
 select.setAttribute('aria-label',t[8]);hamb.setAttribute('aria-label',w.footGroup0+' · '+w.footGroup1+' · Engellektüel');closeNav()
}

function sync(l){
 t=words[l];select.value=l;
 for(const e of [$('siteHead'),$('footer')]){
  e.lang=l;e.dir=['ar','fa'].includes(l)?'rtl':'ltr';
  e.querySelectorAll('[data-t]').forEach(a=>a.textContent=t[a.dataset.t]);
 }
 siteLocale(l)
}
const url=new URL(location.href),l=url.searchParams.get('dil');
sync(Object.hasOwn(words,l)?l:'tr');
select.onchange=()=>{sync(select.value);url.searchParams.set('dil',select.value);history.replaceState(null,'',url)};
})();
