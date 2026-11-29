/* Bridge app: application, accounts, AI checks, landlord agreements. Loaded on every page. */
(function(){var d=document.createElement('div');d.innerHTML="<div class=\"ap\" id=\"ap\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"apH\" hidden>\n <div class=\"ap-box\">\n  <aside class=\"ap-rail\">\n   <div class=\"ap-brand\">bridge</div>\n   <ol class=\"ap-steps\" id=\"apSteps\"><li>About you</li><li>Your move</li><li>Identity and bank</li><li>Documents</li><li>Landlord agreements</li><li>Offer and signature</li><li>Your case</li></ol>\n   <p class=\"ap-demo\">Prototype. On the live site, documents are checked by AI and landlords get a real email to sign. The ID check, bank connection and your e-signature are simulated. Nothing here is a real loan offer.</p>\n  </aside>\n  <div class=\"ap-main\">\n   <div class=\"ap-top\"><div class=\"ap-bar\"><i id=\"apBar\"></i></div><button type=\"button\" class=\"ap-x\" id=\"apX\" aria-label=\"Close\">\n     <svg width=\"14\" height=\"14\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\"><path d=\"M6 6l12 12M18 6 6 18\"/></svg></button></div>\n   <form id=\"apForm\" name=\"application\" method=\"POST\" data-netlify=\"true\" netlify-honeypot=\"bot-field\" novalidate>\n    <input type=\"hidden\" name=\"form-name\" value=\"application\"><p hidden><label>Leave empty <input name=\"bot-field\"></label></p>\n\n    <section class=\"ap-s\" data-s=\"0\">\n     <h3 id=\"apH\">About you</h3><p class=\"ap-sub\">We need this to check your identity and prepare your contract.</p>\n     <div class=\"ap-g2\">\n      <div class=\"fld\"><label for=\"f_fn\">First name</label><input id=\"f_fn\" name=\"first_name\" required autocomplete=\"given-name\"></div>\n      <div class=\"fld\"><label for=\"f_ln\">Last name</label><input id=\"f_ln\" name=\"last_name\" required autocomplete=\"family-name\"></div>\n      <div class=\"fld\"><label for=\"f_em\">Email</label><input id=\"f_em\" name=\"email\" type=\"email\" required autocomplete=\"email\"></div>\n      <div class=\"fld\"><label for=\"f_ph\">Phone</label><input id=\"f_ph\" name=\"phone\" type=\"tel\" required autocomplete=\"tel\" pattern=\"\\+?[0-9 ]{7,20}\"></div>\n      <div class=\"fld\"><label for=\"f_db\">Date of birth</label><input id=\"f_db\" name=\"birth_date\" type=\"date\" required autocomplete=\"bday\"></div>\n      <div class=\"fld\"><label for=\"f_ad\">Current address</label><input id=\"f_ad\" name=\"current_address\" required autocomplete=\"street-address\"></div>\n     </div>\n    </section>\n\n    <section class=\"ap-s\" data-s=\"1\">\n     <h3>Your move</h3><p class=\"ap-sub\">Both deposits and both landlords. We contact your landlords only with your permission, in step 5.</p>\n     <div class=\"ap-g2\">\n      <div class=\"fld\"><label for=\"f_od\">Old deposit (\u20ac)</label><input id=\"f_od\" name=\"old_deposit\" type=\"number\" min=\"300\" max=\"10000\" step=\"50\" required></div>\n      <div class=\"fld\"><label for=\"f_nd\">New deposit (\u20ac)</label><input id=\"f_nd\" name=\"new_deposit\" type=\"number\" min=\"300\" max=\"10000\" step=\"50\" required></div>\n      <div class=\"fld\"><label for=\"f_mo\">Move-out date, old flat</label><input id=\"f_mo\" name=\"move_out\" type=\"date\" required></div>\n      <div class=\"fld\"><label for=\"f_mi\">Move-in date, new flat</label><input id=\"f_mi\" name=\"move_in\" type=\"date\" required></div>\n     </div>\n     <h4>Old landlord</h4>\n     <div class=\"ap-g2\">\n      <div class=\"fld\"><label for=\"f_oln\">Name or company</label><input id=\"f_oln\" name=\"old_landlord\" required></div>\n      <div class=\"fld\"><label for=\"f_ole\">Email</label><input id=\"f_ole\" name=\"old_landlord_email\" type=\"email\" required></div>\n     </div>\n     <h4>New landlord</h4>\n     <div class=\"ap-g2\">\n      <div class=\"fld\"><label for=\"f_nln\">Name or company</label><input id=\"f_nln\" name=\"new_landlord\" required></div>\n      <div class=\"fld\"><label for=\"f_nle\">Email</label><input id=\"f_nle\" name=\"new_landlord_email\" type=\"email\" required></div>\n      <div class=\"fld full\"><label for=\"f_na\">Address of your new flat</label><input id=\"f_na\" name=\"new_address\" required></div>\n     </div>\n    </section>\n\n    <section class=\"ap-s\" data-s=\"2\">\n     <h3>Identity and bank</h3><p class=\"ap-sub\">Both are required by law before a bank can lend. Bridge only gets read access to your account.</p>\n     <div class=\"ap-card\" id=\"c_id\"><svg viewBox=\"0 0 24 24\"><rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"2\"/><circle cx=\"9\" cy=\"11\" r=\"2.2\"/><path d=\"M5.8 16c.6-1.6 1.8-2.4 3.2-2.4s2.6.8 3.2 2.4\"/><path d=\"M15 10h3M15 13.5h3\"/></svg>\n      <b>Verify your identity</b><p>With your German eID or a short video call through a certified provider.</p>\n      <div class=\"act\"><span class=\"st\">Not started</span><button type=\"button\" class=\"bt2 pri\" data-sim=\"id\">Verify with eID</button></div></div>\n     <div class=\"ap-card\" id=\"c_bank\"><svg viewBox=\"0 0 24 24\"><path d=\"M3 9.5 12 4l9 5.5\"/><path d=\"M5 10v8M9.5 10v8M14.5 10v8M19 10v8\"/><path d=\"M3 20h18\"/></svg>\n      <b>Connect your bank, read-only</b><p>Confirms your rent payments and the old deposit transfer. We can never move money.</p>\n      <div class=\"act\"><span class=\"st\">Not connected</span><button type=\"button\" class=\"bt2 pri\" data-sim=\"bank\">Connect bank</button></div></div>\n     <input type=\"hidden\" name=\"identity\" id=\"h_id\"><input type=\"hidden\" name=\"bank\" id=\"h_bank\">\n    </section>\n\n    <section class=\"ap-s\" data-s=\"3\">\n     <h3>Documents</h3><p class=\"ap-sub\">PDF or photo. Each file is checked by AI against what you entered. Files are not stored.</p>\n     <div id=\"files\">\n      <div class=\"file\" data-f=\"old_lease\"><div><b>Old lease</b><small>Shows your old deposit and landlord</small></div><label class=\"bt2\">Choose file<input type=\"file\" accept=\".pdf,image/*\" data-req=\"1\"></label></div>\n      <div class=\"file\" data-f=\"new_lease\"><div><b>New lease</b><small>Shows the new deposit and move-in date</small></div><label class=\"bt2\">Choose file<input type=\"file\" accept=\".pdf,image/*\" data-req=\"1\"></label></div>\n      <div class=\"file\" data-f=\"deposit_proof\"><div><b>Proof of your old deposit</b><small>Bank transfer or deposit-account statement</small></div><label class=\"bt2\">Choose file<input type=\"file\" accept=\".pdf,image/*\" data-req=\"1\"></label></div>\n      <div class=\"file\" data-f=\"notice\"><div><b>Notice of termination</b><small>Needed before the guarantee is issued</small></div><label class=\"bt2\">Choose file<input type=\"file\" accept=\".pdf,image/*\" data-req=\"1\"></label></div>\n      <div class=\"file\" data-f=\"photos\"><div><b>Photos of your old flat</b><small>Optional now, needed before handover</small></div><label class=\"bt2\">Add photos<input type=\"file\" accept=\"image/*\" multiple></label></div>\n     </div>\n     <input type=\"hidden\" name=\"documents\" id=\"h_docs\">\n    </section>\n\n    <section class=\"ap-s\" data-s=\"4\">\n     <h3>Landlord agreements</h3><p class=\"ap-sub\">Two signatures make Bridge work. Each landlord gets an email with a short agreement to sign online. This screen updates when they sign.</p>\n     <div class=\"ap-card\" id=\"c_old\"><svg viewBox=\"0 0 24 24\"><path d=\"M3 11 12 4l9 7\"/><path d=\"M5 10v10h14V10\"/><path d=\"M10 20v-5h4v5\"/></svg>\n      <b>Old landlord pays the refund to our partner bank</b><p>Your old landlord agrees to pay your deposit refund straight to the partner bank, not to you. This repays the loan.</p>\n      <div class=\"act\"><span class=\"st\">Not sent</span><button type=\"button\" class=\"bt2 pri\" data-send=\"old\">Send agreement</button></div></div>\n     <div class=\"ap-card\" id=\"c_new\"><svg viewBox=\"0 0 24 24\"><path d=\"M12 3 5 6v5.5c0 4.3 3 7.7 7 9.5 4-1.8 7-5.2 7-9.5V6l-7-3Z\"/><path d=\"m9 12 2.2 2.2L15.5 10\"/></svg>\n      <b>New landlord accepts the deposit</b><p id=\"newDesc\">Your new landlord agrees to accept a Bridge guarantee instead of cash for the covered part.</p>\n      <div class=\"act\"><span class=\"st\">Not sent</span><button type=\"button\" class=\"bt2 pri\" data-send=\"new\">Send agreement</button></div>\n      <div class=\"more\"><label class=\"chk\" style=\"margin:0\"><input type=\"checkbox\" id=\"f_cash\" name=\"new_landlord_wants_cash\" value=\"yes\">My new landlord wants cash instead of a guarantee</label></div></div>\n     <input type=\"hidden\" name=\"old_landlord_agreement\" id=\"h_old\"><input type=\"hidden\" name=\"new_landlord_agreement\" id=\"h_new\">\n    </section>\n\n    <section class=\"ap-s\" data-s=\"5\">\n     <h3>Your offer</h3><p class=\"ap-sub\">Fixed for 7 days. You can still cancel within 14 days after signing.</p>\n     <p class=\"small\" style=\"margin:0;color:var(--muted);font-size:13px\" id=\"oLbl\">Bridge guarantees to your new landlord</p>\n     <div class=\"ap-big\" id=\"oG\">\u20ac0</div>\n     <div class=\"sum\">\n      <div><span>New deposit</span><b id=\"oN\"></b></div>\n      <div><span id=\"oGl\">Covered by Bridge</span><b id=\"oG2\"></b></div>\n      <div><span>You pay in cash</span><b id=\"oT\"></b></div>\n      <div><span id=\"oIl\">Bank interest</span><b id=\"oI\"></b></div>\n      <div><span>Fee to Bridge</span><b id=\"oF\"></b></div>\n      <div class=\"tot\"><span>Total cost to you</span><b id=\"oC\"></b></div>\n      <div><span>Repaid from</span><b>Your old deposit refund</b></div>\n     </div>\n     <details class=\"terms\"><summary>Pre-contractual information and loan terms</summary><ul>\n      <li>Lender: licensed partner bank. Credit broker: Bridge, registered under \u00a7 34k GewO.</li>\n      <li>Loan amount equals the guaranteed amount. Term ends when your old landlord pays the refund, at the latest after 12 months.</li>\n      <li>If your old landlord deducts more than the 7% buffer, you repay the difference within 30 days, interest-free.</li>\n      <li>14-day right of withdrawal under the EU Consumer Credit Directive.</li></ul></details>\n     <label class=\"chk\"><input type=\"checkbox\" required name=\"consent_terms\" value=\"yes\">I have read the pre-contractual information and the loan terms.</label>\n     <label class=\"chk\"><input type=\"checkbox\" required name=\"consent_assignment\" value=\"yes\">I agree that my old deposit refund is paid to the partner bank to repay the loan.</label>\n     <div class=\"fld\" style=\"margin-top:14px;max-width:360px\"><label for=\"f_sig\">Sign by typing your full name</label><input id=\"f_sig\" name=\"signature\" class=\"sig\" required autocomplete=\"off\"></div>\n     <input type=\"hidden\" name=\"guarantee\" id=\"h_g\"><input type=\"hidden\" name=\"cash_topup\" id=\"h_t\"><input type=\"hidden\" name=\"interest\" id=\"h_i\"><input type=\"hidden\" name=\"bridge_fee\" id=\"h_f\"><input type=\"hidden\" name=\"case_id\" id=\"h_case\">\n    </section>\n\n    <section class=\"ap-s\" data-s=\"6\">\n     <span class=\"caseid\" id=\"caseId\"></span>\n     <h3>Your case</h3><p class=\"ap-sub\" id=\"caseSub\">Signed. Your guarantee goes to your new landlord within 24 hours.</p>\n     <ul class=\"track2\" id=\"caseList\"></ul>\n     <p style=\"font-size:13px;color:var(--muted);margin-top:16px\" id=\"caseSave\"></p>\n    </section>\n   </form>\n   <div class=\"ap-foot\"><button type=\"button\" class=\"ap-back\" id=\"apBack\">Back</button><span class=\"ap-err\" id=\"apErr\" role=\"alert\"></span><span class=\"ap-saved\" id=\"apSaved\" aria-live=\"polite\"></span><button type=\"button\" class=\"btn\" id=\"apNext\">Continue</button></div>\n  </div>\n </div>\n</div>\n\n\n<div class=\"ap\" id=\"au\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"auH\" hidden>\n <div class=\"au-box\">\n  <button type=\"button\" class=\"ap-x au-x\" id=\"auX\" aria-label=\"Close\"><svg width=\"14\" height=\"14\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\"><path d=\"M6 6l12 12M18 6 6 18\"/></svg></button>\n  <h3 id=\"auH\">Create your account</h3>\n  <p class=\"au-why\" id=\"auWhy\">Your application and documents are saved to it, so you can come back any time.</p>\n  <div class=\"au-tabs\" role=\"tablist\" id=\"auTabs\">\n   <button type=\"button\" role=\"tab\" data-m=\"signup\" aria-selected=\"true\">Create account</button>\n   <button type=\"button\" role=\"tab\" data-m=\"login\" aria-selected=\"false\">Log in</button>\n  </div>\n  <form id=\"auForm\" novalidate>\n   <div class=\"ap-g2 au-only-signup\">\n    <div class=\"fld\"><label for=\"u_fn\">First name</label><input id=\"u_fn\" autocomplete=\"given-name\"></div>\n    <div class=\"fld\"><label for=\"u_ln\">Last name</label><input id=\"u_ln\" autocomplete=\"family-name\"></div>\n   </div>\n   <div class=\"fld au-mail\"><label for=\"u_em\">Email</label><input id=\"u_em\" type=\"email\" autocomplete=\"email\"></div>\n   <div class=\"fld au-pw\"><label for=\"u_pw\" id=\"u_pwL\">Password</label><input id=\"u_pw\" type=\"password\" autocomplete=\"new-password\" minlength=\"8\"><small class=\"au-hint au-only-signup\">At least 8 characters.</small></div>\n   <label class=\"chk au-only-signup\"><input type=\"checkbox\" id=\"u_ok\">I accept the <a href=\"terms.html\" target=\"_blank\" rel=\"noopener\">terms of use</a> and the <a href=\"privacy.html\" target=\"_blank\" rel=\"noopener\">privacy policy</a>.</label>\n   <div class=\"au-act\"><button class=\"btn\" id=\"auGo\" type=\"submit\">Create account</button><a href=\"#\" id=\"auForgot\" class=\"au-link au-only-login\">Forgot password?</a></div>\n   <p class=\"ap-err au-err\" id=\"auErr\" role=\"alert\"></p>\n  </form>\n  <div class=\"au-msg\" id=\"auMsg\" hidden></div>\n  <p class=\"au-demo\" id=\"auDemo\" hidden>Accounts work on the live site once Supabase is connected. <button type=\"button\" class=\"au-link\" id=\"auSkip\">Continue in preview mode</button></p>\n </div>\n</div>";while(d.firstElementChild)document.body.appendChild(d.firstElementChild);})();

