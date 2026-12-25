/* Oink site. The snout and the sound waves are drawn on canvas; everything tied to scrolling goes through ScrollTrigger. */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const still=matchMedia('(prefers-reduced-motion: reduce)').matches,small=()=>innerWidth<=860;
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),PINK='#ff9db8';
document.documentElement.classList.toggle('still',still);
gsap.registerPlugin(ScrollTrigger);
if(!still){const l=new Lenis({lerp:.1,anchors:true});l.on('scroll',ScrollTrigger.update);gsap.ticker.add(t=>l.raf(t*1000));gsap.ticker.lagSmoothing(0)}

/* Covers: six patterns in five pinks */
const INKS=[['#ff9db8','#000','#fff'],['#3a0f20','#ff9db8','#e0527e'],['#ffd6e2','#e0527e','#000'],['#1d181a','#ff9db8','#fff'],['#e0527e','#ffd6e2','#3a0f20']];
const PATTERNS=[
 (a,b,c)=>`<circle cx="66" cy="36" r="20" fill="${b}"/><path d="M0 62Q25 48 50 62T100 62V100H0Z" fill="${c}"/><path d="M0 77Q25 63 50 77T100 77V100H0Z" fill="${b}"/>`,
 (a,b)=>`<g fill="none" stroke="${b}" stroke-width="5"><circle cx="50" cy="50" r="11"/><circle cx="50" cy="50" r="24"/><circle cx="50" cy="50" r="37"/></g>`,
 (a,b,c)=>`<path d="M0 100 50 20 100 100Z" fill="${b}"/><path d="M48 100 78 54 108 100Z" fill="${c}"/>`,
 (a,b)=>[44,24,36,14,52].map((y,i)=>`<rect x="${15+i*15}" y="${y}" width="9" height="${86-y}" rx="4.500" fill="${b}"/>`).join(''),
 (a,b)=>`<path d="M12 72C34 72 58 66 58 46S30 28 32 46s52 22 58-14" fill="none" stroke="${b}" stroke-width="8" stroke-linecap="round"/>`,
 (a,b,c)=>`<path d="M0 0H50A50 50 0 0 1 0 50Z" fill="${b}"/><path d="M100 100H50A50 50 0 0 1 100 50Z" fill="${c}"/><circle cx="50" cy="50" r="12" fill="${b}"/>`];
const cover=(p,k)=>{const i=INKS[k%5];return `<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="${i[0]}"/>${PATTERNS[p%6](...i)}</svg>`};
const MAIN=cover(0,1);
$('.fly').innerHTML=MAIN;
$('.tiles').innerHTML=[['Liked Songs',4,2],['Daily Mix 1',0,1],['Golden Hour',1,0],['Night Drive',3,3]].map(([t,p,k])=>`<div>${cover(p,k)}${t}</div>`).join('');
$('.s1').innerHTML=[['Daily Mix 2','The Truffles, Lo Mud',1,1],['Daily Mix 3','Hilltop, Oat Fields',2,2],['','',5,4]].map(([t,s,p,k])=>`<div>${cover(p,k)}${t}<small>${s}</small></div>`).join('');
$('.s2').innerHTML=[[3,4],[4,0],[0,3]].map(([p,k])=>`<div>${cover(p,k)}</div>`).join('');

/* A canvas that follows its size and only draws while it can be seen */
function screen(c,draw){const x=c.getContext('2d'),o={w:0,h:0,on:false};const fit=()=>{const r=c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);o.w=c.clientWidth;o.h=c.clientHeight;c.width=o.w*d;c.height=o.h*d;x.setTransform(d,0,0,d,0,0);o.d=d;draw(x,o,performance.now()/1000)};
 new ResizeObserver(fit).observe(c);new IntersectionObserver(e=>o.on=e[0].isIntersecting).observe(c);if(!still)gsap.ticker.add(t=>{if(o.on)draw(x,o,t)});return o}

