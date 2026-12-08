
const $=s=>document.querySelector(s),NS='http://www.w3.org/2000/svg';let S,Z=[],E={};
const C={bus:'#ff7a59',person:'#22e5c4',tree:'#4ade80',sign:'#ffd166',building:'#7c6cff',road:'#9aa0c8'};
const SC=[['building','0,0 600,0 600,60 0,40'],['tree','480,0 580,0 592,46 500,48'],['road','0,400 600,350 600,520 0,520'],['bus','25,65 55,35 130,22 520,45 585,75 600,85 600,340 570,370 520,375 300,385 255,395 12,350'],['person','80,150 115,148 125,185 168,205 178,330 160,345 150,500 160,518 90,518 45,500 60,350 48,330 55,210 75,190'],['person','200,150 228,152 236,185 250,230 248,330 235,380 220,440 215,485 190,480 185,400 168,372 172,250 190,190'],['person','585,170 600,170 600,500 535,495 498,470 520,440 545,300 540,255 555,200'],['sign','0,38 24,38 24,92 0,92']];
function scene(){const g={};SC.forEach(([n,p])=>(g[n]=g[n]||[]).push(`<polygon points="${p}" fill="#000" fill-opacity="0" stroke="#fff" stroke-opacity="0" stroke-width="2" data-k="${n}"/>`));return `<image href="${ROOT}assets/images/bus.jpg" x="0" y="-150" width="600" height="800"/>`+Object.entries(g).map(([n,a])=>`<g data-n="${n}">${a.join('')}</g>`).join('')}
const set=(e,a)=>{for(const k in a)e.setAttribute(k,a[k])};
function add(t,a={},p=S){const e=document.createElementNS(NS,t);set(e,a);p.append(e);return e}
let H=340;function stage(bg=1,h){H=h||(bg?520:340);$('#stage').innerHTML=`<svg viewBox="0 0 600 ${H}" class="st" style="max-width:${Math.round(72*600/H)}vh"></svg>`;S=$('#stage').firstChild;if(bg)S.innerHTML='<g id="sc">'+scene()+'</g>';return S}
const cap=t=>$('#cap').innerHTML=t,pt=(e,s=S)=>{const r=s.getBoundingClientRect();return[(e.clientX-r.left)*600/r.width,(e.clientY-r.top)*H/r.height]};
const bb=n=>S.querySelector(`[data-n=${n}]`).getBBox(),bar=h=>$('#bar').innerHTML=h;
const chips=L=>L.map(n=>`<button class="ch${n==L[0]?' on':''}" data-n="${n}" style="--c:${C[n]||'#7c6cff'}">${n}</button>`).join('');
function pick(f){$('#bar').onclick=e=>{const n=e.target.dataset.n;if(n){[...$('#bar').children].forEach(b=>b.classList.toggle('on',b==e.target));f(n,e.target)}}}
const iou=(a,b)=>{const w=Math.max(0,Math.min(a.x+a.width,b.x+b.width)-Math.max(a.x,b.x)),h=Math.max(0,Math.min(a.y+a.height,b.y+b.height)-Math.max(a.y,b.y)),i=w*h;return i/(a.width*a.height+b.width*b.height-i)};
const cross=s=>{const x=add('line',{y1:0,y2:H,class:'cx'}),y=add('line',{x1:0,x2:600,class:'cx'});return(px,py)=>{set(x,{x1:px,x2:px});set(y,{y1:py,y2:py})}};

