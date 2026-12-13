(function(){
const b=document.querySelector('#ed-check');
if(!b)return;
b.onclick=()=>{
 const f=document.querySelector('#ed-frame'),out=document.querySelector('#ed-info');
 out.textContent='Site açılıyor…';f.hidden=false;
 f.onload=()=>setTimeout(()=>{
 try{
 const d=f.contentDocument;
 if(!d){out.textContent='Önizleme izni yok. Ana sayfayı yeni sekmede açın.';return}
 const root=d.querySelector('[data-ed-root]'),btn=root?.shadowRoot?.querySelector('.launcher');
 const script=d.querySelector('script[src*="erisim-dugmesi-1124.js"],script[src*="eng_embed="],script[src*="engellektuel.com/menu.js"],#engellektuel-hosted-js');
 if(!btn){out.textContent=script?'Dosya sayfada var ancak düğme çalışmadı. JavaScript geciktirme ayarını kontrol edin.':'Sayfada menü dosyası bulunamadı. Eklenti ayarını, temayı ve önbelleği kontrol edin.';return}
 const version=f.contentWindow.ErisimDugmesi?.version;
 const via=d.querySelector('script[data-eng-site]')?'Merkezi ayar':'Yerel ayar';
 const info=via+' · Menü '+(version||'?')+' · ';
 if(!root.shadowRoot.querySelector('.controls9')){out.textContent=info+'Eski tasarım çalışıyor. Sayfa önbelleğini ve ikinci kurulum kodunu kontrol edin.';return} if(version!=='1.12.5'){out.textContent='Beklenen 1.12.5, yüklenen '+(version||'?');return} const r=btn.getBoundingClientRect();
 out.textContent=info+(r.width&&r.height&&r.bottom>0&&r.right>0&&r.top<f.contentWindow.innerHeight&&r.left<f.contentWindow.innerWidth&&d.elementFromPoint(r.left+r.width/2,r.top+r.height/2)===root?'Düğme görünür ve tıklanabilir.':'Menü yüklendi ancak düğme kapalı veya başka bir öğenin altında.');
 }catch(e){out.textContent='Önizlemeye erişilemiyor. Site adresini kontrol edin.'}
 },1600);
 f.src=b.dataset.site+'#ed-check';
};
})();
