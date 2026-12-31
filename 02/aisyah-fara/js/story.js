// Tumpukan foto, navigasi bab, dan garis waktu mengikuti proyek 01.
(() => {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const stack = document.getElementById("stack");
  const cards = [...stack.querySelectorAll(".sc")];
  const positions = [[0, 0, 0], [10, -3, 4], [-9, -6, -5], [14, -9, 7]];
  let dragging, moving = false, timer, visible = false, ignoreClick = false;

  function layout() {
    cards.forEach((card, i) => {
      const depth = Math.min(i, 3);
      const [x, y, angle] = positions[depth];
      card.style.zIndex = cards.length - i;
      card.style.opacity = i > 3 ? "0" : "1";
      card.style.transition = "transform .55s cubic-bezier(.2,.8,.2,1), opacity .45s";
      card.style.transform = "translate(" + x + "px," + y + "px) rotate(" + angle + "deg) scale(" + (1 - depth * .035) + ")";
    });
  }

  function autoplay() {
    clearTimeout(timer);
    if (visible && !document.hidden && !motion.matches && !dragging && !moving && document.activeElement !== stack) {
      timer = setTimeout(() => fly(Math.random() < .5 ? -1 : 1), 4200);
    }
  }
  function fly(direction) {
    if (moving || dragging) return;
    moving = true;
    clearTimeout(timer);
    const top = cards[0];
    top.style.transition = "transform .46s cubic-bezier(.5,0,.9,.4), opacity .42s";
    top.style.transform = "translate(" + direction * 550 + "px,-50px) rotate(" + direction * 26 + "deg)";
    top.style.opacity = 0;
    setTimeout(() => {
      cards.push(cards.shift());
      moving = false;
      layout();
      autoplay();
    }, motion.matches ? 0 : 470);
  }
  layout();
  stack.addEventListener("pointerdown", e => {
    if (e.button !== 0 || !e.isPrimary || moving || dragging) return;
    clearTimeout(timer);
    ignoreClick = false;
    dragging = { id: e.pointerId, x: e.clientX, y: e.clientY };
    stack.setPointerCapture(e.pointerId);
    cards[0].style.transition = "none";
  });
  stack.addEventListener("pointermove", e => {
    if (dragging?.id !== e.pointerId) return;
    const dx = e.clientX - dragging.x, dy = e.clientY - dragging.y;
    if (Math.abs(dx) + Math.abs(dy) > 8) ignoreClick = true;
    cards[0].style.transform = "translate(" + dx + "px," + dy * .4 + "px) rotate(" + dx / 14 + "deg)";
  });
  function release(e) {
    if (dragging?.id !== e.pointerId) return;
    const dx = e.clientX - dragging.x;
    dragging = null;
    if (e.type === "pointerup" && Math.abs(dx) > 60) {
      ignoreClick = true;
      fly(Math.sign(dx));
    } else {
      layout();
      autoplay();
    }
  }
  stack.addEventListener("pointerup", release);
  stack.addEventListener("pointercancel", release);
  stack.addEventListener("lostpointercapture", release);
  stack.addEventListener("click", e => { if (ignoreClick && e.detail) e.stopPropagation(); else fly(-1); });
  stack.addEventListener("keydown", e => {
    if (!["Enter", " ", "ArrowLeft", "ArrowRight"].includes(e.key)) return;
    e.preventDefault();
    fly(e.key === "ArrowRight" ? 1 : -1);
  });
  stack.addEventListener("focus", autoplay);
  stack.addEventListener("blur", autoplay);
  document.addEventListener("visibilitychange", autoplay);
  motion.addEventListener("change", autoplay);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      autoplay();
    }).observe(stack);
  }

  const timeline = document.getElementById("tl2");
  const chapters = [...timeline.querySelectorAll(".ch")];
  const nav = [...document.querySelectorAll("#chnav button")];
  for (const photo of timeline.querySelectorAll(".pol")) {
    photo.addEventListener("click", () => {
      const flipped = photo.classList.toggle("flip");
      photo.setAttribute("aria-pressed", String(flipped));
      const title = photo.closest("article").querySelector("h3").textContent;
      photo.setAttribute("aria-label", flipped ? photo.querySelector(".back").textContent.trim() + ". Kembali ke foto " + title : "Balik foto " + title);
    });
  }
  if (!motion.matches) {
    timeline.querySelectorAll(".tx").forEach(text => {
      const words = text.textContent.trim().split(/\s+/);
      text.replaceChildren();
      text.classList.add("sp");
      words.forEach((word, i) => {
        const span = document.createElement("span");
        span.textContent = word;
        span.style.transitionDelay = Math.min(i * 35, 1400) + "ms";
        text.append(span, " ");
      });
    });
  }
  let scheduled = false;
  function update() {
    scheduled = false;
    const anchor = innerHeight * .58;
    const r = timeline.getBoundingClientRect();
    if (r.top > innerHeight && !timeline.style.getPropertyValue("--prog")) return;
    timeline.style.setProperty("--prog", Math.max(0, Math.min(1, (anchor - r.top - 18) / (r.height - 36))));
    let current = 0;
    chapters.forEach((chapter, i) => {
      const reached = chapter.getBoundingClientRect().top <= anchor;
      if (reached) current = i;
      chapter.classList.toggle("on", reached || chapter.contains(document.activeElement));
    });
    nav.forEach((button, i) => {
      chapters[i].classList.toggle("cur", i === current);
      button.classList.toggle("act", i === current);
      if (i === current) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
    });
  }
  function queue() {
    if (!scheduled) requestAnimationFrame(update);
    scheduled = true;
  }
  for (const button of nav) {
    button.addEventListener("click", () => {
      const chapter = chapters[Number(button.dataset.go)];
      chapter.focus({ preventScroll: true });
      window.scrollTo({
        top: chapter.getBoundingClientRect().top + scrollY - innerHeight * .18,
        behavior: motion.matches ? "instant" : "smooth"
      });
    });
  }
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  if ("ResizeObserver" in window) new ResizeObserver(queue).observe(timeline);
  document.fonts.ready.then(queue);
  update();
})();

// Galeri foto dengan tombol, navigasi keyboard, dan geser di layar sentuh.
(() => {
  const photos = Array.from(document.querySelectorAll(".photos img"));
  const dialog = document.getElementById("lightbox");
  const picture = dialog.querySelector("img");
  const status = dialog.querySelector("[role=status]");
  let index = 0;
  let start = null;

  function show(next) {
    index = (next + photos.length) % photos.length;
    picture.src = photos[index].src;
    picture.alt = photos[index].alt;
    status.textContent = (index + 1) + " / " + photos.length;
  }

  photos.forEach((photo, i) => {
    photo.closest("button").addEventListener("click", () => {
      show(i);
      dialog.showModal();
    });
  });
  dialog.querySelector(".close").onclick = () => dialog.close();
  dialog.querySelector(".prev").onclick = () => show(index - 1);
  dialog.querySelector(".next").onclick = () => show(index + 1);
  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft") show(index - 1);
    if (event.key === "ArrowRight") show(index + 1);
  });
  picture.addEventListener("pointerdown", event => {
    start = event.clientX;
    picture.setPointerCapture(event.pointerId);
  });
  picture.addEventListener("pointercancel", () => { start = null; });
  picture.addEventListener("pointerup", event => {
    if (start === null) return;
    const dx = event.clientX - start;
    if (Math.abs(dx) > 45) show(index + (dx < 0 ? 1 : -1));
    start = null;
  });
  picture.draggable = false;
})();