/* ---- BOUNDING BOX ---- */
const TH=()=>[...S.querySelectorAll('polygon[data-k]')].map(p=>({n:p.dataset.k,b:p.getBBox()}));
E.box=()=>{const s=stage(),L=['bus','person','sign'],T=TH().filter(t=>L.includes(t.n));let cur='bus',dr,r,sx,sy;
bar(chips(L)+'<button class="ch" data-n="ans">show answer</button>');
const ans=add('g',{opacity:0});T.forEach(t=>add('rect',{x:t.b.x,y:t.b.y,width:t.b.width,height:t.b.height,fill:'none',stroke:C[t.n],'stroke-dasharray':'6 4','stroke-width':2},ans));
pick((n,b)=>{if(n=='ans'){b.classList.remove('on');set(ans,{opacity:+ans.getAttribute('opacity')?0:1})}else{cur=n;[...$('#bar').children].forEach(x=>x.classList.toggle('on',x.dataset.n==n))}});
const cx=cross();s.onpointermove=e=>{const[x,y]=pt(e);cx(x,y);if(dr){set(r,{x:Math.min(x,sx),y:Math.min(y,sy),width:Math.abs(x-sx),height:Math.abs(y-sy)});cap(`Drawing <b>${cur}</b>: ${Math.abs(x-sx)|0} × ${Math.abs(y-sy)|0} px`)}};
s.onpointerdown=e=>{[sx,sy]=pt(e);dr=1;r=add('rect',{x:sx,y:sy,width:0,height:0,class:'bx',stroke:C[cur],fill:C[cur]+'33'});s.setPointerCapture(e.pointerId)};
s.onpointerup=()=>{if(!dr)return;dr=0;const b=r.getBBox(),v=Math.max(0,...T.filter(t=>t.n==cur).map(t=>iou(b,t.b)));add('text',{x:b.x+3,y:b.y-5,fill:C[cur],'font-size':14,'font-weight':700,style:'paint-order:stroke;stroke:#000;stroke-width:3px'},s).textContent=cur;
cap(v>.7?`IoU <b>${v.toFixed(2)}</b>  Tight box. This is what a good label looks like.`:`IoU <b>${v.toFixed(2)}</b> – ${v<.1?'no '+cur+' here. Pick the right class or move the box.':'box needs to be tighter. Try again.'}`)};
cap('Choose a class, then <b>drag</b> a box around that object in the photo. IoU tells how accurate you were.')};
/* ---- POLYGON ---- */
E.poly=P=>{const s=stage(),tg=P.t||'car',pts=[],gh=SC.filter(x=>x[0]==tg)[0];let done,pl,rb;
bar('<button class="ch" data-n="r">↺ restart</button>');pick(()=>E.poly(P));
add('polygon',{points:gh[1],fill:'none',stroke:'#fff',opacity:.6,'stroke-dasharray':'5 4'});
pl=add('polyline',{fill:'none',stroke:C[tg],'stroke-width':2.5});rb=add('line',{stroke:C[tg],'stroke-dasharray':'4 3'});const cx=cross();
s.onpointermove=e=>{const[x,y]=pt(e);cx(x,y);if(pts.length&&!done)set(rb,{x1:pts.at(-1)[0],y1:pts.at(-1)[1],x2:x,y2:y})};
s.onclick=e=>{if(done)return;const[x,y]=pt(e);if(pts.length>2&&Math.hypot(x-pts[0][0],y-pts[0][1])<14){done=1;add('polygon',{points:pts.join(' '),fill:C[tg]+'55',stroke:C[tg],'stroke-width':2.5});rb.remove();cap(`Closed with <b>${pts.length} vertices</b>. More vertices on curves = tighter mask. Polygons hug irregular shapes where boxes cannot.`);return}
pts.push([x,y]);add('circle',{cx:x,cy:y,r:pts.length==1?7:4,fill:C[tg]});set(pl,{points:pts.join(' ')});cap(`Vertex ${pts.length} placed. Click the <b>first point</b> to close the shape.`)};
cap(`<b>Click</b> to place points around the dashed ${tg}. Click the first point to close.`)};

/* ---- KEYPOINTS ---- */
const FACE={img:1,j:[['nose',455,79],['l_eye',442,66],['r_eye',468,65],['l_ear',424,72],['r_ear',487,70],['mouth',458,92],['chin',457,104],['neck',455,120],['l_shoulder',398,140],['r_shoulder',512,150]],e:[[0,1],[0,2],[1,3],[2,4],[0,5],[5,6],[6,7],[7,8],[7,9]]};
const IM=n=>`<img src="${ROOT}assets/images/${n}.jpg" alt="" style="height:56px;border-radius:6px;display:block;pointer-events:none">`;
const ARM={j:[['base',300,310],['shoulder',300,240],['elbow',390,190],['wrist',450,120],['gripper',520,90]],e:[[0,1],[1,2],[2,3],[3,4]]};
E.key=P=>{const s=stage(0,P.img?338:340),J=P.j.map(([n,x,y])=>P.img?[n,x+(Math.random()-.5)*60,y+(Math.random()-.5)*60]:[n,x,y]),L=[];let dr;
if(P.img){add('image',{href:ROOT+'assets/images/zidane.jpg',width:600,height:338});bar('<button class="ch" data-n="a">check accuracy</button>');pick((n,b)=>{b.classList.remove('on');const e=J.reduce((a,j,i)=>a+Math.hypot(j[1]-P.j[i][1],j[2]-P.j[i][2]),0)/J.length;P.j.forEach(([n,x,y])=>add('circle',{cx:x,cy:y,r:6,fill:'none',stroke:'#4ade80','stroke-width':2,'pointer-events':'none'}));cap(`Average error <b>${e.toFixed(1)} px</b> ${e<6?' Excellent, production quality.':'– green rings show the true positions.'}`)})}else
for(let i=0;i<20;i++)add('path',{d:`M${i*30} 0V340M0 ${i*30}H600`,stroke:'#fff',opacity:.05});
P.e.forEach(([a,b])=>L.push(add('line',{stroke:'#7c6cff','stroke-width':4,'stroke-linecap':'round'})));
const D=J.map(([n,x,y],i)=>{const g=add('g',{style:'cursor:none'});add('circle',{r:16,fill:'#22e5c4',opacity:.15},g);add('circle',{r:7,fill:'#22e5c4',stroke:'#fff','stroke-width':2},g);add('text',{y:-14,'text-anchor':'middle','font-size':10,fill:'#fff',style:'paint-order:stroke;stroke:#000;stroke-width:3px'},g).textContent=n;g.onpointerdown=e=>{dr=i;g.setPointerCapture(e.pointerId)};g.onmouseenter=()=>cap(`Keypoint <b>${n}</b> – drag it to the right place.`);return g});
const up=()=>{J.forEach(([n,x,y],i)=>D[i].setAttribute('transform',`translate(${x} ${y})`));P.e.forEach(([a,b],i)=>set(L[i],{x1:J[a][1],y1:J[a][2],x2:J[b][1],y2:J[b][2]}))};up();
s.onpointermove=e=>{if(dr==null)return;const[x,y]=pt(e);J[dr][1]=x;J[dr][2]=y;up();cap(`<b>${J[dr][0]}</b> → (${x|0}, ${y|0}). Bones follow, so the model learns the pose structure.`)};s.onpointerup=()=>dr=null;
cap(P.img?'Keypoints start slightly off. <b>Drag each one</b> onto the right facial landmark, then press “check accuracy”.':P.j.length>6?'<b>Drag any joint</b> to re-pose the skeleton. Each point is one labeled keypoint.':'<b>Drag the joints</b> of the robot arm. Annotators label each joint so robots learn motion.')};

