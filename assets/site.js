{
const root=document.documentElement,$$=s=>[...document.querySelectorAll(s)];
const save=(k,v)=>{try{localStorage.setItem(k,v)}catch{}},load=k=>{try{return localStorage.getItem(k)}catch{return null}};
$$('[data-en]').forEach(e=>{e._k=e.tagName==='IMG'?'alt':'aria-label';e._fr=e.getAttribute(e._k)});
function setLang(l){root.lang=l;const ti=document.querySelector('title');ti.textContent=l==='en'?ti.dataset.e:ti.dataset.f;$$('[data-en]').forEach(e=>e.setAttribute(e._k,l==='en'?e.dataset.en:e._fr));$$('.sw button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===l))}
// Langue : ?lang=en ou ?lang=fr dans l'adresse, puis dernier choix, puis langue du navigateur.
const q=new URLSearchParams(location.search).get('lang');
const pick=[q,load('lang')].find(l=>l==='fr'||l==='en')||(/^fr/i.test(navigator.language||'fr')?'fr':'en');setLang(pick);
$$('.sw button').forEach(b=>b.addEventListener('click',()=>{setLang(b.dataset.l);save('lang',b.dataset.l)}));
const th=load('theme');if(th)root.dataset.theme=th;
document.getElementById('theme').addEventListener('click',()=>{const n=root.dataset.theme==='light'?'dark':'light';root.dataset.theme=n;save('theme',n)});
$$('[data-open]').forEach(b=>b.addEventListener('click',()=>document.getElementById('d-'+b.dataset.open).showModal()));
$$('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-close]'))d.close()}));
document.getElementById('copy')?.addEventListener('click',async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText('romain_boyer@outlook.com');b.classList.add('done');b.innerHTML=root.lang==='fr'?'Adresse copiée':'Address copied'}catch{b.textContent='romain_boyer@outlook.com'}});
const light=document.getElementById('light');
$$('[data-zoom]').forEach(b=>b.addEventListener('click',()=>{const a=b.querySelector('img'),g=light.querySelector('img');g.src=a.src;g.alt=a.alt;light.querySelector('h2').textContent=a.alt;light.showModal()}));

