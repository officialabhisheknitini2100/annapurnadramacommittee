/* ════════════════════════════════════════════════════════
   CINEMATIC ROMANTIC WEBSITE — SCRIPT.JS
   ════════════════════════════════════════════════════════

   DUAL PASSWORD SYSTEM:
   ┌─────────────────────────────────────────────────────┐
   │  PASSWORD 1 → 0824 → Full Romantic Website          │
   │  PASSWORD 2 → 0626 → Secret CD Music Mode           │
   └─────────────────────────────────────────────────────┘

   QUICK CUSTOMIZATION — search these labels:
   CHANGE PASSWORD 1 HERE
   CHANGE PASSWORD 2 HERE
   CHANGE MAIN SONG FILE HERE
   CHANGE MUSIC VOLUME HERE
   CHANGE AUTOPLAY SETTING HERE
   CHANGE CD SONG SOURCE HERE
   CHANGE CD VOLUME HERE
   CHANGE SONG TITLE HERE
   CHANGE ARTIST NAME HERE
   CHANGE CD AUTOPLAY HERE
════════════════════════════════════════════════════════ */

"use strict";

/* ══════════════════════════════════════════════════════ */
/*  MAIN WEBSITE CONFIG                                  */
/* ══════════════════════════════════════════════════════ */
const CONFIG = {
  // CHANGE PASSWORD 1 HERE — opens full romantic website
  password1: "0824",

  // CHANGE PASSWORD 2 HERE — opens secret CD mode
  password2: "0626",

  // CHANGE MAIN SONG FILE HERE
  // Local:  "your-song.mp3"
  // Online: "https://example.com/song.mp3"
  // Leave "" to disable
  musicSrc: "audio1.mp3",

  // CHANGE MUSIC VOLUME HERE (0.0 – 1.0)
  musicVolume: 0.5,

  // CHANGE AUTOPLAY SETTING HERE
  // true = tries to autoplay  |  false = user presses play
  musicAutoplay: false,

  loaderDuration: 2600,
  clickEmojis: ["❤️","💕","✨","💫","🌹","💗","🌙","💝"],
};

/* ══════════════════════════════════════════════════════ */
/*  CD MODE CONFIG                                       */
/* ══════════════════════════════════════════════════════ */
const CONFIG_CD = {
  // CHANGE CD SONG SOURCE HERE
  // CHANGE AUDIO FILE HERE
  // Local:  "your-cd-song.mp3"
  // Online: "https://example.com/song.mp3"
  src: "",

  // CHANGE CD VOLUME HERE (0.0 – 1.0)
  volume: 0.7,

  // CHANGE SONG TITLE HERE
  title: "Add Your Song ♪",

  // CHANGE ARTIST NAME HERE
  artist: "Your Artist Name",

  // CHANGE CD AUTOPLAY HERE (true/false)
  autoplay: false,

  floaterEmojis: ["🌸","💕","✨","🌹","💫","🎵","🎶","💗","🌙","✿"],
};

/* ══════════════════════════════════════════════════════ */
/*  DOM UTILITIES                                        */
/* ══════════════════════════════════════════════════════ */
const $  = (s,c=document) => c.querySelector(s);
const $$ = (s,c=document) => [...c.querySelectorAll(s)];