/* ---- 3D CUBOID ---- */
E.cub=P=>{const c=document.createElement('canvas');c.width=1200;c.height=680;c.className='st';$('#stage').innerHTML='';$('#stage').append(c);const x=c.getContext('2d'),R=Math.random,pts=[];let ry=.6,rx=.5,ty=.6,tx=.5,on=1,over=0,id;
P.b.forEach(([bx,bz,w,l,h,yw,col])=>{for(let i=0;i<320;i++){const u=R()-.5,f=R()*3|0,q=R()<.5?-.5:.5,p=f==0?[u*w,R()*h,q*l]:f==1?[q*w,R()*h,u*l]:[u*w,h,(R()-.5)*l];pts.push([p[0]*Math.cos(yw)+p[2]*Math.sin(yw)+bx,p[1],-p[0]*Math.sin(yw)+p[2]*Math.cos(yw)+bz,col])}});
for(let i=0;i<500;i++){const a=R()*6.28,d=Math.sqrt(R())*8;pts.push([Math.cos(a)*d,0,Math.sin(a)*d,'#9aa0c8'])}
const pr=(X,Y,Z)=>{Y-=1;const a=X*Math.cos(ry)+Z*Math.sin(ry),b=-X*Math.sin(ry)+Z*Math.cos(ry),y=Y*Math.cos(rx)+b*Math.sin(rx),z=-Y*Math.sin(rx)+b*Math.cos(rx)+15,k=950/z;return[600+a*k,340-y*k,z]};
const draw=()=>{id=requestAnimationFrame(draw);if(!over)ty+=.006;ry+=(ty-ry)*.08;rx+=(tx-rx)*.08;x.clearRect(0,0,1200,680);
pts.forEach(([X,Y,Z,col])=>{const[a,b,z]=pr(X,Y,Z);x.globalAlpha=Math.min(1,Math.max(.25,2-z/9));x.fillStyle=col;x.fillRect(a,b,5,5)});x.globalAlpha=1;
if(on)P.b.forEach(([bx,bz,w,l,h,yw,col,nm])=>{const K=[];for(const sx of[-.5,.5])for(const sz of[-.5,.5])for(const y of[0,h]){const px=sx*w,pz=sz*l;K.push(pr(px*Math.cos(yw)+pz*Math.sin(yw)+bx,y,-px*Math.sin(yw)+pz*Math.cos(yw)+bz))}
x.strokeStyle=col;x.lineWidth=4;x.beginPath();[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]].forEach(([a,b])=>{x.moveTo(K[a][0],K[a][1]);x.lineTo(K[b][0],K[b][1])});x.stroke();x.fillStyle=col;x.font='bold 26px system-ui';x.fillText(nm,K[1][0],K[1][1]-10)})};
draw();Z.push(()=>cancelAnimationFrame(id));
c.onpointermove=e=>{const r=c.getBoundingClientRect();over=1;ty=(e.clientX-r.left)/r.width*7;tx=.1+(e.clientY-r.top)/r.height*1.1};c.onpointerleave=()=>over=0;c.onclick=()=>{on=!on;cap(on?'Cuboids ON: each box stores size, position and heading.':'Cuboids OFF: this is the raw point cloud the model sees.')};
cap('<b>Move the mouse</b> to orbit the 3D scene. <b>Click</b> to toggle cuboid labels.&nbsp;'+P.b.map(b=>`${b[7]} ${b[3]}×${b[2]}×${b[4]} m`).join(' · '))};