// Le signal vert parcourt les pistes : il rejoint la photo par une ligne, puis repart par une autre.
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
const sig=document.querySelector('.traces .sig');
if(sig){const tracks=$$('.traces path:not(.sig)').map(p=>p.getAttribute('d')),SEG=60,SPEED=150,svg=sig.ownerSVGElement,photo=document.querySelector('.face img');let last=-1,inward=true;
const run=()=>{let i;do i=Math.floor(Math.random()*tracks.length);while(i===last);last=i;sig.setAttribute('d',tracks[i]);const L=sig.getTotalLength()||600;sig.style.strokeDasharray=`${SEG} ${L+SEG*2}`;

// Partie visible de la piste : hors de la photo et dans le cadre.
const m=svg.getScreenCTM(),b=photo.getBoundingClientRect(),f=svg.getBoundingClientRect();let v0=L,v1=0;
if(m)for(let k=0;k<=L;k+=6){const q=sig.getPointAtLength(k).matrixTransform(m);if(q.x>f.left&&q.x<f.right&&q.y>f.top&&q.y<f.bottom&&Math.hypot(q.x-b.left-b.width/2,q.y-b.top-b.height/2)>b.width/2+10){v0=Math.min(v0,k);v1=Math.max(v1,k)}}
if(v1<=v0){v0=0;v1=L}
const a=[{strokeDashoffset:SEG-v0},{strokeDashoffset:-v1}];sig.animate(inward?a:a.reverse(),{duration:(v1-v0+SEG)/SPEED*1000,fill:'forwards'}).onfinish=e=>{e.target.cancel();inward=!inward;run()}};run()}
// La photo s'incline légèrement en suivant la souris.
const face=document.querySelector('.face'),hero=document.querySelector('.hero');
if(face&&matchMedia('(hover:hover)').matches){hero.addEventListener('pointermove',e=>{const b=face.getBoundingClientRect(),x=(e.clientX-b.left-b.width/2)/innerWidth,y=(e.clientY-b.top-b.height/2)/innerHeight;face.style.transform=`perspective(900px) rotateY(${x*16}deg) rotateX(${-y*16}deg)`});hero.addEventListener('pointerleave',()=>face.style.transform='')}
}
$$('.card').forEach(k=>k.addEventListener('pointermove',e=>{const b=k.getBoundingClientRect();k.style.setProperty('--x',e.clientX-b.left+'px');k.style.setProperty('--y',e.clientY-b.top+'px')}));
// Rond vert autour du curseur : il se remplit sur ce qui est cliquable et s'élargit sur les vignettes pour laisser place à leur reflet.
if(matchMedia('(hover:hover) and (pointer:fine)').matches){
const cur=document.createElement('div');cur.className='cur';cur.setAttribute('aria-hidden','true');cur.append(document.createElement('i'));document.body.append(cur);let cx=0,cy=0;
const look=t=>{const hit=t?.closest?.('a,button,video,summary,label,input,select,textarea');cur.classList.toggle('fill',!!hit);cur.classList.toggle('wide',!hit&&!!t?.closest?.('.card'))};
addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;cx=e.clientX;cy=e.clientY;
const host=document.querySelector('dialog[open]')||document.body;if(cur.parentNode!==host)host.append(cur); // une fenêtre ouverte passe au-dessus de toute la page
cur.style.transform=`translate(${cx}px,${cy}px)`;cur.classList.add('on');look(e.target)},{passive:true});
addEventListener('scroll',()=>{if(cur.classList.contains('on'))look(document.elementFromPoint(cx,cy))},{passive:true});
root.addEventListener('pointerleave',()=>cur.classList.remove('on'));
}
// Vue 3D : modèles .glb chargés avec three.js
const box=document.getElementById('viewer');
if(box){
const stage=box.querySelector('.stage'),msg=stage.querySelector('p'),B=box.dataset.base,cache={};
const script=u=>new Promise((ok,ko)=>{const s=document.createElement('script');s.src=B+u;s.onload=ok;s.onerror=ko;document.head.append(s)});
let T,ren,scene,cam,ctl,model,on=false,auto=!matchMedia('(prefers-reduced-motion:reduce)').matches,want;
const say=(fr,en)=>{msg.hidden=!fr;msg.innerHTML=fr?`<span lang="fr">${fr}</span><span lang="en">${en}</span>`:''};
const press=(sel,b)=>box.querySelectorAll(sel).forEach(x=>x.setAttribute('aria-pressed',x===b));
function size(){const w=stage.clientWidth,h=stage.clientHeight;if(!ren||!w)return;ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
function loop(){if(!on)return;requestAnimationFrame(loop);ctl.autoRotate=auto;ctl.update();ren.render(scene,cam)}
function mode(a){auto=a;if(ctl){ctl.enabled=!a;ren.domElement.style.touchAction=a?'auto':'none'}press('[data-mode]',box.querySelector(`[data-mode=${a?'auto':'free'}]`))}
async function init(){
await script('three.min.js');await script('GLTFLoader.js');await script('OrbitControls.js');T=window.THREE;
ren=new T.WebGLRenderer({antialias:true,alpha:true});ren.setPixelRatio(Math.min(devicePixelRatio,2));ren.outputEncoding=T.sRGBEncoding;stage.prepend(ren.domElement);
scene=new T.Scene();cam=new T.PerspectiveCamera(38,1,.01,100);cam.position.set(2.4,1.5,3.2);
scene.add(new T.HemisphereLight(0xffffff,0x30333a,.55));const k=new T.DirectionalLight(0xffffff,.8);k.position.set(4,6,5);const f=new T.DirectionalLight(0xbfd4ff,.35);f.position.set(-5,2,-4);scene.add(k,f);
ctl=new T.OrbitControls(cam,ren.domElement);ctl.enableDamping=true;ctl.enablePan=false;ctl.minDistance=1.500;ctl.maxDistance=8;ctl.autoRotateSpeed=1.600;mode(auto);size();
const ro=new ResizeObserver(size);ro.observe(stage)}
let ready;
async function show(f){want=f;press('[data-model]',box.querySelector(`[data-model="${f}"]`));say('Chargement du modèle 3D…','Loading the 3D model…');
try{await(ready||(ready=init()));
if(!cache[f]){const r=await fetch(box.dataset.dir+f);if(!r.ok)throw r.status;const buf=await r.arrayBuffer();
cache[f]=await new Promise((ok,ko)=>new T.GLTFLoader().parse(buf,'',g=>ok(g.scene),ko));cache[f].traverse(x=>{if(x.isMesh)x.material=new T.MeshStandardMaterial({color:0x9aa0aa,roughness:.55,metalness:.1,side:T.DoubleSide})});
const o=cache[f],b=new T.Box3().setFromObject(o),c=b.getCenter(new T.Vector3()),m=2.700/Math.max(...b.getSize(new T.Vector3()).toArray());o.scale.multiplyScalar(m);o.position.sub(c.multiplyScalar(1)).multiplyScalar(m)}
if(want!==f)return;if(model)scene.remove(model);model=cache[f];scene.add(model);say('');box.dataset.ok=f}
catch(e){console.warn(e);say(location.protocol==='file:'?'La vue 3D s’affiche une fois le site en ligne, pas depuis un fichier ouvert sur l’ordinateur.':'Le modèle 3D n’a pas pu être chargé.',location.protocol==='file:'?'The 3D view works once the site is online, not from a file opened on your computer.':'The 3D model could not be loaded.')}}
box.querySelectorAll('[data-model]').forEach(b=>b.addEventListener('click',()=>show(b.dataset.model)));
box.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>mode(b.dataset.mode==='auto')));
const io=new IntersectionObserver(([e])=>{const v=e.isIntersecting;if(v&&!want)show(box.querySelector('[data-model]').dataset.model).then(()=>{if(on&&ren)loop()});if(v&&!on){on=true;if(ren&&ctl)loop()}else if(!v)on=false});
io.observe(stage)}
}