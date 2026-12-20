(function () {
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var sections = document.querySelectorAll(".reveal");
  if (reduced || !("IntersectionObserver" in window)) {
    sections.forEach(function (el) { el.classList.add("seen"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("seen");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.2 });
    sections.forEach(function (el) { io.observe(el); });
  }

  if (reduced) return;

  var canvas = document.getElementById("stars");
  var ctx = canvas.getContext("2d");
  var stars = [];
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var w = 0, h = 0, running = true;

  function build() {
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var count = Math.min(320, Math.floor((w * h) / 4200));
    stars = [];
    for (var i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.1 + 0.3,
        depth: Math.random() * 0.4 + 0.1,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.7 + 0.3
      });
    }
  }

  function frame(t) {
    if (!running) return;
    ctx.clearRect(0, 0, w, h);
    var scroll = window.scrollY || 0;
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      var tw = 0.45 + 0.55 * Math.abs(Math.sin(t / 1000 * s.speed + s.phase));
      var y = (s.y - scroll * s.depth) % h;
      if (y < 0) y += h;
      ctx.globalAlpha = tw * (0.4 + s.depth);
      ctx.fillStyle = s.depth > 0.4 ? "#f2ede4" : "#9aa3b2";
      ctx.beginPath();
      ctx.arc(s.x, y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(frame);
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      running = false;
    } else if (!running) {
      running = true;
      requestAnimationFrame(frame);
    }
  });

  var resizeTimer;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(build, 200);
  });

  build();
  requestAnimationFrame(frame);
})();