/* ══════════════════════════════════════════════════════ */
/*  DOM REFS                                             */
/* ══════════════════════════════════════════════════════ */
const lockScreen     = $("#lockScreen");
const loader         = $("#loader");
const mainSite       = $("#mainSite");
const cdMode         = $("#cdMode");
const musicPlayer    = $("#musicPlayer");
const bgMusic        = $("#bgMusic");
const musicPlayBtn   = $("#musicPlayBtn");
const vinyl          = $("#vinyl");
const visualizer     = $("#visualizer");
const secretPopup    = $("#secretPopup");
const popupText      = $("#popupText");
const popupEmoji     = $("#popupEmoji");
const secretClose    = $("#secretClose");
const scrollProgress = $("#scrollProgress");
const cursor         = $("#cursor");
const cursorTrail    = $("#cursorTrail");
const cdAudio        = $("#cdAudio");
const cdPlayBtn      = $("#cdPlayBtn");
const cdPlayIcon     = $("#cdPlayIcon");
const cdDiscWrap     = $("#cdDiscWrap");
const cdProgressFill = $("#cdProgressFill");
const cdProgressBar  = $("#cdProgressBar");
const cdCurrentTime  = $("#cdCurrentTime");
const cdDuration     = $("#cdDuration");
const cdWave         = $("#cdWave");
const cdVolumeSlider = $("#cdVolumeSlider");
const cdSongTitle    = $("#cdSongTitle");
const cdSongArtist   = $("#cdSongArtist");

/* ══════════════════════════════════════════════════════ */
/*  STATE                                               */
/* ══════════════════════════════════════════════════════ */
let lockInput   = "";
let isPlaying   = false;
let cdIsPlaying = false;
let vinylAngle  = 0, cdAngle = 0;
let vinylRAF, cdRAF;
let lenis;
let mouseX=0,mouseY=0,trailX=0,trailY=0;

/* ══════════════════════════════════════════════════════ */
/*  LOCK SCREEN — DUAL PASSWORD                          */
/* ══════════════════════════════════════════════════════ */
function initLockScreen() {
  createParticleSystem("lockParticles",{count:55,color:"rgba(232,21,58,",speed:.3,connected:true});
  const dots   = [$("#d1"),$("#d2"),$("#d3"),$("#d4")];
  const errEl  = $("#lockError");
  const keypad = $("#keypad");

  const updateDots = () => dots.forEach((d,i)=>d.classList.toggle("filled",i<lockInput.length));

  function handleKey(v) {
    if(v==="clear"){ lockInput=lockInput.slice(0,-1); updateDots(); return; }
    if(v==="enter"){ checkPwd(); return; }
    if(lockInput.length<4){ lockInput+=v; updateDots(); if(lockInput.length===4) setTimeout(checkPwd,300); }
  }

  function checkPwd() {
    // ═══════════════════════════════════════════════════
    // DUAL PASSWORD GATE
    // PASSWORD 1 (CONFIG.password1) → main website
    // PASSWORD 2 (CONFIG.password2) → CD mode
    // Change both passwords in the CONFIG object above
    // ═══════════════════════════════════════════════════
    if(lockInput===CONFIG.password1){
      unlock("main");
    } else if(lockInput===CONFIG.password2){
      unlock("cd");
    } else {
      errEl.classList.add("show");
      keypad.classList.add("lock-shake");
      lockInput=""; updateDots();
      setTimeout(()=>{ keypad.classList.remove("lock-shake"); errEl.classList.remove("show"); },5000);
    }
  }

  function unlock(dest) {
    lockScreen.classList.add("unlocking");
    setTimeout(()=>{
      lockScreen.style.display="none";
      if(dest==="main") showLoader();
      else              showCDMode();
    },800);
  }

  $$(".key",keypad).forEach(b=>b.addEventListener("click",()=>{createRipple(b);handleKey(b.dataset.val);}));
  document.addEventListener("keydown",e=>{
    if(lockScreen.style.display==="none") return;
    if(/^[0-9]$/.test(e.key)) handleKey(e.key);
    else if(e.key==="Backspace") handleKey("clear");
    else if(e.key==="Enter")    handleKey("enter");
  });
}

/* ══════════════════════════════════════════════════════ */
/*  MAIN WEBSITE FLOW                                    */
/* ══════════════════════════════════════════════════════ */
function showLoader(){
  loader.classList.remove("hidden");
  createParticleSystem("loaderParticles",{count:80,color:"rgba(232,21,58,",speed:.4});
  setTimeout(()=>{ loader.classList.add("done"); setTimeout(showMainSite,800); },CONFIG.loaderDuration);
}