/* The snout. Units are the logo's own; 54,54.5 is its middle, 45,54.5 the left nostril. */
const pill=(p,x,y,w,h)=>p.roundRect(x-w/2,y-h/2,w,h,w/2);
const BODY=new Path2D('M54,33C71.5,33 81,42.5 81,54.5C81,67 71.5,76 54,76C36.5,76 27,67 27,54.5C27,42.5 36.5,33 54,33Z');
function snout(x,l,r,dx=0,dy=0){const p=new Path2D(BODY);pill(p,45+dx,54.5+dy,8,l);pill(p,63+dx,54.5+dy,8,r);x.fillStyle=PINK;x.fill(p,'evenodd')}
const beat=(t,o)=>.5+.32*Math.sin(t*5.2+o)+.18*Math.sin(t*8.7+o*2.3);
const mouse={x:0,y:0,sx:0,sy:0};
addEventListener('pointermove',e=>{mouse.x=e.clientX/innerWidth*2-1;mouse.y=e.clientY/innerHeight*2-1},{passive:true});
gsap.ticker.add(()=>{mouse.sx=lerp(mouse.sx,mouse.x,.07);mouse.sy=lerp(mouse.sy,mouse.y,.07)});
const H={zoom:0,pop:still?1:0,poke:0,rings:[]};
screen($('#snout'),(x,o,t)=>{const {w,h}=o;x.clearRect(0,0,w,h);if(H.zoom>=1)return;
 const m=small(),s0=m?Math.min(w/92,h/150):Math.min(w/150,h/100),z=H.zoom,e=z*z*(3-2*z);
 const far=Math.max(w/8,h/14)*1.6,s=s0*Math.exp(Math.log(far/s0)*e)*Math.max(.001,H.pop);
 const cx=m?w/2:w*.79,cy=m?h*.29:h*.5,quiet=1-clamp(z*3);
 const nx=lerp(cx-9*s0+mouse.sx*14*quiet,w/2,clamp(z*1.6)),ny=lerp(cy+mouse.sy*12*quiet,h/2,clamp(z*1.6));
 H.rings=H.rings.filter(r=>r.a<1);
 for(const r of H.rings){r.a+=.018;x.strokeStyle=PINK;x.globalAlpha=(1-r.a)*.55;x.lineWidth=2.5;x.beginPath();x.ellipse(cx,cy,(27+r.a*34)*s0,(21.5+r.a*30)*s0,0,0,7);x.stroke()}x.globalAlpha=1;
 x.save();x.translate(nx,ny);x.scale(s*(1+H.poke*.13),s*(1-H.poke*.16));x.translate(-45,-54.5);
 const a=still?1:beat(t,0),b=still?.4:beat(t,2.1);
 snout(x,lerp(11+11*a,21,clamp(z*3)),lerp(11+11*b,14,clamp(z*3)),mouse.sx*1.7*quiet,mouse.sy*1.5*quiet);x.restore()});
$('#snout').addEventListener('click',()=>{H.rings.push({a:0},{a:-.18});gsap.fromTo(H,{poke:1},{poke:0,duration:1.1,ease:'elastic.out(1.1,.35)'})});
screen($('#snout2'),(x,o,t)=>{const {w,h}=o,m=small(),s=m?w/60:Math.min(w/86,h/58);x.clearRect(0,0,w,h);x.save();x.translate(m?w*.5:w*.8,m?w*.52:h*.52);x.rotate(still?0:.05*Math.sin(t*2.6));x.translate(mouse.sx*16,mouse.sy*12+(still?0:Math.abs(Math.sin(t*2.6))*-10));x.scale(s,s);x.translate(-54,-54.5);snout(x,11+11*(still?1:beat(t,.4)),11+11*(still?.4:beat(t,2.6)),mouse.sx*1.8,mouse.sy*1.5);x.restore()});

