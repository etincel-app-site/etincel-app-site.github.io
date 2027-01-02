/* Étincel' : formulaire « Commander » (site). Fichier isolé : chargé seulement quand l'interrupteur « Commande PayPal automatique »
   (Sheet de gestion › Messages) est à 1. Pour le retirer : supprime ce fichier et les lignes marquées COMMANDE dans tarifs.html.
   Envoie : identifiant + e-mail + choix au Sheet de gestion, qui calcule le montant lui-même, t'écrit et écrit à la personne. */
(function () {
  'use strict';
  var ouvert = null;

  function el(tag, texte, parent, css) {
    var e = document.createElement(tag);
    if (texte) e.textContent = texte;
    if (css) e.style.cssText = css;
    if (parent) parent.appendChild(e);
    return e;
  }
  function euros(n) { return String(Math.round(n * 100) / 100).replace('.', ','); }

  function fermer() {
    if (!ouvert) return;
    document.removeEventListener('keydown', ouvert.touche, true);
    if (ouvert.fond.parentNode) ouvert.fond.parentNode.removeChild(ouvert.fond);
    if (ouvert.retour && ouvert.retour.focus) { try { ouvert.retour.focus(); } catch (e) { /* sans importance */ } }
    ouvert = null;
  }

  /** o = {url, codes[], libelle, total, rep, image} */
  function ouvrir(o) {
    fermer();
    var retour = document.activeElement;
    var fond = el('div', '', document.body, 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:10000;background:rgba(31,58,64,.55);display:flex;align-items:flex-start;justify-content:center;padding:14px;overflow:auto');
    var boite = el('div', '', fond, 'box-sizing:border-box;width:100%;max-width:460px;margin:auto;background:#fff;border-radius:18px;padding:20px;font-family:inherit;color:#1F3A40;font-size:15px;line-height:1.45');
    boite.setAttribute('role', 'dialog'); boite.setAttribute('aria-modal', 'true'); boite.setAttribute('aria-label', 'Commander');
    var touche = function (e) { if (e.key === 'Escape') { e.stopPropagation(); fermer(); } };
    document.addEventListener('keydown', touche, true);
    fond.addEventListener('click', function (e) { if (e.target === fond) fermer(); });
    ouvert = {fond: fond, touche: touche, retour: retour};

    el('h2', 'Commander', boite, 'margin:0 0 6px;font-size:22px;color:#0B7285');
    var resume = el('p', '', boite, 'margin:0 0 12px');
    resume.appendChild(document.createTextNode('Ton choix : '));
    el('b', o.libelle, resume);
    if (o.total > 0) resume.appendChild(document.createTextNode(' · environ ' + euros(o.total) + ' €. Le montant exact est calculé avec ton identifiant : ce que tu as déjà est déduit.'));

    var champCss = 'box-sizing:border-box;width:100%;min-height:44px;border:1.5px solid #B7C3C7;border-radius:12px;padding:0 12px;font:inherit;font-size:16px;background:#fff';
    var form = el('form', '', boite);
    form.noValidate = true;

    // identifiant + petit « ? » avec la capture
    var l1 = el('label', 'Ton identifiant', form, 'display:block;font-weight:700;margin:6px 0 4px');
    var ligne = el('div', '', form, 'display:flex;gap:8px;align-items:center');
    var id = el('input', '', ligne, champCss + ';flex:1;min-width:0;letter-spacing:1px');
    id.type = 'text'; id.maxLength = 40; id.autocomplete = 'off'; id.value = o.rep || ''; id.placeholder = '12 caractères (appli › Profil)'; id.setAttribute('aria-label', 'Ton identifiant');
    l1.htmlFor = id.id = 'cmd-id';
    var qm = el('button', '?', ligne, 'flex:none;width:30px;height:30px;border-radius:50%;border:2px solid #0B7285;background:#fff;color:#0B7285;font:inherit;font-weight:800;font-size:15px;padding:0;cursor:pointer');
    qm.type = 'button'; qm.setAttribute('aria-label', 'Où trouver mon identifiant ?'); qm.setAttribute('aria-expanded', 'false');
    var aide = el('div', '', form, 'margin:8px 0 0;padding:12px 14px;border:1.5px solid #D5E3E6;border-radius:14px;background:#F4FAFB;font-size:14px');
    aide.hidden = true;
    var tx = el('p', '', aide, 'margin:0 0 10px');
    tx.innerHTML = '<b>Où trouver ton identifiant ?</b><br>1. Dans l\'appli, touche l\'icône personne, en haut à droite.<br>2. Dans « Mes options », repère « Mon identifiant » : ce sont 12 caractères. Touche « Copier », puis colle-le ici.';
    if (o.image) {
      var img = el('img', '', aide, 'display:block;max-width:100%;width:280px;height:auto;border-radius:12px;border:1px solid #D5E3E6');
      img.src = o.image; img.loading = 'lazy'; img.alt = 'Page Profil de l\'appli : l\'icône personne en haut à droite (1) et l\'identifiant à côté de « Mon identifiant » dans « Mes options » (2), entourés.';
      el('p', 'L\'identifiant de la capture est un exemple.', aide, 'margin:8px 0 0;font-size:13px;color:#4B5D63');
    }
    qm.addEventListener('click', function () { aide.hidden = !aide.hidden; qm.setAttribute('aria-expanded', aide.hidden ? 'false' : 'true'); });

    var l2 = el('label', 'Ton e-mail', form, 'display:block;font-weight:700;margin:14px 0 4px');
    var mail = el('input', '', form, champCss);
    mail.type = 'email'; mail.autocomplete = 'email'; mail.maxLength = 120; mail.placeholder = 'prenom@exemple.fr'; l2.htmlFor = mail.id = 'cmd-mail';

    var lc = el('label', '', form, 'display:flex;gap:10px;align-items:flex-start;margin:14px 0 0;font-size:14px;cursor:pointer');
    var case_ = el('input', '', lc, 'flex:none;width:20px;height:20px;margin:2px 0 0');
    case_.type = 'checkbox';
    var tc = el('span', '', lc);
    tc.appendChild(document.createTextNode('J\'accepte que mon e-mail et mon identifiant servent à m\'envoyer le lien de paiement et à activer mon profil. Ils sont gardés 12 mois, puis supprimés. '));
    var lien = el('a', 'En savoir plus', tc, 'color:#0B7285');
    lien.href = 'consentement.html'; lien.target = '_blank'; lien.rel = 'noopener';

    var msg = el('p', '', form, 'margin:12px 0 0;min-height:20px;font-weight:600;color:#B3261E');
    msg.setAttribute('aria-live', 'polite');
    var bas = el('div', '', form, 'display:flex;flex-wrap:wrap;gap:10px;margin-top:10px');
    var ok = el('button', 'Commander', bas, 'flex:1 1 180px;min-height:48px;border-radius:24px;border:0;background:#0B7285;color:#fff;font:inherit;font-weight:800;font-size:16px;cursor:pointer');
    ok.type = 'submit';
    var non = el('button', 'Annuler', bas, 'min-height:48px;padding:0 20px;border-radius:24px;border:2px solid #0B7285;background:#fff;color:#0B7285;font:inherit;font-weight:800;font-size:16px;cursor:pointer');
    non.type = 'button'; non.addEventListener('click', fermer);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var rep = id.value.trim().toLowerCase(), adr = mail.value.trim();
      msg.style.color = '#B3261E';
      if (!/^[0-9a-f]{12}$/.test(rep)) { msg.textContent = 'L\'identifiant fait 12 caractères (chiffres et lettres de a à f) : copie-le depuis ton profil dans l\'appli.'; id.focus(); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(adr)) { msg.textContent = 'Cette adresse e-mail ne semble pas valide.'; mail.focus(); return; }
      if (!case_.checked) { msg.textContent = 'Coche la case pour que nous puissions t\'écrire.'; case_.focus(); return; }
      ok.disabled = true; ok.style.opacity = '.6'; msg.style.color = '#4B5D63'; msg.textContent = 'Un instant…';
      var q = '?commander=1&rep=' + encodeURIComponent(rep) + '&email=' + encodeURIComponent(adr) + '&choix=' + encodeURIComponent(o.codes.join(',')) + '&consent=1&src=site&direct=1';
      fetch(o.url + q).then(function (r) { return r.json(); }).then(function (r) {
        if (!r || !r.ok) { ok.disabled = false; ok.style.opacity = ''; msg.style.color = '#B3261E'; msg.textContent = (r && r.err) || 'La commande n\'a pas pu partir. Réessaie, ou écris-nous.'; return; }
        if (r.lien && /^https:\/\/checkout\.stripe\.com\//.test(r.lien)) { boite.textContent = ''; el('p', 'Ouverture de la page de paiement sécurisée…', boite, 'margin:0 0 10px;font-weight:700'); window.location.href = r.lien; return; }
        boite.textContent = '';
        el('h2', 'C\'est envoyé', boite, 'margin:0 0 8px;font-size:22px;color:#1B7A3E');
        var p = el('p', '', boite, 'margin:0 0 10px');
        p.appendChild(document.createTextNode('Nous avons écrit à '));
        el('b', adr, p);
        p.appendChild(document.createTextNode(' : tu y trouveras le bouton pour régler '));
        el('b', euros(r.montant) + ' €', p);
        p.appendChild(document.createTextNode('. Regarde aussi dans les courriers indésirables.'));
        el('p', 'Une fois ton paiement reçu, ton profil est activé à la main et tu es prévenu·e par e-mail.', boite, 'margin:0 0 14px');
        var f = el('button', 'Fermer', boite, 'min-height:48px;padding:0 26px;border-radius:24px;border:0;background:#0B7285;color:#fff;font:inherit;font-weight:800;font-size:16px;cursor:pointer');
        f.type = 'button'; f.addEventListener('click', fermer); f.focus();
      }).catch(function () { ok.disabled = false; ok.style.opacity = ''; msg.style.color = '#B3261E'; msg.textContent = 'Connexion impossible pour le moment : réessaie, ou écris-nous.'; });
    });
    (o.rep ? mail : id).focus();
  }

  window.CommandePayPal = {ouvrir: ouvrir, fermer: fermer};
})();