function showMainSite(){
  loader.style.display="none";
  mainSite.classList.remove("hidden");
  initLenis(); initHeroParticles(); initEndingParticles();
  initScrollReveal(); initGallery(); initLetter(); initSecrets();
  initMainMusicPlayer(); initMagneticButtons(); initCursor();
  initScrollProgress(); initHeroMouseEffect(); initClickEffect();
  initGSAPAnimations();
  setTimeout(()=>musicPlayer&&musicPlayer.classList.add("visible"),2000);
  if(CONFIG.musicAutoplay&&CONFIG.musicSrc) setTimeout(attemptAutoplay,1000);
}

/* ══════════════════════════════════════════════════════ */
/*  CD MODE                                              */
/* ══════════════════════════════════════════════════════ */
function showCDMode(){
  cdMode.classList.remove("hidden");
  requestAnimationFrame(()=>requestAnimationFrame(()=>cdMode.classList.add("visible")));
  createParticleSystem("cdParticles",{count:45,color:"rgba(247,168,196,",speed:.2,maxSize:2.5});
  spawnCDFloaters();
  initCDPlayer();
  initCDProgressBar();
  initCDVolume();
  // CHANGE SONG TITLE HERE / CHANGE ARTIST NAME HERE — via CONFIG_CD object above
  if(cdSongTitle)  cdSongTitle.textContent  = CONFIG_CD.title;
  if(cdSongArtist) cdSongArtist.textContent = CONFIG_CD.artist;
  // CHANGE CD SONG SOURCE HERE — via CONFIG_CD.src above
  if(CONFIG_CD.src&&cdAudio){
    cdAudio.src    = CONFIG_CD.src;
    cdAudio.volume = CONFIG_CD.volume;
    if(cdVolumeSlider) cdVolumeSlider.value = CONFIG_CD.volume;
  } else { showCDNoSongHint(); }
  if(CONFIG_CD.autoplay){
    document.addEventListener("touchstart",tryCDAutoplay,{once:true});
    document.addEventListener("click",     tryCDAutoplay,{once:true});
  }
  initCursor();
}

function showCDNoSongHint(){
  const info=$(".cd-info"); if(!info) return;
  const h=document.createElement("p"); h.className="cd-no-song-hint";
  h.innerHTML=`🎵 To add your song:<br>1. Open <strong>script.js</strong><br>2. Find <strong>CONFIG_CD.src</strong><br>3. Set your .mp3 path or URL<br>4. Also set CONFIG_CD.title &amp; CONFIG_CD.artist`;
  info.appendChild(h);
}

/* CD SPIN */
function spinCD(){ cdAngle=(cdAngle+.4)%360; cdDiscWrap&&(cdDiscWrap.style.transform=`rotate(${cdAngle}deg)`); cdRAF=requestAnimationFrame(spinCD); }
function startCDSpin(){ cancelAnimationFrame(cdRAF); spinCD(); }
function stopCDSpin(){ cancelAnimationFrame(cdRAF); }

/* CD PLAYER */
function initCDPlayer(){
  if(!cdPlayBtn||!cdAudio) return;
  cdPlayBtn.addEventListener("click",toggleCD);
  cdAudio.addEventListener("timeupdate",updateCDProgress);
  cdAudio.addEventListener("loadedmetadata",()=>{ cdDuration&&(cdDuration.textContent=fmtTime(cdAudio.duration)); });
  cdAudio.addEventListener("ended",()=>{ if(!cdAudio.loop){ cdIsPlaying=false; cdPlayIcon&&(cdPlayIcon.textContent="▶"); cdWave&&cdWave.classList.remove("playing"); stopCDSpin(); } });
  cdAudio.addEventListener("error",()=>{ cdSongArtist&&(cdSongArtist.textContent="⚠ Check CONFIG_CD.src in script.js"); });
}

function toggleCD(){ if(!CONFIG_CD.src){showCDNoSongHint();return;} cdIsPlaying?pauseCD():playCD(); }

