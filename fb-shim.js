/* Liga o Grimório ao Firebase: login com Google + banco Firestore.
   Expõe a mesma interface que a página já usa (window.claude.use('db'|'user')). */
(function(){
  var CFG=window.GRIM_FIREBASE||{};
  var ok=!!(CFG.apiKey&&CFG.projectId&&!/^COLE/i.test(CFG.apiKey)&&window.firebase);
  window.GRIM_FB={ok:ok,cfg:CFG,user:null};
  if(!ok)return;
  firebase.initializeApp(CFG);
  var auth=firebase.auth(),fs=firebase.firestore();
  try{fs.settings({ignoreUndefinedProperties:true,merge:true})}catch(e){}
  try{fs.enablePersistence({synchronizeTabs:true}).catch(function(){})}catch(e){}
  window.GRIM_FB.auth=auth;
  var resolveUser,userP=new Promise(function(r){resolveUser=r});
  var mapErr=function(e){var c=e&&e.code;return{code:c==='permission-denied'?'invalid_argument':c==='unavailable'?'unavailable':c==='resource-exhausted'?'resource_exhausted':(c||'unavailable'),message:String((e&&e.message)||e)}};
  var P=function(p){return p.catch(function(e){throw mapErr(e)})};
  var ds=function(s){return{id:s.id,exists:s.exists,data:function(){return s.data()},metadata:s.metadata}};
  var qs=function(q){return{docs:q.docs.map(ds),size:q.size,empty:q.empty,metadata:q.metadata,docChanges:function(){return q.docChanges().map(function(c){return{type:c.type,doc:ds(c.doc),oldIndex:c.oldIndex,newIndex:c.newIndex}})}}};
  function docRef(path){var r=fs.doc(path);return{id:r.id,path:path,
    get:function(){return P(r.get()).then(ds)},set:function(d){return P(r.set(d))},update:function(d){return P(r.update(d))},'delete':function(){return P(r['delete']())},
    onSnapshot:function(n,e){return r.onSnapshot(function(s){n(ds(s))},function(x){e&&e(mapErr(x))})},
    collection:function(c){return colRef(path+'/'+c)},
    acquire:function(){return Promise.resolve({acquired:true})}}}
  function q(qr){return{where:function(f,o,v){return q(qr.where(f,o,v))},orderBy:function(f,d){return q(qr.orderBy(f,d||'asc'))},limit:function(n){return q(qr.limit(n))},
    get:function(){return P(qr.get()).then(qs)},onSnapshot:function(n,e){return qr.onSnapshot(function(s){n(qs(s))},function(x){e&&e(mapErr(x))})}}}
  function colRef(path){var c=fs.collection(path),o=q(c);o.path=path;o.doc=function(id){return docRef(path+'/'+(id||c.doc().id))};o.add=function(d){return P(c.add(d)).then(function(r){return docRef(path+'/'+r.id)})};return o}
  var db={doc:docRef,collection:colRef};
  var user={id:function(){return userP.then(function(u){return u.uid})},email:function(){return userP.then(function(u){return u.email})},can:function(){return Promise.resolve(true)},isOwner:function(){return Promise.resolve(false)},canEdit:function(){return Promise.resolve(true)}};
  window.claude={use:function(n){return userP.then(function(){return n==='db'?db:n==='user'?user:null})}};
  /* ---------- tela de entrar ---------- */
  var css=document.createElement('style');css.textContent=
  '.glog{position:fixed;inset:0;z-index:260;display:flex;align-items:center;justify-content:center;text-align:center;color:#ebe4d6;font-family:"Noto Sans",sans-serif;background:radial-gradient(ellipse 60% 50% at 30% 20%,#2a2238 0%,transparent 60%),radial-gradient(ellipse 50% 60% at 80% 85%,#1d2c46 0%,transparent 60%),radial-gradient(ellipse at 50% 50%,#14121c 0%,#08080c 75%);transition:opacity .6s}'+
  '.glog.out{opacity:0;pointer-events:none}.glog .gi{display:grid;justify-items:center;gap:14px;padding:24px;animation:wUp .9s ease both}'+
  '.glog h1{font-family:Cinzel,serif;font-weight:800;font-size:clamp(36px,6vw,64px);margin:0;color:#f3e6c6;text-shadow:0 0 40px rgba(198,161,91,.35)}'+
  '.glog p{margin:0;font-family:"IM Fell English",Georgia,serif;font-style:italic;font-size:20px;color:#a99f8c;max-width:36ch}'+
  '.glog .gb{display:inline-flex;align-items:center;gap:12px;margin-top:10px;min-height:54px;padding:0 26px;border-radius:999px;border:1px solid #c6a15b;background:#f3e6c6;color:#1a1408;font:700 16px "Noto Sans",sans-serif;cursor:pointer;box-shadow:0 10px 30px rgba(198,161,91,.25)}'+
  '.glog .gb:hover{transform:translateY(-2px)}.glog .gb svg{width:22px;height:22px}.glog .ge{color:#e88a72;font-size:14px;min-height:20px}'+
  '.glog .gc{width:84px;height:84px;color:#c6a15b;filter:drop-shadow(0 0 20px rgba(198,161,91,.5))}'+
  '.gout{position:fixed;left:12px;bottom:12px;z-index:205;border:1px solid rgba(243,230,198,.3);background:rgba(8,8,12,.6);color:#cfc6b4;border-radius:999px;padding:6px 14px;font:600 12px "Noto Sans",sans-serif;cursor:pointer}';
  document.head.appendChild(css);
  var G='<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
  var box=null;
  function showLogin(){if(box)return;box=document.createElement('div');box.className='glog';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');
    box.innerHTML='<div class="gi"><svg class="gc" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M8 10c5-2 10-2 16 1v30c-6-3-11-3-16-1zM40 10c-5-2-10-2-16 1v30c6-3 11-3 16-1z"/><path d="M24 4c2 2 2 4 0 5-2-1-2-3 0-5z"/></svg><h1>Grimório</h1><p>Antes de abrir o livro, diga ao guardião quem bate à porta.</p><button type="button" class="gb">'+G+'Entrar com Google</button><span class="ge" role="alert"></span></div>';
    document.body.appendChild(box);
    box.querySelector('.gb').onclick=function(){var pr=new firebase.auth.GoogleAuthProvider();pr.setCustomParameters({prompt:'select_account'});
      auth.signInWithPopup(pr).catch(function(e){if(e&&(e.code==='auth/popup-blocked'||e.code==='auth/operation-not-supported-in-this-environment'))return auth.signInWithRedirect(pr);box.querySelector('.ge').textContent='Não deu para entrar ('+((e&&e.code)||'erro')+'). Tente de novo.'})}}
  function hideLogin(){if(!box)return;var b=box;box=null;b.classList.add('out');setTimeout(function(){b.remove()},600)}
  auth.getRedirectResult().catch(function(){});
  auth.onAuthStateChanged(function(u){
    if(u){window.GRIM_FB.user=u;hideLogin();resolveUser(u);
      if(!document.querySelector('.gout')){var o=document.createElement('button');o.type='button';o.className='gout';o.textContent='Sair ('+(u.email||'conta')+')';o.title='Sair da conta Google';o.onclick=function(){auth.signOut().then(function(){try{sessionStorage.clear()}catch(e){}location.reload()})};
        var add=function(){document.body.appendChild(o)};document.body?add():document.addEventListener('DOMContentLoaded',add)}}
    else{var go=function(){showLogin()};document.body?go():document.addEventListener('DOMContentLoaded',go)}});
})();
