(function(){
function setErr(el, m){ var sp = document.getElementById("err-" + el.getAttribute("data-req")); if (sp) sp.textContent = m; el.setAttribute("aria-invalid", m ? "true" : "false"); el.style.borderBottom = m ? "2px solid #9A3B24" : "1px solid #1B1410"; el.style.background = m ? "#FBF1EE" : "transparent"; }
var SZ = { sys: "num", picked: [], base: "", offre: "S", unlocked: 0 }, INCL = { E: 4, S: 5, A: 6 }, PRICE = { E: 300, S: 690, A: 1190 }, ONAME = { E: "Essentiel", S: "Standard", A: "Atelier" }, INCLM = { E: 1, S: 1, A: 1 }, COLW = { E: 2, S: 3, A: 4 }, SZL = { num: ["32","34","36","38","40","42","44","46","48","50"], alpha: ["XXS","XS","S","M","L","XL","XXL","3XL"] };
var SZP = { num: [["34 \u2192 40",1,4],["36 \u2192 42",2,5],["38 \u2192 46",3,7]], alpha: [["XS \u2192 L",1,4],["S \u2192 XL",2,5],["XS \u2192 XL",1,5]] };
function szSorted(){ return SZL[SZ.sys].filter(function(z){ return SZ.picked.indexOf(z) >= 0; }); }
function szRender(){
  var box = document.getElementById("size-chips"); if (!box) return;
  var all = SZL[SZ.sys], sorted = szSorted();
  if (sorted.indexOf(SZ.base) < 0) SZ.base = sorted.length ? sorted[Math.floor((sorted.length - 1) / 2)] : "";
  document.querySelectorAll('[data-action="size-sys"]').forEach(function(b){ var on = b.getAttribute("data-sys") === SZ.sys; b.setAttribute("aria-checked", on ? "true" : "false"); b.style.background = on ? "#1B1410" : "transparent"; b.style.color = on ? "#FFFFFF" : "#1B1410"; });
  var maxS = INCL[SZ.offre] + SZ.unlocked, full = sorted.length >= maxS;
  box.innerHTML = all.map(function(z){ var on = SZ.picked.indexOf(z) >= 0, dis = !on && full;
    return '<button type="button" role="checkbox" aria-checked="' + on + '" aria-disabled="' + dis + '"' + (dis ? ' title="Indisponible : votre formule ' + ONAME[SZ.offre] + ' inclut ' + INCL[SZ.offre] + ' tailles"' : '') + ' data-action="size-toggle" data-z="' + z + '" style="min-width:52px;min-height:40px;padding:0 10px;font:inherit;font-size:13px;font-weight:700;' + (dis ? 'border:1px dashed #CFC3B4;cursor:not-allowed;background:#F4F1EC;color:#B5AA9C;text-decoration:line-through' : 'border:1px solid #1B1410;cursor:pointer;background:' + (on ? "#1B1410;color:#FFFFFF" : "#FFFFFF;color:#1B1410")) + '">' + z + '</button>'; }).join("");
  document.getElementById("size-help").textContent = "Votre formule " + ONAME[SZ.offre] + " inclut " + INCL[SZ.offre] + " tailles. Cochez au moins 4 tailles (cliquez \u00e0 nouveau pour retirer).";
  var up = document.getElementById("size-upsell"); up.hidden = !(full && maxS < all.length);
  document.getElementById("upsell-text").textContent = SZ.unlocked ? "Vous avez atteint " + maxS + " tailles. Besoin d'une autre ?" : "Votre formule " + ONAME[SZ.offre] + " inclut " + INCL[SZ.offre] + " tailles. Besoin d'une taille de plus ?";
  document.getElementById("size-extra").hidden = !SZ.unlocked; document.getElementById("extra-count").textContent = SZ.unlocked;
  document.querySelectorAll('[data-action="offer"]').forEach(function(b){ var on = b.getAttribute("data-o") === SZ.offre; b.setAttribute("aria-checked", on ? "true" : "false"); b.style.background = on ? "#1B1410" : "transparent"; b.style.color = on ? "#FFFFFF" : "#1B1410"; });
  recalc();
  document.getElementById("size-presets").innerHTML = "S\u00e9lections rapides :" + SZP[SZ.sys].map(function(p, i){ return '<button type="button" data-action="size-preset" data-i="' + i + '" style="min-height:32px;padding:0 10px;border:1px solid #DDD3C4;background:#FFFFFF;font:inherit;font-size:12px;cursor:pointer">' + p[0] + '</button>'; }).join("") + '<button type="button" data-action="size-clear" style="min-height:32px;padding:0 10px;border:0;background:transparent;font:inherit;font-size:12px;text-decoration:underline;cursor:pointer">Effacer</button>';
  document.getElementById("size-base").innerHTML = sorted.map(function(z){ return '<option' + (z === SZ.base ? " selected" : "") + '>' + z + '</option>'; }).join("");
  document.getElementById("size-summary").textContent = sorted.length ? sorted.length + (sorted.length > 1 ? " tailles : " : " taille : ") + sorted.join(" \u00b7 ") + (SZ.base ? " \u2014 base " + SZ.base : "") : "Choisir les tailles\u2026";
  if (sorted.length >= 4){ document.getElementById("err-tailles").textContent = ""; document.getElementById("size-menu").style.border = "1px solid #1B1410"; }
  if (typeof syncSend === "function") syncSend();
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", szRender); else szRender();
document.addEventListener("change", function(e){ if (e.target.id === "size-base"){ SZ.base = e.target.value; SZ.baseUser = true; szRender(); } });
function recalc(){
  var c = document.getElementById("count"); if (!c) return; var n = parseInt(c.textContent,10) || 1;
  var fb = document.getElementById("first"); var first = fb.getAttribute("aria-checked") === "true";
  var extra = Math.max(0, szSorted().length - INCL[SZ.offre]);
  var ls = document.querySelector('[data-req="langue"]'), fren = ls && ls.value === "fren";
  var xmn = Math.max(0, n - INCLM[SZ.offre]); var cols = SZ.cols || COLW[SZ.offre]; var xc = Math.max(0, cols - COLW[SZ.offre]); var ce = document.getElementById("cols"); if (ce) ce.textContent = cols; var ch = document.getElementById("colhelp"); if (ch) ch.textContent = COLW[SZ.offre] + " inclus par mod\u00e8le en " + ONAME[SZ.offre] + ". Au-del\u00e0 : +20 \u20ac HT par colorway et par mod\u00e8le."; var gross = PRICE[SZ.offre] + xmn*Math.round(PRICE[SZ.offre]*0.6) + n*40*extra + (fren ? 60*n : 0) + xc*20*n; var ht = first ? gross*0.9 : gross;
  var fmt = function(v){ return Math.round(v).toLocaleString("fr-FR") + " \u20ac"; };
  document.getElementById("recap").textContent = ONAME[SZ.offre] + " \u00b7 " + n + (n>1 ? " mod\u00e8les" : " mod\u00e8le") + (fren ? " \u00b7 FR + EN" : "") + (xc ? " \u00b7 " + cols + " colorways" : "") + (extra ? " \u00b7 " + extra + (extra > 1 ? " tailles en plus" : " taille en plus") : "") + " \u00b7 " + fmt(ht) + " HT" + (first ? " (\u221210 % inclus)" : "");
  document.getElementById("ttc").textContent = fmt(Math.round(ht*1.2)) + " TTC";
  var dt = document.getElementById("detail"); if (dt) dt.textContent = [ONAME[SZ.offre] + " " + fmt(PRICE[SZ.offre]) + " le mod\u00e8le (" + COLW[SZ.offre] + " colorways inclus)", xmn ? xmn + (xmn > 1 ? " mod\u00e8les en plus " : " mod\u00e8le en plus ") + fmt(xmn*Math.round(PRICE[SZ.offre]*0.6)) : "", extra ? extra + (extra > 1 ? " tailles en plus " : " taille en plus ") + fmt(n*40*extra) : "", xc ? xc + (xc > 1 ? " colorways en plus" : " colorway en plus") + (n > 1 ? " \u00d7 " + n + " mod\u00e8les " : " ") + fmt(xc*20*n) : "", fren ? "FR + EN " + fmt(60*n) : "", first ? "\u221210 % 1re commande \u2212" + fmt(Math.round(gross*0.1)) : ""].filter(Boolean).join(" \u00b7 ") + " \u00b7 montants HT. Estimation indicative, le prix d\u00e9finitif figure dans votre devis.";
  var xm = document.getElementById("xmodel"); if (xm) xm.textContent = "Prix de l\u2019offre pour 1 mod\u00e8le. Chaque mod\u00e8le en plus : +" + Math.round(PRICE[SZ.offre]*0.6) + " \u20ac HT en " + ONAME[SZ.offre] + " ([60 %] du prix de l\u2019offre).";
}
function formReady(){ var ok = szSorted().length >= 4 || !document.getElementById("size-chips"); document.querySelectorAll("[data-req]").forEach(function(el){ var v = (el.value || "").trim(); if (!v || (el.getAttribute("data-req") === "email" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v))) ok = false; }); var cb = document.getElementById("cgv"); if (cb && cb.getAttribute("aria-checked") !== "true") ok = false; return ok; }
function syncSend(){ var sb = document.getElementById("send-btn"); if (!sb) return; var ok = formReady(); sb.style.opacity = ok ? "1" : "0.45"; sb.setAttribute("aria-disabled", ok ? "false" : "true"); if (ok){ var fe = document.getElementById("form-error"); if (fe) fe.textContent = ""; } }
document.addEventListener("input", function(e){ var el = e.target.closest && e.target.closest("[data-req]"); if (el && (el.value || "").trim()) setErr(el, ""); syncSend(); if (typeof recalc === "function") recalc(); });
document.addEventListener("click", function(e){
  var t = e.target.closest("[data-action]"); if(!t) return;
  var a = t.getAttribute("data-action");
  if(a === "toggle-assistant"){
    var root = t.closest(".assistant"); var p = root.querySelector(".as-panel");
    p.hidden = !p.hidden;
  } else if(a === "validate" || a === "undo"){
    var ok = a === "validate";
    document.querySelectorAll('[data-show="pending"]').forEach(function(el){ el.hidden = ok; });
    document.querySelectorAll('[data-show="done"]').forEach(function(el){ el.hidden = !ok; });
  } else if(a === "cgv"){
    var on = t.getAttribute("aria-checked") !== "true";
    t.setAttribute("aria-checked", on ? "true" : "false"); t.textContent = on ? "\u2713" : "";
    t.style.background = on ? "#1B1410" : "#FFFFFF"; t.style.color = on ? "#FFFFFF" : "#1B1410";
    syncSend();
    if (on){ var h = document.getElementById("cgv-hint"); if (h) h.textContent = ""; }
  } else if(a === "size-sys"){ SZ.sys = t.getAttribute("data-sys"); SZ.picked = []; SZ.base = ""; SZ.baseUser = false; szRender();
  } else if(a === "size-toggle"){ var z = t.getAttribute("data-z"), k = SZ.picked.indexOf(z); if (k < 0 && szSorted().length >= INCL[SZ.offre] + SZ.unlocked) return; if (k >= 0) SZ.picked.splice(k, 1); else SZ.picked.push(z); if (!SZ.baseUser) SZ.base = ""; szRender();
  } else if(a === "size-preset"){ var pr = SZP[SZ.sys][+t.getAttribute("data-i")]; SZ.picked = SZL[SZ.sys].slice(pr[1], pr[2] + 1); SZ.base = ""; SZ.unlocked = Math.max(SZ.unlocked, SZ.picked.length - INCL[SZ.offre]); szRender();
  } else if(a === "size-clear"){ SZ.picked = []; SZ.base = ""; SZ.unlocked = 0; szRender();
  } else if(a === "send-quote"){
    var cb = document.getElementById("cgv"); var bad = null;
    var nsz = szSorted().length, et = document.getElementById("err-tailles");
    if (et && nsz < 4){ et.textContent = nsz ? "Choisissez au moins 4 tailles (" + nsz + " pour l'instant)." : "Choisissez au moins 4 tailles."; document.getElementById("size-menu").style.border = "2px solid #9A3B24"; bad = document.querySelector("#size-menu summary"); }
    var MSG = {piece: "Indiquez le type de pi\u00e8ce.", tailles: "Indiquez la taille de base et les tailles vis\u00e9es.", langue: "Choisissez la langue du dossier.", nom: "Indiquez votre nom et votre marque.", email: "Indiquez votre e-mail.", objet: "Choisissez l'objet de votre message.", message: "\u00c9crivez votre message."}; var isContact = !!document.getElementById("contact"); if (isContact) MSG.nom = "Indiquez votre nom et pr\u00e9nom.";
    document.querySelectorAll("[data-req]").forEach(function(el){
      var k = el.getAttribute("data-req"); var v = (el.value || "").trim(); var m = "";
      if (!v) m = MSG[k]; else if (k === "email" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) m = "Cet e-mail n'est pas valide (ex. vous@marque.com).";
      setErr(el, m); if (m && !bad) bad = el;
    });
    var cgvOk = !cb || cb.getAttribute("aria-checked") === "true";
    var h2 = document.getElementById("cgv-hint"); if (h2) h2.textContent = cgvOk ? "" : (isContact ? "Cochez cette case pour envoyer votre message." : "Cochez cette case pour envoyer votre demande.");
    var fe = document.getElementById("form-error"); if (fe) fe.textContent = (bad || !cgvOk) ? "Merci de remplir les champs obligatoires marqu\u00e9s d'un *." : "";
    if (bad || !cgvOk){ (bad || cb).focus(); return; }
    document.querySelectorAll('[data-show="pending"]').forEach(function(el){ el.hidden = true; });
    document.querySelectorAll('[data-show="done"]').forEach(function(el){ el.hidden = false; });
  } else if(a === "close-promo"){
    var w = document.getElementById("promo-wrap"); if (w) w.hidden = true;
    try { sessionStorage.setItem("promo-vu", "1"); } catch(err) {}
  } else if(a === "plus" || a === "minus" || a === "first"){
    var c = document.getElementById("count"); var n = parseInt(c.textContent,10) || 1;
    var fb = document.getElementById("first"); var first = fb.getAttribute("aria-checked") === "true";
    if (a === "plus") n = Math.min(n+1,20); else if (a === "minus") n = Math.max(n-1,1); else first = !first;
    fb.setAttribute("aria-checked", first ? "true" : "false"); fb.textContent = first ? "Oui" : "Non";
    fb.style.background = first ? "#1B1410" : "transparent"; fb.style.color = first ? "#FFFFFF" : "#1B1410";
    c.textContent = n; recalc();
  } else if(a === "col-plus" || a === "col-minus"){ var cur = SZ.cols || COLW[SZ.offre]; SZ.cols = a === "col-plus" ? Math.min(cur+1,12) : Math.max(cur-1,1); recalc();
  } else if(a === "offer"){ SZ.offre = t.getAttribute("data-o"); SZ.unlocked = Math.max(0, szSorted().length - INCL[SZ.offre]); szRender();
  } else if(a === "size-add"){ SZ.unlocked++; szRender();
  } else if(a === "size-remove"){ SZ.unlocked = Math.max(0, SZ.unlocked - 1); var mx = INCL[SZ.offre] + SZ.unlocked; var keep = szSorted().slice(0, mx); SZ.picked = keep; szRender();
  }
});
var pw = document.getElementById("promo-wrap");
var promoSeen = function(){ try { return sessionStorage.getItem("promo-vu") === "1"; } catch(err) { return false; } };
/* une seule fenêtre à la fois : l'offre de bienvenue arrive après le choix des cookies */
if (pw && !promoSeen() && (function(){ try { return localStorage.getItem("cookies-choix"); } catch(e) { return null; } })()) setTimeout(function(){ pw.hidden = false; }, 400);
document.addEventListener("keydown", function(e){ if (e.key === "Escape" && pw && !pw.hidden) { pw.hidden = true; try { sessionStorage.setItem("promo-vu", "1"); } catch(err) {} } });

var store = { get: function(k){ try { return localStorage.getItem(k); } catch(e) { return null; } }, set: function(k,v){ try { localStorage.setItem(k,v); } catch(e) {} } };
var cw = document.getElementById("cookie-wrap");
if (cw && !store.get("cookies-choix")) cw.hidden = false;
function setSwitch(b, on){ b.setAttribute("aria-checked", on ? "true" : "false"); b.textContent = on ? "Oui" : "Non"; b.style.background = on ? "#1B1410" : "transparent"; b.style.color = on ? "#F2EEE7" : "#1B1410"; }
document.addEventListener("click", function(e){
  var t = e.target.closest("[data-action]"); if (!t) return;
  var a = t.getAttribute("data-action");
  if (a === "cookie-accept" || a === "cookie-refuse" || a === "cookie-save") {
    var choix = a === "cookie-accept" ? { stats: true, perso: true } : a === "cookie-refuse" ? { stats: false, perso: false } : {
      stats: document.querySelector('[data-key="stats"]').getAttribute("aria-checked") === "true",
      perso: document.querySelector('[data-key="perso"]').getAttribute("aria-checked") === "true" };
    store.set("cookies-choix", JSON.stringify(choix)); if (cw) cw.hidden = true; if (pw && !promoSeen()) setTimeout(function(){ pw.hidden = false; }, 200);
  } else if (a === "cookie-settings") {
    var cs = document.getElementById("cookie-settings"); cs.hidden = !cs.hidden;
  } else if (a === "cookie-toggle") {
    setSwitch(t, t.getAttribute("aria-checked") !== "true");
  }
});
var tt = document.querySelector(".to-top");
if (tt) { var onScroll = function(){ tt.classList.toggle("show", window.scrollY > 600); }; window.addEventListener("scroll", onScroll, { passive: true }); onScroll(); }
document.querySelectorAll("form").forEach(function(f){ f.addEventListener("submit", function(e){ e.preventDefault(); }); });
if (location.search.indexOf("apercu=1") !== -1) { var a = document.querySelector(".assistant"); if (a) a.parentNode.style.display = "none"; }
})();
