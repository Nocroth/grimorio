/* Liga o Grimório ao Firebase com uma CHAVE DA MESA.
   A chave é o endereço dos dados no banco: sem ela não se lê nem se escreve nada.
   O login anônimo do Firebase roda invisível só para barrar robôs. */
(function(){
  var CFG=window.GRIM_FIREBASE||{};
  var ok=!!(CFG.apiKey&&CFG.projectId&&!/^COLE/i.test(CFG.apiKey)&&window.firebase);
  var FB=window.GRIM_FB={ok:ok,cfg:CFG,gmOK:false};
  if(!ok)return;
  firebase.initializeApp(CFG);
  var auth=firebase.auth(),fs=firebase.firestore();
  try{fs.settings({ignoreUndefinedProperties:true,merge:true})}catch(e){}
  var SSg=function(k){try{return sessionStorage.getItem(k)}catch(e){return null}},SSs=function(k,v){try{v==null?sessionStorage.removeItem(k):sessionStorage.setItem(k,v)}catch(e){}};
  (function(){var sw=SSg('grim-switch');SSs('grim-switch',null);if(!sw){SSs('grim-welcomed',null);SSs('grim-gm-ok',null)}try{Object.keys(localStorage).forEach(function(k){if(/^grim-gm-/.test(k))localStorage.removeItem(k)})}catch(e){}})();
  var LS=function(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){return null}};
  var SS=function(k,v){try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v)}catch(e){return null}};
  var KEY=null,resolveReady,ready=new Promise(function(r){resolveReady=r});
  var P=function(p){return p.catch(function(e){throw mapErr(e)})};
  var mapErr=function(e){var c=e&&e.code;return{code:c==='permission-denied'?'invalid_argument':c==='unavailable'?'unavailable':c==='resource-exhausted'?'resource_exhausted':(c||'unavailable'),message:String((e&&e.message)||e)}};
  var pre=function(p){return 'mesas/'+KEY+'/'+p};
  var ds=function(s){return{id:s.id,exists:s.exists,data:function(){return s.data()},metadata:s.metadata}};
  var qs=function(q){return{docs:q.docs.map(ds),size:q.size,empty:q.empty,metadata:q.metadata,docChanges:function(){return q.docChanges().map(function(c){return{type:c.type,doc:ds(c.doc),oldIndex:c.oldIndex,newIndex:c.newIndex}})}}};
  function docRef(path){var r=fs.doc(pre(path));return{id:r.id,path:path,
    get:function(){return P(r.get()).then(ds)},set:function(d){return P(r.set(d))},update:function(d){return P(r.update(d))},'delete':function(){return P(r['delete']())},
    onSnapshot:function(n,e){return r.onSnapshot(function(s){n(ds(s))},function(x){e&&e(mapErr(x))})},
    collection:function(c){return colRef(path+'/'+c)},acquire:function(){return Promise.resolve({acquired:true})}}}
  function q(qr){return{where:function(f,o,v){return q(qr.where(f,o,v))},orderBy:function(f,d){return q(qr.orderBy(f,d||'asc'))},limit:function(n){return q(qr.limit(n))},
    get:function(){return P(qr.get()).then(qs)},onSnapshot:function(n,e){return qr.onSnapshot(function(s){n(qs(s))},function(x){e&&e(mapErr(x))})}}}
  function colRef(path){var c=fs.collection(pre(path)),o=q(c);o.path=path;o.doc=function(id){return docRef(path+'/'+(id||c.doc().id))};o.add=function(d){return P(c.add(d)).then(function(r){return docRef(path+'/'+r.id)})};return o}
  var db={doc:docRef,collection:colRef};
  /* "id" estável por personagem: as coisas pessoais seguem o personagem em qualquer aparelho */
  var user={id:function(){return ready.then(function(){return 'p-'+(window.GRIM_ME||'visitante')})},can:function(){return Promise.resolve(true)},isOwner:function(){return Promise.resolve(false)},canEdit:function(){return Promise.resolve(true)}};
  window.claude={use:function(n){return ready.then(function(){return n==='db'?db:n==='user'?user:null})}};
  async function sha(t){var b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t));return Array.from(new Uint8Array(b)).map(function(x){return x.toString(16).padStart(2,'0')}).join('')}
  var norm=function(k){return String(k||'').trim().toLowerCase().replace(/\s+/g,'-').replace(/[^a-z0-9\-_.~]/g,'')};
  /* ---------- telas ---------- */
  var css=document.createElement('style');css.textContent=
  '.gkey{position:fixed;inset:0;z-index:260;display:flex;align-items:center;justify-content:center;text-align:center;color:#ebe4d6;font-family:"Noto Sans",sans-serif;background:radial-gradient(ellipse 60% 50% at 30% 20%,#2a2238 0%,transparent 60%),radial-gradient(ellipse 50% 60% at 80% 85%,#1d2c46 0%,transparent 60%),radial-gradient(ellipse at 50% 50%,#14121c 0%,#08080c 75%);transition:opacity .6s}'+
  '.gkey.out{opacity:0;pointer-events:none}.gkey .gi{display:grid;justify-items:center;gap:14px;padding:24px;width:min(460px,92vw);animation:wUp .9s ease both}'+
  '.gkey h1{font-family:Cinzel,serif;font-weight:800;font-size:clamp(34px,6vw,58px);margin:0;color:#f3e6c6;text-shadow:0 0 40px rgba(198,161,91,.35)}'+
  '.gkey p{margin:0;font-family:"IM Fell English",Georgia,serif;font-style:italic;font-size:19px;color:#a99f8c;max-width:36ch}'+
  '.gkey form{display:grid;gap:10px;width:100%;margin-top:6px}'+
  '.gkey input{min-height:52px;border-radius:14px;border:1px solid rgba(198,161,91,.5);background:rgba(0,0,0,.35);color:#f3e6c6;font:600 18px "Noto Sans",sans-serif;text-align:center;letter-spacing:.06em;padding:0 16px}'+
  '.gkey input:focus{outline:none;border-color:#c6a15b;box-shadow:0 0 0 4px rgba(198,161,91,.2)}'+
  '.gkey button{min-height:50px;border-radius:999px;border:0;background:#c6a15b;color:#1a1408;font:800 16px Cinzel,serif;letter-spacing:.04em;cursor:pointer}'+
  '.gkey button.sec{background:transparent;border:1px solid rgba(243,230,198,.35);color:#cfc6b4;font:600 14px "Noto Sans",sans-serif}'+
  '.gkey .ge{color:#e88a72;font-size:14px;min-height:20px}.gkey .gn{font-size:13px;color:#8d8577}'+
  '.gkey .gc{width:84px;height:84px;color:#c6a15b;filter:drop-shadow(0 0 20px rgba(198,161,91,.5));animation:wPulse 3s ease-in-out infinite}'+
  '.gkey.shake .gi{animation:negShake .5s}'+
  '.gkey.clear{background:transparent}'+
  '.gkey input:-webkit-autofill,.gkey input:autofill{-webkit-box-shadow:0 0 0 100px #141019 inset;box-shadow:0 0 0 100px #141019 inset;-webkit-text-fill-color:#f3e6c6;caret-color:#f3e6c6}'+
  '.gbg{position:fixed;inset:0;z-index:259;overflow:hidden;pointer-events:none;background:radial-gradient(ellipse 60% 50% at 30% 20%,#2a2238 0%,transparent 60%),radial-gradient(ellipse 50% 60% at 80% 85%,#1d2c46 0%,transparent 60%),radial-gradient(ellipse at 50% 50%,#14121c 0%,#08080c 75%);transition:opacity 1s ease,filter 1s ease}'+
  '.gbg.out{opacity:0;filter:brightness(1.8)}'+
  '.gbg i{position:absolute;width:3px;height:3px;border-radius:50%;background:#f3e6c6;opacity:0;animation:wTw 5s ease-in-out infinite}'+
  '.gkey.ok .gc{animation:gTurn .8s cubic-bezier(.5,0,.2,1) forwards;color:#f3d27a;filter:drop-shadow(0 0 30px rgba(243,210,122,.9))}'+
  '@keyframes gTurn{0%{transform:none}35%{transform:translate(4px,-4px) scale(1.05)}100%{transform:translate(4px,-4px) rotate(-90deg) scale(1.18)}}'+
  '.gkey.ok input{border-color:#f3d27a;color:#f3d27a;box-shadow:0 0 0 4px rgba(243,210,122,.3),0 0 50px rgba(243,210,122,.35);transition:.3s}'+
  '.gkey.ok button{pointer-events:none}.gkey.ok h1{animation:gGlow 1.2s ease forwards}'+
  '@keyframes gGlow{to{text-shadow:0 0 30px rgba(243,210,122,.9),0 0 80px rgba(243,210,122,.5);color:#fff4d6}}'+
  '.gkey.open .gi{animation:gOpen .9s cubic-bezier(.4,0,.2,1) forwards}'+
  '@keyframes gOpen{to{opacity:0;transform:scale(1.12);filter:blur(10px)}}'+
  '.gring{position:fixed;left:50%;top:50%;width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;border:2px solid #f3d27a;box-shadow:0 0 30px rgba(243,210,122,.6),inset 0 0 30px rgba(243,210,122,.4);pointer-events:none;z-index:272;animation:gRing 1.3s cubic-bezier(.2,.7,.3,1) forwards}'+
  '.gring.b{animation-delay:.18s;opacity:0;border-style:dashed}'+
  '@keyframes gRing{0%{transform:scale(.2);opacity:1}100%{transform:scale(9);opacity:0}}'+
  '.gflash{position:fixed;inset:0;pointer-events:none;z-index:271;background:radial-gradient(circle at 50% 50%,rgba(255,240,200,.85),rgba(243,210,122,.25) 30%,transparent 65%);opacity:0;animation:gFlash 1.3s ease forwards}'+
  '@keyframes gFlash{0%{opacity:0}25%{opacity:1}100%{opacity:0}}'+
  '.gspark{position:fixed;left:50%;top:50%;z-index:272;pointer-events:none;font-family:Cinzel,serif;color:#f3d27a;text-shadow:0 0 12px rgba(243,210,122,.9);font-size:20px;animation:gSpark 1.4s cubic-bezier(.15,.7,.3,1) forwards}'+
  '@keyframes gSpark{0%{transform:translate(-50%,-50%) scale(.4);opacity:1}100%{transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy))) rotate(var(--r)) scale(1);opacity:0}}'+
  '@media(prefers-reduced-motion:reduce){.gring,.gspark{display:none}.gkey.ok .gc{animation:none}}'+
  '.gout.inwel{position:static;display:block;margin:14px auto 0;opacity:.7}.gout.inwel:hover{opacity:1}'+
  '.gout{position:fixed;left:12px;bottom:12px;z-index:205;border:1px solid rgba(243,230,198,.3);background:rgba(8,8,12,.6);color:#cfc6b4;border-radius:999px;padding:6px 14px;font:600 12px "Noto Sans",sans-serif;cursor:pointer}';
  document.head.appendChild(css);
  var LOCK='<svg class="gc" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="17" cy="30" r="9"/><circle cx="17" cy="30" r="3"/><path d="M24 25L42 7M36 13l5 5M31 18l4 4"/></svg>';
  function overlay(html){var o=document.createElement('div');o.className='gkey'+(BG?' clear':'');o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.innerHTML='<div class="gi">'+html+'</div>';document.body.appendChild(o);setTimeout(function(){var i=o.querySelector('input');i&&i.focus()},300);return o}

  var BG=null;function bg(){if(BG)return BG;BG=document.createElement('div');BG.className='gbg';BG.setAttribute('aria-hidden','true');var h='';for(var i=0;i<46;i++)h+='<i style="left:'+(Math.random()*100).toFixed(1)+'%;top:'+(Math.random()*100).toFixed(1)+'%;animation-delay:'+(Math.random()*5).toFixed(2)+'s;animation-duration:'+(3+Math.random()*4).toFixed(2)+'s"></i>';var GL='ΔΨΩאבג✶ᚠᚱᛟ§¶';for(var j=0;j<14;j++)h+='<span class="wglyph" style="left:'+(Math.random()*100).toFixed(1)+'%;bottom:0;animation-delay:'+(Math.random()*12).toFixed(2)+'s;animation-duration:'+(10+Math.random()*8).toFixed(2)+'s">'+GL[j%GL.length]+'</span>';BG.innerHTML=h;document.body.appendChild(BG);return BG}
  function burst(o){var k=o&&o.querySelector('.gc'),R=k?k.getBoundingClientRect():null,X=R?(R.left+R.width/2)+'px':'50%',Y=R?(R.top+R.height/2)+'px':'50%';var f=document.createElement('div');f.style.background='radial-gradient(circle at '+X+' '+Y+',rgba(255,240,200,.85),rgba(243,210,122,.25) 30%,transparent 65%)';f.className='gflash';document.body.appendChild(f);['','b'].forEach(function(c){var r=document.createElement('span');r.className='gring '+c;r.style.left=X;r.style.top=Y;document.body.appendChild(r);setTimeout(function(){r.remove()},1700)});
    var GL='✶ΔΨΩᚠᚱᛟ§¶✦';for(var i=0;i<22;i++){var e=document.createElement('span');e.className='gspark';e.style.left=X;e.style.top=Y;var a=(i/22)*Math.PI*2+Math.random()*.3,d=160+Math.random()*260;e.style.setProperty('--dx',(Math.cos(a)*d).toFixed(0)+'px');e.style.setProperty('--dy',(Math.sin(a)*d).toFixed(0)+'px');e.style.setProperty('--r',((Math.random()-.5)*240).toFixed(0)+'deg');e.style.fontSize=(14+Math.random()*14).toFixed(0)+'px';e.textContent=GL[i%GL.length];document.body.appendChild(e);(function(x){setTimeout(function(){x.remove()},1500)})(e)}
    setTimeout(function(){f.remove()},1400)}
  function replayWel(){var W=document.querySelector('.wel');if(!W||W.hidden)return;W.querySelectorAll('.wk,.wt,.wcard,.wskip').forEach(function(e){e.style.animation='none';void e.offsetWidth;e.style.animation=''})}
  function unlock(o,title,sub,done){o.classList.add('ok');var h=o.querySelector('h1'),p=o.querySelector('p'),b=o.querySelector('button[type=submit]');if(b)b.textContent='✓';
    if(h)h.textContent=title;if(p)p.textContent=sub;var e=o.querySelector('.ge');if(e)e.textContent='';
    setTimeout(function(){burst(o);o.classList.add('open')},750);if(!o.classList.contains('clear'))setTimeout(function(){o.classList.add('out')},950);
    setTimeout(function(){o.remove();if(BG&&o.classList.contains('clear')){var g=BG;BG=null;g.classList.add('out');setTimeout(function(){g.remove()},1000)}replayWel();done&&done();setTimeout(function(){document.dispatchEvent(new Event('grim-ready'))},50)},1500)}
  function close(o){o.classList.add('out');setTimeout(function(){o.remove()},600)}
  function shake(o,msg){o.querySelector('.ge').textContent=msg;o.classList.remove('shake');void o.offsetWidth;o.classList.add('shake')}
  function signIn(){return auth.currentUser?Promise.resolve(auth.currentUser):auth.signInAnonymously().then(function(r){return r.user})}
  function enter(k){KEY=k;FB.key=k;SSs('grim-fresh',k);resolveReady();addOut()}
  function addOut(){if(document.querySelector('.gout'))return;var o=document.createElement('button');o.type='button';o.className='gout';o.textContent='Trocar de mesa';o.title='Sair desta mesa e digitar outra chave';o.onclick=function(){LS('grim-chave',null);try{sessionStorage.clear()}catch(e){}location.reload()};var w=document.querySelector('.wel .winner');if(w){o.classList.add('inwel');w.appendChild(o)}else document.body.appendChild(o)}
  function askKey(){bg();var o=overlay(LOCK+'<h1>Grimório</h1><p>O livro só se abre para quem conhece a palavra.</p><form novalidate><input type="password" autocomplete="current-password" placeholder="Insira a chave da mesa" aria-label="Chave da mesa" maxlength="80"><button type="submit">Abrir o grimório</button></form><span class="ge" role="alert"></span>');
    o.querySelector('form').onsubmit=async function(ev){ev.preventDefault();var k=norm(o.querySelector('input').value);if(k.length<6){shake(o,'Este livro ainda não está aberto. Tem certeza que a palavra é essa?');return}
      try{await signIn();var s=await fs.doc('mesas/'+k+'/meta/info').get();
        if(s.exists){unlock(o,'A palavra é verdadeira','O grimório se abre para você.',function(){enter(k)})}else{shake(o,'Este livro ainda não está aberto. Tem certeza que a palavra é essa?')}}catch(e){shake(o,'Não consegui falar com o banco ('+((e&&e.code)||'erro')+').')}}}
  FB.checkGM=function(){if(SSg('grim-gm-ok')){FB.gmOK=true;return Promise.resolve(true)}
    return new Promise(function(res){var o=overlay(LOCK+'<h1>Mestre?</h1><p>Prove que é você quem conduz a mesa.</p><form novalidate><input type="password" autocomplete="off" placeholder="Chave do mestre" aria-label="Chave do mestre" maxlength="80"><button type="submit">Entrar como Mestre</button><button type="button" class="sec">Cancelar</button></form><span class="ge" role="alert"></span>');o.style.zIndex=270;
      o.querySelector('.sec').onclick=function(){close(o);res(false)};
      o.querySelector('form').onsubmit=async function(ev){ev.preventDefault();var g=String(o.querySelector('input').value||'').trim();try{var s=await fs.doc('mesas/'+KEY+'/meta/info').get();var h=s.exists&&s.data().gm;if(h&&h===await sha(KEY+'|'+g)){SSs('grim-gm-ok','1');FB.gmOK=true;unlock(o,'Salve, Mestre','A mesa é sua.',function(){res(true)})}else shake(o,'Chave errada.')}catch(e){shake(o,'Não consegui conferir ('+((e&&e.code)||'erro')+').')}}})};
  var start=function(){LS('grim-chave',null);var c=SSg('grim-carry');SSs('grim-carry',null);if(!c){askKey();return}signIn().then(function(){return fs.doc('mesas/'+c+'/meta/info').get()}).then(function(x){if(x.exists){enter(c);setTimeout(function(){document.dispatchEvent(new Event('grim-ready'))},60)}else askKey()}).catch(function(){askKey()})};
  document.body?start():document.addEventListener('DOMContentLoaded',start);
})();