/* ---- VIDEO TRACK ---- */
E.track=()=>{const s=stage(),g=$('#sc'),p=s.querySelector('polygon[data-k=person]').getBBox(),tl=document.createElement('div');tl.className='tl';tl.innerHTML='';$('#stage').append(tl);let t=.3;
const bx=add('rect',{x:p.x-4,y:p.y-4,width:p.width+8,height:p.height+8,fill:'none',stroke:'#22e5c4','stroke-width':3},g),tx=add('text',{x:p.x-4,y:p.y-9,fill:'#22e5c4','font-size':13,'font-weight':700,style:'paint-order:stroke;stroke:#000;stroke-width:3px'},g);
const up=()=>{g.setAttribute('transform',`translate(${-t*170} ${-110-t*30}) scale(1.4)`);tx.textContent=`person #1 · frame ${Math.round(t*60)}/60`;tl.firstChild.style.left=t*100+'%'};up();
s.onpointermove=e=>{t=Math.min(1,Math.max(0,pt(e)[0]/600));up();cap(`Frame <b>${Math.round(t*60)}</b>: the camera moves, but the same person keeps ID #1.`)};
s.onclick=()=>{const u=document.createElement('u');u.style.left=t*100+'%';tl.append(u);cap(`Keyframe at frame <b>${Math.round(t*60)}</b>. Annotators label keyframes; interpolation fills the frames between.`)};
cap('<b>Move the mouse</b> left/right to scrub frames. <b>Click</b> to drop a keyframe.')};
/* ---- DETECT ---- */
E.det=()=>{const s=stage(),cf={bus:.97,person:.94,sign:.88},T=TH().filter(t=>cf[t.n]),o=add('rect',{y:0,height:H,fill:'#000',opacity:.45}),ln=add('line',{y1:0,y2:H,stroke:'#22e5c4','stroke-width':3});
T.forEach((t,i)=>{const g=add('g',{opacity:0,style:'transition:opacity .3s'});add('rect',{x:t.b.x,y:t.b.y,width:t.b.width,height:t.b.height,fill:C[t.n]+'22',stroke:C[t.n],'stroke-width':2.5},g);add('text',{x:t.b.x+4,y:t.b.y+16,fill:C[t.n],'font-size':14,'font-weight':700,style:'paint-order:stroke;stroke:#000;stroke-width:3px'},g).textContent=`${t.n} ${(cf[t.n]-i*.004).toFixed(2)}`;t.g=g});
s.onpointermove=e=>{const x=pt(e)[0];set(o,{x,width:600-x});set(ln,{x1:x,x2:x});let k=0;T.forEach(t=>{const v=t.b.x+t.b.width/2<x;t.g.setAttribute('opacity',+v);k+=v});cap(`Scanning… <b>${k}/${T.length}</b> objects detected, each with a confidence score.`)};
cap('<b>Sweep the mouse</b> across the photo. The detector finds objects as the scan passes.')};
/* ---- SEGMENT ---- */
E.seg=()=>{const s=stage(),N=Object.keys(C);let all;
bar('<button class="ch" data-n="m">reveal full mask</button>');
const paint=()=>s.querySelectorAll('polygon').forEach(p=>{p.style.fill=all?C[p.dataset.k]:'';p.style.fillOpacity=all?.55:'';p.style.strokeOpacity=''});
pick((n,b)=>{all=!all;b.classList.toggle('on',all);paint()});
s.querySelectorAll('g[data-n]').forEach(g=>{g.onmouseenter=()=>{g.querySelectorAll('polygon').forEach(p=>{p.style.fill=C[g.dataset.n];p.style.fillOpacity=.6;p.style.strokeOpacity=1});cap(`Class: <b style="color:${C[g.dataset.n]}">${g.dataset.n}</b>. Every pixel in this region gets this label.`)};g.onmouseleave=paint;g.style.transition='.2s'});
cap('<b>Hover</b> over the scene: each region lights up with its class. Semantic segmentation labels every pixel.')};

