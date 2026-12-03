/* ===== Pricing shown in the browser =====
   rate    standard consumer rate (Bundesbank, new consumer loans, Sept 2026); the server adjusts it by credit band
   flat    flat fee to Bridge for every case
   months  fallback wait for the old refund when the server can't be reached
   buffer  share of the old deposit Bridge guarantees, the rest covers deductions
   The fee itself is calculated on the server (/api/quote); the model is never sent to the browser. */
var PRICING={rate:0.0891,flat:25,months:4,buffer:0.93};
window.BRIDGE_PRICING=PRICING;
(function(){
  var $=function(id){return document.getElementById(id);};
  var eur=function(x){return '€'+(Math.round(x*100)/100).toLocaleString('en-US',{minimumFractionDigits:x%1?2:0,maximumFractionDigits:2});};
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(m){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m];});}
  function fmt(d){return new Date(d).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});}
  function addMonths(d,m){var x=new Date(d);x.setMonth(x.getMonth()+m);return x;}
  var pc=function(x){return (x*100).toFixed(1)+'%';};
  var span=function(r,f){f=f||function(x){return eur(Math.round(x));};return r?(r.low===r.high?f(r.low):f(r.low)+' – '+f(r.high)):'–';};
  function store(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v));}catch(e){return null;}}
  var forms=document.forms;

  /* ---------- prices from the server ---------- */
  function base(ov,nv){var g=Math.min(Math.round(ov*PRICING.buffer/50)*50,nv);return {g:g,t:Math.max(nv-g,0),i:null,f:null,c:null,months:null,range:null,rate:null,band:null,flat:null,cf:null,aprc:null};}
  function price(ov,nv,o){
    var q=base(ov,nv);o=o||{};
    return fetch('/api/quote',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({oldDeposit:ov,newDeposit:nv,city:o.city,years:o.years,profile:o.profile||null})})
      .then(function(r){if(!r.ok)throw 0;return r.json();})
      .then(function(j){q.g=j.guarantee;q.t=j.topup;q.i=j.interest;q.f=j.fee;q.c=j.total;q.months=j.months;q.range=j.range||null;
        q.rate=j.rate;q.band=j.band;q.bandLabel=j.band_label;q.flat=j.flat_fee;q.cf=j.credit_fee;q.aprc=j.aprc;return q;})
      .catch(function(){return q;});
  }
  window.bridgeQuote=base;
  function saveDB(type,data,submit){
    return authFetch('/api/save',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({type:type,data:data,submit:!!submit})})
      .then(function(r){return r.ok;}).catch(function(){return false;});
  }
  window.bridgeSave=saveDB;

  /* ---------- calculator on the home page ---------- */
  var calcSeq=0,calcT=null;
  function setAll(cls,v){document.querySelectorAll('.'+cls).forEach(function(e){e.textContent=v;});}
  function calcFees(){
    if(!$('old'))return;
    clearTimeout(calcT);
    calcT=setTimeout(function(){
      var n=++calcSeq;document.querySelectorAll('.out dd.intEur,.out dd.cfEur,.out dd.costEur').forEach(function(e){e.classList.add('wait');});
      price(Math.max(+$('old').value||0,0),Math.max(+$('new').value||0,0),{city:$('calcCity')?$('calcCity').value:'',years:$('calcYrs')?parseFloat($('calcYrs').value):3})
      .then(function(q){if(n!==calcSeq)return;
        document.querySelectorAll('.out dd').forEach(function(e){e.classList.remove('wait');});
        if(q.f==null||!q.range){setAll('monTxt','4');setAll('rateTxt','–');setAll('intEur','–');setAll('cfEur','–');setAll('costEur','–');return;}
        setAll('monTxt',q.months.toFixed(1));setAll('rateTxt',span(q.range.rate,pc));setAll('flatEur',eur(q.flat));
        setAll('intEur',span(q.range.interest));setAll('cfEur',span(q.range.credit_fee));setAll('costEur',span(q.range.total));
      });
    },250);
  }
  if($('old')){['old','new','calcCity','calcYrs'].forEach(function(id){if($(id))$(id).addEventListener('input',calcFees);});calcFees();}
  document.querySelectorAll('.baseRate').forEach(function(e){e.textContent=pc(PRICING.rate);});
  document.querySelectorAll('.flatEur').forEach(function(e){e.textContent=eur(PRICING.flat);});

  /* ---------- application ---------- */
  var ap=$('ap'),form=$('apForm'),secs=[].slice.call(form.querySelectorAll('.ap-s')),lis=[].slice.call($('apSteps').children),cur=0,last=null;
  var S={MOVE:0,ELIG:1,ACCT:2,ABOUT:3,FIN:4,FLATS:5,OFFER:6,SIGN:7,CASE:8};
  var LAST=S.CASE;
  var st={id:false,bank:false,phone:false,qes:false,score:null,old:'',new:''};
  var CASE=null,Q=null,offerReq=null;
  function newCase(){var a='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',s='';for(var k=0;k<6;k++)s+=a[Math.floor(Math.random()*a.length)];return 'BR-'+s;}
  function val(name){var el=form.elements[name];if(!el)return '';if(el.length&&!el.tagName){var c=[].filter.call(el,function(x){return x.checked;})[0];return c?c.value:'';}return el.type==='checkbox'?(el.checked?el.value:''):el.value;}
  function setVal(name,v){var el=form.elements[name];if(!el||v==null)return;
    if(el.length&&!el.tagName){[].forEach.call(el,function(x){x.checked=x.value===String(v);});return;}
    if(el.type==='checkbox'){el.checked=v===true||v==='yes';return;}
    if(el.tagName==='SELECT'){el.value=v;el.dataset.set='1';return;}
    if(el.value==='')el.value=v;}

  function open(at){
    last=document.activeElement;ap.hidden=false;document.body.classList.add('lock');
    if(!$('f_od').value&&$('old'))$('f_od').value=$('old').value;
    if(!$('f_nd').value&&$('new'))$('f_nd').value=$('new').value;
    if($('calcCity')&&!$('f_city').dataset.set)$('f_city').value=$('calcCity').value;
    if(!$('f_yrs').value)$('f_yrs').value=$('calcYrs')?$('calcYrs').value:3;
    var h=document.querySelector('input[name=h]:checked');
    if(h&&!val('old_deposit_form'))setVal('old_deposit_form',{cash:'cash',acc:'account',g:'guarantee'}[h.value]);
    if(!CASE)CASE=newCase();
    sync();go(at||0);
  }
  function close(){ap.hidden=true;document.body.classList.remove('lock');if(last)last.focus();}
  function go(i){
    cur=i;secs.forEach(function(s,k){s.classList.toggle('on',k===i);});
    lis.forEach(function(l,k){l.className=k<i?'done':(k===i?'now':'');});
    $('apBar').style.width=(i/LAST*100)+'%';
    $('apBack').hidden=(i===0||i>=S.CASE);
    $('apNext').textContent=i===S.OFFER&&!Q?'Show my offer':i===S.SIGN?'Submit':(i===LAST?'Close':'Continue');
    $('apErr').textContent='';form.scrollTop=0;
    if(i===S.MOVE)rangeNow();
    if(i===S.ACCT)acctView();
    if(i===S.FLATS)$('depNote').textContent='Old deposit: '+eur(+$('f_od').value||0)+({cash:', paid in cash',account:', held in a deposit account'}[val('old_deposit_form')]||'')+'. New deposit: '+eur(+$('f_nd').value||0)+'. You can change both in step 1.';
    if(i===S.CASE)syncNew();
    var f=secs[i].querySelector('input:not([type=hidden]):not([type=radio]),select,button');if(f&&i!==LAST)setTimeout(function(){f.focus({preventScroll:true});form.scrollTop=0;},50);
  }
  function err(m){$('apErr').textContent=m;return false;}
  function age(d){var b=new Date(d),n=new Date();var a=n.getFullYear()-b.getFullYear();if(n<new Date(n.getFullYear(),b.getMonth(),b.getDate()))a--;return a;}
  function busy(){return document.querySelector('.ap-s.on .file.busy');}
  function missing(){return [].filter.call(secs[cur].querySelectorAll('.file'),function(r){return !r.closest('[hidden]')&&!r.hidden&&r.querySelector('[data-req]')&&!r.classList.contains('ok');});}

  /* checks for each tab before Continue */
  function check(i){
    var bad=null;
    if(i===S.ELIG){var s0=stopReason();if(s0)return err(s0);}
    secs[i].querySelectorAll('input[required],select[required]').forEach(function(inp){
      if(inp.closest('[hidden]'))return;
      var ok=inp.type==='checkbox'?inp.checked:inp.type==='radio'?!!val(inp.name):inp.checkValidity();
      if(inp.type==='radio'){var fs=inp.closest('fieldset');if(fs)fs.classList.toggle('bad',!ok);}else inp.classList.toggle('bad',!ok);
      if(!ok&&!bad)bad=inp;
    });
    if(bad){bad.focus();return err(bad.type==='checkbox'?'Please confirm the highlighted statements.':bad.type==='radio'?'Please answer the highlighted question.':'Please check the highlighted field.');}
    if(busy())return err('Wait a moment, a file is still being checked.');
    var miss=missing();if(miss.length)return err('Still missing: '+miss.map(function(r){return r.querySelector('b').textContent;}).join(', ')+'.');
    if(i===S.MOVE){
      var nd=+$('f_nd').value,cr=+$('f_ncr').value;
      if(cr&&nd>3*cr){$('f_nd').classList.add('bad');return err('By law a deposit can be at most 3 net cold rents (§ 551 BGB): here '+eur(3*cr)+'. Check both numbers.');}
      if(new Date($('f_mi').value)<new Date(Date.now()-864e5*31))return err('Your move-in date looks too far in the past.');
    }
    if(i===S.ELIG){var s=stopReason();if(s)return err(s);}
    if(i===S.ACCT&&!st.phone)return err('Confirm your mobile number with the code we sent.');
    if(i===S.FIN&&val('employment')&&!['student','retired','not_employed'].includes(val('employment'))&&!$('f_es').value){$('f_es').classList.add('bad');return err('Enter since when you have this job.');}
    if(i===S.FIN&&val('has_loans')==='yes'&&!(+$('f_loan').value>0)){$('f_loan').classList.add('bad');return err('Enter how much you still owe.');}
    if(i===S.FLATS){
      if(val('known_damage')==='yes'&&!(+$('f_dmg').value>0)){$('f_dmg').classList.add('bad');return err('Estimate what the damage costs.');}
      if($('f_ole').value.toLowerCase()===$('f_nle').value.toLowerCase())return err('Old and new landlord need different email addresses.');
      if(!/^[A-Z]{2}\d{2}[A-Z0-9 ]{10,32}$/i.test($('f_iban').value.trim())){$('f_iban').classList.add('bad');return err('Check the IBAN: it starts with two letters and two digits, e.g. DE89 3704 …');}
    }
    if(i===S.OFFER){
      if(st.score==null)return err(val('schufa_available')==='yes'?'Upload your SCHUFA report and enter the certificate number.':'Agree to the SCHUFA check and run it.');
      if(!st.bank)return err('Upload your account statement or connect your bank.');
    }
    if(i===S.SIGN){if(!st.id)return err('Complete the video identification first.');if(!st.qes)return err('Sign the contract with Swisscom to submit.');}
    return true;
  }
  function stopReason(){
    var d=$('f_db').value;
    if(d&&age(d)<18)return 'You need to be 18 or older to apply.';
    if(val('de_resident')==='no')return 'Bridge is only available to people registered as residents in Germany, because the partner bank can only lend to them.';
    if(val('old_deposit_form')==='guarantee')return 'We can only help when your old deposit was paid in cash or sits in a deposit account. A guarantee isn\'t refunded as money, so there is nothing to bridge.';
    return '';
  }
  /* show and hide follow-up questions */
  function sync(){
    $('resRow').hidden=val('de_resident')!=='yes';
    $('leaseNote').hidden=val('new_lease_signed')!=='no';
    var s=stopReason();$('stop').hidden=!s;$('stop').innerHTML=s?'<b>Bridge can\'t help with this move</b><p>'+esc(s)+'</p><p><a href="questions.html#contact">Write to us</a> if you think this is wrong.</p>':'';
    var noJob=['student','retired','not_employed'].includes(val('employment'));$('empStartF').hidden=noJob||!val('employment');
    $('loanF').hidden=val('has_loans')!=='yes';
    $('dmgF').hidden=val('known_damage')!=='yes';$('oldLeaseRow').hidden=val('known_damage')!=='yes';
    var nl=document.querySelector('.file[data-f=new_lease] [type=file]');
    if(val('new_lease_signed')==='no'){nl.removeAttribute('data-req');$('newLeaseSm').textContent='Optional now. Needed before the guarantee is issued.';}
    else{nl.setAttribute('data-req','1');if(!nl.closest('.file').classList.contains('ok'))$('newLeaseSm').textContent='Shows the deposit and the move-in date';}
    $('schYes').hidden=val('schufa_available')!=='yes';$('schNo').hidden=val('schufa_available')!=='no';
  }
  form.addEventListener('change',function(e){
    if(e.target.type==='radio'){var fs=e.target.closest('fieldset');if(fs)fs.classList.remove('bad');}
    if(e.target.name==='schufa_available'&&st.score!=null&&!$('schRes').dataset.keep){st.score=null;$('h_score').value='';$('schRes').hidden=true;resetOffer();}
    sync();
  });
  form.addEventListener('input',function(e){e.target.classList.remove('bad');$('apErr').textContent='';
    if(cur===S.MOVE)rangeSoon();
    if(cur>=S.FIN&&cur<=S.OFFER&&e.target.name&&/net_income|new_rent|loans|employment|minor|liability|damage|deposit/.test(e.target.name))resetOffer();});
  $('f_city').addEventListener('change',function(){$('f_city').dataset.set='1';});

  /* tab 1: first price range */
  var rT=null,rSeq=0;
  function rangeSoon(){clearTimeout(rT);rT=setTimeout(rangeNow,300);}
  function rangeNow(){
    var ov=+$('f_od').value,nv=+$('f_nd').value;if(!(ov>0&&nv>0))return;
    var n=++rSeq;$('range').classList.add('wait');
    price(ov,nv,{city:$('f_city').value,years:parseFloat($('f_yrs').value)}).then(function(q){if(n!==rSeq)return;$('range').classList.remove('wait');
      $('rG').textContent=eur(q.g);$('rT').textContent=eur(q.t);
      $('rFl').textContent=q.flat!=null?eur(q.flat):'–';$('rF').textContent=span(q.range&&q.range.credit_fee);
      $('rR').textContent=span(q.range&&q.range.rate,pc);$('rI').textContent=span(q.range&&q.range.interest);
    });
  }

  /* tab 3: account and phone code */
  function acctView(){
    var u=AUTH.user;$('acNew').hidden=!!u;$('acHave').hidden=!u;
    if(u){$('acWho').textContent=u.email;$('f_em').value=u.email;}
    $('f_em').required=$('f_pw').required=!u&&!(AUTH.demo&&!AUTH.on);
  }
  [].forEach.call(form.querySelectorAll('[name=ac_mode]'),function(r){r.addEventListener('change',function(){var lg=val('ac_mode')==='login';$('f_pw').autocomplete=lg?'current-password':'new-password';$('pwHint').hidden=lg;});});
  var OTP=null;
  $('otpSend').addEventListener('click',function(){
    if(!$('f_ph').checkValidity()||!$('f_ph').value){$('f_ph').classList.add('bad');return err('Enter your mobile number, e.g. +49 170 1234567.');}
    OTP=String(Math.floor(100000+Math.random()*900000));st.phone=false;$('h_phv').value='';
    $('otpBox').hidden=false;$('otpGo').hidden=false;$('otpSend').textContent='Send again';
    $('otpNote').hidden=false;$('otpNote').className='note';$('otpNote').innerHTML='We sent a code to '+esc($('f_ph').value)+'. <span class="tm">Test mode, no text message is sent: your code is <b>'+OTP+'</b></span>';
    $('f_otp').value='';$('f_otp').focus();
  });
  function otpOk(){
    if($('f_otp').value.trim()!==OTP){$('f_otp').classList.add('bad');return err('That code doesn\'t match. Check it or send a new one.');}
    st.phone=true;$('h_phv').value='yes';$('otpBox').hidden=true;$('otpGo').hidden=true;$('otpSend').hidden=true;$('f_ph').readOnly=true;
    $('otpNote').className='note ok';$('otpNote').textContent='✓ Mobile number confirmed';$('apErr').textContent='';
  }
  $('otpGo').addEventListener('click',otpOk);
  $('f_otp').addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();otpOk();}});
  $('f_ph').addEventListener('input',function(){if(st.phone){st.phone=false;$('h_phv').value='';$('otpSend').hidden=false;$('otpNote').hidden=true;}});
  /* create the account or log in, then save everything so far */
  function account(){
    if(AUTH.user||(AUTH.demo&&!AUTH.on))return Promise.resolve(true);
    if(!AUTH.sb)return Promise.resolve(err('Accounts aren\'t connected on this site yet.'));
    var em=$('f_em').value.trim(),pw=$('f_pw').value,lg=val('ac_mode')==='login';
    var p=lg?AUTH.sb.auth.signInWithPassword({email:em,password:pw})
      :AUTH.sb.auth.signUp({email:em,password:pw,options:{data:{},emailRedirectTo:location.origin+location.pathname}});
    return p.then(function(r){
      if(r.error){err(nice(r.error.message));return false;}
      if(!lg&&!r.data.session){err('We sent a confirmation link to '+em+'. Click it, then log in here.');return false;}
      AUTH.user=r.data.user||(r.data.session&&r.data.session.user);header();
      if(lg)return authFetch('/api/my-case').then(function(x){return x.ok?x.json():{};}).then(function(j){var row=j&&j.case;
        if(row&&row.status==='submitted'){renderCase(caseFromRow(row));go(S.CASE);return 'done';}
        if(row){resume(row);}return true;}).catch(function(){return true;});
      return true;
    }).catch(function(x){err(nice(x&&x.message));return false;});
  }

  /* ---------- uploads with a simulated automatic check ---------- */
  var QUEUE=[];
  function setRow(row,state,msg){row.classList.remove('ok','wrong','busy');if(state)row.classList.add(state);row.querySelector('small').innerHTML=msg;}
  function docList(){return [].map.call(form.querySelectorAll('.file.ok'),function(r){return r.dataset.f;}).join(', ');}
  function fmtD(v){return v?fmt(v):'';}
  function checkMsg(k,n){
    var v=function(id){return $(id).value;},ol=v('f_oln')||'your old landlord',nl=v('f_nln')||'your new landlord';
    switch(k){
      case 'registration':return 'registered at an address in Germany';
      case 'deposit_proof':return 'payment of '+eur(+v('f_od')||0)+(v('f_oln')?' to '+esc(ol):'');
      case 'old_lease':return 'lease and handover report'+(v('f_oln')?' with '+esc(ol):'');
      case 'new_lease':return 'lease with '+esc(nl)+', deposit '+eur(+v('f_nd')||0)+(v('f_mi')?', move-in '+fmtD(v('f_mi')):'');
      case 'schufa':return 'SCHUFA report found';
      case 'bank_statement':return 'salary'+(+v('f_inc')?' of about '+eur(+v('f_inc')):'')+' and rent payments found, no returned debits';
    }return 'readable';
  }
  function checkDoc(row,label,stored){
    setRow(row,'busy','<span class="spin"></span> Checking '+esc(label)+'…');
    var k=row.dataset.f;
    setTimeout(function(){setRow(row,'ok','✓ '+esc(label)+(stored?'. Uploaded':'')+'. Checked: '+checkMsg(k)+'.');after(k);},1100+Math.random()*700);
  }
  function after(k){
    if(k==='schufa')schufaFromUpload();
    if(k==='bank_statement'){st.bank=true;$('h_bank').value='statement uploaded and checked (simulated)';$('apErr').textContent='';}
  }
  function upload(row,files,label){
    var kind=row.dataset.f,base=AUTH.user.id+'/'+CASE+'/';
    var clean=function(n){return n.replace(/[^A-Za-z0-9._-]+/g,'_').slice(-80);};
    setRow(row,'busy','<span class="spin"></span> Uploading '+esc(label)+'…');
    return Promise.all(files.map(function(f){
      return AUTH.sb.storage.from('documents').upload(base+kind+'-'+clean(f.name),f,{upsert:true,contentType:f.type||undefined}).then(function(r){if(r.error)throw r.error;});
    })).then(function(){checkDoc(row,label,true);}).catch(function(e){
      var m=(e&&(e.message||e.error))||'';
      if(/bucket not found|not found|404/i.test(m))return checkDoc(row,label,false); /* storage not set up yet */
      setRow(row,'wrong','Upload failed: '+esc(m||'try again')+'.');});
  }
  form.querySelectorAll('.file input[type=file]').forEach(function(inp){inp.addEventListener('change',function(){
    var row=inp.closest('.file'),sm=row.querySelector('small'),files=[].slice.call(inp.files);
    if(!sm.dataset.o)sm.dataset.o=sm.innerHTML;
    inp.parentNode.firstChild.textContent=files.length?'Replace':'Choose file';$('apErr').textContent='';
    if(!files.length)return setRow(row,'',sm.dataset.o);
    if(files.some(function(f){return f.size>10*1024*1024;}))return setRow(row,'wrong','That file is over 10 MB. Choose a smaller one.');
    var label=files[0].name;
    if(AUTH.sb&&AUTH.user)return upload(row,files,label);
    if(AUTH.sb)QUEUE.push([row,files,label]); /* no account yet: upload after step 3 */
    checkDoc(row,label,false);
  });});
  function flushQueue(){var q=QUEUE;QUEUE=[];q.forEach(function(x){if(AUTH.user)upload(x[0],x[1],x[2]);});}

  /* ---------- SCHUFA (simulated) ---------- */
  function fakeScore(){var s=($('f_fn').value+$('f_ln').value+$('f_db').value).toLowerCase(),h=0;for(var k=0;k<s.length;k++)h=(h*31+s.charCodeAt(k))%997;return Math.round((93+h%60/10)*100)/100;}
  function scoreText(x){return x>=97.5?'very low risk':x>=95?'low risk':x>=90?'satisfactory':x>=80?'increased risk':'high risk';}
  function showScore(x,how){st.score=x;$('h_score').value=x;var r=$('schRes');r.hidden=false;r.className='note ok';
    r.textContent='✓ '+how+': SCHUFA score '+x.toFixed(2).replace('.',',')+' %, '+scoreText(x)+'.';resetOffer();$('apErr').textContent='';}
  function schufaFromUpload(){if(!$('f_sc').value.trim()){$('schRes').hidden=false;$('schRes').className='note';$('schRes').textContent='Now enter the certificate number from the report.';return;}showScore(fakeScore(),'Report checked');}
  $('f_sc').addEventListener('change',function(){if(document.querySelector('.file[data-f=schufa]').classList.contains('ok')&&$('f_sc').value.trim())showScore(fakeScore(),'Report checked');});
  $('schRun').addEventListener('click',function(){
    if(!$('f_scons').checked){$('f_scons').focus();return err('Agree to the SCHUFA check first.');}
    var b=$('schRun');b.disabled=true;var r=$('schRes');r.hidden=false;r.className='note';r.innerHTML='<span class="spin"></span> Asking SCHUFA…';
    setTimeout(function(){b.disabled=false;showScore(fakeScore(),'Checked with SCHUFA (simulated)');},1600);
  });
  $('bankAlt').addEventListener('click',function(){$('c_bank').hidden=false;$('bankAlt').parentNode.hidden=true;});

  /* ---------- offer and SECCI ---------- */
  function profile(){var p={};['net_income','new_rent','has_loans','loans_outstanding','employment','employment_start','minor_children','liability_insurance','known_damage','damage_eur'].forEach(function(k){p[k]=val(k);});
    p.schufa_score=st.score;p.birth_date=$('f_db').value;return p;}
  function resetOffer(){if(!Q)return;Q=null;$('offer').hidden=true;if(cur===S.OFFER)$('apNext').textContent='Show my offer';}
  function showOffer(){
    var ov=+$('f_od').value,nv=+$('f_nd').value,cash=$('f_cash').checked;
    $('apNext').disabled=true;$('apNext').innerHTML='<span class="spin"></span> Calculating';
    offerReq=price(ov,nv,{city:$('f_city').value,years:parseFloat($('f_yrs').value),profile:profile()}).then(function(q){
      $('apNext').disabled=false;
      if(q.f==null){$('apNext').textContent='Show my offer';return err('We couldn\'t calculate your offer. Check your connection and try again.');}
      Q=q;Q.cash=cash;paint(nv);$('offer').hidden=false;$('apNext').textContent='Continue to signing';
      setTimeout(function(){$('offer').scrollIntoView({behavior:'smooth',block:'start'});},50);
      saveDB('application',appData(S.OFFER));return q;});
  }
  function paint(nv){
    $('oLbl').textContent=Q.cash?'The partner bank pays your new landlord':'Bridge guarantees to your new landlord';
    $('oGl').textContent=Q.cash?'Paid by the partner bank':'Covered by Bridge';
    $('oG').textContent=eur(Q.g);$('oG2').textContent=eur(Q.g);$('oN').textContent=eur(nv);$('oT').textContent=eur(Q.t);
    $('oB').textContent=Q.band+', '+Q.bandLabel;$('oR').textContent=pc(Q.rate)+' a year';
    $('oIl').textContent='Bank interest, about '+Q.months.toFixed(1)+' months at '+pc(Q.rate);
    $('oI').textContent=eur(Q.i);$('oFl').textContent=eur(Q.flat);$('oCf').textContent=eur(Q.cf);$('oC').textContent=eur(Q.c);
    $('h_g').value=Q.g;$('h_t').value=Q.t;$('h_i').value=Q.i.toFixed(2);$('h_f').value=Q.f;
    var name=($('f_fn').value+' '+$('f_ln').value).trim(),pct=function(x){return (x*100).toFixed(2).replace('.',',')+' %';};
    var rows=[
      ['1. Creditor and credit intermediary','Creditor: licensed partner bank (named in the final contract). Credit intermediary: Bridge, registered under § 34k GewO, paid by the creditor and by the fee below.'],
      ['2. Type of credit','Bridge loan for a rental deposit, secured by assigning your claim to the refund of your old deposit.'],
      ['Total amount of credit',eur(Q.g)+(Q.cash?', paid to your new landlord\'s deposit account':', provided as a guarantee to your new landlord')],
      ['Duration','Until your old landlord refunds your deposit, expected after '+Q.months.toFixed(1)+' months, at the latest 12 months.'],
      ['Repayment','One payment: your old landlord pays your deposit refund to the creditor. If deductions exceed the 7% buffer, you pay the difference within 30 days, interest-free.'],
      ['Total amount you will have to pay',eur(Q.g+Q.c)+' (credit '+eur(Q.g)+', interest '+eur(Q.i)+', fees '+eur(Q.f)+')'],
      ['3. Borrowing rate',pct(Q.rate)+' a year, fixed: the standard consumer rate of '+pct(PRICING.rate)+' adjusted for your credit band '+Q.band+'.'],
      ['Annual percentage rate of charge (APR)',pct(Q.aprc)+'. Includes interest and both Bridge fees, for '+eur(Q.g)+' over '+Q.months.toFixed(1)+' months. The APR is high because the fees are fixed and the loan is short.'],
      ['Costs','Flat fee to Bridge '+eur(Q.flat)+' and credit fee '+eur(Q.cf)+' (band '+Q.band+'), due with the repayment. No account or guarantee fees.'],
      ['Late payment','Default interest at the legal rate (§ 288 BGB) on amounts not paid when due.'],
      ['4. Right of withdrawal','Yes, within 14 days after signing, without giving reasons.'],
      ['Early repayment','Possible at any time, free of charge.'],
      ['Database consultation','The creditor consults SCHUFA Holding AG and informs you if the credit is refused because of it.'],
      ['Borrower',esc(name)+', case '+CASE]
    ];
    $('secciBody').innerHTML='<table>'+rows.map(function(r){return '<tr><th>'+r[0]+'</th><td>'+r[1]+'</td></tr>';}).join('')+'</table><p class="bf-note">Prototype: simulated pre-contractual information, not a real offer.</p>';
  }
  $('secciPrint').addEventListener('click',function(){
    var w=window.open('','_blank');if(!w)return;
    w.document.write('<!doctype html><meta charset="utf-8"><title>SECCI '+CASE+'</title><style>body{font:14px/1.5 system-ui,sans-serif;max-width:760px;margin:40px auto;color:#0b2545}th{text-align:left;vertical-align:top;width:34%;padding:8px 12px 8px 0;font-weight:600}td{padding:8px 0}tr+tr{border-top:1px solid #ddd}table{border-collapse:collapse;width:100%}</style><h1>European Standard Consumer Credit Information</h1>'+$('secciBody').innerHTML);
    w.document.close();w.focus();w.print();
  });

  /* ---------- tab 8: video identification and qualified e-signature (simulated) ---------- */
  function card(id,state,label,btn){var c=$(id),s=c.querySelector('.st');s.className='st '+(state||'');s.textContent=label;c.classList.toggle('ok',state==='ok');
    var a=c.querySelector('.act'),old=a.querySelector('.ghost');if(old)old.remove();
    var b=a.querySelector('.pri');if(b){b.style.display=btn===false?'none':'';if(typeof btn==='string')b.textContent=btn;}return a;}
  document.querySelectorAll('[data-sim]').forEach(function(b){b.addEventListener('click',function(){
    if(b.dataset.sim==='bank')return bankFlow(b);
    if(AUTH.stripe&&AUTH.user)return stripeId(b);
    idFlow(b);
  });});
  function idFlow(btn){
    var c=$('c_id'),box=c.querySelector('.bankflow');
    if(!box){box=document.createElement('div');box.className='bankflow more';c.appendChild(box);}
    btn.style.display='none';
    var DOCS={id_card:['ID card',['Front','Back']],passport:['Passport',['Photo page']],permit:['Residence permit',['Front','Back']]};
    var pick=function(){
      box.innerHTML='<p class="bf-h">Which document will you show?</p><div class="bf-list id-docs">'
        +Object.keys(DOCS).map(function(k){return '<button type="button" class="bf-bank" data-d="'+k+'">'+DOCS[k][0]+'</button>';}).join('')+'</div>'
        +'<p class="bf-note">You need a camera and good light. The images stay on your device.</p>';
      [].forEach.call(box.querySelectorAll('[data-d]'),function(x){x.addEventListener('click',function(){shots(x.dataset.d);});});
    };
    var shots=function(d){
      var sides=DOCS[d][1].concat(['Selfie video']),have={};
      box.innerHTML='<p class="bf-h">'+DOCS[d][0]+' <span class="bf-tag">Simulated</span></p><div class="id-slots">'
        +sides.map(function(n,i){var self=/Selfie/.test(n);return '<label class="id-slot" data-i="'+i+'"><input type="file" accept="image/*,video/*" capture="'+(self?'user':'environment')+'" aria-label="'+n+'">'
          +'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">'+(self?'<circle cx="12" cy="9" r="3.5"/><path d="M5.5 19c1.2-3 3.6-4.5 6.5-4.5s5.3 1.5 6.5 4.5"/>':'<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="8.5" cy="12" r="2"/><path d="M13 10.5h5M13 13.5h4"/>')+'</svg>'
          +'<span>'+(self?'Selfie video':n+(n==='Photo page'?'':' of the '+DOCS[d][0]))+'</span></label>';}).join('')+'</div>'
        +'<div class="bf-act"><button type="button" class="bt2 ghost id-back">Other document</button><button type="button" class="bt2 ghost id-demo">Use sample images</button><button type="button" class="bt2 pri id-go" disabled>Start the check</button></div>';
      var gob=box.querySelector('.id-go'),ready=function(){gob.disabled=Object.keys(have).length<sides.length;};
      [].forEach.call(box.querySelectorAll('.id-slot'),function(sl){var inp=sl.querySelector('input');inp.addEventListener('change',function(){
        var f=inp.files[0];if(!f)return;
        var old=sl.querySelector('img');if(old)old.remove();
        if(/^image\//.test(f.type)){var im=document.createElement('img');im.alt='';im.src=URL.createObjectURL(f);sl.insertBefore(im,sl.querySelector('span'));}
        sl.classList.add('on');have[sl.dataset.i]=1;ready();});});
      box.querySelector('.id-back').addEventListener('click',pick);
      box.querySelector('.id-demo').addEventListener('click',function(){[].forEach.call(box.querySelectorAll('.id-slot'),function(sl){sl.classList.add('on','demo');have[sl.dataset.i]=1;});ready();});
      gob.addEventListener('click',function(){run(d);});
    };
    var run=function(d){
      var s0=c.querySelector('.st');s0.className='st';s0.innerHTML='<span class="spin"></span> Checking…';
      var steps=['Connecting to an identification agent','Reading the document','Checking security features and validity','Matching your face to the document photo','Liveness check'];
      box.innerHTML='<p class="bf-h">Video identification</p><ul class="id-run">'+steps.map(function(t){return '<li class="todo"><span class="spin"></span>'+t+'</li>';}).join('')+'</ul>';
      var li=box.querySelectorAll('.id-run li'),i=0;li[0].classList.remove('todo');
      (function next(){setTimeout(function(){li[i].firstChild.outerHTML='<span class="id-ok" aria-hidden="true">✓</span>';
        if(++i<li.length){li[i].classList.remove('todo');return next();}
        var name=(($('f_fn').value||'')+' '+($('f_ln').value||'')).trim()||'You',num=String(Math.floor(1000+Math.random()*9000)),exp=new Date();exp.setFullYear(exp.getFullYear()+4);
        box.innerHTML='<p class="bf-h">Identity confirmed</p><ul class="bf-tx">'
          +'<li><span>Name</span><span>'+esc(name)+'</span><b>Matches</b></li>'
          +'<li><span>Born</span><span>'+esc(fmtD($('f_db').value))+(val('birth_city')?', '+esc(val('birth_city')):'')+'</span><b>Matches</b></li>'
          +'<li><span>Document</span><span>'+DOCS[d][0]+' ending '+num+'</span><b>Valid to '+exp.getFullYear()+'</b></li>'
          +'<li><span>Selfie</span><span>Live person, matches the photo</span><b>✓</b></li></ul>'
          +'<p class="bf-note">Simulated in this prototype. No images were sent.</p>';
        st.id=true;$('h_id').value='video ident verified (simulated, '+DOCS[d][0].toLowerCase()+')';
        card('c_id','ok','Verified',false);$('apErr').textContent='';
      },i?800:1100);})();
    };
    pick();
  }
  $('qesGo').addEventListener('click',function(){
    var box=$('qes'),need=[].filter.call($('c_qes').querySelectorAll('input[type=checkbox]'),function(x){return !x.checked;});
    if(!st.id)return err('Complete the video identification first. The signature is linked to your verified identity.');
    if(need.length){need[0].focus();return err('Confirm both statements before signing.');}
    var who=esc(($('f_fn').value+' '+$('f_ln').value).trim());
    var head='<p class="bf-h"><span class="swc" aria-hidden="true">S</span> Swisscom Sign <span class="bf-tag">Simulated</span></p>';
    var form='<div class="otp"><div class="fld"><label for="f_qc">Code</label><input id="f_qc" inputmode="numeric" maxlength="6" autocomplete="one-time-code"></div><button type="button" class="bt2 pri" id="qesOk">Sign now</button></div>';
    var finish=function(how){
      box.innerHTML='<p class="bf-h"><span class="spin"></span> Creating your qualified signature…</p>';
      setTimeout(function(){
        var at=new Date();st.qes=true;$('h_qes').value='QES signed '+at.toISOString()+' (simulated Swisscom, '+how+')';$('h_sig').value=($('f_fn').value+' '+$('f_ln').value).trim();
        box.innerHTML='<ul class="bf-tx"><li><span>Signed</span><span>'+esc($('h_sig').value)+'</span><b>'+at.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})+'</b></li><li><span>Signature</span><span>Qualified (eIDAS), Swisscom Trust Services</span><b>✓</b></li></ul>';
        card('c_qes','ok','Signed',false);$('apErr').textContent='';
      },1300);
    };
    // check(code) resolves to an error message, or null when the code is right
    var wire=function(check,how){
      $('f_qc').focus();
      var ok=function(){var v=$('f_qc').value.trim(),btn=$('qesOk');
        if(!/^\d{6}$/.test(v)){$('f_qc').classList.add('bad');return err('Enter the 6-digit code.');}
        btn.disabled=true;check(v).then(function(e){
          if(e){btn.disabled=false;$('f_qc').classList.add('bad');return err(e);}
          finish(how);});};
      $('qesOk').addEventListener('click',ok);$('f_qc').addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();ok();}});
      $('f_qc').addEventListener('input',function(){this.classList.remove('bad');$('apErr').textContent='';});
    };
    // Without email (demo mode or no mail service set up), the code is shown on screen as before
    var simulated=function(){
      var code=String(Math.floor(100000+Math.random()*900000));
      box.innerHTML=head+'<p class="bf-note" style="margin:0 0 10px">You are signing 3 documents as '+who+'. We sent a code to '+esc($('f_ph').value)+'. <span class="tm">Test mode, no text message is sent: your code is <b>'+code+'</b></span></p>'+form;
      wire(function(v){return Promise.resolve(v===code?null:'That code doesn\'t match.');},'on-screen code');
    };
    // Signed-in users get a real code by email; the server creates and checks it
    var post=function(body){return authFetch('/api/sign-code',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}).then(function(r){return r.json().catch(function(){return {};}).then(function(j){return {ok:r.ok,j:j};});});};
    var byEmail=function(){
      box.innerHTML=head+'<p class="bf-note"><span class="spin"></span> Sending your code by email…</p>';
      post({action:'send',case_id:CASE}).then(function(x){
        if(!x.ok)return simulated();
        var token=x.j.token;
        box.innerHTML=head+'<p class="bf-note" style="margin:0 0 10px">You are signing 3 documents as '+who+'. We emailed a 6-digit code to <b>'+esc(x.j.to)+'</b>. It is valid for 10 minutes. <button type="button" class="ghost" id="qesRe">Send a new code</button></p>'+form;
        $('qesRe').addEventListener('click',byEmail);
        wire(function(v){return post({action:'verify',case_id:CASE,token:token,code:v}).then(function(y){
          if(y.ok&&y.j.ok)return null;
          return y.j.error==='expired'?'This code has expired. Send a new code.':'That code doesn\'t match.';});},'code by email');
      }).catch(simulated);
    };
    if(AUTH.on&&AUTH.user)byEmail();else simulated();
  });
  /* optional: Stripe Identity when Stripe test keys are set (not used in the presentation) */
  function loadStripe(){return window.Stripe?Promise.resolve(window.Stripe):new Promise(function(res,rej){var t=document.createElement('script');t.src='https://js.stripe.com/v3/';t.onload=function(){res(window.Stripe);};t.onerror=rej;document.head.appendChild(t);});}
  function stripeId(btn){
    var s=$('c_id').querySelector('.st');btn.disabled=true;s.className='st';s.innerHTML='<span class="spin"></span> Opening ID check…';
    var sess=null,fail=function(m){btn.disabled=false;card('c_id','','Not verified','Try again');err(m||'The ID check didn\'t finish. Try again.');};
    authFetch('/api/identity',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({case:CASE})})
    .then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error);return j;});})
    .then(function(j){sess=j;return loadStripe();})
    .then(function(S2){return S2(AUTH.stripe).verifyIdentity(sess.client_secret);})
    .then(function(res){if(res&&res.error)throw new Error(res.error.message);s.innerHTML='<span class="spin"></span> Checking result…';
      var tries=0;(function poll(){authFetch('/api/identity?id='+sess.id).then(function(r){return r.json();}).then(function(j){
        if(j.status==='verified'||j.status==='processing'){st.id=true;$('h_id').value='stripe '+j.status+' '+sess.id;card('c_id','ok','Verified',false);btn.disabled=false;return;}
        if(j.status==='requires_input')return fail('Stripe couldn\'t verify the document. Try again.');
        if(++tries<10)setTimeout(poll,1500);else fail();}).catch(function(){fail();});})();})
    .catch(function(e){fail(e&&e.message);});
  }

  /* ---------- bank connection: test-mode flow (alternative to the statement upload) ---------- */
  var BANKS=['Sparkasse','Deutsche Bank','Commerzbank','ING','DKB','N26','Postbank','Volksbank Raiffeisenbank','HypoVereinsbank','comdirect','Targobank','Santander'];
  function bankFlow(btn){
    var c=$('c_bank'),box=c.querySelector('.bankflow');
    if(!box){box=document.createElement('div');box.className='bankflow more';c.appendChild(box);}
    btn.style.display='none';
    var pick=function(){
      box.innerHTML='<p class="bf-h">Choose your bank</p><input class="bf-q" type="search" placeholder="Search banks" aria-label="Search banks"><div class="bf-list" role="list"></div><p class="bf-note">Test mode. No real bank is contacted.</p>';
      var q=box.querySelector('.bf-q'),list=box.querySelector('.bf-list');
      var draw=function(){var t=q.value.toLowerCase();list.innerHTML=BANKS.filter(function(n){return n.toLowerCase().indexOf(t)>-1;}).map(function(n){return '<button type="button" class="bf-bank" role="listitem"><span class="bf-logo" aria-hidden="true">'+n[0]+'</span>'+esc(n)+'</button>';}).join('')||'<p class="bf-note">No bank found.</p>';
        [].forEach.call(list.querySelectorAll('.bf-bank'),function(x){x.addEventListener('click',function(){login(x.textContent.slice(1));});});};
      q.addEventListener('input',draw);draw();q.focus();
    };
    var login=function(bank){
      box.innerHTML='<p class="bf-h"><span class="bf-logo" aria-hidden="true">'+esc(bank[0])+'</span>'+esc(bank)+' <span class="bf-tag">Test mode</span></p>'
        +'<div class="ap-g2"><div class="fld"><label>Online banking ID</label><input class="bf-u" value="demo-user" autocomplete="off"></div><div class="fld"><label>PIN</label><input class="bf-p" type="password" value="123456" autocomplete="off"></div></div>'
        +'<p class="bf-note">Bridge only asks for read access: balances and transactions for 90 days. It can never make payments.</p>'
        +'<div class="bf-act"><button type="button" class="bt2 ghost bf-back">Other bank</button><button type="button" class="bt2 pri bf-go">Allow read access</button></div>';
      box.querySelector('.bf-back').addEventListener('click',pick);
      box.querySelector('.bf-go').addEventListener('click',function(){read(bank);});
      box.querySelector('.bf-u').focus();
    };
    var read=function(bank){
      box.innerHTML='<p class="bf-h"><span class="spin"></span> Reading your account at '+esc(bank)+'…</p>';
      setTimeout(function(){
        var land=$('f_oln').value||'your landlord',dep=+$('f_od').value||1500,rent=Math.round((+$('f_ncr').value||dep/3)/10)*10,inc=+$('f_inc').value||0,rows='',d=new Date();
        for(var i=1;i<=3;i++){var m=new Date(d.getFullYear(),d.getMonth()-i+1,1);
          if(inc)rows+='<li><span>'+new Date(m.getFullYear(),m.getMonth(),0).toLocaleDateString('en-GB',{day:'numeric',month:'short'})+'</span><span>Salary</span><b>+'+eur(inc)+'</b></li>';
          rows+='<li><span>'+m.toLocaleDateString('en-GB',{day:'numeric',month:'short'})+'</span><span>Rent to '+esc(land)+'</span><b>−'+eur(rent)+'</b></li>';}
        box.innerHTML='<p class="bf-h">Found in your account</p><ul class="bf-tx">'+rows+'</ul><p class="bf-note">Regular income and rent paid on time.</p>';
        st.bank=true;$('h_bank').value='connected read-only to '+bank+' (test mode)';
        card('c_bank','ok','Connected to '+bank,false);$('apErr').textContent='';
      },1500);
    };
    pick();
  }

  /* ---------- case page: landlord agreements (simulated) ---------- */
  function syncNew(){var cash=$('f_cash').checked;
    $('newDesc').textContent=cash?'Your new landlord wants cash. The partner bank pays the covered part to their deposit account, never to you.':'Your new landlord agrees to accept a Bridge guarantee instead of cash for the covered part.';
    $('c_new').querySelector('b').textContent=cash?'New landlord accepts payment from the partner bank':'New landlord accepts the Bridge guarantee';}
  function landlord(k,status,mail){
    var id=k==='old'?'c_old':'c_new';st[k]=status;$('h_'+k).value=status;
    if(status==='signed'){card(id,'ok',k==='old'?'Signed, refund goes to the bank':'Accepted',false);return;}
    var a=card(id,'wait','Sent to '+mail,'Send again');
    var g=document.createElement('button');g.type='button';g.className='bt2 ghost';g.textContent='Simulate: landlord signs';
    g.addEventListener('click',function(){landlord(k,'signed');saveCase();});
    a.appendChild(g);
  }
  document.querySelectorAll('[data-send]').forEach(function(b){b.addEventListener('click',function(){
    var k=b.dataset.send;landlord(k,'sent',$(k==='old'?'f_ole':'f_nle').value||'your landlord');saveCase();
  });});
  function saveCase(){var d={case_id:CASE,old_landlord_status:$('h_old').value||null,new_landlord_status:$('h_new').value||null};
    saveDB('application',d);var c=store('bridgeCase');if(c){c.old=d.old_landlord_status;c.new=d.new_landlord_status;store('bridgeCase',c);renderCase(c);}}

  /* ---------- Continue / Back ---------- */
  function appData(step){var d={};
    new FormData(form).forEach(function(v,k){if(typeof v==='string')d[k]=v;});
    ['consent_terms','consent_assignment','consent_withdrawal','new_landlord_wants_cash','schufa_consent'].forEach(function(k){if(!d[k])d[k]='no';});
    delete d.ac_mode;d.case_id=CASE;d.last_step=step;d.identity_status=d.identity||null;d.bank_status=d.bank||null;d.documents=docList();
    if(st.score!=null)d.schufa_score=st.score;return d;}
  function savedNote(ok){var n=$('apSaved');if(!n)return;n.textContent=ok?'Saved':'';n.classList.toggle('on',!!ok);clearTimeout(n._t);n._t=setTimeout(function(){n.classList.remove('on');},2200);}
  function canSave(){return !!(AUTH.user&&AUTH.sb);}
  $('apNext').addEventListener('click',function(){
    if(cur===LAST)return close();
    if(!check(cur))return;
    if(cur===S.ACCT){
      var b=$('apNext');b.disabled=true;b.innerHTML='<span class="spin"></span> Please wait';
      return account().then(function(ok){b.disabled=false;b.textContent='Continue';if(!ok)return;if(ok==='done')return;
        prefillUser();flushQueue();if(canSave())saveDB('application',appData(S.ABOUT)).then(savedNote);go(S.ABOUT);});
    }
    if(cur===S.ABOUT&&AUTH.sb&&AUTH.user){var md=AUTH.user.user_metadata||{},fn=$('f_fn').value.trim(),ln=$('f_ln').value.trim();
      if(md.first_name!==fn||md.last_name!==ln)AUTH.sb.auth.updateUser({data:{first_name:fn,last_name:ln}}).then(function(r){if(r.data&&r.data.user){AUTH.user=r.data.user;header();}}).catch(function(){});}
    if(cur===S.OFFER&&!Q)return showOffer();
    if(cur===S.SIGN)return submit();
    if(canSave())saveDB('application',appData(cur+1)).then(savedNote);
    go(cur+1);
  });
  $('apBack').addEventListener('click',function(){if(cur>0)go(cur-1);});
  $('apX').addEventListener('click',close);
  ap.addEventListener('keydown',function(e){if(e.key==='Escape')close();});
  ap.addEventListener('click',function(e){if(e.target===ap)close();});

  function submit(){
    $('h_case').value=CASE;
    var c={id:CASE,name:$('f_fn').value,g:Q.g,months:Q.months||PRICING.months,cash:Q.cash,newL:$('f_nln').value,oldL:$('f_oln').value,moveOut:$('f_mo').value,handover:$('f_ho').value,moveIn:$('f_mi').value,at:Date.now(),old:'',new:''};
    store('bridgeCase',c);
    $('apNext').disabled=true;$('apNext').textContent='Submitting…';
    var p=canSave()?saveDB('application',appData(S.CASE),true):Promise.resolve(false);
    p.then(function(ok){$('caseSave').textContent=ok?'Submitted and saved to your account.':'Saved on this device only.';
      $('apNext').disabled=false;renderCase(c);go(S.CASE);});
  }
  function renderCase(c){
    $('caseId').textContent='Case '+c.id;
    var signedBoth=c.old==='signed'&&c.new==='signed';
    $('caseSub').textContent=signedBoth?'All set, '+c.name+'. '+(c.cash?'The partner bank pays ':'Your guarantee of '+eur(c.g)+' goes to ')+c.newL+(c.cash?' '+eur(c.g)+' ':' ')+'within 24 hours.'
      :'Signed, '+c.name+'. Next, both landlords agree to how the deposit moves. We\'ll email them a short agreement.';
    var rows=[
      ['d','Application, credit check and identification',''],
      ['d','Contract signed (qualified e-signature)',c.at?fmt(c.at):''],
      [c.old==='signed'?'d':'n',(c.oldL||'Old landlord')+' agrees to pay the refund to the partner bank',c.old==='signed'?'done':c.old==='sent'?'waiting':''],
      [c.new==='signed'?'d':'n',(c.newL||'New landlord')+(c.cash?' accepts payment from the partner bank':' accepts the Bridge guarantee'),c.new==='signed'?'done':c.new==='sent'?'waiting':''],
      [signedBoth?'n':'w',c.cash?'Partner bank pays '+(c.newL||'your new landlord'):'Guarantee sent to '+(c.newL||'your new landlord'),signedBoth?'within 24 h':''],
      ['w','Old flat handed over',c.handover||c.moveOut?fmt(c.handover||c.moveOut):''],
      ['w','Refund paid to the bank, loan closed',c.moveOut?'about '+fmt(addMonths(c.moveOut,Math.round(c.months||PRICING.months))):'']
    ];
    $('caseList').innerHTML=rows.map(function(r){return '<li class="'+r[0]+'"><i></i><span>'+esc(r[1])+'</span><small>'+r[2]+'</small></li>';}).join('');
  }

  /* ---------- accounts (Supabase Auth) ---------- */
  var AUTH={sb:null,user:null,on:false,demo:false,pending:null,mode:'signup',stripe:null};
  var local=location.protocol==='file:'||/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  function token(){return AUTH.sb?AUTH.sb.auth.getSession().then(function(r){return r.data.session?r.data.session.access_token:null;}):Promise.resolve(null);}
  function authFetch(url,opts){opts=opts||{};return token().then(function(t){var h=Object.assign({},opts.headers||{});if(t)h.Authorization='Bearer '+t;return fetch(url,Object.assign({},opts,{headers:h}));});}
  window.bridgeAuthFetch=authFetch;
  var au=$('au'),auLast=null;
  function initials(u){var m=(u.user_metadata||{});var a=(m.first_name||u.email||'?')[0],b=(m.last_name||'')[0]||'';return (a+b).toUpperCase();}
  function header(){
    var u=AUTH.user;
    $('loginLink').style.display=(AUTH.on||AUTH.demo)&&!u?'inline':'none';
    $('acct').hidden=!u;
    if(u){var md=u.user_metadata||{};$('acctAv').textContent=initials(u);$('acctNm').textContent=md.first_name||u.email.split('@')[0];
      $('amName').textContent=((md.first_name||'')+' '+(md.last_name||'')).trim()||u.email;$('amEmail').textContent=u.email;}
  }
  function auMode(m,why){
    AUTH.mode=m;au.className='ap m-'+m;
    $('auH').textContent={signup:'Create your account',login:'Welcome back',forgot:'Reset your password',reset:'Choose a new password'}[m];
    if(why===undefined)why={signup:'Create an account to apply. Your application is saved to it, so you can come back any time.',login:'Log in to continue your application or follow your case.'}[m];
    if(why!==undefined)$('auWhy').textContent=why;
    if(m==='forgot')$('auWhy').textContent='We\'ll email you a link to choose a new password.';
    if(m==='reset')$('auWhy').textContent='At least 8 characters.';
    $('auGo').textContent={signup:'Create account',login:'Log in',forgot:'Send reset link',reset:'Save password'}[m];
    $('u_pw').autocomplete=m==='login'?'current-password':'new-password';
    $('u_pwL').textContent=m==='reset'?'New password':'Password';
    [].forEach.call($('auTabs').children,function(b){b.setAttribute('aria-selected',b.dataset.m===m);});
    $('auErr').textContent='';$('auMsg').hidden=true;$('auForm').hidden=false;
    $('auDemo').hidden=!(AUTH.demo&&!AUTH.on);
  }
  function auOpen(m,why,then){auLast=document.activeElement;AUTH.pending=then||null;auMode(m,why);au.hidden=false;document.body.classList.add('lock');
    setTimeout(function(){var v=[].filter.call(au.querySelectorAll('#auForm input'),function(i){return i.offsetParent;});if(v[0])v[0].focus();},50);}
  function auClose(){au.hidden=true;if(ap.hidden)document.body.classList.remove('lock');if(auLast)auLast.focus();}
  $('auX').addEventListener('click',auClose);
  au.addEventListener('click',function(e){if(e.target===au)auClose();});
  au.addEventListener('keydown',function(e){if(e.key==='Escape')auClose();});
  [].forEach.call($('auTabs').children,function(b){b.addEventListener('click',function(){auMode(b.dataset.m);});});
  $('auForgot').addEventListener('click',function(e){e.preventDefault();auMode('forgot');});
  $('auSkip').addEventListener('click',function(){var p=AUTH.pending;auClose();if(p)p();});
  function nice(m){m=String(m||'');
    if(/invalid login/i.test(m))return 'Email or password is wrong.';
    if(/already registered|already been registered/i.test(m))return 'There\'s already an account with this email. Choose "I already have one" and log in.';
    if(/not confirmed/i.test(m))return 'Confirm your email first. Check your inbox for the link.';
    if(/password/i.test(m)&&/(6|8)/.test(m))return 'Use at least 8 characters for your password.';
    if(/rate limit|too many/i.test(m))return 'Too many attempts. Wait a minute and try again.';
    return m||'Something went wrong. Try again.';}
  function auErr(m,el){$('auErr').textContent=m;if(el){el.classList.add('bad');el.focus();}return false;}
  $('auForm').addEventListener('input',function(e){e.target.classList.remove('bad');$('auErr').textContent='';});
  $('auForm').addEventListener('submit',function(e){e.preventDefault();
    var m=AUTH.mode,em=$('u_em').value.trim(),pw=$('u_pw').value,gob=$('auGo');
    if(m!=='reset'&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em))return auErr('Enter a valid email address.',$('u_em'));
    if(m==='signup'){if(!$('u_fn').value.trim())return auErr('Enter your first name.',$('u_fn'));if(!$('u_ln').value.trim())return auErr('Enter your last name.',$('u_ln'));}
    if(m!=='forgot'&&pw.length<8)return auErr('Use at least 8 characters for your password.',$('u_pw'));
    if(m==='signup'&&!$('u_ok').checked)return auErr('Accept the terms to create an account.',$('u_ok'));
    if(!AUTH.sb)return auErr('Accounts aren\'t connected on this site yet.');
    var label=gob.textContent;gob.disabled=true;gob.textContent='Please wait…';
    var back=location.origin+location.pathname;
    var p=m==='signup'?AUTH.sb.auth.signUp({email:em,password:pw,options:{data:{first_name:$('u_fn').value.trim(),last_name:$('u_ln').value.trim()},emailRedirectTo:back}})
      :m==='login'?AUTH.sb.auth.signInWithPassword({email:em,password:pw})
      :m==='forgot'?AUTH.sb.auth.resetPasswordForEmail(em,{redirectTo:back})
      :AUTH.sb.auth.updateUser({password:pw});
    p.then(function(r){gob.disabled=false;gob.textContent=label;
      if(r.error)return auErr(nice(r.error.message));
      if(m==='forgot')return done('If there\'s an account for '+em+', a reset link is on its way.');
      if(m==='signup'&&!r.data.session)return done('Almost there. We sent a confirmation link to <b>'+esc(em)+'</b>. Click it, then log in here.');
      if(m==='reset')return done('Password saved. You\'re logged in.');
      var then=AUTH.pending;auClose();if(then)then();
    }).catch(function(x){gob.disabled=false;gob.textContent=label;auErr(nice(x&&x.message));});
    function done(html){$('auForm').hidden=true;var g=$('auMsg');g.innerHTML=html;g.hidden=false;
      if(m==='signup'||m==='forgot'){var b=document.createElement('button');b.type='button';b.className='au-link';b.style.marginTop='10px';b.style.display='block';b.textContent='Back to log in';b.addEventListener('click',function(){auMode('login');});g.appendChild(b);}}
  });
  $('loginLink').addEventListener('click',function(e){e.preventDefault();auOpen('login','Log in to continue your application or follow your case.',startApplication);});
  $('logout').addEventListener('click',function(){
    var fin=function(){try{localStorage.removeItem('bridgeCase');}catch(x){}location.hash='';location.reload();};
    if(AUTH.sb)AUTH.sb.auth.signOut().then(fin,fin);else fin();});

  function prefillUser(){var u=AUTH.user;if(!u)return;var m=u.user_metadata||{};
    if(!$('f_fn').value&&m.first_name)$('f_fn').value=m.first_name;
    if(!$('f_ln').value&&m.last_name)$('f_ln').value=m.last_name;
    $('f_em').value=u.email;}
  /* continue a saved application */
  function resume(row){
    CASE=row.case_id;
    var all=Object.assign({},row.details||{},row);
    Object.keys(all).forEach(function(k){if(['case_id','user_id','status','documents','identity_status','bank_status','old_landlord_status','new_landlord_status','consent_terms','consent_assignment','consent_withdrawal','signature','qes_status'].indexOf(k)>-1)return;
      var v=all[k];if(v===true)v='yes';else if(v===false)v='no';setVal(k,v);});
    if(row.consent_terms){setVal('consent_terms','yes');setVal('consent_broker','yes');}
    if(all.phone_verified==='yes'){st.phone=true;$('h_phv').value='yes';$('otpSend').hidden=true;$('f_ph').readOnly=true;$('otpNote').hidden=false;$('otpNote').className='note ok';$('otpNote').textContent='✓ Mobile number confirmed';}
    if(all.schufa_score!=null){st.score=+all.schufa_score;$('h_score').value=st.score;$('schRes').hidden=false;$('schRes').className='note ok';$('schRes').textContent='✓ SCHUFA score '+st.score.toFixed(2).replace('.',',')+' %, '+scoreText(st.score)+'.';}
    if(row.bank_status){st.bank=true;$('h_bank').value=row.bank_status;}
    (row.documents||'').split(',').forEach(function(x){var k=x.trim();if(!k)return;var r=form.querySelector('.file[data-f="'+k+'"]');
      if(r){r.classList.add('ok');r.querySelector('small').textContent='✓ Uploaded and checked earlier';}});
    sync();
  }
  function caseFromRow(row){return{id:row.case_id,name:row.first_name||'',g:row.guarantee||0,cash:!!row.new_landlord_wants_cash,newL:row.new_landlord||'',oldL:row.old_landlord||'',
    moveOut:row.move_out,handover:row.details&&row.details.handover_date,at:row.submitted_at||row.updated_at,old:row.old_landlord_status||'',new:row.new_landlord_status||''};}
  function startApplication(){
    if(!AUTH.user)return open(0);
    prefillUser();
    authFetch('/api/my-case').then(function(r){return r.ok?r.json():{};}).then(function(j){var row=j&&j.case;
      if(row&&row.status==='submitted'){var c=caseFromRow(row);CASE=c.id;store('bridgeCase',c);renderCase(c);
        ['old','new'].forEach(function(k){if(c[k])landlord(k,c[k],row[k+'_landlord_email']||'your landlord');});
        $('caseSave').textContent='Saved to your account.';return open(S.CASE);}
      if(row){resume(row);prefillUser();return open(Math.min(Math.max(row.last_step||0,0),S.SIGN));}
      open(0);
    }).catch(function(){open(0);});
  }
  /* account menu under the initials */
  var amb=$('acctBtn'),amm=$('acctMenu');
  function amOpen(o,focus){amm.hidden=!o;amb.setAttribute('aria-expanded',o);if(o&&focus){var f=amm.querySelector('[role=menuitem]');if(f)f.focus();}}
  amb.addEventListener('click',function(e){e.stopPropagation();amOpen(amm.hidden,true);});
  document.addEventListener('click',function(e){if(!amm.hidden&&!$('acct').contains(e.target))amOpen(false);});
  $('acct').addEventListener('keydown',function(e){
    var items=[].slice.call(amm.querySelectorAll('[role=menuitem]')),i=items.indexOf(document.activeElement);
    if(e.key==='Escape'){amOpen(false);amb.focus();}
    if(e.key==='ArrowDown'&&!amm.hidden){e.preventDefault();items[(i+1)%items.length].focus();}
    if(e.key==='ArrowUp'&&!amm.hidden){e.preventDefault();items[(i-1+items.length)%items.length].focus();}
  });
  $('myCase').addEventListener('click',function(e){e.preventDefault();amOpen(false);
    if(AUTH.user)return startApplication();
    var c=store('bridgeCase');if(!c)return;renderCase(c);$('caseSave').textContent='Saved on this device.';open(S.CASE);});
  /* "Get my offer": anyone can start; the account comes in step 3 */
  document.querySelectorAll('[data-apply]').forEach(function(b){b.addEventListener('click',function(e){e.preventDefault();startApplication();});});

  /* boot */
  fetch('/api/config').then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(c){
    AUTH.stripe=c.stripe||null;
    if(!c.auth||!window.supabase)throw 0;
    AUTH.on=true;AUTH.sb=window.supabase.createClient(c.url,c.key);
    AUTH.sb.auth.onAuthStateChange(function(ev,s){AUTH.user=s?s.user:null;header();
      if(ev==='PASSWORD_RECOVERY')auOpen('reset');});
    return AUTH.sb.auth.getSession().then(function(r){AUTH.user=r.data.session?r.data.session.user:null;header();});
  }).catch(function(){AUTH.demo=local;header();});
})();
