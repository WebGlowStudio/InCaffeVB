(function(){
  // Mobile menu
  var burger=document.getElementById('burger'), nav=document.getElementById('nav');
  function setMenu(open){nav.classList.toggle('open',open);burger.setAttribute('aria-expanded',open?'true':'false');burger.setAttribute('aria-label',open?'Zatvori meni':'Otvori meni');}
  burger.addEventListener('click',function(){setMenu(!nav.classList.contains('open'));});
  nav.addEventListener('click',function(e){if(e.target.closest('a'))setMenu(false);});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('open')){setMenu(false);burger.focus();}});
  window.addEventListener('resize',function(){if(window.innerWidth>899&&nav.classList.contains('open'))setMenu(false);});

  // Flippable menu
  var pages=[].slice.call(document.querySelectorAll('.page'));
  var tabs=[].slice.call(document.querySelectorAll('.tab'));
  var prev=document.getElementById('pg-prev'), next=document.getElementById('pg-next'), count=document.getElementById('pg-count');
  var book=document.getElementById('book');
  var cur=0, busy=false, N=pages.length;
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function sync(){
    tabs.forEach(function(t,i){var on=i===cur;t.classList.toggle('is-active',on);t.setAttribute('aria-selected',on?'true':'false');t.tabIndex=on?0:-1;});
    count.textContent='Strana '+(cur+1)+' od '+N;
    prev.disabled=cur===0; next.disabled=cur===N-1;
  }
  function clearAnim(p){p.classList.remove('turn-next','turn-prev','under');}
  function go(to){
    if(to<0||to>=N||to===cur||busy)return;
    var from=cur, dir=to>from?'next':'prev', a=pages[from], b=pages[to];
    cur=to; sync();
    if(reduce){a.hidden=true;b.hidden=false;a.classList.remove('is-active');b.classList.add('is-active');return;}
    busy=true;
    b.hidden=false;
    if(dir==='next'){
      // old page turns away to the left, new page waits underneath
      b.classList.remove('is-active'); b.classList.add('under');
      a.classList.add('turn-next');
    }else{
      // new page turns back in from the left over the old page
      a.classList.remove('is-active'); a.classList.add('under');
      b.classList.add('is-active'); b.classList.add('turn-prev');
    }
    var done=false;
    function finish(){
      if(done)return; done=true;
      a.hidden=true; a.classList.remove('is-active'); clearAnim(a);
      b.classList.add('is-active'); clearAnim(b);
      busy=false;
    }
    var top=dir==='next'?a:b;
    top.addEventListener('animationend',finish,{once:true});
    setTimeout(finish,800);
  }
  tabs.forEach(function(t){t.addEventListener('click',function(){go(+t.dataset.page);});});
  prev.addEventListener('click',function(){go(cur-1);});
  next.addEventListener('click',function(){go(cur+1);});
  document.querySelector('.tabs').addEventListener('keydown',function(e){
    if(e.key==='ArrowRight'){go(cur+1);tabs[cur].focus();e.preventDefault();}
    if(e.key==='ArrowLeft'){go(cur-1);tabs[cur].focus();e.preventDefault();}
  });
  // swipe / drag
  var sx=null, sy=null;
  book.addEventListener('touchstart',function(e){if(e.touches.length===1){sx=e.touches[0].clientX;sy=e.touches[0].clientY;}},{passive:true});
  book.addEventListener('touchend',function(e){
    if(sx===null)return; var t=e.changedTouches[0], dx=t.clientX-sx, dy=t.clientY-sy; sx=null;
    if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.3){ if(dx<0)go(cur+1); else go(cur-1); }
  },{passive:true});
  var mx=null;
  book.addEventListener('mousedown',function(e){mx=e.clientX;});
  book.addEventListener('mouseup',function(e){ if(mx===null)return; var dx=e.clientX-mx; mx=null; if(Math.abs(dx)>60){ if(dx<0)go(cur+1); else go(cur-1);} });
  book.style.cursor='grab';
  sync();

  // Reservation -> WhatsApp
  var form=document.getElementById('rez-form'), wa=document.getElementById('wa-link'), msg=document.getElementById('f-msg');
  function fmtDate(v){ if(!v)return ''; var p=v.split('-'); return p.length===3?(+p[2]+'. '+(+p[1])+'. '+p[0]+'.'):v; }
  function build(){
    var ime=document.getElementById('f-ime').value.trim();
    var gosti=document.getElementById('f-gosti').value.trim();
    var datum=document.getElementById('f-datum').value;
    var vreme=document.getElementById('f-vreme').value;
    var povod=(form.querySelector('input[name="povod"]:checked')||{}).value||'Ručak';
    var nap=document.getElementById('f-nap').value.trim();
    var lines=['Zdravo! Želim da rezervišem sto u IN Caffe-u.'];
    if(ime)lines.push('Ime: '+ime);
    lines.push('Povod: '+povod);
    if(datum)lines.push('Datum: '+fmtDate(datum));
    if(vreme)lines.push('Vreme: '+vreme);
    if(gosti)lines.push('Broj gostiju: '+gosti);
    if(nap)lines.push('Napomena: '+nap);
    wa.href='https://wa.me/38162611266?text='+encodeURIComponent(lines.join('\n'));
  }
  form.addEventListener('input',build);
  form.addEventListener('change',build);
  form.addEventListener('submit',function(e){e.preventDefault();build();window.open(wa.href,'_blank','noopener');});
  wa.addEventListener('click',function(){
    build();
    var gosti=document.getElementById('f-gosti').value.trim(), datum=document.getElementById('f-datum').value;
    msg.textContent=(gosti||datum)?'Upit je pripremljen i otvara se u WhatsApp-u.':'Savet: unesite datum i broj gostiju da upit bude potpun.';
  });
  build();
})();
