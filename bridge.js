/* RPC Cabinet Hyde: uniquement POST HTTPS vers le relais de confiance. Jamais de JSONP. */
(() => {
  'use strict';
  const cfg=window.CABINET_CONFIG||{}, endpoint=String(cfg.RELAY_URL||'').trim(), KEY='HYDE_JETON';
  const allowed=new Set(["creerFactureDepuisFormulaire","depensesBasculerStatut","depensesEnregistrer","depensesObtenirListe","depensesSupprimer","hydeConnexion","hydeCreerDossier","hydeCreerUtilisateur","hydeDeconnexion","hydeEffectifsBasculerStatut","hydeEffectifsEnregistrerAvocat","hydeEffectifsEnregistrerGrade","hydeEffectifsObtenirDonnees","hydeEffectifsObtenirParametres","hydeEffectifsSupprimerAvocat","hydeEffectifsSupprimerGrade","hydeEnregistrerModificationConsultation","hydeEnregistrerParametresFinanciers","hydeEnregistrerSessionUtilisateur","hydeEnregistrerTarifPrestation","hydeExecuterActionAdministration","hydeGFEnregistrerPaiement","hydeGFListerFactures","hydeGFModifierInformationsFacture","hydeGFModifierStatut","hydeGFObtenirDetailFacture","hydeGFOuvrirDocument","hydeListerUtilisateurs","hydeModifierEtatUtilisateur","hydeObtenirDetailsConsultation","hydeObtenirDonneesSuppressions","hydeObtenirDossiersConsultation","hydeObtenirOptions","hydeObtenirParametresFinanciers","hydeObtenirTarifsPrestations","hydeOuvrirGestionAcces","hydeReinitialiserCodeUtilisateur","hydeGenererCodeRecuperationUtilisateur","hydeReinitialiserPINAvecCodeRecuperation","hydeRemettreCompteursAZero","hydeRetourGestionCabinet","hydeRevoquerSessionsUtilisateur","hydeRevoquerToutesLesSessions","hydeSupprimerDossiersSelectionnes","hydeSupprimerFacturesSelectionnees","hydeSupprimerTarifPrestation","hydeVerifierAccesGestion","hydeVerifierDrive","hydeVerifierMaSession","obtenirDossiersFacturation"]);
  function token(){try{return sessionStorage.getItem(KEY)||''}catch(_){return ''}}
  function emailValide(v){return typeof v==='string' && /^@[^\\s@]+$/.test(v)}
  async function call(name,args){
    if(!allowed.has(name)) throw Error('Fonction RPC non autorisée dans le client.');
    if(!endpoint) throw Error('Service indisponible : aucun relais HTTPS configuré. Aucune donnée locale de démonstration n’est utilisée.');
    let url;try{url=new URL(endpoint)}catch(_){throw Error('URL de relais invalide.')}
    if(url.protocol!=='https:'||url.username||url.password||url.search||url.hash) throw Error('Le relais doit être une URL HTTPS sans identifiants ni paramètres.');
    if(name==='hydeCreerDossier' && (!args[0]||!emailValide(args[0].email))) throw Error('Adresse du client obligatoire : @nom, sans espace ni autre @.');
    if(name==='hydeEnregistrerModificationConsultation' && args[1]==='client' && (!args[2]||!emailValide(args[2].email))) throw Error('Adresse du client obligatoire : @nom, sans espace ni autre @.');
    const publicCall=name==='hydeConnexion'||name==='hydeReinitialiserPINAvecCodeRecuperation';
    const response=await fetch(endpoint,{method:'POST',mode:'cors',credentials:'omit',cache:'no-store',redirect:'follow',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({action:name,args,token:publicCall?'':token()})});
    if(!response.ok) throw Error('Relais indisponible (HTTP '+response.status+').');
    const raw=await response.text();let envelope;try{envelope=JSON.parse(raw)}catch(_){throw Error('Réponse invalide du relais.');}
    if(!envelope||envelope.success!==true) throw Error(envelope&&envelope.message||'Appel RPC refusé.');
    return Object.prototype.hasOwnProperty.call(envelope,'data')?envelope.data:envelope;
  }
  const chain={success:null,failure:null,withSuccessHandler(fn){this.success=fn;return this},withFailureHandler(fn){this.failure=fn;return this}};
  const run=new Proxy(chain,{get(t,k){if(k in t)return t[k];if(typeof k!=='string')return;return(...args)=>{call(k,args).then(v=>t.success&&t.success(v)).catch(e=>t.failure? t.failure(e):console.error(e));}}});
  window.HydeBridge={run,call,ready:!!endpoint,protectPage({admin=false}={}){if(location.pathname.endsWith('/connexion.html'))return;const method=admin?'hydeVerifierAccesGestion':'hydeVerifierMaSession';call(method,[token()]).then(r=>{if(!r||!r.success)throw Error('Session refusée')}).catch(()=>{try{sessionStorage.removeItem(KEY)}catch(_){}location.replace('connexion.html')})},logout(){const t=token();try{sessionStorage.removeItem(KEY);sessionStorage.removeItem('HYDE_EXPIRATION');sessionStorage.removeItem('HYDE_UTILISATEUR')}catch(_){}if(t)call('hydeDeconnexion',[t]).catch(()=>{});location.replace('connexion.html')}};
  window.google=window.google||{};window.google.script=window.google.script||{};window.google.script.run=run;
  // Le menu reste informatif uniquement. Cette vérification n'accorde aucune autorisation.
})();
