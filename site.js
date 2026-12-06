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
  } else if(a === "plus" || a === "minus"){
    var c = document.getElementById("count"); var n = parseInt(c.textContent,10) || 1;
    n = a === "plus" ? Math.min(n+1,20) : Math.max(n-1,1);
    var ht = 690 + (n-1)*350;
    var fmt = function(v){ return v.toLocaleString("fr-FR") + " €"; };
    c.textContent = n;
    document.getElementById("recap").textContent = "Standard · " + n + (n>1 ? " modèles" : " modèle") + " · " + fmt(ht) + " HT";
    document.getElementById("ttc").textContent = fmt(Math.round(ht*1.2)) + " TTC";
  }
});
document.querySelectorAll("form").forEach(function(f){ f.addEventListener("submit", function(e){ e.preventDefault(); }); });
if (location.search.indexOf("apercu=1") !== -1) { var a = document.querySelector(".assistant"); if (a) a.parentNode.style.display = "none"; }
})();
