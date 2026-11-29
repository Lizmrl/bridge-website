/* Bridge site: shared behaviour for every page. Each block only runs if its elements are on the page. */
(function(){
  var $=function(id){return document.getElementById(id);};

  /* announcement bar */
  var a=$('annc'),k='bridgeAnnc1';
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
      var g=Math.min(Math.round(ov*0.93/50)*50,nv),t=Math.max(nv-g,0);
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

  /* tenant / landlord tabs (also follows #tenants or #landlords in the address) */
  var tabs=[].slice.call(document.querySelectorAll('.tabs button'));
  var pick=function(t){tabs.forEach(function(x){x.setAttribute('aria-selected',x.dataset.t===t);});
    document.querySelectorAll('.panel').forEach(function(p){p.classList.toggle('on',p.id==='p-'+t);});};
  tabs.forEach(function(b){b.addEventListener('click',function(){pick(b.dataset.t);});});
  if(tabs.length){if(location.hash==='#tenants')pick('tenant');if(location.hash==='#landlords')pick('landlord');}

  /* count-up numbers */
  if(!red&&'IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;io.unobserve(e.target);
      var el=e.target,txt=el.textContent,m=txt.match(/([0-9.]+)/);if(!m)return;var end=parseFloat(m[1]),dec=(m[1].split('.')[1]||'').length,t0=null;
      var step=function(t){if(!t0)t0=t;var k2=Math.min((t-t0)/900,1),v=(end*(1-Math.pow(1-k2,3))).toFixed(dec);el.textContent=txt.replace(m[1],v);if(k2<1)requestAnimationFrame(step);};
      requestAnimationFrame(step);});},{threshold:.6});
    document.querySelectorAll('.numbers b').forEach(function(x){io.observe(x);});
  }

  /* simple Netlify form helper (waitlist, contact) */
  var post=function(d){return fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(d).toString()}).then(function(r){if(!r.ok)throw 0;});};

  /* save to the database; if that isn't available, try Netlify Forms. Resolves true if either worked. */
  var saveFirst=function(type,row,formData){
    var db=window.bridgeSave?window.bridgeSave(type,row):Promise.resolve(false);
    return db.then(function(ok){return ok||post(formData).then(function(){return true;},function(){return false;});});
  };

  /* waitlist */
  var wl=$('wl');
  if(wl)wl.addEventListener('submit',function(e){e.preventDefault();var f=this,b=f.querySelector('button[type=submit]'),d={};
    new FormData(f).forEach(function(v,key){d[key]=v;});
    var w={};['email','deposit_held','could_pay','role','consent'].forEach(function(key){w[key]=d[key];});
    b.disabled=true;b.textContent='Sending…';
    var done=function(ok){f.style.display='none';$('thanks').style.display='block';
      if(!ok)document.querySelector('#thanks p').textContent='Saved in this preview. Sign-ups are stored once the site is connected to its database.';};
    saveFirst('waitlist',w,d).then(done);});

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
  /* preselect a contact topic from the link, e.g. contact.html?topic=landlord */
  var tp=new URLSearchParams(location.search).get('topic');
  if(cf&&tp){var r=cf.querySelector('input[name=topic][value="'+tp+'"]');if(r)r.checked=true;}
})();
