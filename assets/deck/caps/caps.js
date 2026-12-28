'use strict';
// UNFIRE DECK, the display. A steel base, a ring of light and a glass tube; inside, the thing itself, drawn by the game's own code.
// The still comes first and costs a few KB; the 3D is only fetched when the room opens, and it rests when nothing moves.
window.CAPS=(()=>{const src=document.currentScript.src,BASE=src.slice(0,src.lastIndexOf('/')+1),Q=src.includes('?')?src.slice(src.indexOf('?')):'';
 const D=3.4,PITCH=13*Math.PI/180,YAW=-.42,FW=1,FH=1.25,POST=1.64,END=s=>s.alt?3:2,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
 const script=f=>new Promise((ok,no)=>{const e=document.createElement('script');e.src=BASE+f+Q;e.onload=ok;e.onerror=no;document.head.append(e)});
 let eng=null;const engine=()=>eng||(eng=(async()=>{if(!window.WebGLRenderingContext)throw 0;const c=document.createElement('canvas');const g=c.getContext('webgl2')||c.getContext('webgl');if(!g)throw 0;g.getExtension('WEBGL_lose_context')?.loseContext();
  window.__CAPCOMPACT=matchMedia('(pointer:coarse)').matches&&(Math.min(screen.width,screen.height)<=430||(navigator.deviceMemory||8)<=4);
  await Promise.all([script('three.js'),...[['Michroma','Michroma.woff'],['Share Tech Mono','ShareTechMono.woff']].map(async([n,u])=>{try{const f=new FontFace(n,`url(${BASE+u})`);await f.load();document.fonts.add(f)}catch{}})]);await script('engine.js');CAPENGINE.base(BASE);return CAPENGINE})());
 // one renderer for the whole room
 function view(canvas,E,dpr){const r=new THREE.WebGLRenderer({canvas,antialias:dpr<1.6,alpha:true,powerPreference:'high-performance'});r.setClearColor(0,0);r.outputEncoding=THREE.sRGBEncoding;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=.95;r.setPixelRatio(dpr);
  const s=new THREE.Scene();s.environment=E.Y2K.envMap(r,{});const k=new THREE.DirectionalLight(0xfff4e6,1.5);k.position.set(4,9,6);const m=new THREE.DirectionalLight(0xcfe3ff,1.3);m.position.set(-6,4,-6);s.add(k,m,new THREE.HemisphereLight(0xe4eeff,0x5a5048,.4));
  const cam=new THREE.PerspectiveCamera(24,1,.1,40),hold=new THREE.Group();s.add(hold);const look=new THREE.Vector3(0,FH/2,0);
  const size=(w,h,f)=>{r.setSize(w,h,false);cam.aspect=w/h;cam.fov=2*Math.atan((h/f)*.5/D)*180/Math.PI;cam.position.set(0,look.y+Math.sin(PITCH)*D,Math.cos(PITCH)*D);cam.lookAt(look);cam.updateProjectionMatrix()};
  return{r,s,cam,hold,size,draw:()=>r.render(s,cam)}}
 const PRM=['A','B','C','D'];
 function make(E,spec){const o=spec.alt?E.ROBOT.build(spec):E.GEAR4.build(spec,spec.kind,PRM);o.root.traverse(n=>{n.castShadow=n.receiveShadow=false});let t=0;const g=new THREE.Group();g.add(o.root);
  return{root:g,end:END(spec),set(T,dt){E.CLOCK.t+=dt*1000;o.update(T,dt,{level:.22,mood:'happy'})}}}
 function free(o,E){const L=new Set(),keep=v=>{if(v&&v.isMaterial){L.add(v);for(const k in v)if(v[k]?.isTexture)L.add(v[k])}else if(v?.isTexture)L.add(v)};const l=E.Y2K.lib();for(const q of[l.M,l.T])for(const k in q)keep(q[k]);o.traverse(n=>{n.geometry?.dispose();for(const m of[].concat(n.material||[])){if(L.has(m))continue;for(const k in m)if(m[k]?.isTexture&&!L.has(m[k])&&m[k]!==m.envMap)m[k].dispose();m.dispose()}})}
 // what is really seen of it, to give every one the same place in the glass
 function bounds(o){const b=new THREE.Box3(),v=new THREE.Vector3();o.updateMatrixWorld(true);const c=Math.cos(YAW),q=Math.sin(YAW);let r=0,lo=9,hi=-9;o.traverseVisible(n=>{if(!n.isMesh||n.material.opacity<.04||!n.geometry?.attributes.position)return;const p=n.geometry.attributes.position,st=Math.max(1,Math.floor(p.count/400));for(let i=0;i<p.count;i+=st){v.fromBufferAttribute(p,i).applyMatrix4(n.matrixWorld);r=Math.max(r,Math.abs(v.x*c+v.z*q)*1.04);lo=Math.min(lo,v.y);hi=Math.max(hi,v.y)}});return[r,lo,hi]}
 // where it stands. k = [size closed, size open, lift closed, lift open]
 const place=(g,k,x)=>{g.scale.setScalar(k[0]+(k[1]-k[0])*x);g.position.y=k[2]+(k[3]-k[2])*x};

 function mount(stage,list,calm){const tube=stage.querySelector('.tube'),back=stage.querySelector('.back'),front=stage.querySelector('.front'),live=stage.querySelector('.live'),still=stage.querySelector('.still'),btn=stage.querySelector('.tf'),bar=stage.querySelector('input'),lab=btn.querySelector('span');
  let cur=null,V=null,E=null,dev=null,T=0,goal=0,raf=0,last=0,rest=0,timer=0,yaw=0,vy=0,grab=null,on=false,dead=false,touched=false,W=0,H=0,F=0,SW=0,job=0;
  const word=()=>{const o=goal>.5;lab.textContent=o?'Close':'Open';stage.toggleAttribute('data-open',o);bar.value=Math.round(T*100);bar.setAttribute('aria-valuetext',T<.02?'Closed':T>.98?'Open':Math.round(T*100)+' percent open');bar.style.setProperty('--v',T)};
  function layout(){const b=tube.getBoundingClientRect();if(!b.width||(b.width===W&&b.height===H))return;W=b.width;H=b.height;const lid=H>420,base=.275,top=lid?.11:.01;F=Math.min(W/1.26,H/(FH+base+top));const gy=H-base*F-(lid?(H-(FH+base+top)*F)/2:0),cy=gy-FH/2*F*.936,d=Math.min(2,devicePixelRatio||1);
   // the canvas is wider than the tube, so that nothing is cut while it opens
   const g=stage.closest('.rooms').getBoundingClientRect(),px=Math.max(0,Math.min(F*.2,24,g.right-b.right));live.style.cssText=`left:${-px}px;top:${cy-H/2-px}px;width:${W+2*px}px;height:${H+2*px}px`;SW=Math.min(POST*F,W+2*px);still.style.cssText=`left:${(W-SW)/2}px;top:${cy-POST*F/2}px;width:${SW}px;height:${POST*F}px;background-size:${2*POST*F}px ${POST*F}px`;
   if(V)V.size(W+2*px,H+2*px,F);stage._px=px;paint(d,gy,lid);poster(goal>.5);kick()}
  function paint(d,gy,lid){const X=W/2,R=.57*F,q=Math.sin(PITCH)*1.12,ry=R*q,th=.07*F,qt=.045,ty=lid?gy-FH*F-.02*F:-ry*2,at=y=>lid?qt+(q-qt)*Math.max(0,Math.min(1,(y-ty)/(gy-ty))):q;for(const c of[back,front]){c.width=Math.round(W*d);c.height=Math.round(H*d)}
   const steel=(g,x0,x1)=>{const s=g.createLinearGradient(x0,0,x1,0);[[0,'#4d585f'],[.1,'#aab6bd'],[.24,'#eef3f5'],[.4,'#9aa6ad'],[.58,'#cbd4d9'],[.76,'#7b878f'],[.9,'#c3ced4'],[1,'#3d474d']].forEach(a=>s.addColorStop(...a));return s};
   const drum=(g,y,h,r,k,e=q)=>{g.beginPath();g.ellipse(X,y,r,r*e,0,Math.PI,0,true);g.lineTo(X+r,y+h);g.ellipse(X,y+h,r,r*e,0,0,Math.PI);g.closePath();g.fillStyle=k||steel(g,X-r,X+r);g.fill()};
   {const g=back.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,W,H);
    // light inside the tube
    let s=g.createLinearGradient(0,Math.max(0,ty),0,gy);s.addColorStop(0,'#0b2233');s.addColorStop(.5,'#061019');s.addColorStop(1,'#0d2a3f');g.save();g.beginPath();g.rect(X-R,Math.max(0,ty),2*R,gy-Math.max(0,ty));g.ellipse(X,gy,R,ry,0,0,Math.PI);g.clip();g.fillStyle=s;g.fillRect(X-R,0,2*R,H);
    s=g.createLinearGradient(X-R,0,X+R,0);s.addColorStop(0,'#000d');s.addColorStop(.3,'#0000');s.addColorStop(.7,'#0000');s.addColorStop(1,'#000d');g.fillStyle=s;g.fillRect(X-R,0,2*R,H);g.strokeStyle='#29a8ff1c';g.lineWidth=1;for(let i=1;i<9;i++){const y=gy-i*FH*F/8;if(y<ty)break;g.beginPath();g.ellipse(X,y,R*.97,R*at(y),0,Math.PI,0);g.stroke()}g.restore();
    // the base: a drum of steel, a ring of light and the plate where it stands
    drum(g,gy+.045*F,th,R*1.09);drum(g,gy+.012*F,.03*F,R*1.02,'#05080a');
    g.save();g.shadowColor='#29a8ff';g.shadowBlur=16;g.strokeStyle='#29a8ff';g.lineWidth=Math.max(2,F*.008);g.beginPath();g.ellipse(X,gy+.026*F,R*1.02,ry*1.02,0,0,Math.PI);g.stroke();g.restore();
    g.beginPath();g.ellipse(X,gy,R*1.02,ry*1.02,0,0,7);g.fillStyle='#0a1218';g.fill();g.beginPath();g.ellipse(X,gy,R*.985,ry*.985,0,0,7);s=g.createLinearGradient(X-R,gy-ry,X+R,gy+ry);[[0,'#69757c'],[.3,'#c6d0d5'],[.5,'#8f9ba2'],[.7,'#d4dde1'],[1,'#606c73']].forEach(a=>s.addColorStop(...a));g.fillStyle=s;g.fill();
    for(let i=1;i<14;i++){g.beginPath();g.ellipse(X,gy,R*.985*i/14,ry*.985*i/14,0,0,7);g.strokeStyle=i%2?'#ffffff1f':'#0000001c';g.lineWidth=1;g.stroke()}
    s=g.createRadialGradient(0,0,0,0,0,1);s.addColorStop(0,'#000b');s.addColorStop(.55,'#0006');s.addColorStop(1,'#0000');g.save();g.translate(X,gy);g.scale(R*.86,ry*.86);g.fillStyle=s;g.beginPath();g.arc(0,0,1,0,7);g.fill();g.restore();
    // screws and marks on the drum
    for(let i=-3;i<=3;i++){const a=i*.36,x=X+Math.sin(a)*R*1.09,y=gy+.045*F+th/2+Math.cos(a)*R*1.09*q;g.fillStyle='#1b2830';g.beginPath();g.ellipse(x,y,.008*F*Math.cos(a)+.5,.009*F,0,0,7);g.fill()}
    }
   {const g=front.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,W,H);const y0=Math.max(0,ty);let s;
    for(const[x,w,a]of[[-.985,.012,.55],[-.93,.05,.13],[.86,.02,.2],[.972,.012,.5]]){s=g.createLinearGradient(0,y0,0,gy);s.addColorStop(0,`rgba(190,225,245,${lid?a:0})`);s.addColorStop(.5,`rgba(190,225,245,${a*.6})`);s.addColorStop(1,`rgba(190,225,245,${a})`);g.fillStyle=s;g.fillRect(X+x*R,y0,w*R,gy-y0)}
    g.strokeStyle='#bfe3f7';g.globalAlpha=.5;g.lineWidth=1.2;g.beginPath();g.ellipse(X,gy,R,ry,0,.08,Math.PI-.08);g.stroke();g.globalAlpha=1;
    if(lid){drum(g,ty-th,th,R*1.06,0,qt);g.save();g.shadowColor='#29a8ff';g.shadowBlur=12;g.strokeStyle='#29a8ff';g.lineWidth=2;g.beginPath();g.ellipse(X,ty+1,R*1.06,R*1.06*qt,0,0,Math.PI);g.stroke();g.restore();g.beginPath();g.ellipse(X,ty-th,R*1.06,R*1.06*qt,0,0,7);s=g.createLinearGradient(X-R,0,X+R,0);[[0,'#8b979f'],[.4,'#e4ebee'],[.7,'#a4b0b7'],[1,'#d2dbdf']].forEach(a=>s.addColorStop(...a));g.fillStyle=s;g.fill();g.strokeStyle='#f2f6f8aa';g.lineWidth=1;g.stroke()}}}
  function poster(open){if(!cur)return;still.style.backgroundImage=`url("${BASE}still/${cur.id}.webp")`;still.style.backgroundPosition=(SW-POST*F)/2-(open?POST*F:0)+'px 0'}
  const kick=()=>{if(!raf&&dev&&on&&!document.hidden){last=0;raf=requestAnimationFrame(frame)}};
  const nudge=()=>{rest=performance.now()+(matchMedia('(pointer:coarse)').matches?4000:14000);kick()};
  function frame(t){raf=0;if(!dev||!on)return;const dt=last?Math.min(.05,(t-last)/1000):.016;last=t;const live2=clamp((rest-t)/900),moving=goal!==T;
   if(moving&&!bar._hold){const sp=dt/(cur.spec.alt?2.6:2.9);T=goal>T?Math.min(goal,T+sp):Math.max(goal,T-sp*1.5);word()}
   if(!grab){yaw+=vy;vy*=.93;if(Math.abs(vy)<.0004)vy=0}
   dev.root.rotation.y=YAW+yaw;dev.set(T*dev.end,calm.matches?0:dt*live2);place(dev.root,cur.k,T);V.draw();
   if(moving||grab||vy||(live2>0&&!calm.matches))raf=requestAnimationFrame(frame)}
  async function build(){const me=++job,c=cur;try{E=await engine()}catch{dead=true;stage.setAttribute('data-flat','');return}if(me!==job||!on||cur!==c)return;
   try{if(!V){const lite=matchMedia('(pointer:coarse)').matches;V=view(live,E,Math.min(window.__CAPCOMPACT?1.25:lite?1.6:2,devicePixelRatio||1));THREE.DefaultLoadingManager.onLoad=()=>nudge();live.addEventListener('webglcontextlost',e=>{e.preventDefault();dead=true;stage.removeAttribute('data-live');poster(goal>.5)});V.size(W+2*stage._px,H+2*stage._px,F)}
    drop();dev=make(E,c.spec);V.hold.add(dev.root);dev.root.rotation.y=YAW;yaw=vy=0;dev.set(T*dev.end,.016);place(dev.root,c.k,T);V.draw()}catch(e){console.warn(e);dead=true;stage.setAttribute('data-flat','');return}
   stage.setAttribute('data-live','');nudge();if(!touched&&!calm.matches)timer=setTimeout(()=>to(1),520)}
  const drop=()=>{if(dev){V.hold.remove(dev.root);free(dev.root,E);dev=null}cancelAnimationFrame(raf);raf=0};
  function to(x){goal=x;if(dead||!dev||calm.matches){T=x;word();poster(x>.5)}else word();nudge()}
  btn.addEventListener('click',()=>{touched=true;clearTimeout(timer);to(goal>.5?0:1);touched=false});
  bar.addEventListener('input',()=>{clearTimeout(timer);T=goal=bar.value/100;word();if(dead||!dev)poster(T>.5);nudge()});
  let sx=0,mv=0;tube.addEventListener('pointerdown',e=>{if(e.button)return;sx=e.clientX;mv=0;grab=e.pointerType==='mouse'?e.pointerId:null;if(grab!==null){try{tube.setPointerCapture(grab)}catch{}nudge()}});
  tube.addEventListener('pointermove',e=>{const d=e.clientX-sx;if(grab===null)return;mv+=Math.abs(d);sx=e.clientX;yaw+=vy=d*.011;nudge()});const up=()=>{grab=null;nudge()};tube.addEventListener('pointerup',up);tube.addEventListener('pointercancel',up);tube.addEventListener('click',()=>{if(mv<6)btn.click()});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)nudge()});new ResizeObserver(layout).observe(tube);
  return{pick(i,around){const c=list[i];if(c===cur)return;cur=c;clearTimeout(timer);job++;stage.removeAttribute('data-live');drop();T=goal=0;poster(false);word();for(const n of around)new Image().src=`${BASE}still/${list[n].id}.webp`;if(on&&!dead)timer=setTimeout(build,260)},
   show(v){if(on===v)return;on=v;if(v){layout();if(cur&&!dead){if(dev)nudge();else timer=setTimeout(build,120)}}else{clearTimeout(timer);cancelAnimationFrame(raf);raf=0}},state:()=>({T,goal,live:!!dev,dead,raf:!!raf})}}
 return{mount,engine,view,make,bounds,place,free,POST,FW,FH,YAW}})();