function playCD(){
  cdAudio.play().then(()=>{
    cdIsPlaying=true;
    cdPlayIcon&&(cdPlayIcon.textContent="⏸");
    cdWave&&cdWave.classList.add("playing");
    startCDSpin();
  }).catch(e=>console.warn("CD blocked:",e));
}

function pauseCD(){
  cdAudio.pause(); cdIsPlaying=false;
  cdPlayIcon&&(cdPlayIcon.textContent="▶");
  cdWave&&cdWave.classList.remove("playing");
  stopCDSpin();
}

function tryCDAutoplay(){ if(!cdIsPlaying&&CONFIG_CD.src) playCD(); }

function initCDProgressBar(){
  if(!cdProgressBar||!cdAudio) return;
  cdProgressBar.addEventListener("click",e=>{
    if(!cdAudio.duration) return;
    const r=cdProgressBar.getBoundingClientRect();
    cdAudio.currentTime=((e.clientX-r.left)/r.width)*cdAudio.duration;
  });
}

function updateCDProgress(){
  if(!cdAudio.duration) return;
  const p=(cdAudio.currentTime/cdAudio.duration)*100;
  cdProgressFill&&(cdProgressFill.style.width=p+"%");
  cdCurrentTime&&(cdCurrentTime.textContent=fmtTime(cdAudio.currentTime));
}

function fmtTime(s){ return `${Math.floor(s/60)}:${Math.floor(s%60).toString().padStart(2,"0")}`; }

function initCDVolume(){
  if(!cdVolumeSlider||!cdAudio) return;
  cdAudio.volume=CONFIG_CD.volume;
  cdVolumeSlider.value=CONFIG_CD.volume;
  // CHANGE VOLUME LIVE — drag the slider in the player UI
  cdVolumeSlider.addEventListener("input",()=>{ cdAudio.volume=parseFloat(cdVolumeSlider.value); });
}

function spawnCDFloaters(){
  const c=$("#cdFloaters"); if(!c) return;
  function spawn(){
    const el=document.createElement("span"); el.className="cd-floater";
    el.textContent=CONFIG_CD.floaterEmojis[Math.floor(Math.random()*CONFIG_CD.floaterEmojis.length)];
    el.style.left=(Math.random()*100)+"vw"; el.style.bottom="-40px";
    el.style.fontSize=(14+Math.random()*16)+"px";
    const d=8+Math.random()*8; el.style.animationDuration=d+"s";
    c.appendChild(el); setTimeout(()=>el.remove(),d*1000);
  }
  for(let i=0;i<10;i++) setTimeout(spawn,i*400);
  setInterval(spawn,1800);
}

/* ══════════════════════════════════════════════════════ */
/*  SHARED UTILITIES                                     */
/* ══════════════════════════════════════════════════════ */

function createParticleSystem(id,opts={}){
  const canvas=document.getElementById(id); if(!canvas) return;
  const ctx=canvas.getContext("2d");
  const o={ count:opts.count||60, color:opts.color||"rgba(232,21,58,", maxSize:opts.maxSize||3, speed:opts.speed||.5, connected:opts.connected||false };
  let ps=[],W=0,H=0;
  function resize(){
    const p=canvas.parentElement;
    W=canvas.width =(p?p.offsetWidth :window.innerWidth);
    H=canvas.height=(p?p.offsetHeight:window.innerHeight);
  }
  function mk(){ return {x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*o.speed,vy:(Math.random()-.5)*o.speed,r:Math.random()*o.maxSize+.5,a:Math.random()*.5+.1}; }
  function draw(){
    ctx.clearRect(0,0,W,H);
    ps.forEach(p=>{ p.x+=p.vx; p.y+=p.vy; if(p.x<0)p.x=W;if(p.x>W)p.x=0;if(p.y<0)p.y=H;if(p.y>H)p.y=0; ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fillStyle=o.color+p.a+")";ctx.fill(); });
    if(o.connected){ ps.forEach((a,i)=>{ ps.slice(i+1).forEach(b=>{ const d=Math.hypot(a.x-b.x,a.y-b.y); if(d<120){ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.strokeStyle=o.color+(0.06*(1-d/120))+")";ctx.lineWidth=.5;ctx.stroke();} }); }); }
    requestAnimationFrame(draw);
  }
  window.addEventListener("resize",()=>{resize();ps=Array.from({length:o.count},mk);});
  resize(); ps=Array.from({length:o.count},mk); draw();
}