/* Offer the right app first */
const OS=/android/i.test(navigator.userAgent)?'android':/windows/i.test(navigator.userAgent)?'windows':/macintosh/i.test(navigator.userAgent)&&navigator.maxTouchPoints<2?'mac':'android';
{const p=$(`.pick[data-os=${OS}]`),b=$('.intro .btn');p.classList.add('on');p.parentElement.prepend(p);b.href=p.href;$('span',b).textContent='Download for '+$('b',p).textContent}

/* The two songs */
const M={scroll:still?1:0,over:null,head:-1},hgt=(i,s)=>{const b=i%4===0?1:i%2===0?.62:.38;return b*(.72+.28*Math.abs(Math.sin(i*1.37+s)))};
screen($('#wave'),(x,o,t)=>{const {w,h}=o,n=small()?48:100,step=w/n,mid=h/2,p=M.over??M.scroll;x.clearRect(0,0,w,h);
 const aEnd=lerp(.46,.6,p)*n,bStart=lerp(.56,.4,p)*n,bw=Math.max(3,step*.46),live=M.head>=0;
 const bar=(px,H,c,up)=>{x.fillStyle=c;const pulse=still?1:live?1+.12*Math.sin(t*10.47+px*.01):1+.06*Math.sin(t*3+px*.02);H=Math.max(2,H*pulse*mid*.86);x.beginPath();x.roundRect(px-bw/2,up?mid-H-1.5:mid+1.5,bw,H,bw/2);x.fill()};
 for(let i=0;i<aEnd;i++){const f=clamp((aEnd-i)/lerp(4,.2*n,p));x.globalAlpha=live&&i/n>M.head?.4:1;bar((i+.5)*step,hgt(i,0)*f,'#fff',true)}
 for(let i=0;bStart+i<n+1;i++){const f=clamp((i+1)/lerp(4,.2*n,p)),at=bStart+i;x.globalAlpha=live&&at/n>M.head?.4:1;bar((at+.5)*step,hgt(i,2)*f,PINK,false)}
 x.globalAlpha=1;if(live){x.fillStyle='#fff';x.fillRect(M.head*w-1,0,2,h)}});

/* The demo tune: same key, same beat, made on the spot */
let ac,stopTune=()=>{};
const BEAT=.6,hz=n=>440*2**((n-69)/12);
function tune(mode,btn){ac??=new (window.AudioContext||window.webkitAudioContext)();ac.resume();const out=ac.createGain(),lim=ac.createDynamicsCompressor();out.gain.value=.55;out.connect(lim).connect(ac.destination);const t0=ac.currentTime+.12,mix=mode==='mix';
 const hiss=ac.createBuffer(1,ac.sampleRate*.05,ac.sampleRate);hiss.getChannelData(0).forEach((_,i,d)=>d[i]=(Math.random()*2-1)*(1-i/d.length)**2);
 const note=(bus,at,n,len,type,vol,cut)=>{const o=ac.createOscillator(),g=ac.createGain(),f=ac.createBiquadFilter();o.type=type;o.frequency.value=hz(n);f.type='lowpass';f.frequency.value=cut;g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(vol,at+.012);g.gain.exponentialRampToValueAtTime(.0008,at+len);o.connect(f).connect(g).connect(bus);o.start(at);o.stop(at+len+.05)};
 const kick=(bus,at)=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(130,at);o.frequency.exponentialRampToValueAtTime(42,at+.12);g.gain.setValueAtTime(.8,at);g.gain.exponentialRampToValueAtTime(.001,at+.28);o.connect(g).connect(bus);o.start(at);o.stop(at+.3)};
 const hat=(bus,at)=>{const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=hiss;f.type='highpass';f.frequency.value=7000;g.gain.value=.16;s.connect(f).connect(g).connect(bus);s.start(at)};
 const CH=[[57,60,64],[53,57,60],[60,64,67],[55,59,62]];
 const song=(start,beats,second,fadeIn,fadeOut)=>{const bus=ac.createGain();bus.connect(out);const a=t0+start*BEAT,z=a+beats*BEAT;bus.gain.setValueAtTime(fadeIn?0:1,a);if(fadeIn)bus.gain.linearRampToValueAtTime(1,a+fadeIn*BEAT);bus.gain.setValueAtTime(1,Math.max(a+fadeIn*BEAT,z-fadeOut*BEAT));bus.gain.linearRampToValueAtTime(0,z);
  for(let b=0;b<beats;b++){const at=a+b*BEAT,c=CH[((start+b)>>2)%4];if(!(second&&fadeIn&&b<fadeIn))kick(bus,at);hat(bus,at+BEAT/2);
   if(!second){if(b%4===0)c.forEach(n=>note(bus,at,n,BEAT*4,'triangle',.16,1400));[0,1].forEach(k=>note(bus,at+k*BEAT/2,c[(b*2+k)%3]+12,.45,'sine',.2,3000))}
   else{note(bus,at,c[0]-24,.5,'sawtooth',.26,420);[0,1,2,3].forEach(k=>note(bus,at+k*BEAT/4,c[(b+k)%3]+(k===3?24:12),.22,'square',.07,2600))}}};
 if(mix){song(0,12,false,0,4);song(8,12,true,4,1)}else{song(0,9,false,0,1);song(11,9,true,0,1)}
 const total=20*BEAT;btn.setAttribute('aria-pressed','true');const from={p:M.scroll};gsap.to(from,{p:mix?1:0,duration:still?0:.7,ease:'power3.inOut',onUpdate:()=>M.over=from.p,onComplete:()=>M.over=from.p});
 const tick=()=>{const k=(ac.currentTime-t0)/total;M.head=clamp(k);if(k>=1)stopTune()};gsap.ticker.add(tick);
 stopTune=()=>{gsap.ticker.remove(tick);gsap.killTweensOf(from);out.gain.setTargetAtTime(0,ac.currentTime,.03);setTimeout(()=>out.disconnect(),200);M.head=-1;btn.setAttribute('aria-pressed','false');const b={p:M.over??M.scroll};gsap.to(b,{p:M.scroll,duration:.5,onUpdate:()=>M.over=b.p,onComplete:()=>M.over=null});stopTune=()=>{}}}
