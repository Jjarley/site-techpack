/* Expérience client et intelligence (site de test, sans serveur).
   Chaque bloc s'active seulement sur la page qui contient les éléments attendus. */
(function(){
"use strict";
var $ = function(s, r){ return (r || document).querySelector(s); };
var $$ = function(s, r){ return [].slice.call((r || document).querySelectorAll(s)); };
var esc = function(t){ return String(t).replace(/[&<>"']/g, function(c){ return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
var page = (location.pathname.split("/").pop() || "index.html").toLowerCase();
var ONAME = { E: "Essentiel", S: "Standard", A: "Atelier" }, TINC = { E: 4, S: 5, A: 6 }, CINC = { E: 2, S: 3, A: 4 };

/* ---------- 1. Demande de devis : offre pré-choisie, fichiers vérifiés, vérification automatique ---------- */
if (page === "commande.html" && $("#send-btn")) {
  var qo = (location.search.match(/[?&]offre=([ESA])/) || [])[1];
  if (qo) { var ob = $('[data-action="offer"][data-o="' + qo + '"]'); if (ob) setTimeout(function(){ ob.click(); }, 0); }

  /* Fichiers */
  var fi = $('input[type="file"]');
  var OKX = ["pdf", "jpg", "jpeg", "png", "webp", "heic", "svg", "ai", "dxf", "plt", "xlsx", "xls", "csv", "zip"], MAXMB = 25, MAXN = 10;
  var kept = [];
  if (fi) {
    fi.setAttribute("accept", OKX.map(function(x){ return "." + x; }).join(","));
    var hint = document.createElement("p"); hint.className = "xp-hint";
    hint.textContent = "Formats acceptés : PDF, JPG, PNG, WEBP, HEIC, SVG, AI, DXF, PLT, Excel, CSV, ZIP · " + MAXMB + " Mo maximum par fichier · " + MAXN + " fichiers maximum.";
    var list = document.createElement("ul"); list.className = "xp-files"; list.setAttribute("aria-live", "polite");
    fi.parentNode.insertAdjacentElement("afterend", list); fi.parentNode.insertAdjacentElement("afterend", hint);
    var drawFiles = function(rejected){
      list.innerHTML = kept.map(function(f, i){ return '<li><span>✓ ' + esc(f.name) + ' <small>' + (f.size / 1048576).toFixed(1).replace(".", ",") + ' Mo</small></span><button type="button" data-xp-rm="' + i + '" aria-label="Retirer ' + esc(f.name) + '">Retirer</button></li>'; }).join("")
        + (rejected || []).map(function(r){ return '<li class="bad"><span>✗ ' + esc(r[0]) + ' <small>' + esc(r[1]) + '</small></span></li>'; }).join("");
      try { var dt = new DataTransfer(); kept.forEach(function(f){ dt.items.add(f); }); fi.files = dt.files; } catch(e){}
      checks();
    };
    fi.addEventListener("change", function(){
      var rej = [];
      [].slice.call(fi.files || []).forEach(function(f){
        var ext = (f.name.split(".").pop() || "").toLowerCase();
        if (kept.some(function(k){ return k.name === f.name && k.size === f.size; })) return;
        if (OKX.indexOf(ext) < 0) rej.push([f.name, "format non accepté"]);
        else if (f.size > MAXMB * 1048576) rej.push([f.name, "plus de " + MAXMB + " Mo"]);
        else if (kept.length >= MAXN) rej.push([f.name, "limite de " + MAXN + " fichiers atteinte"]);
        else kept.push(f);
      });
      drawFiles(rej);
    });
    list.addEventListener("click", function(e){ var b = e.target.closest("[data-xp-rm]"); if (!b) return; kept.splice(+b.getAttribute("data-xp-rm"), 1); drawFiles(); });
  }

  /* Vérification automatique */
  var box = document.createElement("section"); box.className = "xp-checks"; box.setAttribute("aria-live", "polite");
  box.innerHTML = '<p class="xp-k">Vérification automatique de votre demande</p><ul id="xp-checks"></ul><p class="xp-hint" style="margin:8px 0 0">Ces conseils ne bloquent pas l’envoi.</p>'; box.hidden = true;
  var sb = $("#send-btn"); sb.parentNode.insertBefore(box, sb);
  var TYPOS = { "gmial.com": "gmail.com", "gmai.com": "gmail.com", "gmail.fr": "gmail.com", "gamil.com": "gmail.com", "hotmial.com": "hotmail.com", "hotmail.fe": "hotmail.fr", "outlok.com": "outlook.com", "yaho.fr": "yahoo.fr", "orange.f": "orange.fr", "icloud.fr": "icloud.com" };
  var checks = function(){
    var out = [];
    var off = ($('[data-action="offer"][aria-checked="true"]') || {}).getAttribute ? $('[data-action="offer"][aria-checked="true"]').getAttribute("data-o") : "S";
    var sizes = $$('#size-chips [data-action="size-toggle"][aria-checked="true"]').map(function(b){ return b.getAttribute("data-z"); });
    var base = ($("#size-base") || {}).value;
    var n = parseInt(($("#count") || {}).textContent, 10) || 1;
    var cols = parseInt(($("#cols") || {}).textContent, 10) || CINC[off];
    var month = ($('input[type="month"]') || {}).value;
    var mail = (($('[data-req="email"]') || {}).value || "").trim().toLowerCase();
    var remark = (($("textarea") || {}).value || "").trim();
    // Tailles
    if (sizes.length < 4) out.push(["warn", "Tailles : " + sizes.length + " sur 4 minimum. Ajoutez des tailles pour pouvoir envoyer la demande."]);
    else {
      var extra = Math.max(0, sizes.length - TINC[off]);
      out.push(["ok", sizes.length + " tailles (" + sizes[0] + " à " + sizes[sizes.length - 1] + ")" + (extra ? ", dont " + extra + " en plus de l’offre " + ONAME[off] + " (+" + extra * 40 + " € HT par modèle)." : ", incluses dans l’offre " + ONAME[off] + ".")]);
      if (base && (base === sizes[0] || base === sizes[sizes.length - 1])) out.push(["info", "Taille de base " + base + " en bord de gamme : la gradation est plus fiable avec une taille de base au milieu."]);
    }
    // Colorways / modèles
    if (cols > CINC[off]) { var better = off === "E" && cols >= 3 ? "S" : off === "S" && cols >= 4 ? "A" : ""; out.push(["info", cols + " colorways par modèle : " + (cols - CINC[off]) + " en plus (+20 € HT chacun)." + (better ? " L’offre " + ONAME[better] + " en inclut " + CINC[better] + "." : "")]); }
    if (n >= 3) out.push(["info", n + " modèles : précisez-le en remarque, une remise volume peut s’appliquer dès 3 pièces."]);
    // Lancement
    if (!month) out.push(["info", "Date de lancement : indiquez-la pour que le planning soit vérifié (réalisation + 3 à 4 semaines de marge)."]);
    else {
      var p = month.split("-"), launch = new Date(+p[0], +p[1] - 1, 1), now = new Date();
      var weeks = Math.round((launch - now) / (7 * 864e5));
      if (weeks < 0) out.push(["bad", "La date de lancement est déjà passée : vérifiez le mois choisi."]);
      else if (weeks < 7) out.push(["warn", "Lancement dans " + Math.max(weeks, 0) + " semaine" + (weeks > 1 ? "s" : "") + " : c’est serré. Comptez environ 4 semaines de réalisation, puis 3 à 4 semaines de marge avant la production. Pensez à l’option express."]);
      else out.push(["ok", "Lancement dans environ " + weeks + " semaines : le planning laisse la marge conseillée."]);
    }
    // E-mail
    var dom = mail.split("@")[1];
    if (dom && TYPOS[dom]) out.push(["warn", "E-mail : vouliez-vous écrire « @" + TYPOS[dom] + " » ?"]);
    // Fichiers et brief
    if (fi && !kept.length && remark.length < 20) out.push(["info", "Ajoutez un croquis, une photo ou une fiche matière : le devis sera plus précis et plus rapide."]);
    if (kept.length) out.push(["ok", kept.length + " fichier" + (kept.length > 1 ? "s joints et vérifiés." : " joint et vérifié.")]);
    var ic = { ok: "✓", info: "ℹ", warn: "!", bad: "✗" };
    out = out.filter(function(c){ return c[0] !== "ok"; });
    if (!out.length) out = [["ok", "Votre demande est complète."]];
    box.hidden = !touched;
    $("#xp-checks").innerHTML = out.map(function(c){ return '<li class="' + c[0] + '"><span aria-hidden="true">' + ic[c[0]] + '</span><span>' + esc(c[1]) + '</span></li>'; }).join("");
  };
  var t, touched = false; var later = function(e){ if (e && e.type !== "click" && e.target && e.target.closest && e.target.closest("form, #commande")) touched = true; if (e && e.type === "click" && e.target.closest && e.target.closest("#send-btn, #size-chips")) touched = true; clearTimeout(t); t = setTimeout(checks, 120); };
  document.addEventListener("input", later); document.addEventListener("change", later); document.addEventListener("click", later);
  checks();
}

/* ---------- 2. Offres : questionnaire de recommandation ---------- */
if (page === "offres.html") {
  var Q = [
    ["Votre pièce", [["Pièce simple : t-shirt, jupe, top", 0], ["Pièce intermédiaire : chemise, pantalon, robe", 1], ["Pièce construite : veste, manteau, doublure, entoilage", 2]]],
    ["Nombre de tailles", [["4 tailles", 0], ["5 tailles", 1], ["6 tailles ou plus", 2]]],
    ["Coloris par modèle", [["1 ou 2", 0], ["3", 1], ["4 ou plus", 2]]],
    ["Accompagnement", [["Le dossier me suffit", 0], ["Un appel de cadrage et des corrections", 1], ["Un suivi rapproché jusqu’au prototype", 2]]]
  ];
  var sec = document.createElement("section"); sec.className = "xp-quiz"; sec.id = "quelle-offre";
  sec.innerHTML = '<div class="xp-wrap"><p class="xp-k">Questionnaire · 30 secondes</p><h2>Quelle offre est faite pour vous ?</h2>'
    + Q.map(function(q, i){ return '<fieldset><legend>' + (i + 1) + '. ' + q[0] + '</legend><div class="xp-opts">' + q[1].map(function(o){ return '<button type="button" class="xp-opt" aria-pressed="false" data-q="' + i + '" data-v="' + o[1] + '">' + esc(o[0]) + '</button>'; }).join("") + '</div></fieldset>'; }).join("")
    + '<div class="xp-res" id="xp-res" aria-live="polite"><p>Répondez aux 4 questions pour voir l’offre conseillée.</p></div></div>';
  var anchor = $("footer") || $$("section").pop();
  if (anchor) anchor.parentNode.insertBefore(sec, anchor);
  var A = {};
  sec.addEventListener("click", function(e){
    var b = e.target.closest(".xp-opt"); if (!b) return; var qi = b.getAttribute("data-q");
    $$('.xp-opt[data-q="' + qi + '"]', sec).forEach(function(x){ x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
    A[qi] = +b.getAttribute("data-v");
    var done = Object.keys(A).length === Q.length, res = $("#xp-res");
    if (!done) { res.innerHTML = '<p>Encore ' + (Q.length - Object.keys(A).length) + ' question' + (Q.length - Object.keys(A).length > 1 ? "s" : "") + '.</p>'; return; }
    var lvl = Math.max(A[0], A[1], A[2], A[3]), k = ["E", "S", "A"][lvl];
    var why = [];
    if (A[0] === lvl) why.push(Q[0][1][A[0]][0].split(" :")[0].toLowerCase());
    if (A[1] === lvl) why.push(Q[1][1][A[1]][0]);
    if (A[2] === lvl) why.push(Q[2][1][A[2]][0] + " coloris");
    if (A[3] === lvl) why.push(Q[3][1][A[3]][0].toLowerCase());
    var P = { E: "300", S: "690", A: "1 190" };
    res.innerHTML = '<p class="xp-k" style="color:#E6C9A8">Offre conseillée</p><p class="xp-big">' + ONAME[k] + ' · ' + P[k] + ' € HT le modèle</p><p>' + TINC[k] + ' tailles et ' + CINC[k] + ' colorways inclus par modèle. Choisie pour : ' + esc(why.join(", ")) + '.</p><a class="xp-cta" href="commande.html?offre=' + k + '">Demander un devis ' + ONAME[k] + '</a><p style="margin-top:10px;font-size:12px;color:#CFC3B4">Conseil indicatif : Charley confirme l’offre dans votre devis.</p>';
  });
}

/* ---------- 3. Espace client : notifications, versions et téléchargement sécurisé ---------- */
if (page === "espace-client.html" && $("#documents")) {
  var docs = $("#documents"), inner = docs.firstElementChild || docs;
  var V = [
    ["Dessins techniques", [["v2", "8 déc. 2026", "Corrections de l’encolure et de la longueur de manche", "En cours de validation"], ["v1", "3 déc. 2026", "Première version", "Corrigée"]]],
    ["Barème de mesures gradé", [["v1", "5 déc. 2026", "Base 38, 5 tailles (34 à 42)", "Validé"]]]
  ];
  var blk = document.createElement("details"); blk.className = "xp-versions";
  blk.innerHTML = '<summary class="xp-k">Historique des versions</summary>' + V.map(function(d){ return '<div class="xp-doc"><p class="xp-dn">' + d[0] + '</p><ol>' + d[1].map(function(v, i){ return '<li' + (i ? ' class="old"' : '') + '><span class="xp-v">' + v[0] + '</span><span>' + v[1] + ' · ' + esc(v[2]) + '</span><span class="xp-st">' + v[3] + '</span><a href="#documents" data-xp-dl="' + d[0] + ' ' + v[0] + '">Télécharger</a></li>'; }).join("") + '</ol></div>'; }).join("")
    + '<p class="xp-hint">Téléchargement sécurisé : chaque lien est personnel et expire au bout de 7 jours. Les anciennes versions restent disponibles.</p><p class="xp-hint" id="xp-dl-msg" aria-live="polite"></p>';
  inner.appendChild(blk);
  blk.addEventListener("click", function(e){ var a = e.target.closest("[data-xp-dl]"); if (!a) return; e.preventDefault(); $("#xp-dl-msg").textContent = "Démo : « " + a.getAttribute("data-xp-dl") + " » serait téléchargé avec un lien personnel valable 7 jours."; });
}

/* ---------- 4. Paiement : signature électronique du devis ---------- */
if (page === "paiement.html" && $("[data-pay]")) {
  var host = $("[data-pay]"), sig = document.createElement("div"); sig.className = "xp-sign";
  sig.innerHTML = '<p class="xp-k">Signature électronique du devis D-2026-014</p><label for="xp-name">Tapez votre nom complet pour signer <span style="color:#9A3B24">*</span></label><input id="xp-name" type="text" autocomplete="name" placeholder="Prénom Nom">'
    + '<label class="xp-bpa"><input type="checkbox" id="xp-bpa"> Bon pour accord : j’accepte le devis D-2026-014 et les CGV.</label><p class="xp-sig" id="xp-sig" aria-live="polite"></p>';
  host.parentNode.insertBefore(sig, host);
  var payBtn = $("[data-pay]");
  var syncSig = function(){
    var nm = $("#xp-name").value.trim(), ok = nm.split(/\s+/).length >= 2 && nm.length >= 5 && $("#xp-bpa").checked;
    var d = new Date();
    $("#xp-sig").innerHTML = ok ? '<span class="xp-script">' + esc(nm) + '</span>Signé électroniquement le ' + d.toLocaleDateString("fr-FR") + ' à ' + d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) + '. La date, l’heure et l’adresse e-mail seront conservées comme preuve.' : "Signez pour pouvoir payer l’acompte.";
    if (payBtn) { payBtn.setAttribute("aria-disabled", ok ? "false" : "true"); payBtn.style.opacity = ok ? "" : ".45"; }
    return ok;
  };
  sig.addEventListener("input", syncSig); sig.addEventListener("change", syncSig);
  document.addEventListener("click", function(){ setTimeout(syncSig, 0); });
  if (payBtn) payBtn.addEventListener("click", function(e){ if (!syncSig()) { e.stopImmediatePropagation(); e.preventDefault(); $("#xp-name").focus(); } }, true);
  syncSig();
}

/* ---------- 5. Assistant : répond à partir des offres et de la FAQ, puis passe la main ---------- */
var panel = $('section.panel[aria-label="Assistant IA"]');
if (panel) {
  var form = $("form", panel), input = form && $("input", form), send = form && $("button", form), feed = form && form.previousElementSibling;
  if (form && input && send && feed) {
    panel.setAttribute("aria-label", "Assistant");
    var sub = $$("p", panel).filter(function(p){ return /Assistant IA/.test(p.textContent); })[0]; if (sub) sub.textContent = "Assistant automatique · offres, délais, brief";
    var foot = form.nextElementSibling; if (foot) foot.textContent = "Assistant automatique (pas un humain) : il répond à partir des offres et de la FAQ. Pour le reste, Charley vous répond en personne.";
    var bub = function(txt, me, html){ var p = document.createElement("p"); p.className = me ? "xp-me" : "xp-bot"; if (html) p.innerHTML = txt; else p.textContent = txt; feed.appendChild(p); feed.scrollTop = feed.scrollHeight; return p; };
    var links = function(l){ var d = document.createElement("div"); d.className = "xp-links"; d.innerHTML = l.map(function(x){ return '<a href="' + x[1] + '">' + esc(x[0]) + '</a>'; }).join(""); feed.appendChild(d); };
    feed.innerHTML = ""; feed.classList.add("xp-feed");
    bub("Bonjour, je réponds tout de suite aux questions sur les offres, les prix, les délais, les tailles et le brief. Pour un devis ou un cas particulier, Charley vous répond en personne.");
    links([["Quelle offre choisir ?", "offres.html#quelle-offre"], ["Demander un devis", "commande.html"], ["Prendre rendez-vous", "rendez-vous.html"]]);
    var KB = [
      [/d[ée]lai|combien de temps|quand|livraison|livr[ée]e|semaine|express|urgent/, "Délais indicatifs après l’acompte : Essentiel 7 jours ouvrés, Standard 10, Atelier 15. Le délai exact figure dans votre devis. L’option express divise le délai par deux (+30 %). Gardez 3 à 4 semaines de marge entre la livraison du tech pack et la production.", [["Voir le process", "process.html"]]],
      [/quelle offre|choisir|conseil|essentiel|standard|atelier|diff[ée]rence/, "Essentiel : 4 tailles et 2 colorways inclus, pour une pièce simple. Standard : 5 tailles et 3 colorways, pour une chemise, un pantalon ou une robe. Atelier : 6 tailles et 4 colorways, pour une pièce construite (veste, doublure, entoilage). Le questionnaire vous conseille en 30 secondes.", [["Faire le questionnaire", "offres.html#quelle-offre"]]],
      [/taille|gradation|gradu|bar[èe]me|xs|xl|36|38|40/, "Vous choisissez 4 tailles minimum, en lettres (XXS à 3XL) ou en chiffres (32 à 50), et une taille de base, celle du prototype. Essentiel inclut 4 tailles, Standard 5, Atelier 6. Chaque taille en plus : 40 € HT par modèle.", [["Demander un devis", "commande.html"]]],
      [/colorway|coloris|couleur/, "Les colorways sont inclus par modèle : 2 en Essentiel, 3 en Standard, 4 en Atelier. Au-delà, 20 € HT par colorway et par modèle.", null],
      [/anglais|english|langue|traduc|bilingue/, "Le dossier peut être en français, en anglais, ou dans les deux langues (+60 € HT par modèle).", null],
      [/pay|acompte|r[ée]gl|carte|plusieurs fois|3 fois|2 fois|facture/, "Vous payez 50 % d’acompte en ligne à l’acceptation du devis. Le solde se règle à la livraison, en 1 fois sans frais ou en 2 fois avec 3 % de frais.", null],
      [/devis|commander|commande|d[ée]marrer|commencer/, "Tout commence par une demande de devis gratuite : réponse sous 48 h. Vous acceptez le devis en ligne, payez l’acompte et votre espace client s’ouvre.", [["Demander un devis", "commande.html"]]],
      [/rdv|rendez|appel|visio|t[ée]l[ée]phone|cadrage/, "Vous pouvez réserver un appel de cadrage (30 min) ou un point de corrections (20 min), en visio ou par téléphone, du lundi au vendredi, 9 h 30–12 h et 14 h–17 h 30. Annulation possible jusqu’à 24 h avant, avec la raison.", [["Prendre rendez-vous", "rendez-vous.html"]]],
      [/fichier|croquis|patron|dxf|photo|pdf|envoyer|joindre/, "Joignez vos croquis, photos, patrons (DXF, PLT, AI) et fiches matières à la demande de devis : jusqu’à 10 fichiers de 25 Mo.", [["Demander un devis", "commande.html"]]],
      [/correction|modif|retouche|r[ée]vision/, "Chaque offre comprend des séries de corrections. Une série en plus coûte 90 € HT.", null],
      [/premi[èe]re|r[ée]duc|remise|promo|-10|10 ?%/, "−10 % sur votre première commande, cumulable avec la remise volume dès 3 pièces.", null],
      [/livrable|tech ?pack|nomenclature|contenu|inclus|re[çc]oi/, "Vous recevez un dossier prêt pour l’atelier : dessins techniques, barème de mesures gradé, nomenclature, en PDF et en Excel modifiable.", [["Voir les offres", "offres.html"]]],
      [/prix|tarif|co[uû]t|combien|€|euro/, "Les offres, prix HT pour 1 modèle : Essentiel 300 €, Standard 690 €, Atelier 1 190 €. Chaque modèle en plus coûte 60 % du prix de l’offre. Une taille en plus : 40 € par modèle. Un colorway en plus : 20 € par modèle. −10 % sur la première commande.", [["Comparer les offres", "offres.html"], ["Demander un devis", "commande.html"]]],
      [/bonjour|salut|hello|bonsoir/, "Bonjour ! Posez votre question sur les offres, les prix, les délais ou les tailles.", null],
      [/merci/, "Avec plaisir. Bonne création !", null]
    ];
    var answer = function(q){
      var s = q.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[’']/g, " ");
      var hit = KB.filter(function(k){ return k[0].test(s) || k[0].test(q.toLowerCase()); })[0];
      setTimeout(function(){
        if (hit) { bub(hit[1]); if (hit[2]) links(hit[2]); }
        else { bub("Je ne sais pas répondre à cette question avec certitude. Je préfère passer la main à Charley, qui vous répond en personne."); links([["Écrire à Charley", "contact.html"], ["Prendre rendez-vous", "rendez-vous.html"]]); }
      }, 350);
    };
    var go = function(){ var q = input.value.trim(); if (!q) return; bub(q, true); input.value = ""; answer(q); };
    send.addEventListener("click", go);
    input.addEventListener("keydown", function(e){ if (e.key === "Enter") { e.preventDefault(); go(); } });
    $$('a[href*="claude.ai/artifact"]', panel).forEach(function(a){ a.remove(); });
  }
}

/* ---------- 8. Espace client : cloche de notifications + accès au compte ---------- */
(function(){
  var out = $$("header a").filter(function(a){ return /Se déconnecter/.test(a.textContent); })[0];
  if (!out) return;
  var bar = out.parentNode, ini = $("span[aria-hidden]", bar); bar.classList.add("xp-cbar");
  var NOTIFS = [
    ["n4", "Aujourd’hui", "Version 2 des dessins techniques à valider", "espace-client.html#documents"],
    ["n3", "5 déc.", "Barème de mesures validé", "espace-client.html#suivi"],
    ["n2", "4 déc.", "Appel de cadrage confirmé", "rendez-vous.html"],
    ["n1", "2 déc.", "Paiement reçu, projet lancé", "espace-client.html#commande"]
  ];
  var read = {}; try { read = JSON.parse(localStorage.getItem("xp-notif-read") || '{"n1":1,"n2":1,"n3":1}'); } catch(e){}
  var unread = function(){ return NOTIFS.filter(function(n){ return !read[n[0]]; }).length; };
  var BELL = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10.3 20a1.9 1.9 0 0 0 3.4 0"/></svg>';
  var USER = '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="9.2" r="3.6" fill="currentColor"/><path d="M5.2 19.2a8.6 8.6 0 0 1 13.6 0A10.4 10.4 0 0 1 12 22.5a10.4 10.4 0 0 1-6.8-3.3z" fill="currentColor"/></svg>';
  var wrap = document.createElement("div"); wrap.className = "xp-bellw";
  wrap.innerHTML = '<button type="button" class="xp-ico" id="xp-bell" aria-haspopup="true" aria-expanded="false" aria-controls="xp-bellp">' + BELL + '<b class="xp-dot" id="xp-dot"></b></button>'
    + '<div class="xp-bellp" id="xp-bellp" role="dialog" aria-label="Notifications" hidden><div class="xp-bh"><strong>Notifications</strong><button type="button" id="xp-readall">Tout marquer comme lu</button></div><ul id="xp-bl"></ul><a class="xp-bf" href="compte.html#notifications">Choisir mes e-mails →</a></div>';
  bar.insertBefore(wrap, ini || out);
  if (ini) { try { var ac = JSON.parse(localStorage.getItem("xp-account") || "null"); if (ac && ac.prenom && ac.nom) ini.textContent = (ac.prenom[0] + ac.nom[0]).toUpperCase(); } catch(e){} }
  if (ini) {
    var acc = document.createElement("a"); acc.href = "compte.html"; acc.className = "xp-ico xp-acc"; acc.setAttribute("aria-label", "Mon compte et paramètres"); acc.title = "Mon compte";
    acc.innerHTML = USER; ini.parentNode.insertBefore(acc, ini.nextSibling);
    if (page === "compte.html") acc.setAttribute("aria-current", "page");
  }
  var lab = function(n){ var u = unread(); var b = $("#xp-bell"); b.setAttribute("aria-label", "Notifications" + (u ? ", " + u + " non lue" + (u > 1 ? "s" : "") : "")); var d = $("#xp-dot"); d.textContent = u || ""; d.hidden = !u; };
  var draw = function(){ $("#xp-bl").innerHTML = NOTIFS.map(function(n){ return '<li class="' + (read[n[0]] ? "" : "new") + '"><a href="' + n[3] + '" data-n="' + n[0] + '"><span>' + esc(n[2]) + '</span><small>' + esc(n[1]) + '</small></a></li>'; }).join(""); lab(); };
  var save = function(){ try { localStorage.setItem("xp-notif-read", JSON.stringify(read)); } catch(e){} };
  var panel = $("#xp-bellp"), bell = $("#xp-bell");
  var close = function(){ panel.hidden = true; bell.setAttribute("aria-expanded", "false"); };
  bell.addEventListener("click", function(e){ e.stopPropagation(); var o = panel.hidden; panel.hidden = !o; bell.setAttribute("aria-expanded", String(o)); if (o && matchMedia("(max-width:700px)").matches) panel.style.top = Math.round(bell.getBoundingClientRect().bottom + 8) + "px"; else panel.style.top = ""; });
  document.addEventListener("click", function(e){ if (!panel.hidden && !e.target.closest(".xp-bellw")) close(); });
  document.addEventListener("keydown", function(e){ if (e.key === "Escape" && !panel.hidden) { close(); bell.focus(); } });
  $("#xp-readall").addEventListener("click", function(){ NOTIFS.forEach(function(n){ read[n[0]] = 1; }); save(); draw(); });
  panel.addEventListener("click", function(e){ var a = e.target.closest("[data-n]"); if (a) { read[a.dataset.n] = 1; save(); lab(); close(); } });
  draw();
})();

/* ---------- 9. Vidéo du process (43 s, avec musique) ----------
   Rien n'est téléchargé avant le clic (preload="none"), jamais de lecture automatique,
   lecture dans la page sur mobile (playsinline). Les liens [data-video-open] l'ouvrent dans une fenêtre. */
(function(){
  function wire(fig){
    var v = $("video", fig), b = $(".vid-play", fig);
    if (!v || !b) return;
    v.removeAttribute("controls"); fig.classList.add("ready");
    b.addEventListener("click", function(){ fig.classList.add("on"); v.setAttribute("controls", ""); var p = v.play(); if (p && p.catch) p.catch(function(){}); });
    v.addEventListener("ended", function(){ fig.classList.remove("on"); v.removeAttribute("controls"); try { v.currentTime = 0; v.load(); } catch(e){} });
  }
  $$(".vid").forEach(wire);
  var links = $$("[data-video-open]");
  if (!links.length) return;
  var dlg;
  function build(){
    dlg = document.createElement("dialog"); dlg.className = "vid-dlg"; dlg.setAttribute("aria-label", "Vidéo : le process en 43 secondes");
    dlg.innerHTML = '<button type="button" class="vid-x" aria-label="Fermer la vidéo">×</button>' +
      '<figure class="vid"><div class="vid-box"><video controls preload="none" playsinline poster="images/video-process-poster.jpg">' +
      '<source src="video/process-720.mp4" media="(max-width: 800px)" type="video/mp4"><source src="video/process-1080.mp4" type="video/mp4"></video></div>' +
      '<figcaption>Le process en 43 s · avec musique</figcaption></figure>';
    document.body.appendChild(dlg);
    var v = $("video", dlg);
    function shut(){ v.pause(); if (dlg.open) dlg.close(); }
    $(".vid-x", dlg).addEventListener("click", shut);
    dlg.addEventListener("click", function(e){ if (e.target === dlg) shut(); });
    dlg.addEventListener("close", function(){ v.pause(); });
  }
  links.forEach(function(a){
    a.addEventListener("click", function(e){
      if (!window.HTMLDialogElement) return; // ancien navigateur : le lien mène à la page Le process
      e.preventDefault(); if (!dlg) build();
      dlg.showModal(); var p = $("video", dlg).play(); if (p && p.catch) p.catch(function(){});
    });
  });
})();

/* ---------- 10. Animations sobres : apparition douce au défilement ----------
   Rien n'est caché sans JavaScript ni si « réduire les animations » est activé. */
(function(){
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var sel = "h2, h3, figure, .zoom, .frame, li, aside, article > div, form > fieldset";
  var els = $$("section").filter(function(s){ return !/hero|cookie|panel/.test(s.className) && !s.closest(".panel, .cookie-bar, dialog"); })
    .reduce(function(a, s){ return a.concat($$(sel, s)); }, [])
    .filter(function(e){ return !e.closest(".panel, .cookie-bar, dialog, nav, header, .rv") && !e.querySelector(".rv"); });
  var set = new Set(els);
  els = els.filter(function(e){ for (var p = e.parentElement; p; p = p.parentElement) if (set.has(p)) return false; return true; });
  if (!els.length) return;
  document.documentElement.classList.add("os-rv");
  els.forEach(function(e){
    e.classList.add("rv");
    if (e.tagName === "LI") { var i = [].indexOf.call(e.parentNode.children, e); e.style.setProperty("--d", Math.min(i * 70, 420) + "ms"); }
  });
  var io = new IntersectionObserver(function(en){ en.forEach(function(x){ if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }); }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
  els.forEach(function(e){ io.observe(e); });
})();

/* ---------- 7. Liens vers les pages légales ---------- */
var LEGAL = {"#cgv": "cgv.html", "#confidentialite": "confidentialite.html", "#mentions": "mentions-legales.html", "#cookies": "confidentialite.html#cookies"};
$$("a[href^='#']").forEach(function(a){ var h = a.getAttribute("href"); if (LEGAL[h]) a.setAttribute("href", LEGAL[h]); });
$$("p, span").forEach(function(p){
  if (p.children.length || !/^\s*CGV \| Mentions légales \| Confidentialité\s*$/.test(p.textContent)) return;
  p.innerHTML = '<a href="cgv.html" style="color:inherit">CGV</a> | <a href="mentions-legales.html" style="color:inherit">Mentions légales</a> | <a href="confidentialite.html" style="color:inherit">Confidentialité</a>';
});

/* ---------- 6. Vitesse : images différées ---------- */
$$("img").forEach(function(im, i){ if (i > 0 && !im.hasAttribute("loading")) im.setAttribute("loading", "lazy"); im.setAttribute("decoding", "async"); });
})();
