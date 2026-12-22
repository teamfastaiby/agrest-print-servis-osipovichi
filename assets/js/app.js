(function(){
  "use strict";
  var $=function(s,c){return (c||document).querySelector(s)},
      $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};

  /* полоса CMYK: прогресс прокрутки */
  var bar=$$(".cmyk-bar i");
  if(bar.length===4){
    var upd=function(){
      var h=document.documentElement.scrollHeight-window.innerHeight;
      var p=h>0?Math.min(1,Math.max(0,window.scrollY/h)):0;
      bar.forEach(function(el,i){
        var seg=Math.min(1,Math.max(0,(p-i*0.25)/0.25));
        el.style.transform="scaleX("+seg+")";
      });
    };
    window.addEventListener("scroll",upd,{passive:true});
    window.addEventListener("resize",upd);
    upd();
  }

  var bg=$(".bg"), nav=$(".nav");
  if(bg&&nav){
    bg.addEventListener("click",function(){nav.classList.toggle("open")});
    $$(".nav a").forEach(function(a){a.addEventListener("click",function(){nav.classList.remove("open")})});
  }

  var rv=$$(".rv");
  if("IntersectionObserver" in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){
      if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}})},
      {rootMargin:"0px 0px -6% 0px",threshold:.04});
    rv.forEach(function(el){io.observe(el)});
  } else { rv.forEach(function(el){el.classList.add("in")}); }

  $$(".fq__q").forEach(function(b){
    b.addEventListener("click",function(){
      var box=b.parentNode, a=$(".fq__a",box), open=box.classList.toggle("on");
      a.style.maxHeight=open?(a.scrollHeight+"px"):"0px";
      b.setAttribute("aria-expanded",open?"true":"false");
    });
  });

  /* изделия: переключатель */
  var tabs=$$(".tabs button"), imgs=$$(".prod__ph img"),
      pT=$("#prodTitle"), pD=$("#prodText"), pL=$("#prodList");
  var PROD=[
    {t:"Документы и чертежи",d:"Распечатка текстовых файлов, таблиц, презентаций и схем любого объёма и формата. Чертежи — на плотной бумаге.",
     u:["Тексты, таблицы, презентации","Схемы и чертежи","Любой объём и формат"]},
    {t:"Фотографии",d:"Печать на качественной фотобумаге в стандартных и нестандартных форматах.",
     u:["Фотобумага","Стандартные форматы","Нестандартные размеры"]},
    {t:"Кружки",d:"Корпоративные подарки и персонализированные сувениры: логотип, надпись или фото.",
     u:["Логотип","Надпись","Фотография"]},
    {t:"Одежда",d:"Брендирование текстиля: футболки, худи, кепки, рабочая форма — для промо, бизнеса или себя.",
     u:["Футболки и худи","Кепки","Рабочая форма"]},
    {t:"Оклейка авто",d:"Рекламная и декоративная графика на легковые и коммерческие автомобили.",
     u:["Легковые","Коммерческие","Рекламная графика"]},
    {t:"Витрины",d:"Брендирование торговых точек, магазинов и офисов самоклеящимися плёнками.",
     u:["Магазины","Офисы","Самоклеящиеся плёнки"]}
  ];
  function setProd(i){
    tabs.forEach(function(b,k){b.classList.toggle("on",k===i);b.setAttribute("aria-pressed",k===i?"true":"false")});
    imgs.forEach(function(im,k){im.classList.toggle("on",k===i)});
    var p=PROD[i];
    if(pT) pT.textContent=p.t;
    if(pD) pD.textContent=p.d;
    if(pL) pL.innerHTML=p.u.map(function(u){return "<li>"+u+"</li>"}).join("");
  }
  tabs.forEach(function(b,i){b.addEventListener("click",function(){setProd(i)})});
  if(tabs.length) setProd(0);

  /* печатная проба: растровые точки, реагируют на курсор */
  var cv=$("#plate");
  if(cv&&cv.getContext){
    var ctx=cv.getContext("2d"), W=0,H=0,DPR=Math.min(2,window.devicePixelRatio||1);
    var mx=-1e4,my=-1e4,tx=0,ty=0,raf=null,t0=performance.now();
    var COL=["#00A6D6","#E5007E","#FFC800","#111111"];
    function size(){
      var r=cv.getBoundingClientRect();
      W=Math.max(120,Math.round(r.width)); H=Math.round(W);
      cv.width=W*DPR; cv.height=H*DPR; ctx.setTransform(DPR,0,0,DPR,0,0);
      draw();
    }
    function draw(){
      var step=Math.max(9,Math.round(W/34));
      var now=performance.now()-t0;
      ctx.clearRect(0,0,W,H);
      var maxD=Math.sqrt(W*W+H*H)*0.55;
      for(var y=step/2;y<H;y+=step){
        for(var x=step/2;x<W;x+=step){
          var q=(x<W/2?0:1)+(y<H/2?0:2);
          var dx=x-mx, dy=y-my, d=Math.sqrt(dx*dx+dy*dy);
          var pull=1-Math.min(1,d/maxD);
          var wave=0.55+0.45*Math.sin((x*0.045+y*0.035)+now*0.0012);
          var rr=(step*0.46)*Math.min(1,0.16+0.84*pull)*wave;
          if(rr<0.35) continue;
          ctx.fillStyle=COL[q];
          ctx.beginPath(); ctx.arc(x,y,rr,0,6.2832); ctx.fill();
        }
      }
    }
    function loop(){
      mx+=(tx-mx)*0.14; my+=(ty-my)*0.14;
      draw();
      raf=requestAnimationFrame(loop);
    }
    cv.addEventListener("mousemove",function(e){
      var r=cv.getBoundingClientRect(); tx=e.clientX-r.left; ty=e.clientY-r.top;
      if(mx<-1e3){mx=tx;my=ty;}
    });
    cv.addEventListener("mouseleave",function(){tx=W/2;ty=H/2;});
    var reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.addEventListener("resize",size);
    size();
    tx=W/2; ty=H/2; mx=tx; my=ty;
    if(!reduce) loop(); else draw();
  }
})();