/* ---- CAPTURE ---- */
E.cap=P=>{const s=stage(),W=200,V=112,m=add('path',{fill:'#000',opacity:.5,'fill-rule':'evenodd'}),f=add('rect',{width:W,height:V,fill:'none',stroke:'#22e5c4','stroke-width':3,rx:6}),h=add('g'),fl=add('rect',{width:600,height:H,fill:'#fff',opacity:0,style:'transition:opacity .4s'}),st=document.createElement('div');st.className='strip';$('#stage').append(st);let x=200,y=170,n=0;
if(P.ego){add('ellipse',{cx:60,cy:98,rx:36,ry:14,fill:'#f0c9a0'},h);add('ellipse',{cx:140,cy:100,rx:36,ry:14,fill:'#f0c9a0'},h)}
add('text',{x:8,y:18,fill:'#f87171','font-size':12,'font-weight':700,style:'paint-order:stroke;stroke:#000;stroke-width:3px'},h).textContent='● REC'+(P.ego?' · POV':'')+(P.v?' · 30fps':'');
const mv=()=>{set(m,{d:`M0 0H600V${H}H0ZM${x} ${y}h${W}v${V}h-${W}Z`});set(f,{x,y});h.setAttribute('transform',`translate(${x} ${y})`)};mv();
s.onpointermove=e=>{const p=pt(e);x=Math.max(0,Math.min(600-W,p[0]-W/2));y=Math.max(0,Math.min(H-V,p[1]-V/2));mv()};
s.onclick=()=>{n++;fl.setAttribute('opacity',.8);setTimeout(()=>fl.setAttribute('opacity',0),80);const v=document.createElementNS(NS,'svg');v.setAttribute('viewBox',`${x} ${y} ${W} ${V}`);v.innerHTML=$('#sc').innerHTML;st.prepend(v);cap(`<b>${n}</b> ${P.v?'clip':'sample'}${n>1?'s':''} captured. Varied angles and lighting make datasets robust.`)};
if(P.v){let t=0,id;const im=$('#sc image'),vf=()=>{id=requestAnimationFrame(vf);t+=.02;set(im,{x:-30+Math.sin(t)*25,width:660,height:880})};vf();Z.push(()=>cancelAnimationFrame(id))}
cap('<b>Move</b> the camera frame over the scene and <b>click</b> to capture a sample into your dataset.')};
/* ---- QC ---- */
E.qc=()=>{const s=stage(),T=TH().slice(0,4),Q=[['bus',0,0,1,'Correct. Tight box, right label.'],['sign',0,0,0,'Wrong label: the box says “sign” but it holds a person.'],['person',0,0,1,'Correct. No change needed.'],['person',55,14,0,'Box is shifted off the person. Needs fixing.']];let hit=0,bad=Q.filter(q=>!q[3]).length;
Q.forEach(([l,dx,dy,ok,msg],i)=>{const b=T[i].b,g=add('g',{style:'cursor:none'}),r=add('rect',{x:b.x+dx-3,y:b.y+dy-3,width:b.width+6,height:b.height+6,fill:'#fff1',stroke:'#fff','stroke-dasharray':'5 3','stroke-width':2},g);add('text',{x:b.x+dx+4,y:b.y+dy+16,fill:'#fff','font-size':14,'font-weight':700,style:'paint-order:stroke;stroke:#000;stroke-width:3px'},g).textContent=l;
g.onclick=()=>{if(g.d)return;g.d=1;set(r,{stroke:ok?'#4ade80':'#f87171','stroke-dasharray':0});if(!ok)hit++;cap(`${ok?'':' Caught!'} ${msg} &nbsp;(<b>${hit}/${bad}</b> errors found)`)}});
cap('Reviewer mode: <b>click any box</b> you think is wrong. Can you find both errors?')};
/* ---- DEFECT ---- */
E.def=P=>{const s=stage(0),D=[['scratch',120,90],['dent',300,200],['crack',470,110],['hole',210,260]];let n=0;
const d=add('defs');const cp=add('clipPath',{id:'lc'},d),lc=add('circle',{r:75,cx:-99,cy:-99},cp);
const ps=add('rect',{width:600,height:340,fill:'#6b7392'});for(let i=0;i<30;i++)add('path',{d:`M0 ${i*12}H600`,stroke:'#fff',opacity:.05});
const dv=g=>{add('path',{d:'M-30 -8L30 8',stroke:'#ffd166','stroke-width':3,'stroke-linecap':'round'},g)};
const hid=add('g',{'clip-path':'url(#lc)'});add('rect',{width:600,height:340,fill:'#1b1f3a'},hid);
D.forEach(([k,x,y],i)=>{const g=add('g',{transform:`translate(${x} ${y})`},hid);if(k=='scratch')dv(g);if(k=='dent')add('circle',{r:26,fill:'#f87171',opacity:.7},g);if(k=='crack')add('path',{d:'M-25 -20L0 -4L-8 12L22 28',fill:'none',stroke:'#ff7a59','stroke-width':3},g);if(k=='hole')add('circle',{r:14,fill:'#000',stroke:'#22e5c4','stroke-width':3},g)});
const ring=add('circle',{r:75,fill:'none',stroke:'#22e5c4','stroke-width':3,cx:-99,cy:-99}),mk=add('g');
s.onpointermove=e=>{const[x,y]=pt(e);set(lc,{cx:x,cy:y});set(ring,{cx:x,cy:y})};
s.onclick=e=>{const[x,y]=pt(e),i=D.findIndex(d=>Math.hypot(d[1]-x,d[2]-y)<32&&!d[3]);if(i<0)return cap('Nothing here. Keep scanning with the lens.');D[i][3]=1;n++;add('rect',{x:D[i][1]-34,y:D[i][2]-34,width:68,height:68,fill:'none',stroke:'#4ade80','stroke-width':3},mk);add('text',{x:D[i][1]-34,y:D[i][2]-40,fill:'#4ade80','font-size':13,'font-weight':700},mk).textContent=D[i][0];cap(`Defect logged: <b>${D[i][0]}</b> (${n}/4). Trained inspectors label flaws that cameras alone miss.`)};
cap('The surface looks flawless. <b>Move the inspection lens</b> to reveal hidden defects, then click to log each one.')};

