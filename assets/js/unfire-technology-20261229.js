/* Unfire Technology · the ground under the page, and where you are in it. It never holds the scroll: it only listens. */
(()=>{'use strict';const D=document,still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 /* 1 · chapters */
 const links=[...D.querySelectorAll('.uf-steps a')],marks=links.map(a=>D.getElementById(a.hash.slice(1))),strip=D.querySelector('.uf-steps ul');let on=-1;
 function where(){let k=0;const y=innerHeight*.4;marks.forEach((m,i)=>{if(m&&m.getBoundingClientRect().top<y)k=i});if(k===on)return;on=k;links.forEach((a,i)=>i===k?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
  const a=links[k];if(strip.scrollWidth>strip.clientWidth)strip.scrollTo({left:a.offsetLeft-strip.offsetLeft-(strip.clientWidth-a.offsetWidth)/2,behavior:still?'auto':'smooth'})}
 /* 2 · the ground: long strata of light, drawn from sums of waves. It moves only with your hand */
 const cv=D.getElementById('uf-ground'),g=cv&&cv.getContext('2d');let W=0,H=0,R=1;
 function size(){if(!g)return;R=Math.min(devicePixelRatio||1,1.5);const w=innerWidth,h=innerHeight;if(w===W&&Math.abs(h-H)<130)return;W=w;H=Math.max(h,H*(w===W));cv.width=W*R;cv.height=H*R}
 function draw(){if(!g||!W)return;const y0=scrollY,n=W<700?15:22,step=W<700?20:26,T=y0*.0011;g.setTransform(R,0,0,R,0,0);g.fillStyle='#050708';g.fillRect(0,0,W,H);
  const gap=H/(n-5),slide=(y0*.16)%gap;
  for(let i=-3;i<n;i++){const b=i*gap-slide+gap,id=i+Math.floor(y0*.16/gap),lit=((id*7%11)+11)%11===0;g.beginPath();
   for(let x=-step;x<=W+step;x+=step){const u=x/520,a=Math.sin(u*1.7+id*.31+T)*.5+Math.sin(u*3.1-id*.53-T*1.6)*.27+Math.sin(u*.8+id*.17+T*.7)*.7,q=b+a*gap*1.25;x<0?g.moveTo(x,q):g.lineTo(x,q)}
   g.lineWidth=lit?1.4:1;g.strokeStyle=lit?'rgba(41,168,255,.34)':'rgba(128,158,178,.105)';g.stroke()}
 }
 /* 3 · the line of light that opens each chapter */
 const S=[...D.querySelectorAll('main>section+section')];
 function light(){if(still)return;const h=innerHeight;for(const s of S){const t=s.getBoundingClientRect().top;if(t<-h||t>h*1.2)continue;s.style.setProperty('--k',Math.max(0,Math.min(1,(h*1.02-t)/(h*.6))).toFixed(3))}}
 let raf=0;const go=()=>{raf=0;if(D.hidden)return;where();light();if(!still)draw()},ask=()=>{if(!raf)raf=requestAnimationFrame(go)};
 size();draw();go();addEventListener('scroll',ask,{passive:true});addEventListener('resize',()=>{size();draw();ask()},{passive:true});addEventListener('pageshow',ask);
 /* the notice about storage */
 const b=D.getElementById('unfire-cookie-banner'),K='unfire-cookie-consent';let said='x';try{said=localStorage.getItem(K)}catch{}if(b&&!said)b.style.display='flex';
 for(const [id,v] of [['unfire-cookie-accept','accepted'],['unfire-cookie-reject','rejected']])D.getElementById(id)?.addEventListener('click',()=>{try{localStorage.setItem(K,v)}catch{}b.style.display='none'});
})();

/* Browser translators must never turn the name into another word. */
(function(){
function repairText(node){
    const parent=node.parentElement;
    if(!parent||parent.closest("script,style,textarea,code,pre"))return;
    const value=node.nodeValue;
    if(!value||!value.includes("Desenfo"))return;
    const repaired=value.replace(/\bDesenfo\b/g,"Unfire");
    if(repaired!==value)node.nodeValue=repaired;
}
function repair(root){
    if(root.nodeType===Node.TEXT_NODE){repairText(root);return;}
    if(root.nodeType!==Node.ELEMENT_NODE)return;
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    while(walker.nextNode())repairText(walker.currentNode);
}
repair(document.body);
const observer=new MutationObserver(function(records){
    for(const record of records){
        if(record.type==="characterData")repairText(record.target);
        else for(const node of record.addedNodes)repair(node);
    }
});
observer.observe(document.documentElement,{subtree:true,childList:true,characterData:true});
})();

/* The phone menu closes when you touch anywhere else or press Escape. */
(function(){
  function shut(e){document.querySelectorAll('#unfire-global-bar details[open]').forEach(function(d){if(e.type==='keydown'?e.key==='Escape':!d.contains(e.target))d.open=false})}
  document.addEventListener('pointerdown',shut);document.addEventListener('keydown',shut);
})();