/* ===== Pricing: the one place to change fees =====
   apr        partner bank's annual interest rate (placeholder until the bank confirms)
   months     expected time until the old landlord refunds the deposit
   bridgeFee  fee charged to the tenant by Bridge (0 today; the bank pays Bridge per move)
   buffer     share of the old deposit Bridge guarantees, the rest covers deductions */
var PRICING={apr:0.069,months:4,bridgeFee:0,buffer:0.93};
window.BRIDGE_PRICING=PRICING;
(function(){
  var $=function(id){return document.getElementById(id);};
  var eur=function(x){return '€'+(Math.round(x*100)/100).toLocaleString('en-US',{minimumFractionDigits:x%1?2:0,maximumFractionDigits:2});};
  function quote(ov,nv,cash){
    var g=Math.min(Math.round(ov*PRICING.buffer/50)*50,nv);
    var i=g*PRICING.apr*PRICING.months/12, f=PRICING.bridgeFee;
    return {g:g,t:Math.max(nv-g,0),i:i,f:f,c:i+f,cash:cash};
  }
  window.bridgeQuote=quote;
  function store(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v));}catch(e){return null;}}
  function post(data){
    return fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(data).toString()})
      .then(function(r){if(!r.ok)throw 0;return true;});
  }
  window.bridgePost=post;
  /* database: every Continue saves the application so far; nothing breaks if the database isn't set up */
  function saveDB(type,data,submit){
    return authFetch('/api/save',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({type:type,data:data,submit:!!submit})})
      .then(function(r){return r.ok;}).catch(function(){return false;});
  }
  window.bridgeSave=saveDB;

  /* ---------- calculator fee lines ---------- */
  function calcFees(){
    if(!$('old'))return;
    var q=quote(Math.max(+$('old').value||0,0),Math.max(+$('new').value||0,0));
    document.querySelectorAll('.intEur').forEach(function(e){e.textContent=eur(q.i);});
    document.querySelectorAll('.feeEur').forEach(function(e){e.textContent=eur(q.f);});
    document.querySelectorAll('.costEur').forEach(function(e){e.textContent=eur(q.c);});
  }
  if($('old')){$('old').addEventListener('input',calcFees);$('new').addEventListener('input',calcFees);calcFees();}
  document.querySelectorAll('.aprTxt').forEach(function(e){e.textContent=(PRICING.apr*100).toFixed(1)+'%';});
  document.querySelectorAll('.monTxt').forEach(function(e){e.textContent=PRICING.months;});

  /* ---------- application ---------- */
  var ap=$('ap'),form=$('apForm'),secs=[].slice.call(form.querySelectorAll('.ap-s')),lis=[].slice.call($('apSteps').children),cur=0,last=null;
  var st={id:false,bank:false,old:'',new:''};
  var LAST=secs.length-1;
  function open(at){
    last=document.activeElement;ap.hidden=false;document.body.classList.add('lock');
    if(!$('f_od').value&&$('old'))$('f_od').value=$('old').value;
    if(!$('f_nd').value&&$('new'))$('f_nd').value=$('new').value;
    if(!CASE)CASE=newCase();
    go(at||0);
  }
  function close(){ap.hidden=true;document.body.classList.remove('lock');if(last)last.focus();}
  function go(i){
    cur=i;secs.forEach(function(s,k){s.classList.toggle('on',k===i);});
    lis.forEach(function(l,k){l.className=k<i?'done':(k===i?'now':'');});
    $('apBar').style.width=(i/LAST*100)+'%';
    $('apBack').hidden=(i===0||i===LAST);
    $('apNext').textContent=i===5?'Sign and submit':(i===LAST?'Close':'Continue');
    $('apErr').textContent='';form.scrollTop=0;
    if(i===4)syncNew();
    if(i===5)fillOffer();
    var f=secs[i].querySelector('input:not([type=hidden]),button');if(f&&i!==LAST)setTimeout(function(){f.focus({preventScroll:true});form.scrollTop=0;},50);
  }
  function err(m){$('apErr').textContent=m;return false;}
  function check(i){
    var bad=null;
    secs[i].querySelectorAll('input[required]').forEach(function(inp){
      var ok=inp.type==='checkbox'?inp.checked:inp.checkValidity();
      inp.classList.toggle('bad',!ok);if(!ok&&!bad)bad=inp;
    });
    if(bad){bad.focus();return err(bad.type==='checkbox'?'Please confirm both statements to sign.':'Please check the highlighted field.');}
    if(i===0){var d=new Date($('f_db').value),a=new Date();a.setFullYear(a.getFullYear()-18);if(d>a){$('f_db').classList.add('bad');return err('You need to be 18 or older to apply.');}}
    if(i===1){
      if(+$('f_nd').value<=0)return err('Enter the new deposit.');
      if($('f_mi').value&&$('f_mo').value&&new Date($('f_mo').value)<new Date(Date.now()-864e5*365))return err('Your move-out date looks too far in the past.');
      if($('f_ole').value.toLowerCase()===$('f_nle').value.toLowerCase())return err('Old and new landlord need different email addresses.');
    }
    if(i===2&&!(st.id&&st.bank))return err(!st.id?'Verify your identity to continue.':'Connect your bank to continue.');
    if(i===3){var miss=[].filter.call(document.querySelectorAll('#files .file'),function(r){return r.querySelector('[data-req]')&&!r.classList.contains('ok')&&!r.classList.contains('review');});
      if(document.querySelector('#files .file.busy'))return err('Wait a moment, the AI is still checking a file.');
      if(miss.length)return err('Still missing: '+miss.map(function(r){return r.querySelector('b').textContent.toLowerCase();}).join(', ')+'.');}
    if(i===4){if(st.old!=='ok')return err('Your old landlord still needs to sign the refund agreement.');if(st.new!=='ok')return err('Your new landlord still needs to accept.');}
    if(i===5){var full=($('f_fn').value+' '+$('f_ln').value).trim().toLowerCase().replace(/\s+/g,' ');
      if($('f_sig').value.trim().toLowerCase().replace(/\s+/g,' ')!==full){$('f_sig').classList.add('bad');return err('Type your name exactly as in step 1: '+$('f_fn').value+' '+$('f_ln').value+'.');}}
    return true;
  }
  function appData(step){var d={case_id:CASE,last_step:step};
    new FormData(form).forEach(function(v,k){if(typeof v==='string'&&k!=='form-name'&&k!=='bot-field')d[k]=v;});
    ['consent_terms','consent_assignment','new_landlord_wants_cash'].forEach(function(k){if(!d[k])d[k]='no';});
    d.case_id=CASE;d.last_step=step;d.identity_status=d.identity;d.bank_status=d.bank;return d;}
  function savedNote(ok){var n=$('apSaved');if(!n)return;n.textContent=ok?'Saved':'';n.classList.toggle('on',!!ok);clearTimeout(n._t);n._t=setTimeout(function(){n.classList.remove('on');},2200);}
  $('apNext').addEventListener('click',function(){
    if(cur===LAST)return close();
    if(!check(cur))return;
    if(cur===5)return submit();
    saveDB('application',appData(cur+1)).then(savedNote);
    go(cur+1);
  });
  $('apBack').addEventListener('click',function(){if(cur>0)go(cur-1);});
  $('apX').addEventListener('click',close);
  ap.addEventListener('keydown',function(e){if(e.key==='Escape')close();});
  ap.addEventListener('click',function(e){if(e.target===ap)close();});
  form.addEventListener('input',function(e){e.target.classList.remove('bad');$('apErr').textContent='';});

  /* simulated checks */
  function card(id,state,label,btn){var c=$(id),s=c.querySelector('.st');s.className='st '+(state||'');s.textContent=label;c.classList.toggle('ok',state==='ok');
    var a=c.querySelector('.act'),old=a.querySelector('.ghost');if(old)old.remove();
    var b=a.querySelector('.pri');if(b){b.style.display=btn===false?'none':'';if(typeof btn==='string')b.textContent=btn;}return a;}
  document.querySelectorAll('[data-sim]').forEach(function(b){b.addEventListener('click',function(){
    var k=b.dataset.sim,id=k==='id'?'c_id':'c_bank';b.disabled=true;
    var s=$(id).querySelector('.st');s.className='st';s.innerHTML='<span class="spin"></span> '+(k==='id'?'Checking ID…':'Connecting…');
    setTimeout(function(){st[k]=true;b.disabled=false;
      if(k==='id'){card(id,'ok','Verified',false);$('h_id').value='verified (simulated eID)';}
      else{card(id,'ok','Connected, rent payments found',false);$('h_bank').value='connected read-only (simulated)';}
      $('apErr').textContent='';},1400);
  });});
  /* files: every upload is checked by AI against the application (falls back to a plain accept offline) */
  var API_OK=null;
  function newCase(){var a='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',s='';for(var k=0;k<6;k++)s+=a[Math.floor(Math.random()*a.length)];return 'BR-'+s;}
  var CASE=null;
  function toPayload(file){return new Promise(function(res,rej){
    if(file.type==='application/pdf'){if(file.size>4*1024*1024)return rej(new Error('PDF is over 4 MB, too large for the AI check.'));
      var fr=new FileReader();fr.onload=function(){res({media_type:'application/pdf',data:String(fr.result).split(',')[1]});};fr.onerror=rej;fr.readAsDataURL(file);return;}
    if(!/^image\//.test(file.type))return rej(new Error('Use a PDF or a photo.'));
    var img=new Image(),u=URL.createObjectURL(file);
    img.onload=function(){var m=1600,w=img.naturalWidth,h=img.naturalHeight,s=Math.min(1,m/Math.max(w,h)),c=document.createElement('canvas');
      c.width=Math.round(w*s);c.height=Math.round(h*s);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);
      res({media_type:'image/jpeg',data:c.toDataURL('image/jpeg',.85).split(',')[1]});};
    img.onerror=function(){rej(new Error('This image could not be opened.'));};img.src=u;});}
  function expectData(){return{name:($('f_fn').value+' '+$('f_ln').value).trim(),old_deposit:$('f_od').value,new_deposit:$('f_nd').value,
    old_landlord:$('f_oln').value,new_landlord:$('f_nln').value,move_out:$('f_mo').value,move_in:$('f_mi').value};}
  function aiCheck(kind,file){
    return toPayload(file).then(function(p){
      return authFetch('/api/check-doc',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({kind:kind,case:CASE,media_type:p.media_type,data:p.data,expect:expectData()})});
    }).then(function(r){
      if(r.status===401)throw new Error('Your login expired. Log in again to continue.');
      if(r.status===404||r.status===503||r.status===405){API_OK=false;throw {offline:true};}
      return r.json().then(function(j){if(!r.ok)throw new Error(j.error||'AI check failed');API_OK=true;return j;});
    },function(e){if(e&&e.message&&!/fetch|Failed|NetworkError|URL scheme/i.test(e.message))throw e;throw {offline:true};});
  }
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(m){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m];});}
  function aiBox(row,html){var b=row.querySelector('.ai');if(!b){b=document.createElement('div');b.className='ai';row.appendChild(b);}b.innerHTML=html;if(!html)b.remove();}
  function checksHtml(res,title){
    var lis=(res.checks||[]).map(function(c){return '<li class="'+(c.ok===false?'x':'v')+'"><b>'+esc(c.label)+'</b> '+esc(c.detail)+'</li>';}).join('');
    return (title?'<p class="ait">'+title+'</p>':'')+'<p>'+esc(res.summary)+'</p>'+(lis?'<ul>'+lis+'</ul>':'');
  }
  function setRow(row,state,msg){row.classList.remove('ok','review','wrong','busy');if(state)row.classList.add(state);var sm=row.querySelector('small');sm.innerHTML=msg;
    $('h_docs').value=[].map.call(document.querySelectorAll('#files .file.ok,#files .file.review'),function(r){return r.dataset.f+'('+(r.classList.contains('ok')?'AI ok':'review')+')';}).join(', ');}
  document.querySelectorAll('#files input[type=file]').forEach(function(inp){inp.addEventListener('change',function(){
    var row=inp.closest('.file'),sm=row.querySelector('small'),files=[].slice.call(inp.files),kind=row.dataset.f;
    if(!sm.dataset.o)sm.dataset.o=sm.textContent;
    inp.parentNode.firstChild.textContent=files.length?'Replace':(inp.multiple?'Add photos':'Choose file');
    aiBox(row,'');$('apErr').textContent='';
    if(!files.length)return setRow(row,'',esc(sm.dataset.o));
    if(files.some(function(f){return f.size>10*1024*1024;}))return setRow(row,'wrong','That file is over 10 MB. Choose a smaller one.');
    var label=files.length>1?files.length+' photos':files[0].name;
    var batch=kind==='photos'?files.slice(0,4):[files[0]];
    setRow(row,'busy','<span class="spin"></span> Checking '+esc(label)+' with AI…');
    var results=[],i=0;
    (function next(){
      if(i>=batch.length)return finish();
      aiCheck(kind,batch[i]).then(function(r){results.push(r);i++;next();}).catch(function(e){
        if(e&&e.offline){setRow(row,'ok','✓ '+esc(label)+'. AI check runs on the live site.');return;}
        setRow(row,'wrong',esc(e.message||'AI check failed. Try again.'));});
    })();
    function finish(){
      if(kind==='photos'){
        var html='<ul>'+results.map(function(r,k){var bad=r.status==='wrong'||r.condition==='damage';
          return '<li class="'+(bad?'x':'v')+'"><b>'+esc(r.room||('Photo '+(k+1)))+'</b> '+esc(r.status==='wrong'?'not a photo of a room':(r.condition||'')+(r.summary?'. '+r.summary:''))+'</li>';}).join('')+'</ul>'
          +(files.length>batch.length?'<p>First '+batch.length+' of '+files.length+' photos checked in this prototype.</p>':'');
        var dmg=results.some(function(r){return r.condition==='damage';});
        setRow(row,'ok','✓ '+esc(label)+(dmg?'. AI noted visible damage, saved to your record.':'. AI checked, saved with timestamp.'));
        aiBox(row,html);return;
      }
      var r=results[0];
      if(r.status==='wrong'){setRow(row,'wrong','This looks like '+esc(r.document_type||'a different document')+'. Upload the right file.');aiBox(row,checksHtml(r));return;}
      if(r.status==='review'){setRow(row,'review','⚠ '+esc(label)+'. AI found something to check. A person will review it.');aiBox(row,checksHtml(r));return;}
      setRow(row,'ok','✓ '+esc(label)+'. Checked by AI.');aiBox(row,checksHtml(r));
    }
  });});
  /* landlord agreements */
  function syncNew(){var cash=$('f_cash').checked;
    $('newDesc').textContent=cash?'Your new landlord wants cash. The partner bank pays the covered part to them directly, never to you.':'Your new landlord agrees to accept a Bridge guarantee instead of cash for the covered part.';
    $('c_new').querySelector('b').textContent=cash?'New landlord accepts payment from the partner bank':'New landlord accepts the Bridge guarantee';}
  $('f_cash').addEventListener('change',function(){syncNew();if(st.new){st.new='';$('h_new').value='';card('c_new','','Not sent','Send agreement');}});
  var polls={};
  function poll(k,id){clearInterval(polls[k]);polls[k]=setInterval(function(){
    authFetch('/api/agreement?c='+CASE+'&r='+k).then(function(r){return r.json();}).then(function(j){
      if(j.status==='signed'){clearInterval(polls[k]);st[k]='ok';$('h_'+k).value='signed by landlord via email link';
        card(id,'ok',k==='old'?'Signed, refund goes to the bank':'Accepted',false);$('apErr').textContent='';}
    }).catch(function(){});},4000);}
  function simulate(k,id,mail){
    st[k]='sent';$('h_'+k).value='sent to '+mail+' (simulated)';
    var a=card(id,'wait','Sent to '+mail,'Send again');
    var g=document.createElement('button');g.type='button';g.className='bt2 ghost';g.textContent='Simulate: landlord signs';
    g.addEventListener('click',function(){st[k]='ok';$('h_'+k).value='signed by landlord (simulated)';card(id,'ok',k==='old'?'Signed, refund goes to the bank':'Accepted',false);$('apErr').textContent='';});
    a.appendChild(g);
  }
  document.querySelectorAll('[data-send]').forEach(function(b){b.addEventListener('click',function(){
    var k=b.dataset.send,id=k==='old'?'c_old':'c_new',mail=$(k==='old'?'f_ole':'f_nle').value;
    var q=quote(+$('f_od').value,+$('f_nd').value,$('f_cash').checked);
    b.disabled=true;var s=$(id).querySelector('.st');s.className='st';s.innerHTML='<span class="spin"></span> Sending email…';
    authFetch('/api/send-agreement',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({
      case:CASE,role:k,to:mail,landlord:$(k==='old'?'f_oln':'f_nln').value,tenant:($('f_fn').value+' '+$('f_ln').value).trim(),
      amount:q.g,cash:$('f_cash').checked,new_address:$('f_na').value,old_deposit:+$('f_od').value})})
    .then(function(r){
      if(r.status===404||r.status===405)throw {offline:true};
      return r.json().then(function(j){if(!r.ok)throw new Error(j.error||'Email could not be sent');return j;});
    },function(){throw {offline:true};})
    .then(function(j){b.disabled=false;
      if(j.status==='signed'){st[k]='ok';card(id,'ok',k==='old'?'Signed, refund goes to the bank':'Accepted',false);return;}
      st[k]='sent';$('h_'+k).value='email sent to '+mail;
      card(id,'wait','Emailed, waiting for signature','Send again');$(id).querySelector('.st').title='Sent to '+mail;poll(k,id);})
    .catch(function(e){b.disabled=false;
      if(e&&e.offline)return simulate(k,id,mail);
      card(id,'','Not sent','Try again');err(e.message);});
  });});
  /* offer */
  var Q=null;
  function fillOffer(){
    Q=quote(+$('f_od').value,+$('f_nd').value,$('f_cash').checked);
    $('oLbl').textContent=Q.cash?'The partner bank pays your new landlord':'Bridge guarantees to your new landlord';
    $('oGl').textContent=Q.cash?'Paid by the partner bank':'Covered by Bridge';
    $('oG').textContent=eur(Q.g);$('oG2').textContent=eur(Q.g);$('oN').textContent=eur(+$('f_nd').value);$('oT').textContent=eur(Q.t);
    $('oIl').textContent='Bank interest, about '+PRICING.months+' months at '+(PRICING.apr*100).toFixed(1)+'% a year';
    $('oI').textContent=eur(Q.i);$('oF').textContent=eur(Q.f);$('oC').textContent=eur(Q.c);
    $('h_g').value=Q.g;$('h_t').value=Q.t;$('h_i').value=Q.i.toFixed(2);$('h_f').value=Q.f;
  }
  function addMonths(d,m){var x=new Date(d);x.setMonth(x.getMonth()+m);return x;}
  function fmt(d){return new Date(d).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});}
  function submit(){
    var id=CASE;$('h_case').value=id;
    var data={};new FormData(form).forEach(function(v,k){if(typeof v==='string')data[k]=v;});
    var c={id:id,name:$('f_fn').value,g:Q.g,cash:Q.cash,newL:$('f_nln').value,oldL:$('f_oln').value,moveOut:$('f_mo').value,moveIn:$('f_mi').value,at:Date.now()};
    store('bridgeCase',c);
    saveDB('application',appData(6),true);
    $('apNext').disabled=true;$('apNext').textContent='Submitting…';
    post(data).then(function(){$('caseSave').textContent='Submitted. A copy of your case is saved on this device.';})
      .catch(function(){$('caseSave').textContent='Saved on this device. Submissions are sent once the site runs on Netlify.';})
      .then(function(){$('apNext').disabled=false;renderCase(c);go(LAST);showMyCase();});
  }
  function renderCase(c){
    $('caseId').textContent='Case '+c.id;
    $('caseSub').textContent='Signed, '+c.name+'. '+(c.cash?'The partner bank pays ':'Your guarantee of '+eur(c.g)+' goes to ')+c.newL+(c.cash?' '+eur(c.g)+' ':' ')+'within 24 hours.';
    var rows=[
      ['d','Identity verified and bank connected',''],
      ['d','Documents uploaded',''],
      ['d',c.oldL+' agreed to pay the refund to the partner bank',''],
      ['d',c.newL+(c.cash?' accepted payment from the partner bank':' accepted the Bridge guarantee'),''],
      ['d','Contract signed',fmt(c.at)],
      ['n',c.cash?'Partner bank pays '+c.newL:'Guarantee sent to '+c.newL,'within 24 h'],
      ['w','Old flat handed over',c.moveOut?fmt(c.moveOut):''],
      ['w','Refund paid to the bank, loan closed',c.moveOut?'about '+fmt(addMonths(c.moveOut,PRICING.months)):'']
    ];
    $('caseList').innerHTML=rows.map(function(r){return '<li class="'+r[0]+'"><i></i><span>'+r[1].replace(/</g,'&lt;')+'</span><small>'+r[2]+'</small></li>';}).join('');
  }

  /* ===== accounts (Supabase Auth) ===== */
  var AUTH={sb:null,user:null,on:false,demo:false,pending:null,mode:'signup'};
  var local=location.protocol==='file:'||/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  function token(){return AUTH.sb?AUTH.sb.auth.getSession().then(function(r){return r.data.session?r.data.session.access_token:null;}):Promise.resolve(null);}
  function authFetch(url,opts){opts=opts||{};return token().then(function(t){var h=Object.assign({},opts.headers||{});if(t)h.Authorization='Bearer '+t;return fetch(url,Object.assign({},opts,{headers:h}));});}
  window.bridgeAuthFetch=authFetch;
  var au=$('au'),auLast=null;
  function initials(u){var m=(u.user_metadata||{});return ((m.first_name||u.email||'?')[0]+(m.last_name||'')[0]||'').toUpperCase();}
  function header(){
    var u=AUTH.user;
    $('loginLink').style.display=(AUTH.on||AUTH.demo)&&!u?'inline':'none';
    $('acct').hidden=!u;
    if(u){$('acctAv').textContent=initials(u);$('acctNm').textContent=(u.user_metadata&&u.user_metadata.first_name)||u.email;$('acct').title=u.email;}
    showMyCase();
  }
  function auMode(m,why){
    AUTH.mode=m;au.className='ap m-'+m;
    $('auH').textContent={signup:'Create your account',login:'Welcome back',forgot:'Reset your password',reset:'Choose a new password'}[m];
    if(why===undefined)why={signup:'Create an account to get your offer. Your application is saved to it, so you can come back any time.',login:'Log in to continue your application or follow your case.'}[m];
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
    setTimeout(function(){var f=au.querySelector('form:not([hidden]) .fld:not([style*="none"]) input');var v=[].filter.call(au.querySelectorAll('#auForm input'),function(i){return i.offsetParent;});if(v[0])v[0].focus();},50);}
  function auClose(){au.hidden=true;if(ap.hidden)document.body.classList.remove('lock');if(auLast)auLast.focus();}
  $('auX').addEventListener('click',auClose);
  au.addEventListener('click',function(e){if(e.target===au)auClose();});
  au.addEventListener('keydown',function(e){if(e.key==='Escape')auClose();});
  [].forEach.call($('auTabs').children,function(b){b.addEventListener('click',function(){auMode(b.dataset.m);});});
  $('auForgot').addEventListener('click',function(e){e.preventDefault();auMode('forgot');});
  $('auSkip').addEventListener('click',function(){var p=AUTH.pending;auClose();if(p)p();});
  function nice(m){m=String(m||'');
    if(/invalid login/i.test(m))return 'Email or password is wrong.';
    if(/already registered|already been registered/i.test(m))return 'There\'s already an account with this email. Log in instead.';
    if(/not confirmed/i.test(m))return 'Confirm your email first. Check your inbox for the link.';
    if(/password/i.test(m)&&/(6|8)/.test(m))return 'Use at least 8 characters for your password.';
    if(/rate limit|too many/i.test(m))return 'Too many attempts. Wait a minute and try again.';
    return m||'Something went wrong. Try again.';}
  function auErr(m,el){$('auErr').textContent=m;if(el){el.classList.add('bad');el.focus();}return false;}
  $('auForm').addEventListener('input',function(e){e.target.classList.remove('bad');$('auErr').textContent='';});
  $('auForm').addEventListener('submit',function(e){e.preventDefault();
    var m=AUTH.mode,em=$('u_em').value.trim(),pw=$('u_pw').value,go=$('auGo');
    if(m!=='reset'&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em))return auErr('Enter a valid email address.',$('u_em'));
    if(m==='signup'){if(!$('u_fn').value.trim())return auErr('Enter your first name.',$('u_fn'));if(!$('u_ln').value.trim())return auErr('Enter your last name.',$('u_ln'));}
    if(m!=='forgot'&&pw.length<8)return auErr('Use at least 8 characters for your password.',$('u_pw'));
    if(m==='signup'&&!$('u_ok').checked)return auErr('Accept the terms to create an account.',$('u_ok'));
    if(!AUTH.sb)return auErr('Accounts aren\'t connected on this site yet.');
    var label=go.textContent;go.disabled=true;go.textContent='Please wait…';
    var back=location.origin+location.pathname;
    var p=m==='signup'?AUTH.sb.auth.signUp({email:em,password:pw,options:{data:{first_name:$('u_fn').value.trim(),last_name:$('u_ln').value.trim()},emailRedirectTo:back}})
      :m==='login'?AUTH.sb.auth.signInWithPassword({email:em,password:pw})
      :m==='forgot'?AUTH.sb.auth.resetPasswordForEmail(em,{redirectTo:back})
      :AUTH.sb.auth.updateUser({password:pw});
    p.then(function(r){go.disabled=false;go.textContent=label;
      if(r.error)return auErr(nice(r.error.message));
      if(m==='forgot')return done('If there\'s an account for '+em+', a reset link is on its way.');
      if(m==='signup'&&!r.data.session)return done('Almost there. We sent a confirmation link to <b>'+esc(em)+'</b>. Click it, then log in here.');
      if(m==='reset')return done('Password saved. You\'re logged in.');
      var then=AUTH.pending;auClose();if(then)then();
    }).catch(function(x){go.disabled=false;go.textContent=label;auErr(nice(x&&x.message));});
    function done(html){$('auForm').hidden=true;var g=$('auMsg');g.innerHTML=html;g.hidden=false;
      if(m==='signup'||m==='forgot'){var b=document.createElement('button');b.type='button';b.className='au-link';b.style.marginTop='10px';b.style.display='block';b.textContent='Back to log in';b.addEventListener('click',function(){auMode('login');});g.appendChild(b);}}
  });
  $('loginLink').addEventListener('click',function(e){e.preventDefault();auOpen('login','Log in to continue your application or follow your case.');});
  $('logout').addEventListener('click',function(){
    var fin=function(){try{localStorage.removeItem('bridgeCase');}catch(x){}location.hash='';location.reload();};
    if(AUTH.sb)AUTH.sb.auth.signOut().then(fin,fin);else fin();});

  /* gate: "Get my offer" needs an account */
  function requireLogin(then){
    if(AUTH.user)return then();
    if(!AUTH.on&&!AUTH.demo)return auOpen('signup','Accounts aren\'t connected on this site yet.',null);
    auOpen('signup','Create an account to get your offer. Your application is saved to it, so you can come back any time.',then);
  }
  function prefillUser(){var u=AUTH.user;if(!u)return;var m=u.user_metadata||{};
    if(!$('f_fn').value&&m.first_name)$('f_fn').value=m.first_name;
    if(!$('f_ln').value&&m.last_name)$('f_ln').value=m.last_name;
    $('f_em').value=u.email;$('f_em').readOnly=true;$('f_em').title='The email of your account';}
  var FIELDS=['first_name','last_name','phone','birth_date','current_address','old_deposit','new_deposit','move_out','move_in','old_landlord','old_landlord_email','new_landlord','new_landlord_email','new_address'];
  function resume(row){
    CASE=row.case_id;
    FIELDS.forEach(function(k){var el=form.querySelector('[name="'+k+'"]');if(el&&row[k]!=null&&el.value==='')el.value=row[k];});
    if(row.new_landlord_wants_cash){$('f_cash').checked=true;syncNew();}
    if(row.identity_status){st.id=true;$('h_id').value=row.identity_status;card('c_id','ok','Verified',false);}
    if(row.bank_status){st.bank=true;$('h_bank').value=row.bank_status;card('c_bank','ok','Connected, rent payments found',false);}
    (row.documents||'').split(',').forEach(function(x){var k=x.trim().split('(')[0];if(!k)return;var r=document.querySelector('#files .file[data-f="'+k+'"]');
      if(r){r.classList.add(/review/.test(x)?'review':'ok');r.querySelector('small').textContent='✓ Uploaded and checked earlier';}});
    $('h_docs').value=row.documents||'';
    ['old','new'].forEach(function(k){var s=row[k+'_landlord_status'],id=k==='old'?'c_old':'c_new';
      if(s==='signed'){st[k]='ok';$('h_'+k).value='signed by landlord via email link';card(id,'ok',k==='old'?'Signed, refund goes to the bank':'Accepted',false);}
      else if(s==='sent'){st[k]='sent';card(id,'wait','Emailed, waiting for signature','Send again');poll(k,id);}});
  }
  function caseFromRow(row){return{id:row.case_id,name:row.first_name||'',g:row.guarantee||0,cash:!!row.new_landlord_wants_cash,newL:row.new_landlord||'your new landlord',oldL:row.old_landlord||'Your old landlord',moveOut:row.move_out,at:row.submitted_at||row.updated_at};}
  function startApplication(){
    prefillUser();
    if(!AUTH.user)return open(0);
    authFetch('/api/my-case').then(function(r){return r.ok?r.json():{};}).then(function(j){var row=j&&j.case;
      if(row&&row.status==='submitted'){renderCase(caseFromRow(row));$('caseSave').textContent='Saved to your account.';return open(LAST);}
      if(row){resume(row);prefillUser();return open(Math.min(Math.max(row.last_step||0,0),5));}
      open(0);
    }).catch(function(){open(0);});
  }
  function showMyCase(){var a=$('myCase');if(!a)return;a.style.display=(AUTH.user||(!AUTH.on&&store('bridgeCase')))?'inline':'none';}
  $('myCase').addEventListener('click',function(e){e.preventDefault();
    if(AUTH.user)return startApplication();
    var c=store('bridgeCase');if(!c)return;renderCase(c);$('caseSave').textContent='Saved on this device.';open(LAST);});
  document.querySelectorAll('[data-apply]').forEach(function(b){b.addEventListener('click',function(e){e.preventDefault();requireLogin(startApplication);});});

  /* boot */
  fetch('/api/config').then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(c){
    if(!c.auth||!window.supabase)throw 0;
    AUTH.on=true;AUTH.sb=window.supabase.createClient(c.url,c.key);
    AUTH.sb.auth.onAuthStateChange(function(ev,s){AUTH.user=s?s.user:null;header();
      if(ev==='PASSWORD_RECOVERY')auOpen('reset');});
    return AUTH.sb.auth.getSession().then(function(r){AUTH.user=r.data.session?r.data.session.user:null;header();});
  }).catch(function(){AUTH.demo=local;header();});

})();
