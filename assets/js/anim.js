/* SHARED ANIMATIONS for every page except index.html (index has its own copy of these).
   Page-to-page transition: wipe covers screen on link click, then reveals on the next page. */
(function(){
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var DUR=420;

/* ---- inject helper elements ---- */
function inject(){
  var h='<div id="sb"></div><div id="wp"></div><div class="orb o1"></div><div class="orb o2"></div><div class="orb o3"></div><button id="tt" aria-label="Back to top"><span>\u2191</span></button>';
  var d=document.createElement('div');d.innerHTML=h;while(d.firstChild)document.body.appendChild(d.firstChild);
}

/* ---- page ENTER: wipe slides away ---- */
function enter(){
  var wp=$('#wp'),came=false;
  try{came=sessionStorage.getItem('ls-nav')==='1';sessionStorage.removeItem('ls-nav')}catch(e){}
  if(!came||!wp||!wp.animate)return;
  wp.style.transform='translateY(0)';
  wp.animate([{transform:'translateY(0)'},{transform:'translateY(-100%)'}],{duration:DUR+200,easing:'ease-in-out',fill:'forwards'}).onfinish=function(){wp.style.transform='translateY(100%)';wp.getAnimations().forEach(function(a){a.cancel()})};
}

/* ---- page LEAVE: wipe slides up, then navigate ---- */
function leave(url){
  var wp=$('#wp');
  try{sessionStorage.setItem('ls-nav','1')}catch(e){}
  if(!wp||!wp.animate){location.href=url;return}
  wp.animate([{transform:'translateY(100%)'},{transform:'translateY(0)'}],{duration:DUR,easing:'ease-in-out',fill:'forwards'});
  setTimeout(function(){location.href=url},DUR);
}
document.addEventListener('click',function(e){
  if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  var a=e.target.closest&&e.target.closest('a[href]');if(!a||a.target==='_blank'||a.hasAttribute('download'))return;
  var href=a.getAttribute('href');if(!href||href.charAt(0)==='#'||/^(mailto:|tel:|javascript:)/i.test(href))return;
  var u;try{u=new URL(a.href,location.href)}catch(x){return}
  if(u.origin!==location.origin&&u.protocol!=='file:')return;
  if(u.pathname===location.pathname&&u.search===location.search&&u.hash)return; /* same-page anchor */
  e.preventDefault();leave(u.href);
});
/* back/forward cache: make sure overlay is not stuck */
addEventListener('pageshow',function(e){var wp=$('#wp');if(e.persisted&&wp){wp.getAnimations().forEach(function(a){a.cancel()});wp.style.transform='translateY(100%)'}});

/* ---- scroll reveal ---- */
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;e.target.classList.add('in');io.unobserve(e.target)})},{threshold:.12});
function setupReveal(){
  $$('.grid>.card,.how>div,.demo,.pn,main>.btn').forEach(function(e,i){e.classList.add('rv');e.style.transitionDelay=(i%8)*.07+'s'});
  $$('h2,h3.sec').forEach(function(h){if(!h.closest('.hero'))h.classList.add('rv','hx')});
  $$('.rv').forEach(function(e){io.observe(e)});
  document.addEventListener('transitionend',function(e){var t=e.target;if(t.classList&&t.classList.contains('rv')&&t.classList.contains('in')&&e.propertyName==='transform')t.classList.add('done')});
}

/* ---- magnetic buttons, ripple ---- */
function setupPointer(){
  document.addEventListener('pointermove',function(e){
    var b=e.target.closest&&e.target.closest('.btn');
    if(b){var q=b.getBoundingClientRect();b.style.translate=((e.clientX-q.left-q.width/2)*.25)+'px '+((e.clientY-q.top-q.height/2)*.35)+'px'}
  });
  document.addEventListener('pointerout',function(e){
    var b=e.target.closest&&e.target.closest('.btn');if(b)b.style.translate='';
  });
  document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('.btn');if(!b)return;
    var r=b.getBoundingClientRect(),p=document.createElement('span');p.className='rp';
    p.style.left=e.clientX-r.left+'px';p.style.top=e.clientY-r.top+'px';b.appendChild(p);setTimeout(function(){p.remove()},750);
  });
}

/* ---- services.html: animate cards when filter/search changes ---- */
function setupFilter(){
  var fl=$('.fl'),q=$('#q');if(!fl&&!q)return;
  function pop(){setTimeout(function(){$$('.grid>.card').forEach(function(c,i){if(c.style.display==='none')return;c.classList.add('in','done');c.animate([{opacity:0,transform:'translateY(24px) scale(.92)'},{opacity:1,transform:'none'}],{duration:450,delay:Math.min(i,12)*30,easing:'ease-out',fill:'backwards'})})},0)}
  if(q)q.addEventListener('input',pop);
}

/* ---- scroll: progress bar, back to top ---- */
function setupScroll(){
  var sb=$('#sb'),tt=$('#tt');
  addEventListener('scroll',function(){
    var d=document.documentElement,y=scrollY,max=(d.scrollHeight-innerHeight)||1;
    sb.style.width=(y/max*100)+'%';
    tt.classList.toggle('show',y>500);tt.style.setProperty('--r',y/max*100);
  },{passive:true});
  tt.onclick=function(){scrollTo({top:0,behavior:'smooth'})};
}

function init(){inject();enter();setupReveal();setupPointer();setupFilter();setupScroll()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
