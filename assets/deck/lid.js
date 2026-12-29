'use strict';
// THE SHUTTER. In full screen the bar of the browser comes down over the page when the pointer goes to the top edge. Here a steel shutter comes down with
// the hand, as on a pulley, and the page gives it its place: nothing is ever covered. One piece for the whole site. A machine that fills the window steps back in one
// piece; a page that scrolls slides down in one piece. Only layers move, nothing is laid out again, and when the hand is still nothing runs
(()=>{if(window.UNFIRE_LID)return;window.UNFIRE_LID=1;const D=document,root=D.documentElement,calm=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)'),EDGE=26,ROPE=72,KEY='unfire-lid';
 const lid=D.createElement('div');lid.setAttribute('aria-hidden','true');lid.style.cssText='position:fixed;left:0;right:0;top:0;height:220px;z-index:2147483000;visibility:hidden;pointer-events:none;background:linear-gradient(#0000,#0000 calc(100% - 9px),#e9eff2 0,#9aa6ad calc(100% - 3px),#29a8ff 0),repeating-linear-gradient(#f0f5f7 0 1px,#cfd8dd 1px 4px,#b3bfc6 9px,#97a4ac 13px,#5d6b74 13.5px 14.5px,#f0f5f700 15px),linear-gradient(90deg,#aab6bd,#dbe3e7 22%,#b9c4ca 55%,#dfe7ea 80%,#a3b0b7);box-shadow:0 2px 14px 1px #29a8ff66,0 10px 24px #0005';D.body.append(lid);
 // full screen with the bars away (a robot that tests the page has no bars at all). With them always in sight the window is shorter and there is nothing to do
 const full=()=>!navigator.webdriver&&fine.matches&&outerHeight-innerHeight<40&&screen.height-innerHeight<64&&innerWidth>screen.width-4;
 // how tall the bars are: nobody says it, so it is learnt. The first point where the hand comes back to the page is the foot of the bars
 let seen=[];try{seen=JSON.parse(localStorage.getItem(KEY))||[]}catch{}const tall=()=>{const a=seen.filter(n=>n>=44&&n<=170);return a.length>2?Math.min(...a)+3:92+(screen.height-innerHeight<8?30:0)};let B=tall();
 const learn=y=>{if(y<44||y>170)return;seen=[...seen.slice(-7),Math.round(y)];try{localStorage.setItem(KEY,JSON.stringify(seen))}catch{}};
 let k=0,v=0,goal=0,down=false,out=false,raf=0,last=0,set=null,fit=false,heard=0;
 const things=()=>{const box=root.classList.contains('on')&&D.querySelector('.case');fit=!!box;return box?[box]:[...D.body.children].filter(e=>{if(e===lid||/^(SCRIPT|STYLE|LINK|TEMPLATE|NOSCRIPT)$/.test(e.tagName))return false;const s=getComputedStyle(e);if(s.display==='none')return false;return s.position!=='fixed'||e.tagName!=='CANVAS'&&e.getBoundingClientRect().top<170&&!e.matches('dialog')})};
 const paint=()=>{if(k<.0004){for(const e of set||[]){e.style.transform=e.style.transformOrigin=''}set=null;lid.style.visibility='hidden';return}set=set||things();const y=k*B,h=innerHeight;lid.style.visibility='visible';lid.style.transform='translate3d(0,'+(y-220).toFixed(2)+'px,0)';for(const e of set){if(fit){e.style.transformOrigin='50% 100%';e.style.transform='scale('+((h-y)/h).toFixed(5)+')'}else e.style.transform='translate3d(0,'+y.toFixed(2)+'px,0)'}};
 const step=t=>{raf=0;const dt=Math.min(.032,last?(t-last)/1000:.016);last=t;for(let i=0;i<4;i++){const h=dt/4;v+=((goal-k)*900-v*58)*h;k+=v*h}if(Math.abs(goal-k)<.0008&&Math.abs(v)<.01){k=goal;v=0;last=0}paint();if(k!==goal||v)raf=requestAnimationFrame(step)};
 const pull=g=>{g=Math.max(0,Math.min(1,g));if(calm.matches)g=g>.5?1:0;if(!goal&&g)B=tall();if(g===1&&!down){down=true;try{navigator.vibrate?.(6)}catch{}}if(g===0)down=false;if(g===goal)return;goal=g;if(calm.matches){k=g;v=0;paint();return}if(!raf)raf=requestAnimationFrame(step)};
 // the hand
 const move=e=>{if(e.pointerType&&e.pointerType!=='mouse')return;heard=performance.now();if(!full()){out=false;if(goal)pull(0);return}const y=e.clientY;if(out){out=false;learn(y)}if(e.buttons&&y>2&&!goal)return;pull(down?(B+ROPE-y)/ROPE:(EDGE-y)/(EDGE-4))};
 addEventListener('pointermove',move,{passive:true,capture:true});root.addEventListener('mouseenter',move);
 // it has gone out of the page, and it was not through the sides nor the foot: it is on the bars
 root.addEventListener('mouseleave',e=>{heard=performance.now();if(!full())return;const x=e.clientX,y=e.clientY;if(y>innerHeight-4||y>B&&(x<3||x>innerWidth-4))return;out=true;pull(1)});
 // the bars can be there before the hand moves: a tab chosen on them, an address being written. Where the hand is not in the page, it is on them
 const ask=()=>{const t=performance.now();for(const ms of[60,380])setTimeout(()=>{if(heard>t||D.hidden)return;if(!full()){pull(0);return}if(root.matches(':hover')){if(!out)pull(0)}else{out=true;pull(1)}},ms)};
 addEventListener('blur',()=>{if(full()&&!D.hidden&&D.activeElement?.tagName!=='IFRAME')pull(1)});addEventListener('focus',ask);addEventListener('pageshow',ask);D.addEventListener('visibilitychange',()=>{if(!D.hidden)ask()});
 addEventListener('resize',()=>{set&&!goal&&paint();if(!full())pull(0)})})();