function initLenis(){
  lenis=new Lenis({lerp:.1,smooth:true,smoothTouch:false});
  function raf(t){lenis.raf(t);requestAnimationFrame(raf);} requestAnimationFrame(raf);
  if(typeof ScrollTrigger!=="undefined"){ lenis.on("scroll",ScrollTrigger.update); gsap.ticker.add(t=>lenis.raf(t*1000)); gsap.ticker.lagSmoothing(0); }
}

function initHeroParticles(){ createParticleSystem("heroParticles",{count:70,color:"rgba(232,21,58,",speed:.3,maxSize:2}); }
function initEndingParticles(){ createParticleSystem("endingParticles",{count:55,color:"rgba(0,212,255,",speed:.25,maxSize:2}); }

function initHeroMouseEffect(){
  const hero=$("#hero"); if(!hero) return;
  hero.addEventListener("mousemove",e=>{ const r=hero.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5; gsap.to(".aurora",{x:x*40,y:y*40,duration:2,ease:"power2.out"}); gsap.to(".hero-content",{x:x*15,y:y*10,duration:1.5,ease:"power2.out"}); });
  hero.addEventListener("mouseleave",()=>{ gsap.to(".aurora",{x:0,y:0,duration:2}); gsap.to(".hero-content",{x:0,y:0,duration:1.5}); });
  hero.addEventListener("touchmove",e=>{ const t=e.touches[0],r=hero.getBoundingClientRect(); gsap.to(".aurora",{x:(t.clientX-r.left)/r.width*20-.5,y:(t.clientY-r.top)/r.height*20-.5,duration:1.5}); },{passive:true});
}

function initScrollReveal(){
  const els=$$(".section-label,.section-title,.timeline-item,.note-card,.gallery-item,.ending-title,.ending-sub,.footer");
  const obs=new IntersectionObserver(en=>en.forEach(e=>{ if(e.isIntersecting){e.target.classList.add("visible");obs.unobserve(e.target);} }),{threshold:.15,rootMargin:"0px 0px -60px 0px"});
  els.forEach(e=>obs.observe(e));
  $$(".timeline-item").forEach((e,i)=>e.style.transitionDelay=`${i*.1}s`);
  $$(".note-card").forEach((e,i)=>e.style.transitionDelay=`${i*.1}s`);
  $$(".gallery-item").forEach((e,i)=>e.style.transitionDelay=`${i*.08}s`);
}

function initScrollProgress(){
  window.addEventListener("scroll",()=>{ scrollProgress&&(scrollProgress.style.width=((window.scrollY/(document.documentElement.scrollHeight-window.innerHeight))*100)+"%"); });
}

function initGallery(){
  const wrap=$(".gallery-track-wrap"); if(!wrap) return;
  let down=false,sx,sl;
  wrap.addEventListener("mousedown",e=>{down=true;wrap.classList.add("grabbing");sx=e.pageX-wrap.offsetLeft;sl=wrap.scrollLeft;});
  wrap.addEventListener("mouseleave",()=>{down=false;wrap.classList.remove("grabbing");});
  wrap.addEventListener("mouseup",()=>{down=false;wrap.classList.remove("grabbing");});
  wrap.addEventListener("mousemove",e=>{if(!down)return;e.preventDefault();wrap.scrollLeft=sl-(e.pageX-wrap.offsetLeft-sx)*1.5;});
  let ts,tsl; wrap.addEventListener("touchstart",e=>{ts=e.touches[0].pageX;tsl=wrap.scrollLeft;},{passive:true});
  wrap.addEventListener("touchmove",e=>{wrap.scrollLeft=tsl+(ts-e.touches[0].pageX);},{passive:true});
}