$$('.hear').forEach(b=>b.onclick=()=>{const was=b.getAttribute('aria-pressed')==='true';stopTune();if(!was){gsap.globalTimeline.getChildren(false,true,false).filter(t=>t.vars.onComplete&&t.targets()[0]?.p!==undefined).forEach(t=>t.kill());M.over=null;tune(b.dataset.mode,b)}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopTune()});

/* Matching */
const SONGS=[[['Thandi Chhaan','Veer Sohal'],['Mitthi Boli','Jassi Mann'],['Kache Raah','Noor Gill'],['Pind Di Shaam','Veer Sohal'],['Chann Varga','Amar Dhanoa']],
 [['Dheemi Baarish','Ira Sen'],['Adhoori Chai','Kabir Rao'],['Tere Khat','Meher Das'],['Saanjh Tale','Ira Sen'],['Khali Station','Rudra Nair']],
 [['Second Wind','Lo Mud'],['Loud Kitchen','Oat Fields'],['Glass Lift','Hilltop'],['Feet First','The Truffles'],['Neon Barn','Lo Mud']]];
const field=$('.field'),tiles=[];
for(let i=0;i<5;i++)for(let m=0;m<3;m++){const d=document.createElement('div'),[t,a]=SONGS[m][i];d.className='song';d.innerHTML=cover(i+m*2,i*2+m)+`<div>${t}<small>${a}</small></div>`;field.append(d);tiles.push({d,m,i,k:tiles.length})}
let mood=-1;
function arrange(m,quick){mood=m;$$('.moods button').forEach((b,i)=>{b.classList.toggle('on',i===m);b.setAttribute('aria-pressed',i===m)});const w=field.clientWidth,h=field.clientHeight,s=small();
 for(const {d,m:mm,i,k} of tiles){const hit=mm===m,cap=$('div',d);let to;
  if(m<0)to={x:((k%5)+.5)/5*w-(s?32:75)+Math.sin(k*3.1)*w*.03,y:(Math.floor(k/5)+.5)/3*h-(s?32:85)+Math.cos(k*2.3)*h*.04,scale:s?.8:.74,rotation:Math.sin(k*5)*11,opacity:1};
  else if(hit)to=s?{x:0,y:i*86+8,scale:1,rotation:0,opacity:1}:{x:i*(w-Math.min(w*.17,230))/4,y:h*.42-150,scale:Math.min(w*.17,230)/150,rotation:0,opacity:1};
  else to={x:((k*7%15)+.5)/15*w-75,y:k%2?h+60:-190,scale:.5,rotation:Math.sin(k)*40,opacity:0};
  gsap.to(d,{...to,duration:quick?0:1.15,delay:quick?0:hit?.16+i*.07:(k%5)*.025,ease:hit?'back.out(1.25)':'power3.inOut',overwrite:'auto',transformOrigin:'0 0'});
  gsap.to(cap,{opacity:hit?1:0,duration:quick?0:.4,delay:hit&&!quick?.7+i*.07:0,overwrite:'auto'});
  if(s){cap.style.cssText+='position:absolute;left:80px;top:2px;width:220px'}else cap.style.position=''}}
