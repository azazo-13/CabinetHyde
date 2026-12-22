(() => {
  const config = window.CABINET_CONFIG || { WEB_APP_URL: '' };
  const session = window.CABINET_SESSION;
  const authenticated = !!(session && session.authenticated === true);
  const role = authenticated && typeof session.role === 'string' ? session.role.trim().toLowerCase() : '';
  const demo = !String(config.WEB_APP_URL || '').trim();
  // Fail closed: preview state is never an identity or authorization source.
  const isAdmin = !demo && authenticated && role === 'admin';
  window.CABINET_DEMO = demo;
  window.CABINET_IS_ADMIN = isAdmin;
  const groups = [
    { id:'cabinet', label:'Espace du cabinet', items:[['index.html','⌂','Accueil'],['dossiers.html','§','Dossiers'],['nouveau-dossier.html','＋','Nouveau dossier'],['consultation-dossiers.html','⌕','Consulter les dossiers'],['facturer-dossier.html','€','Créer une facture'],['gestion-factures.html','▤','Gestion des factures'],['depenses-charges.html','↘','Dépenses & charges']] },
    { id:'admin', label:'Administration', adminOnly:true, items:[['gestion-cabinet.html','⚙','Gestion du cabinet',true],['gestion-globale.html','◫','Gestion globale',true],['gestion-acces.html','♙','Accès & utilisateurs',true],['gestion-acces-gsheet.html','▤','Accès — tableur',true],['suppressions.html','⌫','Gestion des suppressions',true],['administration.html','⚙','Administration',true],['compteurs.html','#','Gestion des compteurs',true],['drive.html','▱','Vérification Google Drive',true]] }
  ];
  const target = document.querySelector('[data-sidebar]');
  const path = location.pathname.endsWith('/') ? location.pathname + 'index.html' : location.pathname;
  const prefix = '';
  const user = authenticated && session.user && typeof session.user === 'object' ? session.user : {};
  const first = typeof user.firstName === 'string' && user.firstName.trim() ? user.firstName.trim() : 'Non disponible';
  const last = typeof user.lastName === 'string' && user.lastName.trim() ? user.lastName.trim() : 'Non disponible';
  const escapeHtml = value => String(value).replace(/[&<>\"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[char]));
  const roleLabel = authenticated ? (session.role || 'Rôle non précisé') : (demo ? 'Aperçu · non connecté' : 'Session indisponible');
  if (target) {
    const brand = `<div class="brand"><span class="brand-mark">H</span><span><strong>CABINET HYDE</strong><small>ESPACE DE GESTION</small></span></div><section class="identity-card" aria-label="Identité de l’utilisateur"><div class="identity-avatar" aria-hidden="true">${authenticated ? '♙' : '·'}</div><div class="identity-fields"><div><span>Prénom</span><strong>${escapeHtml(first)}</strong></div><div><span>Nom</span><strong>${escapeHtml(last)}</strong></div><div><span>Rôle</span><strong>${escapeHtml(roleLabel)}</strong></div></div></section>`;
    const menus = groups.filter(g => !g.adminOnly || isAdmin).map(group => {
      const active = group.items.some(([href]) => new URL(prefix + href, location.href).pathname === path);
      const links = group.items.filter(([, , , adminOnly]) => !adminOnly || isAdmin).map(([href, icon, label]) => {
        const url = prefix + href;
        const selected = new URL(url, location.href).pathname === path;
        return `<a class="side-link ${selected ? 'active' : ''}" href="${url}"${selected ? ' aria-current="page"' : ''}><span class="nav-icon" aria-hidden="true">${icon}</span><span>${label}</span></a>`;
      }).join('');
      return `<details class="nav-group"${active ? ' open' : ''}><summary>${group.label}<span class="nav-chevron" aria-hidden="true">⌄</span></summary><div class="nav-group-links">${links}</div></details>`;
    }).join('');
    target.innerHTML = brand + `<nav class="nav-groups" aria-label="Rubriques">${menus}</nav><div class="sidebar-bottom"><div class="role-note">${demo ? 'Aperçu local · aucune session authentifiée.' : authenticated ? 'Identité de session disponible.' : 'Session authentifiée indisponible.'}</div><a class="logout-link" href="${prefix}connexion.html"><span aria-hidden="true">↗</span> Connexion / aperçu</a></div>`;
    target.querySelectorAll('.nav-group').forEach(group => group.addEventListener('toggle', () => {
      if (group.open) target.querySelectorAll('.nav-group').forEach(other => { if (other !== group) other.open = false; });
    }));
  }
  const mobile = document.querySelector('.menu-toggle');
  if (mobile) mobile.addEventListener('click', () => document.body.classList.toggle('nav-open'));
  document.addEventListener('click', event => {
    if (document.body.classList.contains('nav-open') && !event.target.closest('[data-sidebar]') && !event.target.closest('.menu-toggle')) document.body.classList.remove('nav-open');
  });
  window.hydeToast = message => {
    let region = document.querySelector('.toast-region');
    if (!region) { region = document.createElement('div'); region.className = 'toast-region'; region.setAttribute('aria-live', 'polite'); document.body.append(region); }
    const toast = document.createElement('div'); toast.className = 'toast'; toast.textContent = message; region.append(toast); window.setTimeout(() => toast.remove(), 3500);
  };
  document.querySelectorAll('[data-demo-action]').forEach(button => button.addEventListener('click', event => {
    event.preventDefault(); const email=document.getElementById('email'); if (email && /ENREGISTRER LES COORDONNÉES/i.test(button.textContent)) { email.setCustomValidity(/^@[^\s@]+$/.test(email.value) ? '' : 'Adresse e-mail obligatoire : saisissez @ suivi d’au moins un caractère, sans espace ni autre @ (ex. @nom).'); if (!email.reportValidity()) return; } window.hydeToast(demo ? 'Aperçu de démonstration : aucune donnée n’est envoyée.' : 'Action prête à être raccordée au service du cabinet.');
  }));
  document.querySelectorAll('form[data-demo-form]').forEach(form => form.addEventListener('submit', event => {
    event.preventDefault(); const email=form.querySelector('#email'); if (email) { email.setCustomValidity(/^@[^\s@]+$/.test(email.value) ? '' : 'Adresse e-mail obligatoire : saisissez @ suivi d’au moins un caractère, sans espace ni autre @ (ex. @nom).'); if (!form.reportValidity()) return; } window.hydeToast(demo ? 'Aperçu de démonstration : aucune donnée n’est envoyée.' : 'Formulaire prêt à être raccordé au service du cabinet.');
  }));
  if (document.body.dataset.admin === 'true' && !isAdmin) {
    const overlay = document.createElement('div'); overlay.className = 'security-overlay'; overlay.setAttribute('role', 'dialog'); overlay.setAttribute('aria-modal', 'true');
    overlay.innerHTML = `<section class="security-card"><div class="security-eyebrow">ACCÈS RESTREINT · APERÇU UI</div><h2>Rubrique indisponible</h2><div class="security-alert">Aucune session authentifiée avec un rôle administrateur n’a été confirmée. Cette vérification côté interface n’est pas une autorisation serveur.</div><div class="button-row"><a class="button button-light" href="${prefix}index.html">Retour à l’accueil</a></div><div class="security-footer">CABINET HYDE · CONTRÔLE D’INTERFACE UNIQUEMENT</div></section>`;
    document.body.append(overlay);
  }
})();
