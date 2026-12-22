(() => {
  'use strict';
  const source = typeof document.currentScript?.src === 'string' && document.currentScript.src.includes('/source-pages/');
  const prefix = source ? '../' : '';
  const items = [
    ['source-pages/connexion.html','⌑','Connexion PIN',false],['index.html','⌂','Tableau de bord',false],
    ['source-pages/nouveau-dossier.html','＋','Nouveau dossier',false],['source-pages/consultation-dossiers.html','§','Consulter les dossiers',false],
    ['source-pages/facturer-dossier.html','€','Créer une facture',false],['source-pages/gestion-factures.html','▤','Gestion des factures',false],
    ['source-pages/depenses-charges.html','↘','Dépenses & charges',true],['source-pages/gestion-acces.html','♙','Accès & utilisateurs',true],
    ['source-pages/suppressions.html','⌫','Gestion des suppressions',true]
  ];
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  window.hydeToast = message => { let r=document.querySelector('.toast-region'); if(!r){r=document.createElement('div');r.className='toast-region';r.setAttribute('aria-live','polite');document.body.append(r)} const t=document.createElement('div');t.className='toast';t.textContent=message;r.append(t);setTimeout(()=>t.remove(),5000); };
  async function init() {
    const isDashboard = location.pathname.endsWith('/index.html') || location.pathname === '/';
    if (isDashboard) return; // index.html is the PIN/dashboard shell; never redirect it to itself.
    const loginPage = location.pathname.endsWith('/connexion.html');
    const sidebar=document.querySelector('[data-sidebar]');
    if(loginPage) { if(HydeBridge.getToken()) { try { await HydeBridge.session(false); location.replace(prefix+'index.html'); return; } catch(_) { HydeBridge.clearSession(); } } return; }
    let user;
    try { user=await HydeBridge.session(false); }
    catch(e) { HydeBridge.clearSession(); const msg=document.createElement('div');msg.className='security-overlay';msg.setAttribute('role','alert');msg.innerHTML=`<section class="security-card"><h2>Session expirée</h2><p>${esc(e.message)}</p><a class="button button-light" href="${prefix}index.html">Retour à la connexion</a></section>`;document.body.append(msg);return; }
    const isAdmin=String(user.role||'').toUpperCase()==='ADMIN';
    if(document.body.dataset.admin==='true') {
      try { user=await HydeBridge.session(true); }
      catch(e) { const msg=document.createElement('div');msg.className='security-overlay';msg.setAttribute('role','alert');msg.innerHTML=`<section class="security-card"><h2>Accès refusé</h2><p>${esc(e.message)}</p><a class="button button-light" href="${prefix}index.html">Retour au tableau de bord</a></section>`;document.body.append(msg);return; }
    }
    const parts=String(user.nom||user.nomComplet||'').trim().split(/\s+/); const first=String(user.prenom||user.firstName||parts[0]||'Non disponible'); const last=String(user.nomFamille||user.lastName||(parts.length>1?parts.slice(1).join(' '):'Non disponible'));
    const role=String(user.role||'Utilisateur');
    if(sidebar){const visible=items.filter(x=>!x[3]||isAdmin);sidebar.innerHTML=`<div class="brand"><span class="brand-mark">H</span><span><strong>CABINET HYDE</strong><small>ESPACE DE GESTION</small></span></div><section class="identity-card" aria-label="Identité vérifiée"><div class="identity-avatar" aria-hidden="true">♙</div><div class="identity-fields"><div><span>Prénom</span><strong>${esc(first)}</strong></div><div><span>Nom</span><strong>${esc(last)}</strong></div><div><span>Rôle</span><strong>${esc(role)}</strong></div></div></section><nav class="nav-groups" aria-label="Rubriques"><div class="nav-group-links">${visible.filter(x=>x[0]!=='source-pages/connexion.html').map(([href,icon,label])=>`<a class="side-link" href="${prefix+href}"><span class="nav-icon" aria-hidden="true">${icon}</span><span>${label}</span></a>`).join('')}</div></nav><div class="sidebar-bottom"><div class="role-note">Session validée par le serveur.</div><button class="logout-link" type="button" data-hyde-logout>↗ Déconnexion</button></div>`; sidebar.querySelector('[data-hyde-logout]').addEventListener('click',()=>HydeBridge.logout()); }
    const mobile=document.querySelector('.menu-toggle'); if(mobile) mobile.addEventListener('click',()=>document.body.classList.toggle('nav-open'));
    const name=user.nomComplet||user.nom||first+(last!=='Non disponible'?' '+last:''); document.querySelectorAll('[data-profile-name]').forEach(el=>el.textContent=name);
  }
  document.addEventListener('DOMContentLoaded',()=>init());
})();
