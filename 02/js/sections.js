// Jadwal dan kalender menggunakan waktu resepsi di HTML dengan zona WIB.
(() => {
  const $ = selector => document.querySelector(selector);
  const { demo } = window.UNDANGAN_CONFIG;
  const shortDate = date => date.split("-").reverse().join(". ");
  const longDate = (date, format) => new Intl.DateTimeFormat("id-ID", {
    dateStyle: format, timeZone: "Asia/Jakarta"
  }).format(Date.parse(date));
  const reception = $("#reception");

  // Tanggal dihitung berdasarkan hari akses di WIB, tanpa pengaruh zona waktu perangkat.
  function shiftMonths(date, months) {
    const last = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months + 1, 0));
    last.setUTCDate(Math.min(date.getUTCDate(), last.getUTCDate()));
    return last;
  }
  if (demo) {
    const today = new Date(Date.now() + 7 * 3600000);
    const receptionDay = shiftMonths(today, 1);
    const akad = new Date(receptionDay);
    akad.setUTCDate(akad.getUTCDate() - 5);
    const iso = date => date.toISOString().slice(0, 10);
    const wedding = iso(receptionDay);
    for (const time of document.querySelectorAll("#date time, .hero time")) {
      const day = time.id === "akad" ? iso(akad) : wedding;
      time.dateTime = day + time.dateTime.slice(10);
      time.textContent = time.closest(".hero") ? shortDate(day) : longDate(day, "full");
    }
    $("#desk_cov .date").textContent = shortDate(wedding);
    $("#chapter-1 .chip").textContent = String(today.getUTCFullYear() - 3);
    $("#chapter-2 .chip").textContent = longDate(iso(shiftMonths(receptionDay, -6)), "medium");
    $("#chapter-3 .chip").textContent = longDate(wedding, "medium");
  }

  const start = Date.parse(reception.dateTime);
  const end = start + 2 * 3600000;
  const clock = $("#cd");
  const digits = clock.querySelectorAll("b");
  function tick() {
    const remaining = Math.ceil((start - Date.now()) / 1000);
    if (remaining <= 0) {
      clock.hidden = true;
      $("#date-title").textContent = "Sakinah Mawaddah Warahmah";
      return;
    }
    const parts = [Math.floor(remaining / 86400), Math.floor(remaining / 3600) % 24,
      Math.floor(remaining / 60) % 60, remaining % 60];
    digits.forEach((el, i) => { el.textContent = String(parts[i]).padStart(2, "0"); });
    setTimeout(tick, 1000);
  }
  tick();

  const stamp = t => new Date(t).toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const title = "Resepsi Pernikahan Habib & Adiba";
  const place = "Kediaman Mempelai Wanita, Ds Pagu, Wates, Kediri, Jawa Timur";
  const details = "Pernikahan Habib Yulianto dan Adiba Putri Syakila";
  const dates = stamp(start) + "/" + stamp(end);
  const query = new URLSearchParams({
    action: "TEMPLATE", text: title, dates, ctz: "Asia/Jakarta", details, location: place
  });
  $("#btn-gcal").href = "https://calendar.google.com/calendar/render?" + query;
  $("#btn-save-cal").addEventListener("click", () => {
    const ics = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Habib Adiba//Resepsi//ID",
      "BEGIN:VEVENT", "UID:resepsi-habib-adiba-" + stamp(start) + "@alyads.github.io",
      "DTSTAMP:" + stamp(Date.now()), "DTSTART:" + stamp(start), "DTEND:" + stamp(end),
      "SUMMARY:" + title, "LOCATION:" + place.replace(/,/g, "\\,"), "DESCRIPTION:" + details,
      "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", "DESCRIPTION:" + title + " besok",
      "END:VALARM", "END:VEVENT", "END:VCALENDAR", ""
    ].join("\r\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    link.download = "Resepsi-Habib-Adiba.ics";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  });

  const flowers = $("#stdVid video");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let visible = !("IntersectionObserver" in window);
  function syncFlowers() {
    if (!visible || motion.matches || document.hidden || document.body.classList.contains("locked")) {
      flowers.pause();
    } else {
      flowers.play().catch(() => { if (flowers.error) flowers.hidden = true; });
    }
  }
  if (!visible) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncFlowers();
    }).observe($("#std"));
  }
  window.addEventListener("invitation-open", syncFlowers, { once: true });
  motion.addEventListener("change", syncFlowers);
  document.addEventListener("visibilitychange", syncFlowers);
})();

(() => {
  // Amplop digital.
  const toggle = document.getElementById("klik");
  const envelope = document.getElementById("amplop");
  toggle.addEventListener("click", () => {
    envelope.hidden = !envelope.hidden;
    toggle.setAttribute("aria-expanded", String(!envelope.hidden));
  });
  document.querySelectorAll(".copy").forEach(button => {
    let reset;
    button.addEventListener("click", async () => {
      const number = button.closest(".bank").querySelector("strong");
      try {
        await navigator.clipboard.writeText(number.textContent);
        button.textContent = "Tersalin";
      } catch {
        const selection = window.getSelection();
        selection.selectAllChildren(number);
        button.textContent = "Salin manual";
      }
      clearTimeout(reset);
      reset = setTimeout(() => { button.textContent = "Copy"; }, 2200);
    });
  });

})();