/* ---- TEXT (NER / intent / multilingual) ---- */
const NER={s:'Amazon launched Echo in Seattle on 12 March 2014',L:[['ORG','#a08bff'],['PRODUCT','#ff9d80'],['LOC','#22e5c4'],['DATE','#ffd166']],a:{0:'ORG',2:'PRODUCT',4:'LOC',6:'DATE',7:'DATE',8:'DATE'}};
E.ner=P=>{const T=P.s.split(' '),M={};let cur=P.L[0][0];const K=Object.fromEntries(P.L);
$('#stage').innerHTML=`<div class="vw" id="tx">${T.map((w,i)=>`<span class="tk" data-i="${i}">${w}</span>`).join('')}</div>`;
bar(P.L.map((l,i)=>`<button class="ch${i?'':' on'}" data-n="${l[0]}" style="--c:${l[1]}">${l[0]}</button>`).join('')+'<button class="ch" data-n="chk">check my tags</button>');
pick((n,b)=>{if(n=='chk'){b.classList.remove('on');let ok=0;document.querySelectorAll('.tk').forEach(t=>{const i=t.dataset.i,m=M[i],a=P.a[i];t.classList.remove('ok','no','ms');if(m&&m==a){t.classList.add('ok');ok++}else if(m)t.classList.add('no');else if(a)t.classList.add('ms')});cap(`<b>${ok}/${Object.keys(P.a).length}</b> correct. Green = right, red = wrong label, dashed = missed.`)}else{cur=n;[...$('#bar').children].forEach(x=>x.classList.toggle('on',x.dataset.n==n))}});
$('#tx').onclick=e=>{const t=e.target.closest('.tk');if(!t)return;const i=t.dataset.i;if(M[i]==cur){delete M[i];t.removeAttribute('data-l')}else{M[i]=cur;t.dataset.l=cur;t.style.setProperty('--k',K[cur])}t.classList.remove('ok','no','ms')};
cap(P.sub||'Pick a label, then <b>click words</b> to tag them. Press “check” to compare with the expert answer.')};

/* ---- SENTIMENT ---- */
E.sen=()=>{const W={fast:.8,amazing:1,great:.9,love:.9,broken:-.9,slow:-.7,refund:-.4,late:-.6},R=[['Delivery was fast and the support team was amazing',0],['The product arrived broken and the refund was slow',2],['Package received on Tuesday',1]],N=['Positive','Neutral','Negative'];
$('#stage').innerHTML=R.map((r,i)=>`<div class="vw" data-i="${i}">${r[0].split(' ').map(w=>`<span data-s="${W[w]||0}">${w}</span>`).join(' ')}<div style="margin-top:6px">${N.map((n,j)=>`<button class="ch" data-j="${j}">${n}</button>`).join(' ')}</div></div>`).join('')+'<div class="mt"><i style="left:50%"></i></div>';
const m=$('.mt i');$('#stage').onmouseover=e=>{const s=e.target.dataset.s;if(s==null)return;e.target.style.color=s>0?'#4ade80':s<0?'#f87171':'';m.style.left=(50+s*45)+'%';cap(`Word polarity: <b>${s>0?'+':''}${s}</b> “${e.target.textContent}”`)};
$('#stage').onclick=e=>{const j=e.target.dataset.j;if(j==null)return;const v=e.target.closest('.vw'),ok=R[v.dataset.i][1]==j;v.querySelectorAll('.ch').forEach(b=>b.classList.remove('on'));e.target.classList.add('on');e.target.style.setProperty('--c',ok?'#4ade80':'#f87171');cap(ok?' Matches the expert label.':' Not quite. Look at the highlighted words again.')};
cap('<b>Hover words</b> to see their polarity, then label each review.')};

/* ---- CLASSIFY (drag & drop) ---- */
E.cls=P=>{$('#stage').innerHTML=`<div class="bks">${P.b.map(b=>`<div class="bk"><b>${b}</b></div>`).join('')}</div><div class="pool">${P.i.map((x,i)=>`<div class="it" data-k="${x[1]}">${x[0]}</div>`).join('')}</div>`;let ok=0;
document.querySelectorAll('.it').forEach(el=>{let sx,sy,dr;el.onpointerdown=e=>{if(el.classList.contains('ok'))return;dr=1;sx=e.clientX;sy=e.clientY;el.setPointerCapture(e.pointerId);el.style.transition='none';el.style.pointerEvents='none';el.style.pointerEvents='auto'};
el.onpointermove=e=>{if(!dr)return;el.style.transform=`translate(${e.clientX-sx}px,${e.clientY-sy}px) rotate(-3deg)`;el.style.pointerEvents='none';const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('.bk');el.style.pointerEvents='auto';document.querySelectorAll('.bk').forEach(k=>k.classList.toggle('over',k==b))};
el.onpointerup=e=>{if(!dr)return;dr=0;el.style.pointerEvents='none';const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('.bk');el.style.pointerEvents='auto';document.querySelectorAll('.bk').forEach(k=>k.classList.remove('over'));el.style.transition='.3s';el.style.transform='';
if(b&&[...b.parentNode.children].indexOf(b)==el.dataset.k){b.append(el);el.classList.add('ok');ok++;cap(` Correct. <b>${ok}/${P.i.length}</b> labeled.`)}else if(b){el.classList.remove('no');void el.offsetWidth;el.classList.add('no');cap(' Not that bucket. Try again.')}}});
cap('<b>Drag</b> each item into the right category.')};

