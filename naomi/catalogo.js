(function(){
  var $=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  var calmo=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var livro=$('.livro')[0],folhas=$('.folha').sort(function(a,b){return a.dataset.folha-b.dataset.folha});
  var paginas=$('section.pagina').sort(function(a,b){return a.dataset.pagina-b.dataset.pagina});
  var abas=$('nav [data-ir]'),fichas=$('.ficha');
  var lim=function(v,a,b){return Math.min(b,Math.max(a,v))};
  var suave=function(t){t=lim(t,0,1);return t*t*(3-2*t)};

  // nome em relevo
  var nome=$('.nome')[0];
  for(var i=1;i<=7;i++){var c=nome.cloneNode(true);c.className='nome copia';c.style.transform='translateZ('+(i*2.2)+'px)';if(i===7)c.style.color='#F4C9D8';nome.parentNode.appendChild(c)}
  nome.style.color='#a83c62';

  // corpo do celular: camadas empilhadas
  var fones=$('[data-fone]').map(function(el){
    var img=el.querySelector('video');
    for(var i=0;i<8;i++){var b=document.createElement('b');b.style.transform='translateZ('+(i*1.6-12)+'px)';if(i===7)b.className='frente';el.insertBefore(b,img)}
    img.style.transform='translateZ(.6px)';
    var f={el:el,tela:img,giro:0,alvo:0,pag:+el.closest('.pagina').dataset.pagina,x:+el.dataset.x||0,r:+el.dataset.r||0,z:+el.dataset.z||0},x0=null,g0=0,cena=el.closest('.cena');
    cena.addEventListener('pointerdown',function(e){x0=e.clientX;g0=f.alvo;cena.setPointerCapture(e.pointerId)});
    cena.addEventListener('pointermove',function(e){if(x0!==null){f.alvo=g0+(e.clientX-x0)*.9;pedir()}});
    var fim=function(){if(x0!==null){x0=null;f.alvo=Math.round(f.alvo/360)*360;pedir()}};
    cena.addEventListener('pointerup',fim);cena.addEventListener('pointercancel',fim);
    return f;
  });

  // tipos de site: o celular gira e troca a tela
  var fs=fones.filter(function(f){return f.el.id==='fone-site'})[0],botoes=$('.tipos button'),texto=$('.tipo-texto')[0],troca;
  botoes.forEach(function(b){
    new Image().src=b.dataset.tela+'.webp';
    b.addEventListener('click',function(){
      if(b.getAttribute('aria-pressed')==='true')return;
      botoes.forEach(function(o){o.setAttribute('aria-pressed',o===b)});
      texto.textContent=b.dataset.txt;
      var por=function(){fs.tela.poster=b.dataset.tela+'.webp';fs.tela.src=b.dataset.tela+'.mp4';fs.tela.setAttribute('aria-label',b.dataset.alt);telas()};
      clearTimeout(troca);
      if(calmo)por();else{fs.alvo+=360;troca=setTimeout(por,230)}
      pedir();
    });
  });

  // só passa o site que está à vista: poupa bateria e internet
  function telas(){
    if(calmo)return;
    fones.forEach(function(f){
      var v=f.tela;
      if(!document.hidden&&f.el.style.visibility!=='hidden'){if(v.paused){var r=v.play();if(r)r.catch(function(){})}}
      else if(!v.paused)v.pause();
    });
  }
  document.addEventListener('visibilitychange',telas);
  // no modo economia, o celular só deixa tocar depois do primeiro toque
  addEventListener('pointerup',telas);

  var p=0,mx=0,my=0,ax=0,ay=0,entrada=calmo?1:0,rodando=false,antes=0;
  function desenhar(t){
    var dt=Math.min(50,t-antes||16);antes=t;
    var k=calmo?1:1-Math.pow(.001,dt/520);
    var meta=lim(scrollY/innerHeight,0,2);if(calmo)meta=Math.round(meta);
    p+=(meta-p)*k;ax+=(mx-ax)*k;ay+=(my-ay)*k;entrada+=(1-entrada)*k*.6;
    var vivo=Math.abs(meta-p)>.0008||Math.abs(mx-ax)>.002||Math.abs(my-ay)>.002||entrada<.999;
    if(!vivo){p=meta;entrada=1}
    var largo=innerWidth>=960,aberto=suave(p),W=livro.offsetWidth;
    // fechado: inclinado, mostrando a lombada de folhas. Aberto: de frente, para ler.
    var ry=-20*(1-aberto)+(1-entrada)*-70+ax*7,rx=7*(1-aberto)+(largo?4:0)-ay*5;
    livro.style.transform='translateX('+(largo?aberto*W/2:0)+'px) scale('+(.9+.1*aberto)+') rotateX('+rx+'deg) rotateY('+ry+'deg)';
    folhas.forEach(function(f,i){
      var v=suave(p-i),passou=v>.5;
      f.style.transform='translateZ('+(passou?(i+1)*3:(2-i)*3)+'px) rotateY('+(-180*v)+'deg)';
      if(!i)nome.parentNode.style.transform='scaleZ('+lim(1-v*3,.01,1)+')';
      f.children[0].style.visibility=passou?'hidden':'visible';
      f.children[1].style.visibility=passou?'visible':'hidden';
    });
    // página de baixo só recebe toque e foco quando está à vista
    paginas.forEach(function(s,i){if('inert' in s)s.inert=Math.abs(p-i)>.5;s.style.pointerEvents=Math.abs(p-i)>.5?'none':''});
    fones.forEach(function(f){
      f.giro+=(f.alvo-f.giro)*k*.8;if(Math.abs(f.alvo-f.giro)>.1)vivo=true;else f.giro=f.alvo;
      var d=p-f.pag,sobe=d<0?suave((d+.5)/.5):suave(1-d/.4);
      f.el.style.visibility=sobe>.02?'':'hidden';
      f.el.style.transform='translate3d('+f.x*sobe*f.el.offsetWidth/33+'px,0,'+(12+(48+f.z)*sobe)+'px) rotateX('+(-82*(1-sobe)+4)+'deg) rotateZ('+f.r*sobe+'deg) rotateY('+((f.pag?-22:8)+ax*14+f.giro)+'deg)';
      if(f.pag===2)fichas.forEach(function(c,i){
        c.style.visibility=sobe>.02?'':'hidden';
        c.style.transform='translateZ('+((i%2?95:75)*sobe)+'px) translateX('+((i%2?-1:1)*40*(1-sobe)+ax*(i%2?10:-10))+'px)';
        c.style.opacity=sobe});
    });
    telas();
    var atual=Math.round(p);
    abas.forEach(function(a){if(+a.dataset.ir===atual)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
    if(vivo)requestAnimationFrame(desenhar);else rodando=false;
  }
  function pedir(){if(!rodando){rodando=true;antes=performance.now();requestAnimationFrame(desenhar)}}
  $('a[href^="#"]').forEach(function(a){a.addEventListener('click',function(e){
    e.preventDefault();
    var n={'#sites':1,'#criahub':2}[a.getAttribute('href')];
    scrollTo({top:n*innerHeight,behavior:calmo?'auto':'smooth'});
  })});
  addEventListener('scroll',pedir,{passive:true});addEventListener('resize',pedir);
  if(matchMedia('(hover:hover)').matches)addEventListener('pointermove',function(e){mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1;pedir()});
  pedir();
})();
