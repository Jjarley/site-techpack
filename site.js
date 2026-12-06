(function(){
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
    var sb = document.getElementById("send-btn"); if (sb){ sb.style.opacity = on ? "1" : "0.45"; sb.setAttribute("aria-disabled", on ? "false" : "true"); }
    if (on){ var h = document.getElementById("cgv-hint"); if (h) h.textContent = ""; }
  } else if(a === "send-quote"){
    var cb = document.getElementById("cgv");
    if (cb && cb.getAttribute("aria-checked") !== "true"){
      var h2 = document.getElementById("cgv-hint"); if (h2) h2.textContent = "Cochez cette case pour envoyer votre demande."; cb.focus(); return;
    }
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
    var gross = 690 + (n-1)*414; var ht = first ? gross*0.9 : gross;
    var fmt = function(v){ return Math.round(v).toLocaleString("fr-FR") + " €"; };
    c.textContent = n;
    document.getElementById("recap").textContent = "Standard · " + n + (n>1 ? " modèles" : " modèle") + " · " + fmt(ht) + " HT" + (first ? " (−10 % inclus)" : "");
    document.getElementById("ttc").textContent = fmt(Math.round(ht*1.2)) + " TTC";
  }
});
var pw = document.getElementById("promo-wrap");
if (pw) { var seen = false; try { seen = sessionStorage.getItem("promo-vu") === "1"; } catch(err) {} if (!seen) pw.hidden = false; }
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
    store.set("cookies-choix", JSON.stringify(choix)); if (cw) cw.hidden = true;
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