/* ---- WAVEFORM ---- */
E.wav=()=>{const N=70,sg=[[0,.12,'Music','#ffd166',''],[.12,.45,'Speech','#22e5c4','Host: “Welcome back to the show…”'],[.45,.6,'Ad','#ff7a59','Sponsored: “Try Learning Spiral today.”'],[.6,.9,'Speech','#22e5c4','Guest: “Clean data changes everything.”'],[.9,1,'Music','#ffd166','']];
$('#stage').innerHTML=`<div class="wv">${Array.from({length:N},(_,i)=>`<i style="height:${30+Math.abs(Math.sin(i*.7)*Math.cos(i*.23))*70}%"></i>`).join('')}</div><div class="seg">${sg.map(s=>`<span style="width:${(s[1]-s[0])*100}%;background:${s[3]}">${s[2]}</span>`).join('')}</div>`;
const w=$('.wv'),b=[...w.children];w.onpointermove=e=>{const r=w.getBoundingClientRect(),p=(e.clientX-r.left)/r.width,k=p*N;b.forEach((x,i)=>{const d=Math.abs(i-k);x.style.transform=`scaleY(${d<5?1.5-d*.1:1})`;x.style.background=i<k?'var(--b)':'var(--a)'});const s=sg.find(s=>p>=s[0]&&p<s[1])||sg[0];cap(`⏱ ${Math.round(p*90)}s · <b style="color:${s[3]}">${s[2]}</b> ${s[4]}`)};
cap('<b>Scrub the mouse</b> across the timeline. Annotators tag speech, music and ads, and transcribe each segment.')};

/* ---- CONVEYOR (machine vision) ---- */
E.conv=()=>{stage(0);add('rect',{width:600,height:340,fill:'#1b1f3a'});add('rect',{y:232,width:600,height:28,fill:'#2e3358'});add('rect',{x:290,y:100,width:20,height:140,fill:'#22e5c4',opacity:.15});add('line',{x1:300,x2:300,y1:100,y2:240,stroke:'#22e5c4','stroke-dasharray':'4 4'});
let ok=0,miss=0,wr=0,id;const st=m=>cap(`${m} &nbsp;Caught <b>${ok}</b> · missed <b>${miss}</b> · wrong rejects <b>${wr}</b>`);
const I=[1,0,0,1,0,1,0,0].map((b,i)=>{const g=add('g',{style:'cursor:none'});add('rect',{x:-20,y:152,width:40,height:80,rx:8,fill:'#6ee7d3'},g);add('rect',{x:-8,y:136,width:16,height:18,fill:'#6ee7d3'},g);if(b)add('path',{d:'M-14 172L0 190L-8 208',stroke:'#f87171','stroke-width':3,fill:'none'},g);const o={g,b,x:-30-i*90,d:0};g.onclick=()=>{if(o.d)return;o.d=1;g.style.opacity=.25;b?ok++:wr++;st(b?' Cracked bottle rejected.':' That one was fine!')};return o});
const f=()=>{id=requestAnimationFrame(f);I.forEach(o=>{o.x+=1.6;if(o.x>630){if(o.b&&!o.d){miss++;st('A defective bottle got through!')}o.x=-30;o.d=0;o.g.style.opacity=1}o.g.setAttribute('transform',`translate(${o.x} 0)`)})};f();Z.push(()=>cancelAnimationFrame(id));
cap('Bottles move along the line. <b>Click every cracked one</b> before it leaves the scanner.')};