// RSVP. Format n, m, p, t mengikuti Google Apps Script proyek 01.
(() => {
  const { guest, sheetUrl, storageKey, demo } = window.UNDANGAN_CONFIG;
  const endpoint = demo ? "" : sheetUrl.trim();
  const key = storageKey + (demo ? ":demo" : "");
  const form = document.getElementById("rsvp");
  const name = form.elements.namedItem("name");
  const message = form.elements.namedItem("message");
  const presence = form.elements.namedItem("presence");
  const send = document.getElementById("rSend");
  const list = document.getElementById("rList");
  const info = document.getElementById("rInfo");
  let busy = false, records = [], request = 0;
  name.value = guest;

  function say(text, error = false) {
    info.textContent = text;
    info.classList.toggle("error", error);
  }
  function check() {
    send.disabled = busy || !name.value.trim() || !message.value.trim() || !presence.value;
  }
  function normalize(row) {
    if (!row || typeof row !== "object") return null;
    // Baca juga data lokal dari versi 02 sebelum revisi.
    const n = row.n ?? row.name, m = row.m ?? row.message;
    const p = row.p ?? ({ "Hadir": "hadir", "Tidak Hadir": "tidak" })[row.presence];
    const t = Number(row.t ?? row.timestamp);
    if (typeof n !== "string" || !n.trim() || typeof m !== "string" ||
        !["hadir", "tidak"].includes(p) || !Number.isFinite(t)) return null;
    return { n, m, p, t };
  }
  function readLocal() {
    const rows = JSON.parse(localStorage.getItem(key) || "[]");
    if (!Array.isArray(rows)) throw new Error("Format data tidak valid");
    return rows.map(normalize).filter(Boolean);
  }
  function ago(t) {
    const minutes = Math.floor((Date.now() - t) / 60000);
    if (minutes < 1) return "Baru saja";
    if (minutes < 60) return minutes + " menit lalu";
    if (minutes < 1440) return Math.floor(minutes / 60) + " jam lalu";
    return Math.floor(minutes / 1440) + " hari lalu";
  }
  function node(tag, text, cls) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    el.textContent = text;
    return el;
  }
  function render(stats) {
    const yes = records.filter(row => row.p === "hadir").length;
    document.getElementById("sHadir").textContent = stats?.hadir ?? yes;
    document.getElementById("sTidak").textContent = stats?.tidak ?? records.length - yes;
    const fragment = document.createDocumentFragment();
    for (const row of records.slice(-50).reverse()) {
      const item = node("li", "", "cm");
      const avatar = node("span", Array.from(row.n)[0].toUpperCase(), "av");
      avatar.setAttribute("aria-hidden", "true");
      const body = document.createElement("div");
      body.append(node("b", row.n), node("span", row.p === "hadir" ? "Hadir" : "Tidak Hadir", "tag"),
        node("small", ago(row.t)), node("p", row.m));
      item.append(avatar, body);
      fragment.appendChild(item);
    }
    list.replaceChildren(fragment);
  }
  async function refresh() {
    const current = ++request;
    try {
      if (!endpoint) {
        records = readLocal();
        render();
        return;
      }
      const response = await fetch(endpoint, { cache: "no-store" });
      const data = await response.json();
      if (current !== request) return;
      if (!response.ok || !data?.ok || !Array.isArray(data.items)) throw new Error();
      records = data.items.map(normalize).filter(Boolean);
      render(data.stats);
    } catch {
      if (current === request) say("Daftar ucapan belum bisa dimuat. Silakan coba lagi.", true);
    }
  }
  form.addEventListener("input", check);
  form.addEventListener("change", check);
  form.addEventListener("submit", async event => {
    event.preventDefault();
    check();
    if (send.disabled || form.elements.hp.value) return;
    const row = { n: name.value.trim(), m: message.value.trim(), p: presence.value, t: Date.now() };
    busy = true;
    request++;
    check();
    try {
      if (endpoint) {
        say("Mengirim ucapan…");
        const response = await fetch(endpoint, {
          method: "POST", body: JSON.stringify({ n: row.n, m: row.m, p: row.p, hp: "" })
        });
        if (!response.ok || !(await response.json()).ok) throw new Error();
        records.push(row);
      } else {
        const next = [...readLocal(), row];
        localStorage.setItem(key, JSON.stringify(next));
        records = next;
      }
      render();
      list.scrollTop = 0;
      message.value = "";
      for (const input of presence) input.checked = false;
      say(endpoint ? "Terima kasih, ucapan kamu sudah terkirim." : "Terima kasih. Konfirmasi dan ucapan tersimpan di browser ini.");
      if (endpoint) refresh();
    } catch {
      say(endpoint ? "Gagal mengirim. Silakan coba lagi." : "Ucapan belum tersimpan. Periksa izin penyimpanan browser.", true);
    } finally {
      busy = false;
      check();
    }
  });
  if (!endpoint) {
    say("Ucapan dan konfirmasi hanya disimpan di browser ini.");
    window.addEventListener("storage", e => { if (e.key === key || e.key === null) refresh(); });
  } else {
    setInterval(() => {
      const rect = form.getBoundingClientRect();
      if (!busy && !document.hidden && rect.top < innerHeight && rect.bottom > -420) refresh();
    }, 60000);
  }
  check();
  refresh();
})();
