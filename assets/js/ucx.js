(function(){
var $=function(s,c){return(c||document).querySelector(s)},$$=function(s,c){return[].slice.call((c||document).querySelectorAll(s))};
var h=$('.ux-h1');if(h){var t=h.textContent.trim().split(/\s+/);h.textContent='';t.forEach(function(w,i){var o=document.createElement('span');o.className='w';var n=document.createElement('span');n.style.setProperty('--i',i);n.textContent=w;o.appendChild(n);h.appendChild(o);if(i<t.length-1)h.appendChild(document.createTextNode(' '))})}
/* reveal on scroll */
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('ux-in');io.unobserve(e.target)}})},{threshold:.18});
$$('.ux-row,.ux-card,.ux-stats,.ux-rvbox').forEach(function(el){io.observe(el)});
/* count-up */
var co=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;co.unobserve(e.target);var b=e.target,n=+b.dataset.n,s=b.dataset.s||'',st=performance.now();(function f(now){var p=Math.min((now-st)/1600,1),v=Math.round(n*(1-Math.pow(1-p,3)));b.textContent=v+s;if(p<1)requestAnimationFrame(f)})(st)})},{threshold:.6});
$$('.ux-stats b').forEach(function(b){co.observe(b)});
/* parallax on images */
var imgs=$$('.ux-img'),tick=false;
function par(){tick=false;imgs.forEach(function(el){var r=el.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;var p=(r.top+r.height/2-innerHeight/2)/innerHeight;el.style.setProperty('--py',(p*-36).toFixed(1)+'px')})}
addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(par)}},{passive:true});par();
/* 3D tilt on images, spotlight on cards */
$$('.ux-img').forEach(function(el){el.addEventListener('mousemove',function(e){var r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;el.style.transform='perspective(900px) rotateY('+x*9+'deg) rotateX('+-y*9+'deg) scale(1.02)'});el.addEventListener('mouseleave',function(){el.style.transform=''})});
$$('.ux-card').forEach(function(c){c.addEventListener('mousemove',function(e){var r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')})});
/* orbs follow mouse */
var intro=$('.ux-intro');if(intro)intro.addEventListener('mousemove',function(e){var r=intro.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;$$('.orb',intro).forEach(function(o,i){o.style.translate=(x*(40+i*25))+'px '+(y*(40+i*25))+'px'})});
})();
