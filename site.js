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
  } else if(a === "plus" || a === "minus" || a === "first"){
    var c = document.getElementById("count"); var n = parseInt(c.textContent,10) || 1;
    var fb = document.getElementById("first"); var first = fb.getAttribute("aria-checked") === "true";
    if (a === "plus") n = Math.min(n+1,20); else if (a === "minus") n = Math.max(n-1,1); else first = !first;
    fb.setAttribute("aria-checked", first ? "true" : "false"); fb.textContent = first ? "Oui" : "Non";
    fb.style.background = first ? "#1B1410" : "transparent"; fb.style.color = first ? "#FFFFFF" : "#1B1410";
    var gross = 690 + (n-1)*350; var ht = first ? gross*0.9 : gross;
    var fmt = function(v){ return Math.round(v).toLocaleString("fr-FR") + " €"; };
    c.textContent = n;
    document.getElementById("recap").textContent = "Standard · " + n + (n>1 ? " modèles" : " modèle") + " · " + fmt(ht) + " HT" + (first ? " (−10 % inclus)" : "");
    document.getElementById("ttc").textContent = fmt(Math.round(ht*1.2)) + " TTC";
  }
});
document.querySelectorAll("form").forEach(function(f){ f.addEventListener("submit", function(e){ e.preventDefault(); }); });
if (location.search.indexOf("apercu=1") !== -1) { var a = document.querySelector(".assistant"); if (a) a.parentNode.style.display = "none"; }
})();
