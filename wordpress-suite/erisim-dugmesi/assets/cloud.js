(()=>{
  'use strict';
  const source=document.currentScript;
  if(!source)return;
  const {localSrc,serviceUrl,serviceIntegrity,...options}=source.dataset;
  let fallback=false;
  function load(remote){
    if(!remote && fallback)return;
    if(!remote)fallback=true;
    const tag=document.createElement('script');
    Object.assign(tag.dataset,options);
    if(source.nonce)tag.nonce=source.nonce;
    tag.referrerPolicy='no-referrer';
    if(remote){
      tag.crossOrigin='anonymous';
      tag.integrity=serviceIntegrity;
      tag.onerror=()=>load(false);
      tag.src=serviceUrl;
      const timer=setTimeout(()=>load(false),5000);
      tag.addEventListener('load',()=>clearTimeout(timer),{once:true});
    }else tag.src=localSrc;
    document.head.appendChild(tag);
  }
  load(true);
})();
