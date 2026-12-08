/* Shared behaviour: language, navigation, home tabs, banner, video captions */
(function(){
  var root=document.documentElement;

  /* ---------- Language (kept across pages via ?lang=en and browser storage) ---------- */
  function readLang(){
    var m=/[?&]lang=(zh|en)\b/.exec(location.search); if(m) return m[1];
    try{var s=localStorage.getItem('rixs-group-lang'); if(s==='zh'||s==='en') return s;}catch(e){}
    return 'zh';
  }
  var lang=readLang();
  function withLang(href){
    // only rewrite links to our own .html pages
    if(!href||/^(https?:|mailto:|tel:|#|javascript:)/i.test(href)) return href;
    var hash='', i=href.indexOf('#'); if(i>=0){hash=href.slice(i);href=href.slice(0,i);}
    if(!/\.html$/i.test(href.split('?')[0])) return href+hash;
    href=href.replace(/([?&])lang=(zh|en)&?/,'$1').replace(/[?&]$/,'');
    if(lang==='en') href+=(href.indexOf('?')>=0?'&':'?')+'lang=en';
    return href+hash;
  }
  function applyLang(){
    root.setAttribute('data-lang',lang); root.setAttribute('lang',lang==='zh'?'zh-CN':'en');
    var t=root.getAttribute('data-title-'+lang); if(t) document.title=t;
    document.querySelectorAll('[data-ph-zh]').forEach(function(el){el.placeholder=el.getAttribute('data-ph-'+lang);});
    document.querySelectorAll('.langsw button').forEach(function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-set')===lang));});
    document.querySelectorAll('a[href]').forEach(function(a){
      var orig=a.getAttribute('data-href')||a.getAttribute('href'); a.setAttribute('data-href',orig); a.setAttribute('href',withLang(orig));
    });
    // External pages that exist in both languages (e.g. a teacher's faculty page)
    document.querySelectorAll('a[data-href-en]').forEach(function(a){
      a.setAttribute('href',lang==='en'?a.getAttribute('data-href-en'):a.getAttribute('data-href-zh'));
    });
    try{var u=new URL(location.href); if(lang==='en')u.searchParams.set('lang','en'); else u.searchParams.delete('lang'); history.replaceState(null,'',u.toString());}catch(e){}
    document.dispatchEvent(new CustomEvent('langchange',{detail:lang}));
  }
  document.querySelectorAll('.langsw button').forEach(function(b){
    b.addEventListener('click',function(){lang=b.getAttribute('data-set');try{localStorage.setItem('rixs-group-lang',lang);}catch(e){}applyLang();});
  });
  window.siteLang=function(){return lang;};

  /* ---------- Navigation: highlight current page, mobile menu ---------- */
  var page=document.body.getAttribute('data-page'), sub=document.body.getAttribute('data-sub');
  document.querySelectorAll('.menu>li>a[data-page="'+page+'"]').forEach(function(a){a.classList.add('on');a.setAttribute('aria-current','page');});
  if(sub) document.querySelectorAll('.sub a[data-sub="'+sub+'"], .side a[data-sub="'+sub+'"]').forEach(function(a){a.classList.add('on');});
  var nav=document.querySelector('.nav'), mbtn=document.querySelector('.menu-btn');
  if(mbtn) mbtn.addEventListener('click',function(){var o=nav.classList.toggle('open');mbtn.setAttribute('aria-expanded',String(o));});

  /* ---------- Home: news tabs ---------- */
  var tabs=document.querySelectorAll('.tabs [role="tab"]');
  tabs.forEach(function(tb){
    tb.addEventListener('click',function(){
      tabs.forEach(function(x){var on=x===tb;x.setAttribute('aria-selected',String(on));document.getElementById(x.getAttribute('aria-controls')).hidden=!on;});
      var more=document.getElementById('newsMore'); if(more){more.setAttribute('data-href',tb.getAttribute('data-more'));more.setAttribute('href',withLang(tb.getAttribute('data-more')));}
    });
  });

  /* ---------- Home: banner ---------- */
  var slides=document.querySelectorAll('.slide');
  if(slides.length){
    var dots=document.getElementById('dots'), i=0, timer=null;
    var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    slides.forEach(function(_,k){var d=document.createElement('button');d.type='button';d.setAttribute('aria-label','Slide '+(k+1));d.addEventListener('click',function(){go(k);restart();});dots.appendChild(d);});
    function go(k){i=(k+slides.length)%slides.length;slides.forEach(function(s,n){s.classList.toggle('on',n===i);});dots.querySelectorAll('button').forEach(function(d,n){d.setAttribute('aria-pressed',String(n===i));});}
    function restart(){if(timer)clearInterval(timer);if(!reduce)timer=setInterval(function(){go(i+1);},5000);}
    document.querySelector('.arrow.prev').addEventListener('click',function(){go(i-1);restart();});
    document.querySelector('.arrow.next').addEventListener('click',function(){go(i+1);restart();});
    var bn=document.querySelector('.banner');bn.addEventListener('mouseenter',function(){if(timer)clearInterval(timer);});bn.addEventListener('mouseleave',restart);
    go(0);restart();
  }

  /* ---------- Home: RIXS video with Chinese caption line ---------- */
  var vid=document.getElementById('rixsVideo');
  if(vid){
    var vcap=document.getElementById('vcap');
    // Chinese lines matching the English text shown in the video [start s, end s, text]
    var cues=[
      [0,6,'RIXS：共振非弹性X射线散射，快速了解'],
      [6,11,'每种材料内部，电子和它们的自旋都在不停地运动。'],
      [11,14,'它们集体运动，形成像这样的自旋波“涟漪”。'],
      [14,17,'这些涟漪决定了材料是否有磁性、能否导电，甚至能否超导。'],
      [17,21,'但它们极其微小，又深藏在材料内部。我们怎样才能看到它们？'],
      [21,24,'第一步：调节X射线的能量。'],
      [24,28,'在530 eV，只有氧原子被“点亮”……'],
      [28,30,'……在930 eV，只有铜原子被点亮。'],
      [30,35,'每种元素只在自己特定的能量上响应，这就是RIXS中“共振”的含义。'],
      [35,36,'放大来看其中一个原子。'],
      [36,39,'第二步：一个X射线光子被吸收……'],
      [39,40,'……把一个深层的“芯能级”电子激发到空态上。'],
      [40,42,'在短短几飞秒内，这个原子处于高度激发的状态。'],
      [42,45,'第三步：另一个电子回落填补空位，同时放出一个新的X射线光子……'],
      [45,48,'……但能量稍低一些。少掉的能量留在材料中，化作一个涟漪。'],
      [48,54,'X射线损失的能量，恰好等于它激发出的涟漪的能量。'],
      [54,58,'现在，统计每个能量损失处出射的X射线数目……'],
      [58,64,'……就得到一张RIXS谱。每个峰对应一种不同的涟漪。'],
      [64,66,'第四步：把探测器转到新的角度……'],
      [66,72,'……就能探测波长不同的涟漪。'],
      [72,77,'把能量对动量作图，就能看出涟漪如何传播，这就是它的“色散”。'],
      [77,79,'这需要多高的精度？'],
      [79,82,'现代RIXS能分辨约两万六千分之一的能量变化……'],
      [82,87,'……相当于察觉到珠穆朗玛峰顶上多放了一把30厘米的尺子。'],
      [87,91,'把X射线调到某一种元素；让它在材料中散射；测量它留下的能量。'],
      [91,98,'RIXS：把光送进去，看看它留下了什么。']
    ];
    function sync(){
      var t=vid.currentTime||0; if(vid.paused&&t===0) return;
      var line='';cues.forEach(function(c){if(t>=c[0]&&t<c[1])line=c[2];});
      vcap.classList.remove('idle');vcap.textContent=line;
    }
    vid.addEventListener('timeupdate',sync);vid.addEventListener('seeked',sync);
    function failed(){document.getElementById('verr').hidden=false;vcap.hidden=true;}
    vid.querySelectorAll('source').forEach(function(s){s.addEventListener('error',failed);});
    vid.addEventListener('error',failed);
  }

  /* ---------- Research figures: click-to-zoom lightbox ---------- */
  var zoomBtns=document.querySelectorAll('[data-zoom]');
  if(zoomBtns.length){
    var box=document.createElement('div');
    box.className='figbox';box.hidden=true;box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');
    box.innerHTML='<div class="figbox-in"><button type="button" class="figbox-x" aria-label="Close">&times;</button><img src="" alt=""><div class="figbox-cap"></div></div>';
    document.body.appendChild(box);
    var boxImg=box.querySelector('img'), boxCap=box.querySelector('.figbox-cap'), boxClose=box.querySelector('.figbox-x'), lastFocus=null;
    function closeBox(){box.hidden=true;if(lastFocus&&lastFocus.focus)lastFocus.focus();}
    box.addEventListener('click',function(e){if(e.target===box)closeBox();});
    boxClose.addEventListener('click',closeBox);
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!box.hidden)closeBox();});
    zoomBtns.forEach(function(btn){
      btn.addEventListener('click',function(){
        lastFocus=btn;
        boxImg.src=btn.getAttribute('data-zoom');
        var cap=btn.getAttribute('data-cap-'+lang)||btn.getAttribute('data-cap-zh')||'';
        boxImg.alt=cap; boxCap.textContent=cap; box.hidden=false; boxClose.focus();
      });
    });
  }

  /* ---------- Footer year ---------- */
  document.querySelectorAll('.yr').forEach(function(n){n.textContent=new Date().getFullYear();});

  applyLang();
})();
