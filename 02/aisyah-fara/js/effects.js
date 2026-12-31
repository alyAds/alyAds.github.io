// Animasi masuk konten dan merpati dari proyek 01.
(() => {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  if (motion.matches) return;

  // Tangkap klik sebelum sampul bergeser. Geser foto tidak memicu gelombang.
  const loveArea = "#kolom, .hero, #desk_cov, .mempelai .portrait, #stack, .closing .portrait";
  const pastel = ["#ffb3cb", "#ffd1b4", "#e2c3fa", "#b1e1dc", "#f6c1ce", "#ffe09d"];
  function scatterHearts(x, y) {
    const count = 5 + Math.floor(Math.random() * 6);
    const down = y < 100 ? 1 : -1;
    for (let i = 0; i < count; i++) {
      const heart = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      const use = document.createElementNS(heart.namespaceURI, "use");
      use.setAttribute("href", "#heart");
      heart.appendChild(use);
      heart.setAttribute("viewBox", "0 0 24 24");
      heart.setAttribute("aria-hidden", "true");
      heart.setAttribute("class", "love-spark");
      const size = 12 + Math.random() * 13;
      const unit = (i + Math.random()) / count * 2 - 1;
      const dx = unit * (60 + Math.random() * 48);
      const dy = down * (65 + (1 - Math.abs(unit)) * 55 + Math.random() * 50);
      const tilt = unit * 42;
      Object.assign(heart.style, {
        left: x - size / 2 + "px", top: y - size / 2 + "px",
        width: size + "px", height: size + "px",
        fill: pastel[Math.floor(Math.random() * pastel.length)]
      });
      document.body.appendChild(heart);
      const flight = heart.animate([
        { transform: "scale(.15)", opacity: 0 },
        { transform: "translate(" + dx * .6 + "px," + dy * .34 + "px) rotate(" + tilt + "deg)", opacity: 1, offset: .25 },
        { transform: "translate(" + dx + "px," + dy * .75 + "px) rotate(" + -tilt * .4 + "deg)", opacity: .9, offset: .65 },
        { transform: "translate(" + dx * 1.12 + "px," + dy + "px) rotate(" + tilt + "deg) scale(.55)", opacity: 0 }
      ], { duration: 950 + Math.random() * 550, delay: Math.random() * 120, fill: "both" });
      flight.onfinish = flight.oncancel = () => heart.remove();
    }
  }
  let press;
  window.addEventListener("pointerdown", event => {
    press = event.isPrimary && event.button === 0 && event.target.closest(loveArea)
      ? { x: event.clientX, y: event.clientY } : null;
  }, { passive: true });
  window.addEventListener("pointercancel", () => { press = null; });
  window.addEventListener("click", event => {
    const start = press;
    press = null;
    if (!start || motion.matches || !event.detail || !event.target.closest(loveArea) ||
        Math.hypot(event.clientX - start.x, event.clientY - start.y) > 9) return;
    const wave = document.createElement("span");
    wave.className = "love-wave";
    wave.setAttribute("aria-hidden", "true");
    wave.style.left = event.clientX + "px";
    wave.style.top = event.clientY + "px";
    document.body.appendChild(wave);
    setTimeout(() => wave.remove(), 800);
    scatterHearts(event.clientX, event.clientY);
  }, true);

  const page = document.querySelector(".page");
  if ("IntersectionObserver" in window) {
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("active");
        reveal.unobserve(entry.target);
      }
    }, { rootMargin: "0px 0px -20px" });
    page.classList.add("animate");
    window.addEventListener("invitation-open", () => {
      page.querySelectorAll(".rv").forEach(el => {
        if (!el.closest(".hero")) reveal.observe(el);
      });
    }, { once: true });
  }
  // svg merpati
  var WING =
    "M5,2 C8,-14 4,-30 -6,-42 L-7,-33 L-12,-39 L-11,-28 L-18,-32 L-15,-21 L-23,-24 L-17,-12 L-22,-12 L-12,-1 L-6,3Z";
  var BARS =
    '<path d="M-2,0 L-6,-33 M-4,0 L-11,-28 M-6,1 L-15,-21 M-7,1 L-17,-12" stroke="#58657c" stroke-width=".55" fill="none" opacity=".5"/>';
  var TAIL =
    "M-13,1 C-20,2 -30,5 -38,9 L-35,12 L-32,10.5 L-31,14.5 L-27,11.8 L-25,15.5 L-20,11 L-14,8Z";
  var BODY =
    "M-15,3 C-12,-6 0,-11 11,-11 C15,-12 17,-14 21,-14 C26,-14 28,-10 25,-7 C23,-5 20,-4 18,-2 C14,6 4,9 -4,8 C-9,7 -13,6 -15,3Z";
  function dove(v) {
    var g = v === "g",
      body = g ? "url(#dvG)" : "url(#dvW)",
      wing = g ? "#a9b4c6" : "url(#dvWw)",
      far = g ? "#8d99ae" : "#c4cedb",
      st = g ? "#66738a" : "#8793ab",
      head = g ? "#6e7c93" : body;
    var W = function (f) {
      return (
        '<path d="' +
        WING +
        '" fill="' +
        f +
        '" stroke="' +
        st +
        '" stroke-width=".8" stroke-linejoin="round"/>'
      );
    };
    return (
      '<svg viewBox="-40 -40 80 58" aria-hidden="true"><g class="bob">' +
      '<g transform="translate(3,-6)"><g class="far">' +
      W(far) +
      "</g></g>" +
      '<path d="' +
      TAIL +
      '" fill="' +
      (g ? "#7b879c" : "url(#dvW)") +
      '" stroke="' +
      st +
      '" stroke-width=".8" stroke-linejoin="round"/>' +
      '<path d="' +
      BODY +
      '" fill="' +
      body +
      '" stroke="' +
      st +
      '" stroke-width=".8"/>' +
      '<circle cx="21.5" cy="-9.5" r="5" fill="' +
      head +
      '" stroke="' +
      st +
      '" stroke-width=".8"/>' +
      (g
        ? '<ellipse cx="14.5" cy="-6" rx="5" ry="3.6" fill="url(#dvI)" opacity=".85"/>'
        : "") +
      '<path d="M26,-10.6 L32,-8.8 L26,-7.4Z" fill="' +
      (g ? "#5c5560" : "#e1a89c") +
      '"/>' +
      '<circle cx="23.4" cy="-10.8" r="1" fill="' +
      (g ? "#e07a1f" : "#241818") +
      '"/>' +
      '<g transform="translate(1,-6)"><g class="near">' +
      W(wing) +
      BARS +
      "</g></g>" +
      "</g></svg>"
    );
  }
  // gradien burung
  (function () {
    var d = document.createElement("div");
    d.setAttribute("aria-hidden", "true");
    d.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
    d.innerHTML =
      '<svg width="0" height="0"><defs>' +
      '<linearGradient id="dvW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d3dce9"/></linearGradient>' +
      '<linearGradient id="dvWw" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#e3e9f2"/><stop offset="1" stop-color="#ffffff"/></linearGradient>' +
      '<linearGradient id="dvG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#aab5c7"/><stop offset="1" stop-color="#8691a6"/></linearGradient>' +
      '<linearGradient id="dvI" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4fae8f"/><stop offset=".55" stop-color="#7d62b4"/><stop offset="1" stop-color="#4fae8f"/></linearGradient>' +
      "</defs></svg>";
    document.body.appendChild(d);
  })();
  function birdEl(v, w) {
    var d = document.createElement("div");
    d.className = "bd";
    d.style.width = w + "px";
    d.innerHTML = dove(v);
    return d;
  }

  // Masing-masing bagian memiliki sekelompok merpati dengan ukuran dan arah acak.
  const sections = [
    ["#kolom", 6], [".hero", 9], [".quote", 6], [".mempelai", 6],
    ["#date", 5], [".story", 4], [".gallery", 5], [".gifts", 4], [".closing", 5]
  ];
  const random = (min, max) => min + Math.random() * (max - min);
  const fields = new Map();
  let pointer = null;
  let opened = false;
  let animation = 0;
  let last = 0;
  let lastClick = -Infinity;

  function addBird(field, x, y) {
    const burst = x !== undefined;
    const dir = Math.random() < .5 ? -1 : 1;
    const size = burst ? random(24, 35) : random(28, 55);
    const variant = Math.random() < (field.dark ? .85 : .5) ? "w" : "g";
    const el = birdEl(variant, size);
    const flap = burst ? random(.2, .26) : random(.24, .38);
    el.style.setProperty("--f", flap + "s");
    el.style.opacity = burst ? 1 : .9;
    field.el.append(el);
    field.birds.push({
      el, size, dir, flap, burst, age: 0,
      x: burst ? x + random(-10, 10) : Math.random() * field.width,
      y: burst ? y + random(-10, 10) : Math.random() * field.height,
      vx: burst ? dir * random(1, 3.6) : 0,
      vy: burst ? -random(.5, 1.9) : 0,
      ox: 0, oy: 0,
      speed: random(.5, 1.4) * (size / 52 + .45),
      phase: random(0, Math.PI * 2), freq: random(.5, 1.4), amp: random(10, 36),
      glide: false, change: random(1, 6), fleeing: false
    });
  }

  function step(field, dt, now) {
    const rect = field.el.getBoundingClientRect();
    const { width, height, left, top } = rect;
    if (!width || !height) return;
    if (width !== field.width || height !== field.height) {
      for (const bird of field.birds) {
        bird.x *= width / field.width;
        bird.y *= height / field.height;
      }
      field.width = width;
      field.height = height;
    }
    if (!field.birds.length) {
      for (let i = 0; i < field.count; i++) addBird(field);
    }

    const delta = dt * 60;
    for (let i = field.birds.length - 1; i >= 0; i--) {
      const b = field.birds[i];
      b.age += dt;
      const phase = b.age * b.freq + b.phase;
      let y, pitch;
      if (b.burst) {
        b.vx *= .992 ** delta;
        b.vy *= .995 ** delta;
        b.x += b.vx * delta;
        b.y += b.vy * delta;
        if (b.age > 2.4) b.el.style.opacity = Math.max(0, (3.2 - b.age) / .8);
        if (b.age >= 3.2 || b.y < -60 || b.x < -60 || b.x > width + 60) {
          b.el.remove();
          field.birds.splice(i, 1);
          continue;
        }
        y = b.y;
        pitch = Math.atan2(b.vy, Math.abs(b.vx)) * 180 / Math.PI;
      } else {
        b.x += b.dir * b.speed * delta;
        if (b.x > width + 60 || b.x < -60) {
          b.x = b.dir > 0 ? -50 : width + 50;
          b.y = Math.random() * height;
        }
        y = b.y + Math.sin(phase) * b.amp;
        if (pointer && now - pointer.time < 1200) {
          const dx = left + b.x + b.ox - pointer.x;
          const dy = top + y + b.oy - pointer.y;
          const distance = Math.hypot(dx, dy);
          if (distance > .1 && distance < 130) {
            const push = (1 - distance / 130) * 2.4 * delta / distance;
            b.vx += dx * push;
            b.vy += dy * push;
          }
        }
        b.ox = (b.ox + b.vx * delta) * .985 ** delta;
        b.oy = (b.oy + b.vy * delta) * .985 ** delta;
        b.vx *= .93 ** delta;
        b.vy *= .93 ** delta;
        const fleeing = Math.hypot(b.vx, b.vy) > .75;
        if (fleeing !== b.fleeing) {
          b.fleeing = fleeing;
          b.el.style.setProperty("--f", b.flap * (fleeing ? .55 : 1) + "s");
        }
        b.change -= dt;
        if ((b.glide && fleeing) || b.change <= 0) {
          b.glide = !b.glide && !fleeing;
          b.change = b.glide ? random(.9, 2.7) : random(2, 7);
          b.el.classList.toggle("glide", b.glide);
        }
        pitch = Math.atan2(b.amp * b.freq * Math.cos(phase) / 60 + b.vy, b.speed) * 90 / Math.PI;
      }
      const angle = Math.max(-26, Math.min(26, pitch)) * b.dir;
      const px = b.x + b.ox - b.size / 2;
      const py = y + b.oy - b.size * .3;
      b.el.style.transform = `translate3d(${px}px,${py}px,0) rotate(${angle}deg) scaleX(${b.dir})`;
    }
  }

  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000);
    last = now;
    for (const field of fields.values()) {
      if (field.active) step(field, dt, now);
    }
    animation = requestAnimationFrame(frame);
  }

  // Hentikan animasi di luar layar dan saat tab disembunyikan.
  function updateVisibility() {
    let running = false;
    for (const field of fields.values()) {
      field.active = field.visible && !document.hidden && !motion.matches &&
        (field.cover || opened);
      field.el.classList.toggle("flying", field.active);
      running ||= field.active;
    }
    if (running && !animation) {
      last = performance.now();
      animation = requestAnimationFrame(frame);
    } else if (!running && animation) {
      cancelAnimationFrame(animation);
      animation = 0;
    }
  }

  const observer = "IntersectionObserver" in window ? new IntersectionObserver(entries => {
    for (const entry of entries) fields.get(entry.target).visible = entry.isIntersecting;
    updateVisibility();
  }) : null;

  for (const [selector, count] of sections) {
    const host = document.querySelector(selector);
    const el = document.createElement("div");
    el.className = "birdfield";
    el.setAttribute("aria-hidden", "true");
    host.prepend(el);
    fields.set(el, {
      el, count, width: 0, height: 0, birds: [], visible: !observer,
      cover: selector === "#kolom", dark: host.matches(".dark, #date")
    });
    observer?.observe(el);
  }
  window.addEventListener("invitation-open", () => {
    opened = true;
    updateVisibility();
  }, { once: true });
  document.addEventListener("visibilitychange", updateVisibility);
  motion.addEventListener("change", updateVisibility);
  updateVisibility();

  function track(event) {
    pointer = { x: event.clientX, y: event.clientY, time: performance.now() };
  }
  window.addEventListener("pointermove", track, { passive: true });
  window.addEventListener("pointerdown", track, { passive: true });
  window.addEventListener("click", event => {
    if (event.target.closest("button,a,form,dialog,iframe")) return;
    const now = performance.now();
    if (now - lastClick < 350) return;
    for (const field of fields.values()) {
      if (!field.active || field.cover === opened) continue;
      const rect = field.el.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      if (x < 0 || x > rect.width || y < 0 || y > rect.height) continue;
      if (field.birds.filter(b => b.burst).length > 10) return;
      lastClick = now;
      for (let i = 0; i < 5; i++) addBird(field, x, y);
      break;
    }
  });
})();