/* ---- DATA ---- */
const CT=(b,i)=>({b,i}),G=['Physical AI','Vision','Autonomous','NLP','Content','Collection','Industrial'];
const D=[
['real-world-data-collection','Real World Data Collection',0,'','cap',{},'Diverse real-world footage captured on site for your model.'],
['egocentric-data-collection','Egocentric Data Collection',0,'','cap',{ego:1},'First-person POV data showing how people see and use their hands.'],
['robotics-annotation','Robotics Annotation',0,'','key',ARM,'Joint and pose labels so robots learn to move and manipulate.'],
['lidar-3d-annotation','LiDAR & 3D Annotation',0,'','cub',{b:[[0,0,1.8,4.2,1.5,.3,'#22e5c4','Car']]},'3D cuboids on LiDAR points: size, position and heading.'],
['image-annotation','Image Annotation',1,'','box',{},'Boxes, polygons and keypoints that teach models what is in an image.'],
['bounding-box','Bounding Box Annotation',1,'','box',{},'Rectangles around objects: the fastest way to teach detection.'],
['polygon-annotation','Polygon Annotation',1,'','poly',{t:'bus'},'Pixel-close outlines for irregular shapes.'],
['keypoint-annotation','Keypoint & Skeletal Annotation',1,'','key',FACE,'Joints and landmarks for pose, faces and movement.'],
['video-annotation','Video Annotation',1,'','track',{},'Frame-by-frame tracking with persistent object IDs.'],
['object-detection','Object Detection & Recognition',1,'','det',{},'Locate and classify every object, with confidence.'],
['data-segmentation','Data Segmentation',1,'','seg',{},'Label every pixel with its class.'],
['quality-control','Quality Control',1,'','qc',{},'Multi-layer review catches wrong labels and sloppy boxes.'],
['av-annotation','AV Annotation',2,'','poly',{t:'road'},'Drivable area, lanes and objects for self-driving stacks.'],
['point-cloud-annotation','3D Point Cloud Annotation',2,'','cub',{b:[[-2.5,0,1.8,4.2,1.5,.3,'#22e5c4','Car'],[2.5,-1.5,.6,.6,1.7,0,'#ffd166','Person'],[1,3.5,2.5,7,3.2,-.2,'#ff7a59','Truck']]},'Multi-object cuboids in dense point clouds.'],
['road-scene-understanding','Road Scene Understanding',2,'','seg',{},'Road, sky, vehicles, people: every class labeled.'],
['text-annotation','Text Annotation',3,'','ner',NER,'Entity, intent and category tags on text.'],
['conversational-ai-data','Conversational AI Data',3,'','ner',{s:'Book a table for two at 8pm tomorrow',L:[['ITEM','#a08bff'],['PARTY','#ff9d80'],['TIME','#22e5c4'],['DATE','#ffd166']],a:{2:'ITEM',4:'PARTY',6:'TIME',7:'DATE'},sub:'Intent: <b>book_table</b>. Now tag the <b>slots</b> by clicking words.'},'Intents and slots that make chatbots understand people.'],
['sentiment-analysis','Sentiment Analysis',3,'','sen',{},'Positive, neutral or negative: opinion at scale.'],
['named-entity-recognition','Named Entity Recognition',3,'','ner',{s:'Sundar Pichai announced Gemini at Google in California last Tuesday',L:[['PER','#a08bff'],['PRODUCT','#ff9d80'],['ORG','#22e5c4'],['LOC','#ffd166'],['DATE','#f9a8d4']],a:{0:'PER',1:'PER',3:'PRODUCT',5:'ORG',7:'LOC',8:'DATE',9:'DATE'}},'People, places, brands and dates found and linked.'],
['multilingual-data','Multilingual Data',3,'','ner',{s:'प्रिया ने मुंबई से दिल्ली की फ्लाइट बुक की',L:[['PER','#a08bff'],['CITY','#22e5c4'],['ITEM','#ff9d80']],a:{0:'PER',2:'CITY',4:'CITY',6:'ITEM'},sub:'“Priya booked a flight from Mumbai to Delhi.” Tag the Hindi words.'},'Native-speaker labels across Indian and global languages.'],
['content-classification','Content Classification',4,'','cls',CT(['Sports','Tech','Finance'],[[' Striker scores late winner',0],[' New chip doubles battery life',1],[' Markets rally on rate cut',2],[' India wins the series',0],[' Startup releases AI model',1],[' Bank reports record profit',2]]),'Sort articles and media into clean taxonomies.'],
['content-labeling','Content Labeling',4,'','cls',CT(['People','Street','Objects'],[[IM('zidane'),0],[IM('messi5'),0],[IM('bus'),1],[IM('building'),1],[IM('fruits'),2],[IM('stuff'),2]]),'Real photos tagged with attributes that make content searchable.'],
['content-moderation','Content Moderation',4,'','cls',CT(['Safe','Review','Block'],[[' Loved the delivery!',0],[' Is this offer real? Click link',1],[' Buy fake IDs here',2],[' Thanks for the help',0],[' Send me your OTP now',2],[' Rude comment, maybe',1]]),'Keep platforms safe with human review.'],
['media-video-content-services','Media & Video Content Services',4,'','wav',{},'Scene tags, transcripts and timestamps for media libraries.'],
['ecommerce-content-services','E-commerce Content Services',4,'','cls',CT(['Footwear','Electronics','Home'],[[' Running shoes',0],[' Wireless earbuds',1],[' Floor lamp',2],[' Hiking boots',0],['⌚ Smartwatch',1],[' Dinner set',2]]),'Product taxonomy and attributes that lift search and sales.'],
['image-data-collection','Image Data Collection',5,'','cap',{},'Custom image datasets by scenario, region and lighting.'],
['video-data-collection','Video Data Collection',5,'','cap',{v:1},'Custom video datasets, collected and consent-verified.'],
['machine-vision','Machine Vision',6,'','conv',{},'Vision AI for factory inspection and measurement.'],
['defect-detection','Defect Detection',6,'','def',{},'Scratches, dents and cracks flagged before they ship.']];


/* ---- BOOT (runs on each service page) ---- */
if(typeof SLUG!='undefined'){const d=D.find(x=>x[0]==SLUG);E[d[4]](d[5])}
const cu=$('#cur');if(cu)addEventListener('pointermove',e=>{cu.style.transform=`translate(${e.clientX}px,${e.clientY}px)`;cu.classList.toggle('h',!!e.target.closest('a,button,.tk,.it,.st,.wv,.card'))});