function initLetter(){
  const env=$("#envelope"),lp=$("#letterPaper"),ob=$("#openEnvelope");
  function open(){ env&&env.classList.add("open"); setTimeout(()=>{lp&&lp.classList.add("open");ob&&(ob.style.display="none");},600); }
  ob&&ob.addEventListener("click",()=>{createRipple(ob);open();});
  env&&env.addEventListener("click",open);
}

function initSecrets(){
  $$(".secret-heart").forEach(h=>{ h.addEventListener("click",()=>{ h.classList.add("popped"); setTimeout(()=>h.classList.remove("popped"),600); popupText&&(popupText.textContent=h.dataset.message); popupEmoji&&(popupEmoji.textContent=h.textContent); secretPopup&&secretPopup.classList.add("show"); spawnEmoji(h,h.textContent); }); });
  secretClose&&secretClose.addEventListener("click",()=>secretPopup.classList.remove("show"));
  secretPopup&&secretPopup.addEventListener("click",e=>{if(e.target===secretPopup)secretPopup.classList.remove("show");});
}

function initMainMusicPlayer(){
  // CHANGE MAIN SONG FILE HERE — set CONFIG.musicSrc at top of file
  if(CONFIG.musicSrc&&bgMusic) bgMusic.src=CONFIG.musicSrc;
  bgMusic&&(bgMusic.volume=CONFIG.musicVolume);
  musicPlayBtn&&musicPlayBtn.addEventListener("click",toggleMainMusic);
  bgMusic&&bgMusic.addEventListener("error",()=>{ const e=$(".music-artist"); e&&(e.textContent="Add song in script.js CONFIG.musicSrc"); });
}

function toggleMainMusic(){ isPlaying?stopMainMusic():playMainMusic(); }
function playMainMusic(){
  if(!CONFIG.musicSrc){alert("🎵 To add music:\n1. Open script.js\n2. Find CONFIG.musicSrc\n3. Add .mp3 path or URL\n4. Refresh!");return;}
  bgMusic.play().then(()=>{ isPlaying=true; musicPlayBtn&&(musicPlayBtn.textContent="⏸"); visualizer&&visualizer.classList.add("playing"); startVinylSpin(); }).catch(()=>{});
}
function stopMainMusic(){ bgMusic&&bgMusic.pause(); isPlaying=false; musicPlayBtn&&(musicPlayBtn.textContent="▶"); visualizer&&visualizer.classList.remove("playing"); stopVinylSpin(); }
function attemptAutoplay(){ bgMusic&&bgMusic.play().then(()=>{ isPlaying=true; musicPlayBtn&&(musicPlayBtn.textContent="⏸"); visualizer&&visualizer.classList.add("playing"); startVinylSpin(); }).catch(()=>{}); }

function spinVinyl(){ vinylAngle=(vinylAngle+.8)%360; vinyl&&(vinyl.style.transform=`rotate(${vinylAngle}deg)`); vinylRAF=requestAnimationFrame(spinVinyl); }
function startVinylSpin(){ cancelAnimationFrame(vinylRAF); spinVinyl(); }
function stopVinylSpin(){ cancelAnimationFrame(vinylRAF); }

function initMagneticButtons(){
  $$(".magnetic").forEach(el=>{
    el.addEventListener("mousemove",e=>{ const r=el.getBoundingClientRect(); gsap.to(el,{x:(e.clientX-r.left-r.width/2)*.35,y:(e.clientY-r.top-r.height/2)*.35,duration:.4,ease:"power2.out"}); });
    el.addEventListener("mouseleave",()=>{ gsap.to(el,{x:0,y:0,duration:.6,ease:"elastic.out(1,.4)"}); });
  });
}

