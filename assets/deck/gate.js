'use strict';
// THE GATE FOR EVERY PAGE. The pages made with the deck carry their own canvas; the rest get it here, so that leaving always closes and arriving always opens.
// It runs in the head: when the traveller comes from another page of Unfire the steel is there before the first paint, never after
(()=>{if(window.UNFIRE_GATE||window.top!==window||window.TRAVEL)return;window.UNFIRE_GATE=1;const D=document,root=D.documentElement;
 try{const s=new CSSStyleSheet;s.replaceSync('.arriving::after{content:"";position:fixed;inset:0;z-index:2147482000;background:linear-gradient(118deg,#dbe3e7,#b9c4ca 36%,#cbd4d9 66%,#aab6bd)}.lock{position:fixed;inset:0;width:100%;height:100%;display:none;z-index:2147482001}');D.adoptedStyleSheets=[...D.adoptedStyleSheets,s]}catch{return}
 const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;try{if(sessionStorage.getItem('unfire-travel')&&!calm)root.classList.add('arriving')}catch{}
 const free=()=>root.classList.remove('arriving');/* whatever happens, nobody is left behind the steel */setTimeout(free,6000);
 const go=()=>{if(D.querySelector('.lock')){return}const c=D.createElement('canvas');c.className='lock';c.setAttribute('aria-hidden','true');D.body.append(c);const q=D.createElement('script');q.src='/assets/deck/travel.js';q.onload=()=>window.TRAVEL?TRAVEL.arrive():free();q.onerror=free;D.head.append(q)};
 D.readyState==='loading'?D.addEventListener('DOMContentLoaded',go,{once:true}):go()})();
