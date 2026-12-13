'use strict';
const $=id=>document.getElementById(id), reader=$('reader'),select=$('language');
let lang='',t,course=null,answers=[],at=0,page=0,busy=false,bank=null;
const url=new URL(location.href);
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
 document.querySelectorAll('#siteHead a,#footer a').forEach(el=>{if(el.closest('.footbrand'))return;const dest=new URL(el.href);dest.searchParams.set('dil',l);el.href=dest.href});
 select.setAttribute('aria-label',t[8]);hamb.setAttribute('aria-label',w.footGroup0+' · '+w.footGroup1+' · Engellektüel');closeNav()
}
function locale(l){
 lang=l;t=labels[l];select.value=l;document.documentElement.lang=l;document.documentElement.dir=['ar','fa'].includes(l)?'rtl':'ltr';
 siteLocale(l);document.title=t[0]+' · Engellektüel';
 url.searchParams.set('dil',l);history.replaceState(null,'',url);
 document.querySelectorAll('[data-t]').forEach(n=>n.textContent=t[n.dataset.t]);
 $('notice').textContent='';
 if(demo){
  $('memberPanel').querySelector('h2').textContent=t[54];$('memberPanel').querySelector('p').textContent=t[56];$('member').textContent=t[55];$('storage').textContent=t[56];
  $('guestPanel').innerHTML='<a target="_blank" href="ornek.html?dil='+l+'">'+t[49]+' · '+t[54]+'</a>';
 }else{
  const a=$('memberPanel').querySelector('a'),link=new URL(a.href);link.searchParams.set('dil',l);a.href=link.href;
 }
}
function message(s){$('notice').textContent=s;if(s)$('notice').focus()}
function gate(pending=false){
 $('gate').hidden=false;$('learning').hidden=true;reader.replaceChildren();$('who').textContent='';course=null;answers=[];at=0;page=0;
 if(!demo){$('guestForm').hidden=pending;$('verifyForm').hidden=!pending}
}
async function call(op,values={},l=lang){
 if(busy)return;
 busy=true;select.disabled=true;message('');
 try{
  if(demo){
   if(op==='leave')return {};
   if(!bank)bank=await (await fetch('sample.json')).json();
   const data={...bank[l],name:labels[l][7],done:course?.done||[],result:course?.result||null};
   if(op==='done'&&!data.done.includes(values.lesson))data.done.push(values.lesson);
   if(op==='reset')data.done=[];
   if(['reset','redo'].includes(op))data.result=null;
   if(op==='grade')data.result={answers:answers.slice(),score:data.questions.filter((q,i)=>answers[i]===q[2]).length};
   return data;
  }
  const endpoint=new URL(location.href);endpoint.search='?eng_v9=egitim&dil='+l;
  const res=await fetch(endpoint,{method:'POST',cache:'no-store',headers:{'X-Eng-Training':'1'},body:new URLSearchParams({op,...values})});
  const data=await res.json();
  if(res.status===401)gate();
  if(!res.ok||data.error){message(data.error||t[30]);return}
  return data;
 }catch{message(t[30])}finally{busy=false;select.disabled=false}
}
function enter(d){
 if(!d)return;
 if(!d.name){gate(d.pending);return}
 course=d;answers=d.result?.answers||[];at=0;
 page=d.done.length===6?-1:d.lessons.findIndex((_,i)=>!d.done.includes(i));
 if(!demo){$('guestForm').reset();$('verifyForm').reset()}
 $('gate').hidden=true;$('learning').hidden=false;render();
}
function render(focus=true){
 const {done,lessons,questions,result}=course;
 $('who').textContent=course.name;$('storage').hidden=!!course.enrolled;
 $('meter').value=done.length;$('progress').textContent=t[31]+' · '+done.length+' / 6';
 $('lessons').replaceChildren();
 lessons.forEach(([title],i)=>{
  const b=document.createElement('button'),n=document.createElement('span');n.textContent=done.includes(i)?'✓':i+1;n.className=done.includes(i)?'done':'';
  b.append(n,document.createTextNode(title));if(page===i)b.setAttribute('aria-current','step');
  b.onclick=()=>{if(!busy){page=i;render()}};$('lessons').append(b)
 });
 $('exam').textContent=result?t[3]:t[36]+' · 20';
 const btn=(id,k)=>'<button id="'+id+'">'+t[k]+'</button>';
 let html='';
 if(page>=0){
  const [title,heading,a,b,task,src,href]=lessons[page];
  html='<div class="eyebrow">'+t[31]+' '+(page+1)+' / 6</div><h2>'+heading+'</h2><p>'+a+'</p><p>'+b+'</p><div class="tip"><strong>'+t[32]+'</strong>'+task+'</div><a target="_blank" rel="noopener" href="https://www.w3.org/WAI/'+href+'">W3C · '+src+' ↗</a><div class="actions">'+(page?btn('prev',33):'')+btn('next',done.includes(page)?35:34)+'</div>';
 }else if(done.length<6)html='<h2>'+t[37]+'</h2>'+btn('resume',35);
 else if(!result){
  const q=questions[at];
  html='<h2>'+t[38]+' '+(at+1)+' / 20</h2><form id="qform"><fieldset><legend>'+q[0]+'</legend>'+q[1].map((v,i)=>'<label><input type="radio" name="answer" required value="'+i+'" '+(answers[at]===i?'checked':'')+'><bdi>'+v+'</bdi></label>').join('')+'</fieldset><div class="actions">'+(at?'<button type="button" id="prev" class="secondary">'+t[33]+'</button>':'')+'<button type="submit">'+t[at===19?40:39]+'</button></div></form>';
 }else{
  const score=result.score,pass=score>=16;
  const link=(demo?'ornek.html?dil=':'?eng_v9=egitim&sertifika=1&dil=')+lang;
  html='<div class="eyebrow">'+t[3]+'</div><h2><bdi dir="ltr">'+score+' / 20 · '+score*5+'%</bdi></h2><p>'+t[pass?47:48]+'</p>'+(pass?'<section id="doc"><p>'+t[demo?56:course.enrolled?5:50]+'</p><a href="'+link+'" target="_blank" rel="noopener">'+t[49]+' ↗</a></section>':btn('redo',46))+questions.map(([q,opts,a,k,why],i)=>'<details><summary>'+t[result.answers[i]===a?41:42]+' · '+(i+1)+'. '+q+'</summary><p>'+t[43]+' — '+opts[result.answers[i]]+'</p><p>'+t[44]+' — '+opts[a]+'</p><p>'+why+'</p><button class="plain" data-lesson="'+k+'">'+t[45]+'</button></details>').join('');
 }
 reader.innerHTML=html;
 const h=reader.querySelector('h2');h.tabIndex=-1;if(focus)h.focus();
 if($('prev'))$('prev').onclick=()=>{if(busy)return;if(page<0)at--;else page--;render()};
 if($('next'))$('next').onclick=async()=>{
  const d=await call('done',{lesson:page});if(!d)return;
  course=d;page=d.lessons.findIndex((_,i)=>!d.done.includes(i));render()
 };
 if($('resume'))$('resume').onclick=()=>{page=lessons.findIndex((_,i)=>!done.includes(i));render()};
 if($('qform')){
  $('qform').onchange=e=>answers[at]=Number(e.target.value);
  $('qform').onsubmit=async e=>{
   e.preventDefault();if(busy)return;
   answers[at]=Number(new FormData(e.target).get('answer'));
   if(at===19){const d=await call('grade',{answers:JSON.stringify(answers)});if(d)enter(d)}
   else{at++;render()}
  };
 }
 reader.querySelectorAll('[data-lesson]').forEach(b=>b.onclick=()=>{page=Number(b.dataset.lesson);render()});
 if($('redo'))$('redo').onclick=async()=>enter(await call('redo'));
}
$('exam').onclick=()=>{if(!busy){page=-1;render()}};
$('clear').onclick=async()=>{if(confirm(t[53]))enter(await call('reset'))};
$('leave').onclick=async()=>{if(await call('leave'))gate()};
$('member').onclick=async()=>{const d=await call('member');if(d)enter(demo?d:await call('state'))};
if(!demo){
 $('guestForm').onsubmit=async e=>{e.preventDefault();if(await call('send',Object.fromEntries(new FormData(e.target)))){gate(true);message(t[24]);$('verifyForm').elements.code.focus()}};
 $('verifyForm').onsubmit=async e=>{e.preventDefault();const code=e.target.elements.code.value.replace(/[٠-٩۰-۹]/g,x=>x.charCodeAt(0)%16);if(await call('verify',{code}))enter(await call('state'))};
 $('again').onclick=()=>{gate();message('');$('guestForm').elements.name.focus()};
}
select.onchange=async()=>{
 const l=select.value;
 if(!course){locale(l);return}
 const d=await call('state',{},l);
 if(!d){select.value=lang;return}
 locale(l);
 if(!d.name||d.done.length!==course?.done.length||!!d.result!==!!course?.result){enter(d);return}
 course=d;render(false)
};
const requested=url.searchParams.get('dil');
locale(Object.hasOwn(labels,requested)?requested:'tr');
if(!demo&&(resumeSession||url.searchParams.get('uye')==='1'))(async()=>{
 if(url.searchParams.get('uye')==='1'){
  url.searchParams.delete('uye');history.replaceState(null,'',url);
  if(!await call('member'))return;
 }
 enter(await call('state'));
})();
