(() => {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const timeline = document.getElementById("tl2");
  const chapters = [...timeline.querySelectorAll(".ch")];
  const nav = [...document.querySelectorAll("#chnav button")];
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
