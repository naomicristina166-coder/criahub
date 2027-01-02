(function(){
  var $=function(s){return [].slice.call(document.querySelectorAll(s))};
  var calmo=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var palco=$('.palco')[0],anel=$('.disco i')[0],fones=$('.fone'),abas=$('nav button'),textos=$('.fichas section'),N=fones.length;
  var lim=function(v,a,b){return Math.min(b,Math.max(a,v))};
  var volta=function(n){return ((n%N)+N)%N};

  fones.forEach(function(el){
    var v=el.querySelector('video');
    for(var i=0;i<8;i++){var b=document.createElement('b');b.style.transform='translateZ('+(i*1.7-12)+'px)';if(i===7)b.className='frente';el.insertBefore(b,v)}
    v.style.transform='translateZ(.7px)';
  });

  // pos anda sem parar (…-1, 0, 1, 2…); o serviço é o resto da divisão
  var pos=calmo?0:-1.2,meta=0,viva=-1,rodando=false,antes=0,sozinho=!calmo,relogio;

  function mostrar(n){
    if(n===viva)return;
    var lado=viva<0?0:(volta(n-viva)===N-1?-1:1);viva=n;
    textos.forEach(function(s,i){if(i===n)s.style.setProperty('--de',lado*28+'px');else s.style.setProperty('--de',-lado*28+'px');
      s.classList.toggle('viva',i===n)});
    abas.forEach(function(a,i){a.setAttribute('aria-selected',i===n);a.tabIndex=i===n?0:-1});
  }
  function desenhar(t){
    var dt=Math.min(50,t-antes||16);antes=t;
    pos+=(meta-pos)*(calmo?1:1-Math.pow(.002,dt/620));
    var vivo=Math.abs(meta-pos)>.0006||arrasto;if(!vivo)pos=meta;
    var L=fones[0].offsetWidth,largo=innerWidth>=800;
    fones.forEach(function(el,i){
      var d=volta(i-pos+N/2)-N/2,a=Math.abs(d),s=d<0?-1:1,c=Math.min(a,1);
      var x=s*(c*L*(largo?1.25:.86)+Math.max(0,a-1)*L*-.5),z=-c*L*.95-Math.max(0,a-1)*L*1.5;
      // no meio, de leve virado para dar volume; dos lados, de perfil para o centro
      el.style.transform='translate3d('+x+'px,0,'+z+'px) rotateY('+(-12*(1-c)-s*c*40)+'deg)';
      el.style.setProperty('--escuro',lim(c*.42+Math.max(0,a-1)*.6,0,1));
      el.style.visibility=a>1.75?'hidden':'visible';
      el.style.zIndex=Math.round(10-a*4);
      tocar(el.querySelector('video'),a<1.3);
    });
    anel.style.transform='rotate('+(-pos*90)+'deg)';
    mostrar(volta(Math.round(pos<0&&meta===0?0:pos)));
    if(vivo)requestAnimationFrame(desenhar);else rodando=false;
  }
  function pedir(){if(!rodando){rodando=true;antes=performance.now();requestAnimationFrame(desenhar)}}
  function tocar(v,sim){
    if(calmo)return;
    if(sim&&!document.hidden){if(v.paused){var r=v.play();if(r)r.catch(function(){})}}else if(!v.paused)v.pause();
  }

  // gira sozinho até a pessoa mexer
  function agendar(){clearTimeout(relogio);if(sozinho)relogio=setTimeout(function(){if(!document.hidden){meta=Math.round(meta)+1;pedir()}agendar()},5200)}
  function parar(){sozinho=false;clearTimeout(relogio)}
  function ir(n){parar();var d=volta(n-Math.round(meta)+N/2)-N/2;meta=Math.round(meta)+d;pedir()}

  abas.forEach(function(a,i){
    a.addEventListener('click',function(){ir(i)});
    a.addEventListener('keydown',function(e){var s={ArrowRight:1,ArrowLeft:-1}[e.key];if(s){e.preventDefault();var n=volta(i+s);ir(n);abas[n].focus()}});
  });

  var arrasto=null;
  palco.addEventListener('pointerdown',function(e){parar();arrasto={x:e.clientX,m:meta,t:performance.now(),andou:0};palco.setPointerCapture(e.pointerId)});
  palco.addEventListener('pointermove',function(e){if(!arrasto)return;var d=e.clientX-arrasto.x;arrasto.andou=Math.max(arrasto.andou,Math.abs(d));meta=arrasto.m-d/(fones[0].offsetWidth*1.1);pedir()});
  palco.addEventListener('pointerup',function(e){
    if(!arrasto)return;var a=arrasto,d=e.clientX-a.x;arrasto=null;
    if(a.andou<8){
      // toque: no celular do meio abre o serviço; no do lado, traz para o meio
      var r=palco.getBoundingClientRect(),q=(e.clientX-r.left-r.width/2)/fones[0].offsetWidth;
      if(Math.abs(q)<.5)textos[volta(Math.round(meta))].querySelector('.botao').click();else{meta=Math.round(a.m)+(q>0?1:-1)}
    }else{
      var rapido=Math.abs(d)/(performance.now()-a.t)>.35;
      meta=rapido?Math.round(a.m)+(d<0?1:-1):Math.round(meta);
    }
    pedir();
  });
  palco.addEventListener('pointercancel',function(){if(arrasto){arrasto=null;meta=Math.round(meta);pedir()}});
  addEventListener('resize',pedir);
  document.addEventListener('visibilitychange',pedir);
  pedir();agendar();
})();
