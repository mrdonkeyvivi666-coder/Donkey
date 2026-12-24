(() => {
 const house=document.querySelector('#cottage'), outside=document.querySelector('#outside');
 const door=document.querySelector('#door'), room=document.querySelector('#kitchen');
 const welcome=document.querySelector('#welcome'), enter=document.querySelector('#enter');
 const status=document.querySelector('#entry-status'), back=document.querySelector('#return');
 const caption=document.querySelector('#passage-caption'), frame=document.querySelector('iframe');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let ready=false,inside=false,progress=0,raf=0,auto=0,width=0,height=0;
 const clamp=n=>Math.max(0,Math.min(1,n));
 const ease=n=>{n=clamp(n);return n*n*(3-2*n)};
 function resize(){width=Math.max(innerWidth,innerHeight*1672/941);height=width*941/1672;house.style.width=width+'px';house.style.height=height+'px';render()}
 function setInside(value,updateHash=true){
  if(value&&!ready)return;
  inside=value;document.body.classList.toggle('inside',value);
  frame.inert=!value;welcome.inert=value;
  if(updateHash&&location.hash!==(value?'#kitchen':'#home'))history.pushState(null,'',value?'#kitchen':'#home');
  cancelAnimationFrame(auto);auto=0;
  if(value){room.style.clipPath='none';back.focus({preventScroll:true})}
  else{progress=0;scrollTo(0,0);render();enter.focus({preventScroll:true})}
 }
 function render(){
  raf=0;if(inside)return;
  progress=clamp(scrollY/Math.max(1,innerHeight*1.8));
  const p=progress,approach=ease(p/.88),scale=reduced.matches?1:1+approach*5,offsetY=-height*.106*approach;
  house.style.transform=`translate(-50%,-50%) translateY(${offsetY}px) scale(${scale})`;
  const opening=ease((p-.28)/.30);
  document.querySelector('#door-right').style.transform=`perspective(${Math.max(300,width*.7)}px) rotateY(${opening*105}deg)`;
  door.style.transform=`perspective(${Math.max(300,width*.7)}px) rotateY(${-opening*108}deg)`;
  const expansion=ease((p-.64)/.34),centerX=innerWidth*.5,centerY=innerHeight*.5+height*.106+offsetY;
  const halfW=width*.188*scale/2,halfH=height*.526*scale/2;
  const left=Math.max(0,centerX-halfW)*(1-expansion),right=Math.max(0,innerWidth-centerX-halfW)*(1-expansion);
  const top=Math.max(0,centerY-halfH)*(1-expansion),bottom=Math.max(0,innerHeight-centerY-halfH)*(1-expansion);
  room.style.clipPath=`inset(${top}px ${right}px ${bottom}px ${left}px)`;
  outside.style.opacity=String(1-ease((p-.78)/.20));
  welcome.style.opacity=String(1-ease(p/.24));welcome.inert=p>.2;
  caption.style.opacity=String(ease((p-.22)/.15)*(1-ease((p-.67)/.15)));
  caption.textContent='';
  if(p>=.995&&ready)setInside(true);
 }
 function go(){
  if(!ready||inside||auto)return;
  if(reduced.matches){setInside(true);return}
  const from=scrollY,to=innerHeight*1.8,start=performance.now();
  function tick(time){const p=clamp((time-start)/1800);scrollTo(0,from+(to-from)*ease(p));if(p<1&&!inside)auto=requestAnimationFrame(tick);else{auto=0;setInside(true)}}
  auto=requestAnimationFrame(tick);
 }
 function loaded(){ready=true;enter.disabled=false;enter.textContent='' ;status.textContent='向下滚动 · 手机上滑 · 或点击进入';if(location.hash==='#kitchen')setInside(true,false);else render()}
 frame.addEventListener('load',loaded);
 addEventListener('message',e=>{if(e.source===frame.contentWindow&&e.data==='kitchen-ready')loaded()});
 enter.addEventListener('click',go);back.addEventListener('click',()=>setInside(false));
 addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(render)},{passive:true});
 addEventListener('wheel',()=>{if(auto){cancelAnimationFrame(auto);auto=0}},{passive:true});
 addEventListener('touchstart',()=>{if(auto){cancelAnimationFrame(auto);auto=0}},{passive:true});
 addEventListener('resize',resize);
 addEventListener('popstate',()=>setInside(location.hash==='#kitchen',false));
 addEventListener('keydown',e=>{if(e.key==='Escape'&&inside)setInside(false)});
 if('scrollRestoration'in history)history.scrollRestoration='manual';
 scrollTo(0,0);resize();
})();