function initCursor(){
  if(!cursor||!cursorTrail||window.matchMedia("(pointer:coarse)").matches) return;
  document.addEventListener("mousemove",e=>{ mouseX=e.clientX;mouseY=e.clientY;cursor.style.left=mouseX+"px";cursor.style.top=mouseY+"px"; });
  function tl(){ trailX+=(mouseX-trailX)*.12;trailY+=(mouseY-trailY)*.12;cursorTrail.style.left=trailX+"px";cursorTrail.style.top=trailY+"px";requestAnimationFrame(tl); }
  tl();
  $$("a,button,.magnetic,.secret-heart,.gallery-img-wrap,.note-card,.cd-btn--play").forEach(el=>{ el.addEventListener("mouseenter",()=>document.body.classList.add("cursor-hover")); el.addEventListener("mouseleave",()=>document.body.classList.remove("cursor-hover")); });
}

function initClickEffect(){
  document.addEventListener("click",e=>{ if(Math.random()>.4) return; spawnEmoji(null,CONFIG.clickEmojis[Math.floor(Math.random()*CONFIG.clickEmojis.length)],e.clientX,e.clientY); });
}

function spawnEmoji(el,emoji,x,y){
  if(!x&&el){const r=el.getBoundingClientRect();x=r.left+r.width/2;y=r.top+r.height/2;}
  const e2=document.createElement("span"); e2.className="float-emoji"; e2.textContent=emoji; e2.style.left=x+"px"; e2.style.top=y+"px"; document.body.appendChild(e2); setTimeout(()=>e2.remove(),1200);
}

function createRipple(el){
  const r=document.createElement("span"); r.className="ripple";
  const s=Math.max(el.offsetWidth,el.offsetHeight);
  r.style.width=r.style.height=s+"px"; r.style.left=r.style.top="0px";
  el.style.position="relative"; el.style.overflow="hidden"; el.appendChild(r); setTimeout(()=>r.remove(),700);
}

function initGSAPAnimations(){
  if(typeof gsap==="undefined"||typeof ScrollTrigger==="undefined") return;
  gsap.registerPlugin(ScrollTrigger);
  gsap.to(".hero-content",{yPercent:-30,ease:"none",scrollTrigger:{trigger:"#hero",start:"top top",end:"bottom top",scrub:1}});
  gsap.to(".aurora",{yPercent:20,ease:"none",scrollTrigger:{trigger:"#hero",start:"top top",end:"bottom top",scrub:2}});
  gsap.to(".fs1",{y:-80,scrollTrigger:{trigger:"#hero",start:"top top",end:"bottom top",scrub:3}});
  gsap.to(".fs2",{y: 60,scrollTrigger:{trigger:"#hero",start:"top top",end:"bottom top",scrub:2}});
  gsap.to(".fs3",{y:-40,scrollTrigger:{trigger:"#hero",start:"top top",end:"bottom top",scrub:1.5}});
}

document.addEventListener("DOMContentLoaded",()=>{
  const eb=$("#enterBtn");
  if(eb){ eb.addEventListener("click",()=>{ createRipple(eb); const t=$("#timeline"); if(t&&lenis) lenis.scrollTo(t,{offset:-80,duration:2}); else t&&t.scrollIntoView({behavior:"smooth"}); }); }
  initLockScreen();
});

/* ════════════════════════════════════════════════════════
   CHANGE LOG — HOW TO EDIT EVERYTHING
═══════════════════════════════════════════════════════
  PASSWORDS:
    CONFIG.password1 = "0824"   ← main website
    CONFIG.password2 = "0626"   ← CD mode

  MAIN MUSIC:   CONFIG.musicSrc / .musicVolume / .musicAutoplay
  CD MUSIC:     CONFIG_CD.src / .volume / .title / .artist / .autoplay

  CD ART IMAGE:
    Open index.html → find comment "CHANGE CD IMAGE HERE"
    Uncomment the <img> tag → set src="your-photo.jpg"

  SONG TITLE / ARTIST displayed in CD mode:
    CONFIG_CD.title  = "Your Song Title"
    CONFIG_CD.artist = "Artist Name"
════════════════════════════════════════════════════════ */