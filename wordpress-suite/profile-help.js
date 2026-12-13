// Keep explanations and profile switches independently operable.
const helpNames = {
  tr:'Profil açıklaması', en:'Profile details', de:'Profildetails', fr:'Détails du profil',
  ru:'Описание профиля', az:'Profil haqqında məlumat', tk:'Profil barada maglumat',
  ar:'شرح الملف الشخصي', fa:'توضیحات نمایه', zh:'配置说明', el:'Περιγραφή προφίλ', es:'Descripción del perfil'
};
const dismissNames = {tr:'Kapat',en:'Close',de:'Schließen',fr:'Fermer',ru:'Закрыть',az:'Bağla',tk:'Ýap',ar:'إغلاق',fa:'بستن',zh:'关闭',el:'Κλείσιμο',es:'Cerrar'};
style(shadow, `
  .profile-item{display:grid;min-width:0;position:relative}
  #ed-panel .profile-item .profile-card{width:100%;height:100%}
  #ed-panel .profile-item .profile-card[aria-checked=true]::after{inset-inline-start:auto;inset-inline-end:44px}
  #ed-panel .profile-help-button{position:absolute;inset-block-start:3px;inset-inline-end:3px;
    display:grid;place-items:center;width:34px;height:34px;min-height:0;padding:0;background:transparent;
    border:none;color:#16345a;line-height:1;cursor:pointer}
  .profile-help-button span{display:grid;place-items:center;width:25px;height:25px;background:white;
    border:1px solid currentColor;border-radius:50%;font-size:15px;font-weight:700}
  .profile-help-popup{position:fixed;inset:0;margin:auto;width:min(25rem,calc(100vw - 32px));
    max-height:calc(100dvh - 32px);height:fit-content;overflow:auto;padding:24px;
    color:#132942;background:#fff;border:1px solid #7d91a8;border-radius:14px;
    box-shadow:0 14px 48px #13294240;text-align:start;font:1rem/1.55 system-ui,sans-serif}
  .profile-help-popup:not([open]){display:none}
  .profile-help-popup::backdrop{background:rgb(9 25 45 / 60%)}
  .profile-help-popup h2{font-size:1.35em;line-height:1.3;margin:0}
  .profile-help-popup p{margin:14px 0 20px}
  .profile-help-popup button{width:100%;min-height:44px;border:1px solid transparent;border-radius:8px;
    background:#104fbd;color:white;font:inherit;font-weight:650;cursor:pointer}
  .profile-help-button:focus-visible,.profile-help-popup button:focus-visible{outline:3px solid #ba6810;outline-offset:1px}
`);
const profilePopup = el('dialog','profile-help-popup');
profilePopup.id = 'ed-profile-explanation';
const popupHeading = el('h2'), popupCopy = el('p'), popupClose = el('button');
popupHeading.id = 'ed-profile-explanation-title';
popupCopy.id = 'ed-profile-explanation-text';
popupClose.type = 'button';
profilePopup.setAttribute('aria-labelledby',popupHeading.id);
profilePopup.setAttribute('aria-describedby',popupCopy.id);
profilePopup.append(popupHeading,popupCopy,popupClose);
shadow.append(profilePopup);
let explainedProfile = null;
function closeExplanation() {
  if (profilePopup.open) profilePopup.close();
}
popupClose.addEventListener('click',closeExplanation);
profilePopup.addEventListener('close',() => {
  if (panel.open && explainedProfile !== null) {
    profileOptions.querySelector('[data-profile-help="' + explainedProfile + '"]')?.focus({preventScroll:true});
  }
  explainedProfile = null;
});
function describeProfile(index) {
  const words = messages[lang];
  profilePopup.lang = lang;
  profilePopup.dir = panel.dir;
  popupHeading.textContent = words.profiles[index];
  popupCopy.textContent = words.profileHelp[index];
  popupClose.textContent = dismissNames[lang];
}
function profileItem(button,index) {
  const item = el('div','profile-item');
  const help = el('button','profile-help-button');
  help.type = 'button';
  help.dataset.profileHelp = String(index);
  help.setAttribute('aria-label',helpNames[lang] + ': ' + messages[lang].profiles[index]);
  help.setAttribute('aria-haspopup','dialog');
  help.setAttribute('aria-controls',profilePopup.id);
  const mark = el('span','','?');
  mark.setAttribute('aria-hidden','true');
  help.append(mark);
  help.addEventListener('click',() => {
    explainedProfile = index;
    describeProfile(index);
    profilePopup.showModal();
    popupClose.focus({preventScroll:true});
  });
  item.append(button,help);
  return item;
}
