/* Bridge site: shared behaviour for every page. Each block only runs if its elements are on the page. */
(function(){
  var $=function(id){return document.getElementById(id);};

  /* announcement bar */
  var a=$('annc'),k='bridgeAnnc3';
  if(a){try{if(localStorage.getItem(k)!=='x')a.hidden=false;}catch(e){a.hidden=false;}
    $('anncX').addEventListener('click',function(){a.hidden=true;try{localStorage.setItem(k,'x');}catch(e){}});}

  /* mobile menu */
  var mb=$('menuBtn');
  if(mb)mb.addEventListener('click',function(){var o=document.body.classList.toggle('menu-open');mb.setAttribute('aria-expanded',o);});

  /* calculator */
  var o=$('old'),n=$('new');
  if(o&&n){
    var eur=function(x){return '€'+Math.round(x).toLocaleString('en-US');};
    var set=function(c,v){document.querySelectorAll('.'+c).forEach(function(e){e.textContent=v;});};
    var update=function(){
      var ov=Math.max(+o.value||0,0),nv=Math.max(+n.value||0,0);
      var g=Math.min(ov,nv),t=Math.max(nv-g,0);
      set('guar',eur(g));set('topup',eur(t));set('newEur',eur(nv));
      var p=nv?g/nv*100:0;$('barG').style.width=p+'%';$('barT').style.width=(100-p)+'%';
    };
    var q=function(){
      var g=document.querySelector('input[name=h]:checked').value==='g';
      $('exit').style.display=g?'block':'none';
      $('noticeQ').style.display=g?'none':'block';
      $('out').classList.toggle('off',g);
      $('getoffer').style.display=g?'none':'inline-block';
      $('notice').style.display=(!g&&document.querySelector('input[name=n]:checked').value==='n')?'block':'none';
    };
    o.addEventListener('input',update);n.addEventListener('input',update);
    document.querySelectorAll('input[name=h],input[name=n]').forEach(function(e){e.addEventListener('change',q);});
    update();q();
  }

  var red=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* how-it-works stepper */
  var bs=[].slice.call(document.querySelectorAll('.sb'));
  if(bs.length){
    var cs=[].slice.call(document.querySelectorAll('.appcard')),cur=0,timer=null;
    var show=function(i,auto){cur=i;bs.forEach(function(b,k){b.classList.toggle('on',k===i);b.classList.remove('run');b.setAttribute('aria-selected',k===i);});
      cs.forEach(function(c,k){c.classList.toggle('on',k===i);});
      clearTimeout(timer);if(auto&&!red){void bs[i].offsetWidth;bs[i].classList.add('run');timer=setTimeout(function(){show((i+1)%bs.length,true);},6000);}};
    bs.forEach(function(b,k){b.addEventListener('click',function(){show(k,false);});});
    if('IntersectionObserver' in window){var so=new IntersectionObserver(function(es){if(es[0].isIntersecting){show(cur,true);so.disconnect();}},{threshold:.4});so.observe(document.querySelector('.stepper'));}
  }
  if(red){document.querySelectorAll('animateMotion').forEach(function(x){x.remove();});document.querySelectorAll('.flow').forEach(function(c){c.remove();});}


  /* animated product scenes: play once when visible */
  var scenes=[].slice.call(document.querySelectorAll('.scene'));
  var countUp=function(el){var to=+el.dataset.count,t0=null,d=to>20?1800:1200;var f=function(t){if(!t0)t0=t;var k=Math.min(1,(t-t0)/d);el.textContent=Math.round(to*k).toLocaleString('en-US');if(k<1)requestAnimationFrame(f);};requestAnimationFrame(f);};
  var finish=function(sc){sc.classList.add('done');sc.querySelectorAll('.callout').forEach(function(c){c.classList.add('in');});sc.querySelectorAll('.case-steps li,.mv-list li').forEach(function(l){l.classList.add('done');});
    var bar=sc.querySelector('.case-bar i');if(bar)bar.style.width='100%';sc.querySelectorAll('[data-count]').forEach(function(e){e.textContent=(+e.dataset.count).toLocaleString('en-US');});
    };
  var play=function(sc){sc.classList.add('play');var T=function(ms,fn){setTimeout(fn,ms);};
    sc.querySelectorAll('[data-count]').forEach(countUp);
    if(sc.id==='sceneMove'){}
    else{var rs=sc.querySelectorAll('.tr:not(.th)');rs.forEach(function(r,i){T(300+i*450,function(){r.classList.add('hl');T(500,function(){r.classList.remove('hl');});});});
      T(1800,function(){rs[2].classList.add('hl','flip');});T(2300,function(){sc.querySelector('.cert').classList.add('in');});T(3000,function(){rs[2].classList.remove('hl');});}};
  if(scenes.length){if(red||!('IntersectionObserver' in window)){scenes.forEach(finish);}
    else{var vo=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){vo.unobserve(e.target);play(e.target);}});},{threshold:.35});scenes.forEach(function(s){vo.observe(s);});}}

  /* tenant / landlord tabs (also follows #tenants or #landlords in the address) */
  var tabs=[].slice.call(document.querySelectorAll('.tabs button'));
  var pick=function(t){tabs.forEach(function(x){x.setAttribute('aria-selected',x.dataset.t===t);});
    document.querySelectorAll('.panel').forEach(function(p){p.classList.toggle('on',p.id==='p-'+t);});};
  tabs.forEach(function(b){b.addEventListener('click',function(){pick(b.dataset.t);});});
  document.querySelectorAll('a[href="#top"]').forEach(function(x){x.addEventListener('click',function(ev){ev.preventDefault();history.replaceState(null,'',location.pathname);window.scrollTo({top:0,behavior:red?'auto':'smooth'});});});
  var fromHash=function(){if(location.hash==='#tenants')pick('tenant');if(location.hash==='#landlords')pick('landlord');};
  if(tabs.length){fromHash();window.addEventListener('hashchange',fromHash);
    document.querySelectorAll('a[href$="#landlords"]').forEach(function(a){a.addEventListener('click',function(){pick('landlord');});});}


  /* save to the database (see assets/app.js); resolves true when saved */
  var saveFirst=function(type,row){return window.bridgeSave?window.bridgeSave(type,row):Promise.resolve(false);};


  /* contact form */
  var cf=$('contactForm');
  if(cf)cf.addEventListener('submit',function(e){e.preventDefault();
    var f=this,err=$('cErr'),bad=null;
    f.querySelectorAll('[required]').forEach(function(i){var ok=i.type==='checkbox'?i.checked:i.checkValidity()&&String(i.value).trim()!=='';i.classList.toggle('bad',!ok);if(!ok&&!bad)bad=i;});
    if(bad){err.textContent=bad.type==='checkbox'?'Please agree so we can reply to you.':bad.type==='email'?'Enter a valid email address.':'Please fill in the highlighted field.';bad.focus();return;}
    err.textContent='';var b=f.querySelector('button[type=submit]'),d={};new FormData(f).forEach(function(v,key){d[key]=v;});
    b.disabled=true;b.textContent='Sending…';
    var m={name:d.name,email:d.email,topic:d.topic,message:d.message,consent:d.consent};
    saveFirst('contact',m,d).then(function(ok){
      if(ok){f.hidden=true;$('cThanks').hidden=false;return;}
      b.disabled=false;b.textContent='Send message';err.textContent='Your message couldn\'t be sent. Try again in a moment.';});});
  if(cf)cf.addEventListener('input',function(e){e.target.classList.remove('bad');$('cErr').textContent='';});

  /* team slider: name tabs, arrows, swipe and arrow keys */
  var ts=$('tslider');
  if(ts){
    var tb=[].slice.call(ts.querySelectorAll('.ttabs button')),sl=[].slice.call(ts.querySelectorAll('.tslide')),tr=ts.querySelector('.ttrack'),ti=0;
    var go=function(i,focus){ti=(i+sl.length)%sl.length;tr.style.transform='translateX('+(-ti*100)+'%)';
      tb.forEach(function(b,k){b.setAttribute('aria-selected',k===ti);b.tabIndex=k===ti?0:-1;});
      sl.forEach(function(x,k){if(k===ti)x.removeAttribute('aria-hidden');else x.setAttribute('aria-hidden','true');});
      $('tCount').textContent=(ti+1)+' / '+sl.length;
      if(focus)tb[ti].focus();var tl=tb[ti].parentNode;if(tl.scrollWidth>tl.clientWidth)tl.scrollTo({left:tb[ti].offsetLeft-tl.offsetLeft,behavior:'smooth'});};
    tb.forEach(function(b,k){b.addEventListener('click',function(){go(k);});
      b.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){e.preventDefault();go(ti+1,true);}if(e.key==='ArrowLeft'){e.preventDefault();go(ti-1,true);}});});
    $('tPrev').addEventListener('click',function(){go(ti-1);});$('tNext').addEventListener('click',function(){go(ti+1);});
    var x0=null,v=ts.querySelector('.tview');
    v.addEventListener('pointerdown',function(e){x0=e.clientX;});
    v.addEventListener('pointerup',function(e){if(x0===null)return;var dx=e.clientX-x0;x0=null;if(Math.abs(dx)>50)go(ti+(dx<0?1:-1));});
    v.addEventListener('pointercancel',function(){x0=null;});
  }
  /* preselect a contact topic from the link, e.g. contact.html?topic=landlord */
  var tp=new URLSearchParams(location.search).get('topic');
  if(cf&&tp){var r=cf.querySelector('input[name=topic][value="'+tp+'"]');if(r)r.checked=true;}
})();

/* problem chart: on phones the chart scrolls sideways; start at the move */
document.querySelectorAll('.tlscroll').forEach(function(e){if(e.scrollWidth>e.clientWidth)e.scrollLeft=130;});

/* problem visual: live readout follows the scanning line */
(function(){var r=document.querySelector('.gapviz .gread');if(!r||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;var t0=performance.now(),last='';
function f(n){var x=40+((n-t0)%6000)/6000*480,s=x<150?'Old deposit locked':x<420?'Bridge active · day '+Math.round((x-150)/270*150):'Refund in · Bridge closed';if(s!==last){r.textContent=s;last=s;}requestAnimationFrame(f);}requestAnimationFrame(f);})();