$$('.moods button').forEach((b,i)=>b.onclick=()=>arrange(i,still));arrange(still?0:-1,true);
let lastW=innerWidth;addEventListener('resize',()=>{if(innerWidth!==lastW){lastW=innerWidth;tiles.forEach(t=>$('div',t.d).removeAttribute('style'));arrange(mood,true)}});

/* Phone size */
const size=()=>$('.box').style.setProperty('--z',small()?Math.min((innerWidth-70)/360,(innerHeight-215)/720).toFixed(3):Math.min(1.12,(innerHeight-120)/770).toFixed(3));size();addEventListener('resize',size);

/* Bento pictures */
$('.np .cv').innerHTML=cover(5,4);
$('.swi').innerHTML=[['Glass Lift',2,0],['Feet First',1,1],['Neon Barn',3,4],['Glass Lift',2,0]].map(([t,p,k])=>`<div>${cover(p,k)}${t}</div>`).join('');
$('.got').innerHTML=[['Kache Raah',4,0],['Loud Kitchen',5,1],['Saanjh Tale',0,2]].map(([t,p,k])=>`<div>${cover(p,k)}${t}</div>`).join('');
const URL_TEXT='open.spotify.com/playlist/…';$('.link span').textContent=URL_TEXT;

if(!still){
 gsap.to(H,{pop:1,duration:1.5,ease:'elastic.out(1,.5)',delay:.15});
 gsap.from('h1 b',{yPercent:110,duration:1.1,stagger:.06,ease:'power4.out',delay:.3});gsap.from('.intro .lead,.intro .btn',{y:26,opacity:0,duration:1,stagger:.1,ease:'power3.out',delay:.75});gsap.from('.nav',{opacity:0,duration:.8,delay:.9});
 /* Into the nostril */
 gsap.timeline({scrollTrigger:{trigger:'.hero',start:'top top',end:()=>'+='+innerHeight*1.35,scrub:true,invalidateOnRefresh:true}}).to(H,{zoom:1,duration:1,ease:'none'},0).fromTo('.intro',{x:0,autoAlpha:1},{x:-90,autoAlpha:0,duration:.2,ease:'power1.in',immediateRender:false},0);
 /* The menu steps aside on the way down and returns on the way up */
 let shown=true;const nav=v=>{if(v!==shown){shown=v;gsap.to('.nav',{yPercent:v?0:-110,duration:.45,ease:'power3.out',overwrite:'auto'})}};ScrollTrigger.create({start:0,end:'max',onUpdate:s=>nav(s.scroll()<60||s.direction<0&&(H.zoom<.05||H.zoom>=1))});$('.nav').addEventListener('focusin',()=>nav(true));
 /* Inside the app */
 const caps=$$('.cap'),lines=$$('.lines p');let now=-1;
 const sing=k=>{const i=clamp(Math.floor(k*6)+1,0,7);if(i===now)return;now=i;lines.forEach((p,n)=>p.classList.toggle('on',n===i));gsap.to('.lines',{y:-lines[i].offsetTop+130,duration:.7,ease:'power3.out',overwrite:true})};
 gsap.set('.play',{yPercent:100});gsap.set('.lyr',{autoAlpha:0});gsap.set('.fly',{x:-133,y:356,scale:.1333});gsap.set(caps,{autoAlpha:0,y:50});sing(0);
 const show=(tl,c,a,b)=>{tl.to(c,{autoAlpha:1,y:0,duration:.6,ease:'power2.out'},a);if(b)tl.to(c,{autoAlpha:0,y:-50,duration:.5,ease:'power2.in'},b)};
 const S={k:0},tl=gsap.timeline({defaults:{ease:'power2.inOut'},scrollTrigger:{trigger:'.show',start:'top 45%',end:'bottom bottom',scrub:true}});
 tl.fromTo('.box',{y:()=>innerHeight*1.05,rotationX:42,rotationZ:-7},{y:0,rotationX:0,rotationZ:0,duration:2,ease:'power3.out'},0)
  .from('.tiles div',{y:70,opacity:0,stagger:.12,duration:.7,ease:'back.out(1.4)'},.7).from('.shelf div',{x:150,opacity:0,stagger:.09,duration:.8,ease:'power3.out'},.95)
  .to('.play',{yPercent:0,duration:1.1},3.5).to('.fly',{x:0,y:0,scale:1,duration:1.1},3.5).to('.box',{rotationY:-9,duration:.9},3.5).to('.box',{rotationY:0,duration:1.2},4.4).fromTo('.play .seek i',{scaleX:.05},{scaleX:.46,duration:2.4,ease:'none'},4.2)
  .to('.lyr',{autoAlpha:1,duration:.7},6.6).to('.fly',{x:-125,y:-228,scale:.1467,duration:.9},6.5).to('.box',{rotationY:8,duration:.8},6.6).to('.box',{rotationY:0,duration:1.2},7.4)
  .to(S,{k:1,duration:2.8,ease:'none',onUpdate:()=>sing(S.k)},7.1).to({},{duration:.4});
 show(tl,caps[0],1.1,3.3);show(tl,caps[1],4.1,6.3);show(tl,caps[2],7);
 /* Closing the gap */
 gsap.to(M,{scroll:1,ease:'power1.inOut',scrollTrigger:{trigger:'.mix',start:'top 20%',end:'bottom 130%',scrub:true}});
 gsap.from('.mix h2,.mix .lead',{y:60,opacity:0,duration:1,stagger:.12,ease:'power3.out',scrollTrigger:{trigger:'.mix',start:'top 55%'}});
 for(const s of ['.match','.desk','.more','.last'])gsap.from($$(`${s} h2,${s} .lead,${s} .moods,${s} .pick,${s} .help,${s} .qr`),{y:60,opacity:0,duration:1,stagger:.1,ease:'power3.out',scrollTrigger:{trigger:s,start:'top 70%'}});
 /* The computer window stands up as it comes into view */
 gsap.fromTo('.desk .screen',{rotationX:32,scale:.86,y:90},{rotationX:0,scale:1,y:0,ease:'none',scrollTrigger:{trigger:'.desk .screen',start:'top bottom',end:'top 22%',scrub:true}});
 $('.help').addEventListener('toggle',()=>ScrollTrigger.refresh());
 ScrollTrigger.create({trigger:'.field',start:'top 55%',once:true,onEnter:()=>{if(mood<0)arrange(0)}});
 $$('.c').forEach(c=>gsap.from(c,{y:110,scale:.94,opacity:0,duration:1.1,ease:'power3.out',scrollTrigger:{trigger:c,start:'top 88%'}}));
 /* Each card plays its story only while visible */
 const loop=(card,make)=>{const t=make(gsap.timeline({repeat:-1,repeatDelay:1,paused:true}));ScrollTrigger.create({trigger:card,start:'top 80%',end:'bottom 10%',onToggle:s=>s.isActive?t.play():t.pause()})};
 const net=$('.net'),say=s=>()=>net.textContent=s;
 loop('.off',t=>t.fromTo('.off .seek i',{scaleX:.12},{scaleX:.92,duration:7,ease:'none'},0).call(say('Streaming'),[],0).to('.sig i',{scaleY:.12,opacity:.3,transformOrigin:'50% 100%',stagger:{each:.14,from:'end'},duration:.35},1.4).call(say('Playing from your phone'),[],2.1).to('.sig i',{scaleY:1,opacity:1,stagger:.12,duration:.5,ease:'back.out(2)'},5.6).call(say('Streaming'),[],6.3));
 const press=(t,at)=>t.to('.key',{x:6,duration:.09,yoyo:true,repeat:3,ease:'power1.inOut'},at);
 loop('.vol',t=>{[0,1,2].forEach(i=>{press(t,.7+i*1.9);t.to('.swi',{y:-126*(i+1),duration:.65,ease:'back.out(1.3)'},1.1+i*1.9)});return t.set('.swi',{y:0},6.4)});
 const typed={n:0};
 loop('.imp',t=>t.set('.got div',{opacity:0,y:40},0).fromTo(typed,{n:0},{n:URL_TEXT.length,duration:1.3,ease:'none',onUpdate:()=>$('.link span').textContent=URL_TEXT.slice(0,Math.round(typed.n))},.2).to('.link',{scale:.96,duration:.12,yoyo:true,repeat:1},1.6).to('.got div',{opacity:1,y:0,stagger:.16,duration:.6,ease:'back.out(1.5)'},1.8).to({},{duration:1.8}));
 const word=$('.fill span');loop('.upd',t=>t.set('.fill i',{scaleX:1},0).call(()=>{word.textContent='Update';word.style.color='#000'},[],0).to('.fill',{scale:.95,duration:.12,yoyo:true,repeat:1},1.2).set('.fill i',{scaleX:0},1.42).to('.fill i',{scaleX:1,duration:2.2,ease:'power1.inOut',onUpdate(){const r=this.ratio;word.textContent=Math.round(r*100)+'%';word.style.color=r>.52?'#000':'#fff'}},1.45).call(()=>word.textContent='Up to date',[],3.75).to('.pop',{y:-8,duration:.25,yoyo:true,repeat:1,ease:'power2.out'},3.75).to({},{duration:1}));
 /* Belt: drifts, and speeds up with the scroll */
 const belt=$('.belt'),ul=$('ul',belt);const twin=ul.cloneNode(true);twin.setAttribute('aria-hidden','true');belt.append(twin);const drift=gsap.to(belt,{xPercent:-50,duration:34,ease:'none',repeat:-1});
 ScrollTrigger.create({trigger:'.also',start:'top bottom',end:'bottom top',onUpdate:s=>gsap.to(drift,{timeScale:1+Math.min(5,Math.abs(s.getVelocity())/350),duration:.25,overwrite:true,onComplete:()=>gsap.to(drift,{timeScale:1,duration:1.1})})});
 document.fonts.ready.then(()=>ScrollTrigger.refresh());
}
/* GitHub counts downloads of every version. Shown once the number is worth showing. */
new IntersectionObserver((e,o)=>{if(!e[0].isIntersecting)return;o.disconnect();fetch('https://api.github.com/repos/TejasKadam001/Oink/releases?per_page=100').then(r=>r.ok?r.json():[]).then(l=>{const n=l.flatMap(r=>r.assets).filter(a=>/\.(apk|dmg|exe)$/.test(a.name)).reduce((s,a)=>s+a.download_count,0);if(n>=100){const c=$('.count');c.hidden=false;c.textContent=n.toLocaleString('en')+' downloads so far'}}).catch(()=>{})}).observe($('.end'));
