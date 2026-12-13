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
  '.gout{position:fixed;left:12px;bottom:12px;z-index:205;border:1px solid rgba(243,230,198,.3);background:rgba(8,8,12,.6);color:#cfc6b4;border-radius:999px;padding:6px 14px;font:600 12px "Noto Sans",sans-serif;cursor:pointer}';
  document.head.appendChild(css);
  var LOCK='<svg class="gc" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="17" cy="30" r="9"/><circle cx="17" cy="30" r="3"/><path d="M24 25L42 7M36 13l5 5M31 18l4 4"/></svg>';
  function overlay(html){var o=document.createElement('div');o.className='gkey';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.innerHTML='<div class="gi">'+html+'</div>';document.body.appendChild(o);setTimeout(function(){var i=o.querySelector('input');i&&i.focus()},300);return o}
  function close(o){o.classList.add('out');setTimeout(function(){o.remove()},600)}
  function shake(o,msg){o.querySelector('.ge').textContent=msg;o.classList.remove('shake');void o.offsetWidth;o.classList.add('shake')}
  function signIn(){return auth.currentUser?Promise.resolve(auth.currentUser):auth.signInAnonymously().then(function(r){return r.user})}
  function enter(k){KEY=k;FB.key=k;LS('grim-chave',k);resolveReady();addOut()}
  function addOut(){if(document.querySelector('.gout'))return;var o=document.createElement('button');o.type='button';o.className='gout';o.textContent='Trocar de mesa';o.title='Sair desta mesa e digitar outra chave';o.onclick=function(){LS('grim-chave',null);try{sessionStorage.clear()}catch(e){}location.reload()};document.body.appendChild(o)}
  function askKey(){var o=overlay(LOCK+'<h1>Grimório</h1><p>O livro só se abre para quem conhece a palavra.</p><form novalidate><input type="password" autocomplete="current-password" placeholder="Insira a chave da mesa" aria-label="Chave da mesa" maxlength="80"><button type="submit">Abrir o grimório</button></form><span class="ge" role="alert"></span>');
    o.querySelector('form').onsubmit=async function(ev){ev.preventDefault();var k=norm(o.querySelector('input').value);if(k.length<6){shake(o,'A chave tem pelo menos 6 letras ou números.');return}
      try{await signIn();var s=await fs.doc('mesas/'+k+'/meta/info').get();
        if(s.exists){close(o);enter(k)}else{close(o);askCreate(k)}}catch(e){shake(o,'Não consegui falar com o banco ('+((e&&e.code)||'erro')+').')}}}
  function askCreate(k){var o=overlay(LOCK+'<h1>Mesa nova?</h1><p>Não existe mesa com essa chave. Quer fundar uma agora?</p><form novalidate><input type="password" autocomplete="new-password" placeholder="Chave do mestre (só ele sabe)" aria-label="Chave do mestre" maxlength="80"><span class="gn">A chave do mestre libera o papel de Mestre. Passe a chave da mesa para os jogadores, não esta.</span><button type="submit">Fundar a mesa</button><button type="button" class="sec">Voltar, digitei errado</button></form><span class="ge" role="alert"></span>');
    o.querySelector('.sec').onclick=function(){close(o);askKey()};
    o.querySelector('form').onsubmit=async function(ev){ev.preventDefault();var g=String(o.querySelector('input').value||'').trim();if(g.length<4){shake(o,'A chave do mestre tem pelo menos 4 caracteres.');return}
      try{await fs.doc('mesas/'+k+'/meta/info').set({criada:Date.now(),gm:await sha(k+'|'+g)});LS('grim-gm-'+k,'1');close(o);enter(k)}catch(e){shake(o,'Não deu para criar ('+((e&&e.code)||'erro')+').')}}}
  FB.checkGM=function(){if(LS('grim-gm-'+KEY)){FB.gmOK=true;return Promise.resolve(true)}
    return new Promise(function(res){var o=overlay(LOCK+'<h1>Mestre?</h1><p>Prove que é você quem conduz a mesa.</p><form novalidate><input type="password" autocomplete="off" placeholder="Chave do mestre" aria-label="Chave do mestre" maxlength="80"><button type="submit">Entrar como Mestre</button><button type="button" class="sec">Cancelar</button></form><span class="ge" role="alert"></span>');o.style.zIndex=270;
      o.querySelector('.sec').onclick=function(){close(o);res(false)};
      o.querySelector('form').onsubmit=async function(ev){ev.preventDefault();var g=String(o.querySelector('input').value||'').trim();try{var s=await fs.doc('mesas/'+KEY+'/meta/info').get();var h=s.exists&&s.data().gm;if(h&&h===await sha(KEY+'|'+g)){LS('grim-gm-'+KEY,'1');FB.gmOK=true;close(o);res(true)}else shake(o,'Chave errada.')}catch(e){shake(o,'Não consegui conferir ('+((e&&e.code)||'erro')+').')}}})};
  var start=function(){var k=LS('grim-chave');if(k){signIn().then(function(){enter(k)}).catch(function(){LS('grim-chave',null);askKey()})}else askKey()};
  document.body?start():document.addEventListener('DOMContentLoaded',start);
})();
