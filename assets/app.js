/* Bridge app: application, accounts, AI checks, landlord agreements. Loaded on every page. */
(function(){var d=document.createElement('div');d.innerHTML="<div class=\"ap\" id=\"ap\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"apH\" hidden>\n <div class=\"ap-box\">\n  <aside class=\"ap-rail\">\n   <div class=\"ap-brand\">bridge</div>\n   <ol class=\"ap-steps\" id=\"apSteps\"><li>About you</li><li>Your move</li><li>Identity and bank</li><li>Documents</li><li>Landlord agreements</li><li>Offer and signature</li><li>Your case</li></ol>\n   <p class=\"ap-demo\">Prototype. Your answers and documents are saved to your account. The bank connection runs in test mode. The ID check, document checks, landlord signatures and e-signature are simulated. Nothing here is a real loan offer.</p>\n  </aside>\n  <div class=\"ap-main\">\n   <div class=\"ap-top\"><div class=\"ap-bar\"><i id=\"apBar\"></i></div><button type=\"button\" class=\"ap-x\" id=\"apX\" aria-label=\"Close\">\n     <svg width=\"14\" height=\"14\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\"><path d=\"M6 6l12 12M18 6 6 18\"/></svg></button></div>\n   <form id=\"apForm\" name=\"application\" novalidate>\n    \n\n    <section class=\"ap-s\" data-s=\"0\">\n     <h3 id=\"apH\">About you</h3><p class=\"ap-sub\">We need this to check your identity and prepare your contract.</p>\n     <div class=\"ap-g2\">\n      <div class=\"fld\"><label for=\"f_fn\">First name</label><input id=\"f_fn\" name=\"first_name\" required autocomplete=\"given-name\"></div>\n      <div class=\"fld\"><label for=\"f_ln\">Last name</label><input id=\"f_ln\" name=\"last_name\" required autocomplete=\"family-name\"></div>\n      <div class=\"fld\"><label for=\"f_em\">Email</label><input id=\"f_em\" name=\"email\" type=\"email\" required autocomplete=\"email\"></div>\n      <div class=\"fld\"><label for=\"f_ph\">Phone</label><input id=\"f_ph\" name=\"phone\" type=\"tel\" required autocomplete=\"tel\" pattern=\"\\+?[0-9 ]{7,20}\"></div>\n      <div class=\"fld\"><label for=\"f_db\">Date of birth</label><input id=\"f_db\" name=\"birth_date\" type=\"date\" required autocomplete=\"bday\"></div>\n      <div class=\"fld\"><label for=\"f_ad\">Current address</label><input id=\"f_ad\" name=\"current_address\" required autocomplete=\"street-address\"></div>\n     </div>\n    </section>\n\n    <section class=\"ap-s\" data-s=\"1\">\n     <h3>Your move</h3><p class=\"ap-sub\">Both deposits and both landlords. We contact your landlords only with your permission, in step 5.</p>\n     <div class=\"ap-g2\">\n      <div class=\"fld\"><label for=\"f_od\">Old deposit (\u20ac)</label><input id=\"f_od\" name=\"old_deposit\" type=\"number\" min=\"300\" max=\"10000\" step=\"50\" required></div>\n      <div class=\"fld\"><label for=\"f_nd\">New deposit (\u20ac)</label><input id=\"f_nd\" name=\"new_deposit\" type=\"number\" min=\"300\" max=\"10000\" step=\"50\" required></div>\n      <div class=\"fld\"><label for=\"f_mo\">Move-out date, old flat</label><input id=\"f_mo\" name=\"move_out\" type=\"date\" required></div>\n      <div class=\"fld\"><label for=\"f_mi\">Move-in date, new flat</label><input id=\"f_mi\" name=\"move_in\" type=\"date\" required></div>\n      <div class=\"fld\"><label for=\"f_city\">City of your old flat</label><select id=\"f_city\" name=\"city\" required><option>Frankfurt</option><option>Munich</option></select></div>\n      <div class=\"fld\"><label for=\"f_yrs\">Years in your old flat</label><input id=\"f_yrs\" name=\"tenancy_years\" type=\"number\" min=\"0\" max=\"50\" step=\"0.5\" required></div>\n     </div>\n     <h4>Old landlord</h4>\n     <div class=\"ap-g2\">\n      <div class=\"fld\"><label for=\"f_oln\">Name or company</label><input id=\"f_oln\" name=\"old_landlord\" required></div>\n      <div class=\"fld\"><label for=\"f_ole\">Email</label><input id=\"f_ole\" name=\"old_landlord_email\" type=\"email\" required></div>\n     </div>\n     <h4>New landlord</h4>\n     <div class=\"ap-g2\">\n      <div class=\"fld\"><label for=\"f_nln\">Name or company</label><input id=\"f_nln\" name=\"new_landlord\" required></div>\n      <div class=\"fld\"><label for=\"f_nle\">Email</label><input id=\"f_nle\" name=\"new_landlord_email\" type=\"email\" required></div>\n      <div class=\"fld full\"><label for=\"f_na\">Address of your new flat</label><input id=\"f_na\" name=\"new_address\" required></div>\n     </div>\n    </section>\n\n    <section class=\"ap-s\" data-s=\"2\">\n     <h3>Identity and bank</h3><p class=\"ap-sub\">Both are required by law before a bank can lend. Bridge only gets read access to your account.</p>\n     <div class=\"ap-card\" id=\"c_id\"><svg viewBox=\"0 0 24 24\"><rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"2\"/><circle cx=\"9\" cy=\"11\" r=\"2.2\"/><path d=\"M5.8 16c.6-1.6 1.8-2.4 3.2-2.4s2.6.8 3.2 2.4\"/><path d=\"M15 10h3M15 13.5h3\"/></svg>\n      <b>Verify your identity</b><p>Photos of your ID card or passport and a selfie, checked automatically.</p>\n      <div class=\"act\"><span class=\"st\">Not started</span><button type=\"button\" class=\"bt2 pri\" data-sim=\"id\">Verify my identity</button></div></div>\n     <div class=\"ap-card\" id=\"c_bank\"><svg viewBox=\"0 0 24 24\"><path d=\"M3 9.5 12 4l9 5.5\"/><path d=\"M5 10v8M9.5 10v8M14.5 10v8M19 10v8\"/><path d=\"M3 20h18\"/></svg>\n      <b>Connect your bank, read-only</b><p>Confirms your rent payments and the old deposit transfer. We can never move money.</p>\n      <div class=\"act\"><span class=\"st\">Not connected</span><button type=\"button\" class=\"bt2 pri\" data-sim=\"bank\">Connect bank</button></div></div>\n     <input type=\"hidden\" name=\"identity\" id=\"h_id\"><input type=\"hidden\" name=\"bank\" id=\"h_bank\">\n    </section>\n\n    <section class=\"ap-s\" data-s=\"3\">\n     <h3>Documents</h3><p class=\"ap-sub\">PDF or photo, up to 10 MB each. Each file is checked automatically and stored privately with your application.</p>\n     <div id=\"files\">\n      <div class=\"file\" data-f=\"old_lease\"><div><b>Old lease</b><small>Shows your old deposit and landlord</small></div><label class=\"bt2\">Choose file<input type=\"file\" accept=\".pdf,image/*\" data-req=\"1\"></label></div>\n      <div class=\"file\" data-f=\"new_lease\"><div><b>New lease</b><small>Shows the new deposit and move-in date</small></div><label class=\"bt2\">Choose file<input type=\"file\" accept=\".pdf,image/*\" data-req=\"1\"></label></div>\n      <div class=\"file\" data-f=\"deposit_proof\"><div><b>Proof of your old deposit</b><small>Bank transfer or deposit-account statement</small></div><label class=\"bt2\">Choose file<input type=\"file\" accept=\".pdf,image/*\" data-req=\"1\"></label></div>\n      <div class=\"file\" data-f=\"notice\"><div><b>Notice of termination</b><small>Needed before the guarantee is issued</small></div><label class=\"bt2\">Choose file<input type=\"file\" accept=\".pdf,image/*\" data-req=\"1\"></label></div>\n      <div class=\"file\" data-f=\"photos\"><div><b>Photos of your old flat</b><small>Optional now, needed before handover</small></div><label class=\"bt2\">Add photos<input type=\"file\" accept=\"image/*\" multiple></label></div>\n     </div>\n     <input type=\"hidden\" name=\"documents\" id=\"h_docs\">\n    </section>\n\n    <section class=\"ap-s\" data-s=\"4\">\n     <h3>Landlord agreements</h3><p class=\"ap-sub\">Two signatures make Bridge work. In the live service each landlord signs a short agreement online. Here you can simulate both.</p>\n     <div class=\"ap-card\" id=\"c_old\"><svg viewBox=\"0 0 24 24\"><path d=\"M3 11 12 4l9 7\"/><path d=\"M5 10v10h14V10\"/><path d=\"M10 20v-5h4v5\"/></svg>\n      <b>Old landlord pays the refund to our partner bank</b><p>Your old landlord agrees to pay your deposit refund straight to the partner bank, not to you. This repays the loan.</p>\n      <div class=\"act\"><span class=\"st\">Not sent</span><button type=\"button\" class=\"bt2 pri\" data-send=\"old\">Send agreement</button></div></div>\n     <div class=\"ap-card\" id=\"c_new\"><svg viewBox=\"0 0 24 24\"><path d=\"M12 3 5 6v5.5c0 4.3 3 7.7 7 9.5 4-1.8 7-5.2 7-9.5V6l-7-3Z\"/><path d=\"m9 12 2.2 2.2L15.5 10\"/></svg>\n      <b>New landlord accepts the deposit</b><p id=\"newDesc\">Your new landlord agrees to accept a Bridge guarantee instead of cash for the covered part.</p>\n      <div class=\"act\"><span class=\"st\">Not sent</span><button type=\"button\" class=\"bt2 pri\" data-send=\"new\">Send agreement</button></div>\n      <div class=\"more\"><label class=\"chk\" style=\"margin:0\"><input type=\"checkbox\" id=\"f_cash\" name=\"new_landlord_wants_cash\" value=\"yes\"><span>My new landlord wants cash instead of a guarantee</span></label></div></div>\n     <input type=\"hidden\" name=\"old_landlord_agreement\" id=\"h_old\"><input type=\"hidden\" name=\"new_landlord_agreement\" id=\"h_new\">\n    </section>\n\n    <section class=\"ap-s\" data-s=\"5\">\n     <h3>Your offer</h3><p class=\"ap-sub\">Fixed for 7 days. You can still cancel within 14 days after signing.</p>\n     <p class=\"small\" style=\"margin:0;color:var(--muted);font-size:13px\" id=\"oLbl\">Bridge guarantees to your new landlord</p>\n     <div class=\"ap-big\" id=\"oG\">\u20ac0</div>\n     <div class=\"sum\">\n      <div><span>New deposit</span><b id=\"oN\"></b></div>\n      <div><span id=\"oGl\">Covered by Bridge</span><b id=\"oG2\"></b></div>\n      <div><span>You pay in cash</span><b id=\"oT\"></b></div>\n      <div><span id=\"oIl\">Bank interest</span><b id=\"oI\"></b></div>\n      <div><span>Expected wait for your old refund</span><b id=\"oM\"></b></div>\n      <div><span>Fee to Bridge, priced for your case</span><b id=\"oF\"></b></div>\n      <div class=\"tot\"><span>Total cost to you</span><b id=\"oC\"></b></div>\n      <div><span>Repaid from</span><b>Your old deposit refund</b></div>\n     </div>\n     <details class=\"terms\"><summary>Pre-contractual information and loan terms</summary><ul>\n      <li>Lender: licensed partner bank. Credit broker: Bridge, registered under \u00a7 34k GewO.</li>\n      <li>Loan amount equals the guaranteed amount. Term ends when your old landlord pays the refund, at the latest after 12 months.</li>\n      <li>If your old landlord deducts more than the 7% buffer, you repay the difference within 30 days, interest-free.</li>\n      <li>14-day right of withdrawal under the EU Consumer Credit Directive.</li></ul></details>\n     <label class=\"chk\"><input type=\"checkbox\" required name=\"consent_terms\" value=\"yes\"><span>I have read the pre-contractual information and the loan terms.</span></label>\n     <label class=\"chk\"><input type=\"checkbox\" required name=\"consent_assignment\" value=\"yes\"><span>I agree that my old deposit refund is paid to the partner bank to repay the loan.</span></label>\n     <div class=\"fld\" style=\"margin-top:14px;max-width:360px\"><label for=\"f_sig\">Sign by typing your full name</label><input id=\"f_sig\" name=\"signature\" class=\"sig\" required autocomplete=\"off\"></div>\n     <input type=\"hidden\" name=\"guarantee\" id=\"h_g\"><input type=\"hidden\" name=\"cash_topup\" id=\"h_t\"><input type=\"hidden\" name=\"interest\" id=\"h_i\"><input type=\"hidden\" name=\"bridge_fee\" id=\"h_f\"><input type=\"hidden\" name=\"case_id\" id=\"h_case\">\n    </section>\n\n    <section class=\"ap-s\" data-s=\"6\">\n     <span class=\"caseid\" id=\"caseId\"></span>\n     <h3>Your case</h3><p class=\"ap-sub\" id=\"caseSub\">Signed. Your guarantee goes to your new landlord within 24 hours.</p>\n     <ul class=\"track2\" id=\"caseList\"></ul>\n     <p style=\"font-size:13px;color:var(--muted);margin-top:16px\" id=\"caseSave\"></p>\n    </section>\n   </form>\n   <div class=\"ap-foot\"><button type=\"button\" class=\"ap-back\" id=\"apBack\">Back</button><span class=\"ap-err\" id=\"apErr\" role=\"alert\"></span><span class=\"ap-saved\" id=\"apSaved\" aria-live=\"polite\"></span><button type=\"button\" class=\"btn\" id=\"apNext\">Continue</button></div>\n  </div>\n </div>\n</div>\n\n\n<div class=\"ap\" id=\"au\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"auH\" hidden>\n <div class=\"au-box\">\n  <button type=\"button\" class=\"ap-x au-x\" id=\"auX\" aria-label=\"Close\"><svg width=\"14\" height=\"14\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\"><path d=\"M6 6l12 12M18 6 6 18\"/></svg></button>\n  <h3 id=\"auH\">Create your account</h3>\n  <p class=\"au-why\" id=\"auWhy\">Your application and documents are saved to it, so you can come back any time.</p>\n  <div class=\"au-tabs\" role=\"tablist\" id=\"auTabs\">\n   <button type=\"button\" role=\"tab\" data-m=\"signup\" aria-selected=\"true\">Create account</button>\n   <button type=\"button\" role=\"tab\" data-m=\"login\" aria-selected=\"false\">Log in</button>\n  </div>\n  <form id=\"auForm\" novalidate>\n   <div class=\"ap-g2 au-only-signup\">\n    <div class=\"fld\"><label for=\"u_fn\">First name</label><input id=\"u_fn\" autocomplete=\"given-name\"></div>\n    <div class=\"fld\"><label for=\"u_ln\">Last name</label><input id=\"u_ln\" autocomplete=\"family-name\"></div>\n   </div>\n   <div class=\"fld au-mail\"><label for=\"u_em\">Email</label><input id=\"u_em\" type=\"email\" autocomplete=\"email\"></div>\n   <div class=\"fld au-pw\"><label for=\"u_pw\" id=\"u_pwL\">Password</label><input id=\"u_pw\" type=\"password\" autocomplete=\"new-password\" minlength=\"8\"><small class=\"au-hint au-only-signup\">At least 8 characters.</small></div>\n   <label class=\"chk au-only-signup\"><input type=\"checkbox\" id=\"u_ok\"><span>I accept the <a href=\"terms.html\" target=\"_blank\" rel=\"noopener\">terms of use</a> and the <a href=\"privacy.html\" target=\"_blank\" rel=\"noopener\">privacy policy</a>.</span></label>\n   <div class=\"au-act\"><button class=\"btn\" id=\"auGo\" type=\"submit\">Create account</button><a href=\"#\" id=\"auForgot\" class=\"au-link au-only-login\">Forgot password?</a></div>\n   <p class=\"ap-err au-err\" id=\"auErr\" role=\"alert\"></p>\n  </form>\n  <div class=\"au-msg\" id=\"auMsg\" hidden></div>\n  <p class=\"au-demo\" id=\"auDemo\" hidden>Accounts work on the live site once Supabase is connected. <button type=\"button\" class=\"au-link\" id=\"auSkip\">Continue in preview mode</button></p>\n </div>\n</div>";while(d.firstElementChild)document.body.appendChild(d.firstElementChild);})();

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
  /* Prices come from the server (/api/quote); the pricing model is never sent to the browser.
     base(): what can be shown instantly (guarantee and cash top-up). price(): asks the server for the rest. */
  function base(ov,nv,cash){var g=Math.min(Math.round(ov*PRICING.buffer/50)*50,nv);return {g:g,t:Math.max(nv-g,0),cash:cash,i:null,f:null,c:null,months:null};}
  function price(ov,nv,cash,o){
    var q=base(ov,nv,cash);o=o||{};
    return fetch('/api/quote',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({oldDeposit:ov,newDeposit:nv,city:o.city,years:o.years,late:o.late||0})})
      .then(function(r){if(!r.ok)throw 0;return r.json();})
      .then(function(j){q.g=j.guarantee;q.t=j.topup;q.i=j.interest;q.f=j.fee;q.c=j.total;q.months=j.months;return q;})
      .catch(function(){return q;});
  }
  var quote=base;
  window.bridgeQuote=quote;
  function store(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v));}catch(e){return null;}}
  /* database: every Continue saves the application so far; nothing breaks if the database isn't set up */
  function saveDB(type,data,submit){
    return authFetch('/api/save',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({type:type,data:data,submit:!!submit})})
      .then(function(r){return r.ok;}).catch(function(){return false;});
  }
  window.bridgeSave=saveDB;

  /* ---------- calculator fee lines ---------- */
  var calcSeq=0,calcT=null;
  function setAll(cls,v){document.querySelectorAll('.'+cls).forEach(function(e){e.textContent=v;});}
  function calcFees(){
    if(!$('old'))return;
    clearTimeout(calcT);
    calcT=setTimeout(function(){
      var n=++calcSeq;document.querySelectorAll('.out dd.intEur,.out dd.feeEur,.out dd.costEur').forEach(function(e){e.classList.add('wait');});
      price(Math.max(+$('old').value||0,0),Math.max(+$('new').value||0,0),false,{city:$('calcCity')?$('calcCity').value:'',years:$('calcYrs')?parseFloat($('calcYrs').value):3})
      .then(function(q){if(n!==calcSeq)return;
        document.querySelectorAll('.out dd').forEach(function(e){e.classList.remove('wait');});
        if(q.f==null){setAll('monTxt','4');setAll('intEur','–');setAll('feeEur','–');setAll('costEur','–');return;}
        setAll('monTxt',q.months.toFixed(1));setAll('intEur',eur(q.i));setAll('feeEur',eur(q.f));setAll('costEur',eur(q.c));
      });
    },250);
  }
  if($('old')){['old','new','calcCity','calcYrs'].forEach(function(id){if($(id))$(id).addEventListener('input',calcFees);});calcFees();}
  document.querySelectorAll('.aprTxt').forEach(function(e){e.textContent=(PRICING.apr*100).toFixed(1)+'%';});

  /* ---------- application ---------- */
  var ap=$('ap'),form=$('apForm'),secs=[].slice.call(form.querySelectorAll('.ap-s')),lis=[].slice.call($('apSteps').children),cur=0,last=null;
  var st={id:false,bank:false,old:'',new:''};
  var LAST=secs.length-1;
  function open(at){
    last=document.activeElement;ap.hidden=false;document.body.classList.add('lock');
    if(!$('f_od').value&&$('old'))$('f_od').value=$('old').value;
    if(!$('f_nd').value&&$('new'))$('f_nd').value=$('new').value;
    if($('calcCity')&&!$('f_city').dataset.set)$('f_city').value=$('calcCity').value;
    if(!$('f_yrs').value&&$('calcYrs'))$('f_yrs').value=$('calcYrs').value;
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
      if(document.querySelector('#files .file.busy'))return err('Wait a moment, a file is still uploading.');
      if(miss.length)return err('Still missing: '+miss.map(function(r){return r.querySelector('b').textContent.toLowerCase();}).join(', ')+'.');}
    if(i===4){if(st.old!=='ok')return err('Your old landlord still needs to sign the refund agreement.');if(st.new!=='ok')return err('Your new landlord still needs to accept.');}
    if(i===5){var full=($('f_fn').value+' '+$('f_ln').value).trim().toLowerCase().replace(/\s+/g,' ');
      if($('f_sig').value.trim().toLowerCase().replace(/\s+/g,' ')!==full){$('f_sig').classList.add('bad');return err('Type your name exactly as in step 1: '+$('f_fn').value+' '+$('f_ln').value+'.');}}
    return true;
  }
  function appData(step){var d={case_id:CASE,last_step:step};
    new FormData(form).forEach(function(v,k){if(typeof v==='string')d[k]=v;});
    ['consent_terms','consent_assignment','new_landlord_wants_cash'].forEach(function(k){if(!d[k])d[k]='no';});
    d.case_id=CASE;d.last_step=step;d.identity_status=d.identity;d.bank_status=d.bank;return d;}
  function savedNote(ok){var n=$('apSaved');if(!n)return;n.textContent=ok?'Saved':'';n.classList.toggle('on',!!ok);clearTimeout(n._t);n._t=setTimeout(function(){n.classList.remove('on');},2200);}
  $('apNext').addEventListener('click',function(){
    if(cur===LAST)return close();
    if(!check(cur))return;
    if(cur===5){$('apNext').disabled=true;return (offerReq||Promise.resolve()).then(function(){$('apNext').disabled=false;submit();});}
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
    var k=b.dataset.sim,id=k==='id'?'c_id':'c_bank';
    if(k==='bank')return bankFlow(b);
    if(k==='id'&&AUTH.stripe&&AUTH.user)return stripeId(b);
    if(k==='id')return idFlow(b);
    b.disabled=true;
    var s=$(id).querySelector('.st');s.className='st';s.innerHTML='<span class="spin"></span> '+(k==='id'?'Checking ID…':'Connecting…');
    setTimeout(function(){st[k]=true;b.disabled=false;
      if(k==='id'){card(id,'ok','Verified',false);$('h_id').value='verified (simulated eID)';}
      else{card(id,'ok','Connected, rent payments found',false);$('h_bank').value='connected read-only (simulated)';}
      $('apErr').textContent='';},1400);
  });});
  /* identity: Stripe Identity (document + selfie) when configured; otherwise the simulated check above */
  function loadStripe(){return window.Stripe?Promise.resolve(window.Stripe):new Promise(function(res,rej){var t=document.createElement('script');t.src='https://js.stripe.com/v3/';t.onload=function(){res(window.Stripe);};t.onerror=rej;document.head.appendChild(t);});}
  function stripeId(btn){
    var s=$('c_id').querySelector('.st');btn.disabled=true;s.className='st';s.innerHTML='<span class="spin"></span> Opening ID check…';
    var sess=null,fail=function(m){btn.disabled=false;card('c_id','','Not verified','Try again');err(m||'The ID check didn\'t finish. Try again.');};
    authFetch('/api/identity',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({case:CASE})})
    .then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error);return j;});})
    .then(function(j){sess=j;return loadStripe();})
    .then(function(S){return S(AUTH.stripe).verifyIdentity(sess.client_secret);})
    .then(function(res){if(res&&res.error)throw new Error(res.error.message);s.innerHTML='<span class="spin"></span> Checking result…';
      var tries=0;(function poll(){authFetch('/api/identity?id='+sess.id).then(function(r){return r.json();}).then(function(j){
        if(j.status==='verified'||j.status==='processing'){st.id=true;$('h_id').value='stripe '+j.status+(j.livemode?'':' (test mode)')+' '+sess.id;
          card('c_id','ok',j.status==='verified'?'Verified'+(j.livemode?'':' (test mode)'):'Submitted, being checked',false);$('apErr').textContent='';btn.disabled=false;return;}
        if(j.status==='requires_input')return fail('Stripe couldn\'t verify the document'+(j.error?' ('+j.error.replace(/_/g,' ')+')':'')+'. Try again.');
        if(++tries<10)setTimeout(poll,1500);else fail();}).catch(function(){fail();});})();})
    .catch(function(e){fail(e&&e.message);});
  }

  /* identity: simulated check that looks like a real ID + selfie verification. Images stay on the device. */
  function idFlow(btn){
    var c=$('c_id'),box=c.querySelector('.bankflow');
    if(!box){box=document.createElement('div');box.className='bankflow more';c.appendChild(box);}
    btn.style.display='none';
    var DOCS={id_card:['ID card',['Front','Back']],passport:['Passport',['Photo page']],permit:['Residence permit',['Front','Back']]};
    var pick=function(){
      box.innerHTML='<p class="bf-h">Which document do you have?</p><div class="bf-list id-docs">'
        +Object.keys(DOCS).map(function(k){return '<button type="button" class="bf-bank" data-d="'+k+'">'+DOCS[k][0]+'</button>';}).join('')+'</div>'
        +'<p class="bf-note">You will take photos of the document and a selfie. The images stay on your device.</p>';
      [].forEach.call(box.querySelectorAll('[data-d]'),function(x){x.addEventListener('click',function(){shots(x.dataset.d);});});
    };
    var shots=function(d){
      var sides=DOCS[d][1].concat(['Selfie']),have={};
      box.innerHTML='<p class="bf-h">'+DOCS[d][0]+' <span class="bf-tag">Simulated check</span></p><div class="id-slots">'
        +sides.map(function(n,i){var self=n==='Selfie';return '<label class="id-slot" data-i="'+i+'"><input type="file" accept="image/*" capture="'+(self?'user':'environment')+'" aria-label="'+n+'">'
          +'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">'+(self?'<circle cx="12" cy="9" r="3.5"/><path d="M5.5 19c1.2-3 3.6-4.5 6.5-4.5s5.3 1.5 6.5 4.5"/>':'<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="8.5" cy="12" r="2"/><path d="M13 10.5h5M13 13.5h4"/>')+'</svg>'
          +'<span>'+(self?'Selfie':n+(n==='Photo page'?'':' of the '+DOCS[d][0].replace(/^ID/,'ID').replace(/^(Residence) p/,'$1 p')))+'</span></label>';}).join('')+'</div>'
        +'<div class="bf-act"><button type="button" class="bt2 ghost id-back">Other document</button><button type="button" class="bt2 ghost id-demo">Use sample images</button><button type="button" class="bt2 pri id-go" disabled>Check my identity</button></div>';
      var go=box.querySelector('.id-go'),ready=function(){go.disabled=Object.keys(have).length<sides.length;};
      [].forEach.call(box.querySelectorAll('.id-slot'),function(sl){var inp=sl.querySelector('input');inp.addEventListener('change',function(){
        var f=inp.files[0];if(!f)return;if(!/^image\//.test(f.type)){err('Use a photo (JPG, PNG or HEIC).');return;}
        var old=sl.querySelector('img');if(old)old.remove();var im=document.createElement('img');im.alt='';im.src=URL.createObjectURL(f);sl.insertBefore(im,sl.querySelector('span'));
        sl.classList.add('on');have[sl.dataset.i]=1;ready();});});
      box.querySelector('.id-back').addEventListener('click',pick);
      box.querySelector('.id-demo').addEventListener('click',function(){[].forEach.call(box.querySelectorAll('.id-slot'),function(sl){sl.classList.add('on','demo');have[sl.dataset.i]=1;});ready();});
      go.addEventListener('click',function(){run(d);});
    };
    var run=function(d){
      var s0=$('c_id').querySelector('.st');s0.className='st';s0.innerHTML='<span class="spin"></span> Checking…';
      var steps=['Reading the document','Checking security features','Checking the document is valid','Matching your selfie to the photo'];
      box.innerHTML='<p class="bf-h">Checking your identity</p><ul class="id-run">'+steps.map(function(t){return '<li><span class="spin"></span>'+t+'</li>';}).join('')+'</ul>';
      var li=box.querySelectorAll('.id-run li'),i=0;
      [].forEach.call(li,function(l,j){if(j)l.classList.add('todo');});
      (function next(){setTimeout(function(){li[i].classList.add('done');li[i].firstChild.outerHTML='<span class="id-ok" aria-hidden="true">✓</span>';
        if(++i<li.length){li[i].classList.remove('todo');return next();}
        var name=(($('f_fn').value||'')+' '+($('f_ln').value||'')).trim()||'You',num=String(Math.floor(1000+Math.random()*9000));
        var exp=new Date();exp.setFullYear(exp.getFullYear()+4);
        box.innerHTML='<p class="bf-h">Identity confirmed</p><ul class="bf-tx">'
          +'<li><span>Name</span><span>'+esc(name)+'</span><b>Matches</b></li>'
          +'<li><span>Document</span><span>'+DOCS[d][0]+' ending '+num+'</span><b>Valid to '+exp.getFullYear()+'</b></li>'
          +'<li><span>Selfie</span><span>Live person, matches the photo</span><b>✓</b></li></ul>'
          +'<p class="bf-note">Simulated in this prototype. No images were sent.</p>';
        st.id=true;$('h_id').value='verified (simulated, '+DOCS[d][0].toLowerCase()+')';
        card('c_id','ok','Verified',false);$('apErr').textContent='';
      },i?750:900);})();
    };
    pick();
  }

  /* bank connection: a test-mode flow that looks like real open banking (no real bank is contacted) */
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
        var land=$('f_oln').value||'your landlord',dep=+$('f_od').value||1500,rent=Math.round(dep/3/10)*10,rows='',d=new Date();
        for(var i=1;i<=3;i++){var m=new Date(d.getFullYear(),d.getMonth()-i+1,1);rows+='<li><span>'+m.toLocaleDateString('en-GB',{day:'numeric',month:'short'})+'</span><span>Rent to '+esc(land)+'</span><b>−€'+rent.toLocaleString('en-US')+'</b></li>';}
        rows+='<li><span>Earlier</span><span>Deposit to '+esc(land)+'</span><b>−€'+dep.toLocaleString('en-US')+'</b></li>';
        box.innerHTML='<p class="bf-h">Found in your account</p><ul class="bf-tx">'+rows+'</ul><p class="bf-note">Your rent is paid on time and your deposit transfer matches what you entered.</p>';
        st.bank=true;$('h_bank').value='connected read-only to '+bank+' (test mode)';
        card('c_bank','ok','Connected to '+bank,false);$('apErr').textContent='';
      },1500);
    };
    pick();
  }

  /* files: uploaded to the user's private folder in Supabase Storage (falls back to the device in preview mode) */
  function newCase(){var a='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',s='';for(var k=0;k<6;k++)s+=a[Math.floor(Math.random()*a.length)];return 'BR-'+s;}
  var CASE=null;
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(m){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m];});}
  function setRow(row,state,msg){row.classList.remove('ok','wrong','busy');if(state)row.classList.add(state);row.querySelector('small').innerHTML=msg;
    $('h_docs').value=[].map.call(document.querySelectorAll('#files .file.ok'),function(r){return r.dataset.f;}).join(', ');}
  /* simulated automatic document check: reads back what the application says */
  function fmtD(v){if(!v)return '';var d=new Date(v);return isNaN(d)?v:d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});}
  function eur(v){v=+v;return v?'€'+v.toLocaleString('en-US'):'';}
  function checkDoc(row,label,stored){
    setRow(row,'busy','<span class="spin"></span> Checking '+esc(label)+'…');
    var v=function(id){return $(id).value;},k=row.dataset.f,n=row.querySelectorAll('input')[0].files.length,msg;
    var ol=v('f_oln')||'your old landlord',nl=v('f_nln')||'your new landlord';
    if(k==='old_lease')msg='lease with '+esc(ol)+(eur(v('f_od'))?', deposit '+eur(v('f_od')):'');
    else if(k==='new_lease')msg='lease with '+esc(nl)+(eur(v('f_nd'))?', deposit '+eur(v('f_nd')):'')+(v('f_mi')?', move-in '+fmtD(v('f_mi')):'');
    else if(k==='deposit_proof')msg='payment'+(eur(v('f_od'))?' of '+eur(v('f_od')):'')+' to '+esc(ol);
    else if(k==='notice')msg='notice'+(v('f_mo')?' ends '+fmtD(v('f_mo')):' found');
    else msg='no visible damage';
    setTimeout(function(){setRow(row,'ok','✓ '+esc(label)+(stored?'. Uploaded':'')+'. Checked: '+msg+'.');},1100+Math.random()*700);
  }
  document.querySelectorAll('#files input[type=file]').forEach(function(inp){inp.addEventListener('change',function(){
    var row=inp.closest('.file'),sm=row.querySelector('small'),files=[].slice.call(inp.files);
    if(!sm.dataset.o)sm.dataset.o=sm.textContent;
    inp.parentNode.firstChild.textContent=files.length?'Replace':(inp.multiple?'Add photos':'Choose file');
    $('apErr').textContent='';
    if(!files.length)return setRow(row,'',esc(sm.dataset.o));
    if(files.some(function(f){return f.size>10*1024*1024;}))return setRow(row,'wrong','That file is over 10 MB. Choose a smaller one.');
    var label=files.length>1?files.length+' photos':files[0].name;
    if(!(AUTH.sb&&AUTH.user))return checkDoc(row,label,false);
    setRow(row,'busy','<span class="spin"></span> Uploading '+esc(label)+'…');
    var kind=row.dataset.f,base=AUTH.user.id+'/'+CASE+'/';
    var clean=function(n){return n.replace(/[^A-Za-z0-9._-]+/g,'_').slice(-80);};
    var jobs=files.map(function(f,i){
      var path=kind==='photos'?base+'photos/'+Date.now()+'-'+i+'-'+clean(f.name):base+kind+'-'+clean(f.name);
      return AUTH.sb.storage.from('documents').upload(path,f,{upsert:true,contentType:f.type||undefined}).then(function(r){if(r.error)throw r.error;return path;});
    });
    Promise.all(jobs).then(function(){checkDoc(row,label,true);})
      .catch(function(e){
        var m=(e&&(e.message||e.error))||'';
        /* storage not set up yet: keep the file on the device instead of blocking the application */
        if(/bucket not found|not found|404/i.test(m)){checkDoc(row,label,false);return;}
        setRow(row,'wrong','Upload failed: '+esc(m||'try again')+'.');});
  });});
  /* landlord agreements */
  function syncNew(){var cash=$('f_cash').checked;
    $('newDesc').textContent=cash?'Your new landlord wants cash. The partner bank pays the covered part to them directly, never to you.':'Your new landlord agrees to accept a Bridge guarantee instead of cash for the covered part.';
    $('c_new').querySelector('b').textContent=cash?'New landlord accepts payment from the partner bank':'New landlord accepts the Bridge guarantee';}
  $('f_city').addEventListener('change',function(){$('f_city').dataset.set='1';});
  $('f_cash').addEventListener('change',function(){syncNew();if(st.new){st.new='';$('h_new').value='';card('c_new','','Not sent','Send agreement');}});
  /* landlord agreements are simulated in this prototype */
  function sent(k,id,mail){
    st[k]='sent';$('h_'+k).value='sent to '+mail+' (simulated)';
    var a=card(id,'wait','Sent to '+mail,'Send again');
    var g=document.createElement('button');g.type='button';g.className='bt2 ghost';g.textContent='Simulate: landlord signs';
    g.addEventListener('click',function(){st[k]='ok';$('h_'+k).value='signed by landlord (simulated)';card(id,'ok',k==='old'?'Signed, refund goes to the bank':'Accepted',false);$('apErr').textContent='';});
    a.appendChild(g);
  }
  document.querySelectorAll('[data-send]').forEach(function(b){b.addEventListener('click',function(){
    var k=b.dataset.send;sent(k,k==='old'?'c_old':'c_new',$(k==='old'?'f_ole':'f_nle').value);
  });});
  /* offer */
  var Q=null;
  var offerReq=null;
  function fillOffer(){
    var nv=+$('f_nd').value,cash=$('f_cash').checked;
    Q=base(+$('f_od').value,nv,cash);paint();
    ['oI','oF','oC','oM'].forEach(function(id){$(id).innerHTML='<span class="spin"></span>';});
    offerReq=price(+$('f_od').value,nv,cash,{city:$('f_city').value,years:parseFloat($('f_yrs').value),late:0}).then(function(q){Q=q;paint();return q;});
    function paint(){
      $('oLbl').textContent=Q.cash?'The partner bank pays your new landlord':'Bridge guarantees to your new landlord';
      $('oGl').textContent=Q.cash?'Paid by the partner bank':'Covered by Bridge';
      $('oG').textContent=eur(Q.g);$('oG2').textContent=eur(Q.g);$('oN').textContent=eur(nv);$('oT').textContent=eur(Q.t);
      if(Q.f==null)return;
      $('oIl').textContent='Bank interest, '+Q.months.toFixed(1)+' months at '+(PRICING.apr*100).toFixed(1)+'% a year';$('oM').textContent=Q.months.toFixed(1)+' months';
      $('oI').textContent=eur(Q.i);$('oF').textContent=eur(Q.f);$('oC').textContent=eur(Q.c);
      $('h_g').value=Q.g;$('h_t').value=Q.t;$('h_i').value=Q.i.toFixed(2);$('h_f').value=Q.f;
    }
  }
  function addMonths(d,m){var x=new Date(d);x.setMonth(x.getMonth()+m);return x;}
  function fmt(d){return new Date(d).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});}
  function submit(){
    var id=CASE;$('h_case').value=id;
    var data={};new FormData(form).forEach(function(v,k){if(typeof v==='string')data[k]=v;});
    var c={id:id,name:$('f_fn').value,g:Q.g,months:Q.months||PRICING.months,cash:Q.cash,newL:$('f_nln').value,oldL:$('f_oln').value,moveOut:$('f_mo').value,moveIn:$('f_mi').value,at:Date.now()};
    store('bridgeCase',c);
    var dbSave=saveDB('application',appData(6),true);
    $('apNext').disabled=true;$('apNext').textContent='Submitting…';
    dbSave.then(function(ok){$('caseSave').textContent=ok?'Submitted and saved to your account.':'Saved on this device only. Your account wasn\'t reachable.';})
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
      ['w','Refund paid to the bank, loan closed',c.moveOut?'about '+fmt(addMonths(c.moveOut,Math.round(c.months||PRICING.months))):'']
    ];
    $('caseList').innerHTML=rows.map(function(r){return '<li class="'+r[0]+'"><i></i><span>'+r[1].replace(/</g,'&lt;')+'</span><small>'+r[2]+'</small></li>';}).join('');
  }

  /* ===== accounts (Supabase Auth) ===== */
  var AUTH={sb:null,user:null,on:false,demo:false,pending:null,mode:'signup',stripe:null};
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
    if(u){var md=u.user_metadata||{};$('acctAv').textContent=initials(u);$('acctNm').textContent=md.first_name||u.email;
      $('amName').textContent=((md.first_name||'')+' '+(md.last_name||'')).trim()||u.email;$('amEmail').textContent=u.email;}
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
      else if(s==='sent'){sent(k,id,row[k+'_landlord_email']||'your landlord');}});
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
  function showMyCase(){}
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
  $('myCase').addEventListener('click',function(){amOpen(false);});
  $('myCase').addEventListener('click',function(e){e.preventDefault();
    if(AUTH.user)return startApplication();
    var c=store('bridgeCase');if(!c)return;renderCase(c);$('caseSave').textContent='Saved on this device.';open(LAST);});
  document.querySelectorAll('[data-apply]').forEach(function(b){b.addEventListener('click',function(e){e.preventDefault();requireLogin(startApplication);});});

  /* boot */
  fetch('/api/config').then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(c){
    AUTH.stripe=c.stripe||null;
    if(AUTH.stripe){var vb=document.querySelector('[data-sim=id]');if(vb)vb.textContent='Verify with ID';
      var vp=$('c_id').querySelector('p');if(vp)vp.textContent='A photo of your ID card or passport and a selfie, checked by Stripe Identity.';}
    if(!c.auth||!window.supabase)throw 0;
    AUTH.on=true;AUTH.sb=window.supabase.createClient(c.url,c.key);
    AUTH.sb.auth.onAuthStateChange(function(ev,s){AUTH.user=s?s.user:null;header();
      if(ev==='PASSWORD_RECOVERY')auOpen('reset');});
    return AUTH.sb.auth.getSession().then(function(r){AUTH.user=r.data.session?r.data.session.user:null;header();});
  }).catch(function(){AUTH.demo=local;header();});

})();
