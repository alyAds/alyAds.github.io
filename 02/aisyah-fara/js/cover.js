// Sampul dan pemutaran satu kali video pembuka.
(() => {
  const { guest } = window.UNDANGAN_CONFIG;
  if (guest) document.getElementById("guest").textContent = guest;

  const cover = document.getElementById("sec");
  const page = document.getElementById("isi");
  const hero = page.querySelector(".hero");
  const video = document.getElementById("opening");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const titleTime = 9;
  let timeout;

  if ("scrollRestoration" in history) history.scrollRestoration = "manual";

  // Ikuti posisi video agar judul tidak mendahului gerbang saat koneksi lambat.
  function showTitle() {
    hero.classList.add("show-title");
    video.removeEventListener("timeupdate", sync);
  }

  function finish() {
    clearTimeout(timeout);
    video.pause();
    video.hidden = true;
    showTitle();
  }

  function sync() {
    if (video.currentTime >= titleTime) showTitle();
  }

  function playOpening() {
    if (motion.matches || video.error) {
      finish();
      return;
    }
    video.addEventListener("timeupdate", sync);
    video.addEventListener("ended", finish, { once: true });
    video.addEventListener("error", finish, { once: true });
    video.addEventListener("playing", () => clearTimeout(timeout));
    video.addEventListener("waiting", startTimeout);
    motion.addEventListener("change", event => {
      if (event.matches) finish();
    });
    // Jika pemutaran gagal, gunakan gambar akhir dan tampilkan teks langsung.
    function startTimeout() {
      clearTimeout(timeout);
      timeout = setTimeout(finish, 4500);
    }
    startTimeout();
    video.muted = true;
    video.play().catch(finish);
  }

  document.getElementById("open").addEventListener("click", () => {
    cover.inert = true;
    cover.classList.add("opening");
    document.body.classList.remove("locked");
    page.inert = false;
    window.scrollTo({ top: 0, behavior: "instant" });
    hero.focus({ preventScroll: true });
    playOpening();
    window.dispatchEvent(new Event("invitation-open"));

    const hide = () => { cover.hidden = true; };
    if (motion.matches) hide();
    else setTimeout(hide, 1500);
  }, { once: true });
})();

// Mulai dalam interaksi yang sama dengan tombol pembuka.
(() => {
  const audio = document.getElementById("music");
  const toggle = document.getElementById("music-toggle");
  const opening = document.getElementById("opening");
  function sync() {
    const playing = !audio.paused && !audio.error;
    toggle.classList.toggle("playing", playing);
    const label = playing ? "Jeda musik" : "Putar musik";
    toggle.setAttribute("aria-label", label);
    toggle.title = label + " · Lagu Pernikahan Kita";
  }
  function play() {
    audio.play().catch(sync);
  }
  for (const event of ["play", "pause", "error"]) audio.addEventListener(event, sync);
  toggle.addEventListener("click", () => audio.paused ? play() : audio.pause());
  window.addEventListener("invitation-open", () => {
    toggle.hidden = false;
    audio.volume = opening.hidden ? 0.6 : 0.35;
    play();
    if (!opening.hidden) {
      const observer = new MutationObserver(() => {
        if (!opening.hidden) return;
        observer.disconnect();
        const ramp = setInterval(() => {
          audio.volume = Math.min(0.6, audio.volume + 0.01);
          if (audio.volume >= 0.6) clearInterval(ramp);
        }, 60);
      });
      observer.observe(opening, {attributes:true, attributeFilter:["hidden"]});
    }
  }, {once:true});
})();
