/* CriaHub · comportamento da página (sem bibliotecas) */
(function () {
  "use strict";
  var links = window.CRIAHUB_LINKS || {};
  document.querySelectorAll("[data-link]").forEach(function (a) {
    var url = links[a.getAttribute("data-link")];
    if (url && /^https?:\/\//.test(url)) a.setAttribute("href", url);
  });

  /* Abertura: as frases frias aparecem uma por vez e a tela acende em vinho */
  var abertura = document.querySelector(".abertura");
  var linhas = document.querySelectorAll(".trailer li");
  var calmo = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (calmo) { linhas.forEach(function (l) { l.classList.add("on"); }); abertura.classList.add("acesa"); }
  else {
    linhas.forEach(function (l, i) { setTimeout(function () { l.classList.add("on"); }, 250 + i * 420); });
    setTimeout(function () { abertura.classList.add("acesa"); }, 250 + linhas.length * 420 + 200);
  }

  /* Cenas que surgem ao rolar */
  var itens = document.querySelectorAll(".surge");
  if (!("IntersectionObserver" in window) || calmo) itens.forEach(function (el) { el.classList.add("visto"); });
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("visto"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.06 });
    itens.forEach(function (el) { io.observe(el); });
  }

  /* Depoimentos: o botão toca com som; tocar um pausa os outros */
  var videos = document.querySelectorAll(".depo video");
  document.querySelectorAll(".depo .tocar").forEach(function (b) {
    b.addEventListener("click", function () {
      var fig = b.closest(".depo"), v = fig.querySelector("video");
      fig.classList.add("tocando"); v.controls = true; v.muted = false;
      var p = v.play(); if (p && p.catch) p.catch(function () {});
    });
  });
  videos.forEach(function (v) {
    v.addEventListener("play", function () { videos.forEach(function (o) { if (o !== v && !o.paused) o.pause(); }); });
  });
  if (!document.querySelector(".depo")) { var d = document.querySelector(".depoimentos"); if (d) d.hidden = true; var q = document.querySelector(".quem-conta"); if (q) q.hidden = true; }

  /* Funções: setas que arrastam o trilho */
  var trilho = document.querySelector(".trilho");
  document.querySelectorAll(".setas button").forEach(function (b) {
    b.addEventListener("click", function () {
      var c = trilho.querySelector(".cartao"); var passo = c ? c.getBoundingClientRect().width + 18 : 300;
      trilho.scrollBy({ left: passo * Number(b.getAttribute("data-dir")), behavior: calmo ? "auto" : "smooth" });
    });
  });
  if (trilho) trilho.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); trilho.scrollBy({ left: (e.key === "ArrowRight" ? 1 : -1) * 300, behavior: "smooth" }); }
  });
})();
