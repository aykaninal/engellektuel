(()=>{
'use strict';
const words={"tr":["Eğitim","Eğitimlerim ve Sertifikalarım","Herkes İçin Erişilebilir Bir Dijital Dünya","Eğitime başla","Kaldığım yerden devam et","Tamamlanan dersler","Eğitim tamamlandı","Başarı Sertifikası","Bağlantınızı kontrol edip tekrar deneyin.","6 ders · 20 soru · Başarı için en az 16 doğru","Sertifikayı aç"],"en":["Course","My courses and certificates","An Accessible Digital World for Everyone","Start course","Resume course","Lessons completed","Course completed","Certificate of Achievement","Check your connection and try again.","6 lessons · 20 questions · Pass with 16 correct answers","Open certificate"],"de":["Kurs","Meine Kurse und Zertifikate","Eine barrierefreie digitale Welt für alle","Kurs starten","Kurs fortsetzen","Abgeschlossene Lektionen","Kurs abgeschlossen","Erfolgszertifikat","Verbindung prüfen und erneut versuchen.","6 Lektionen · 20 Fragen · Bestanden ab 16 richtigen Antworten","Zertifikat öffnen"],"fr":["Formation","Mes formations et certificats","Un monde numérique accessible à tous","Commencer","Reprendre la formation","Leçons terminées","Formation terminée","Certificat de réussite","Vérifiez votre connexion et réessayez.","6 leçons · 20 questions · 16 bonnes réponses pour réussir","Ouvrir le certificat"],"ru":["Курс","Мои курсы и сертификаты","Цифровой мир, доступный каждому","Начать курс","Продолжить курс","Пройдено уроков","Курс пройден","Сертификат об успешном завершении курса","Проверьте подключение и повторите попытку.","6 уроков · 20 вопросов · Для зачёта нужно 16 верных ответов","Открыть сертификат"],"az":["Təlim","Təlimlərim və sertifikatlarım","Hər kəs üçün əlçatan rəqəmsal dünya","Təlimə başla","Təlimə davam et","Tamamlanan dərslər","Təlim tamamlandı","Uğur sertifikatı","Bağlantını yoxlayıb yenidən cəhd edin.","6 dərs · 20 sual · Keçmək üçün 16 düzgün cavab","Sertifikatı aç"],"tk":["Okuw","Okuwlarym we şahadatnamalarym","Hemmeler üçin elýeterli sanly dünýä","Okuwy başla","Okuwy dowam et","Tamamlanan sapaklar","Okuw tamamlandy","Üstünlik şahadatnamasy","Baglanyşygy barlap täzeden synanyşyň.","6 sapak · 20 sorag · Geçmek üçin 16 dogry jogap","Şahadatnamany aç"],"ar":["التدريب","دوراتي وشهاداتي","عالم رقمي متاح للجميع","ابدأ الدورة","متابعة الدورة","الدروس المكتملة","اكتملت الدورة","شهادة نجاح","تحقق من الاتصال وأعد المحاولة.","6 دروس · 20 سؤالًا · النجاح من 16 إجابة صحيحة","فتح الشهادة"],"fa":["آموزش","دوره‌ها و گواهی‌های من","دنیای دیجیتال دسترس‌پذیر برای همه","شروع دوره","ادامه دوره","درس‌های تکمیل‌شده","دوره تکمیل شد","گواهی موفقیت","اتصال را بررسی و دوباره تلاش کنید.","۶ درس · ۲۰ سؤال · حد نصاب قبولی ۱۶ پاسخ درست","باز کردن گواهی"],"zh":["课程","我的课程和证书","人人可及的数字世界","开始课程","继续学习","已完成课程","已结业","结业证书","请检查网络连接后重试。","共 6 课，20 道题，答对 16 道即可通过","查看证书"],"el":["Εκπαίδευση","Τα μαθήματα και τα πιστοποιητικά μου","Ένας ψηφιακός κόσμος προσβάσιμος σε όλους","Έναρξη","Συνέχεια μαθήματος","Ολοκληρωμένα μαθήματα","Η εκπαίδευση ολοκληρώθηκε","Πιστοποιητικό επιτυχίας","Ελέγξτε τη σύνδεσή σας και δοκιμάστε ξανά.","6 μαθήματα · 20 ερωτήσεις · Απαιτούνται 16 σωστές απαντήσεις","Άνοιγμα πιστοποιητικού"],"es":["Curso","Mis cursos y certificados","Un mundo digital accesible para todos","Empezar curso","Continuar curso","Lecciones completadas","Curso completado","Certificado de aprovechamiento","Comprueba tu conexión e inténtalo de nuevo.","6 lecciones · 20 preguntas · Se aprueba con 16 aciertos","Abrir certificado"]};
const script=document.getElementById('eng-course-panel');
const root=document.getElementById('dashboard');
const nav=document.querySelector('nav.panel-nav');
if(!root||!nav||!script)return;
const endpoint=new URL(script.dataset.url,location.href);
const preview=script.hasAttribute('data-sample');
const entry=document.createElement('a');
entry.id='educationMenu';
entry.href='#myEducation';
const navWords={"tr": ["Eğitim", "Simülatör"], "en": ["Course", "Simulator"], "de": ["Kurs", "Simulator"], "fr": ["Formation", "Simulateur"], "ru": ["Курс", "Симулятор"], "az": ["Təlim", "Simulyator"], "tk": ["Okuw", "Simulýator"], "ar": ["التدريب", "المحاكي"], "fa": ["آموزش", "شبیه‌ساز"], "zh": ["课程", "模拟器"], "el": ["Εκπαίδευση", "Προσομοιωτής"], "es": ["Curso", "Simulador"]};
const sim=nav.querySelector('#simLink')||document.createElement('a');
nav.insertBefore(sim,nav.querySelector('.nav-demo,select')||null);
nav.insertBefore(entry,sim);
const footerNav=document.querySelector('footer .site-footer-nav');
const footEdu=document.createElement('a'),footSim=document.createElement('a');
if(footerNav)footerNav.append(footEdu,footSim);
const panel=document.createElement('section');
panel.id='myEducation';panel.setAttribute('aria-labelledby','eduArchiveTitle');panel.hidden=true;
panel.innerHTML='<h2 id="eduArchiveTitle" tabindex="-1"></h2><div class="eduRow"><div><strong class="eduName"></strong><p class="eduState" role="status"></p></div><a class="eduOpen"></a></div><div class="eduDocs"></div>';
root.prepend(panel);
const get=s=>panel.querySelector(s);
let data=null,error=false,run=0;
function lang(){const l=document.documentElement.lang.split('-')[0];return Object.hasOwn(words,l)?l:'tr'}
function target(extra){
 const link=new URL(endpoint);
 link.searchParams.set('dil',lang());
 for(const k in extra)link.searchParams.set(k,extra[k]);
 return link.href;
}
function render(){
 const l=lang(),w=words[l];
 const simUrl=preview?new URL('index.html',location.href):new URL(endpoint);
 if(!preview)simUrl.searchParams.set('eng_v9','simulator');
 simUrl.searchParams.set('dil',lang());
 sim.textContent=footSim.textContent=navWords[lang()][1];
 sim.href=footSim.href=simUrl.href;
 footEdu.href=target({});footEdu.textContent=w[0];
 entry.textContent=w[0];entry.href=root.hidden?target({}):'#myEducation';
 panel.hidden=root.hidden;
 if(root.hidden)return;
 get('h2').textContent=w[1];
 get('.eduName').textContent=w[2];
 const open=get('.eduOpen'),docs=get('.eduDocs');
 open.href=target(preview?{}:{uye:'1'});open.textContent=data?.certificates.length?w[0]:data?.started?w[4]:w[3];
 docs.replaceChildren();
 get('.eduState').textContent=error?w[8]:!data?'…':data.certificates.length?w[6]:data.started?w[5]+' · '+data.done+' / 6':w[9];
 if(!data)return;
 data.certificates.forEach(c=>{
  const row=document.createElement('div');row.className='eduRow eduCert';
  const desc=document.createElement('div'),name=document.createElement('strong'),line=document.createElement('p');
  name.textContent=w[7];line.dir='ltr';line.textContent=c.date+' · '+c.id;
  desc.append(name,line);
  const link=document.createElement('a');link.textContent=w[10]+' ↗';link.target='_blank';link.rel='noopener';
  link.href=preview?'ornek.html?dil='+l:target({sertifika:'1',belge:c.id});
  row.append(desc,link);docs.append(row)
 });
}
async function refresh(){
 const seq=++run;
 if(root.hidden){data=null;error=false;get('.eduDocs').replaceChildren();render();return}
 render();
 try{
  const result=preview?{started:true,done:6,certificates:[{date:'13.12.2026',id:'ENG-DEMO-2026'}]}:await fetch(target({}),{method:'POST',cache:'no-store',headers:{'X-Eng-Training':'1'},body:new URLSearchParams({op:'history'})}).then(r=>{if(!r.ok)throw Error();return r.json()});
  if(seq!==run||root.hidden)return;
  if(!Array.isArray(result.certificates))throw Error();
  data=result;error=false;
 }catch{if(seq!==run)return;error=true;data=null}
 render()
}
entry.addEventListener('click',e=>{if(!root.hidden){e.preventDefault();get('h2').focus();panel.scrollIntoView({block:'center'});refresh()}});
new MutationObserver(refresh).observe(root,{attributes:true,attributeFilter:['hidden']});
new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!root.hidden)refresh()});
refresh();
})();
