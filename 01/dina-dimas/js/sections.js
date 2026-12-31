(function () {
  var $ = function (q, c) {
      return (c || document).querySelector(q);
    },
    $$ = function (q, c) {
      return [].slice.call((c || document).querySelectorAll(q));
    };

  var cd = $("#cd"),
    target = new Date(cd.dataset.target).getTime();
  function tick() {
    var d = Math.max(0, target - Date.now()),
      p = function (n) {
        return String(n).padStart(2, "0");
      };

    if (d === 0) {
      cd.remove();
      $("#std h2").textContent = "Sakinah Mawaddah Warahmah";
    } else {
      $("[data-p=d]", cd).textContent = Math.floor(d / 864e5);
      $("[data-p=h]", cd).textContent = p(Math.floor((d % 864e5) / 36e5));
      $("[data-p=m]", cd).textContent = p(Math.floor((d % 36e5) / 6e4));
      $("[data-p=s]", cd).textContent = p(Math.floor((d % 6e4) / 1e3));
    }
  }
  tick();
  setInterval(tick, 1000);

  var saveBtn = $("#btn-save-cal");
  if (saveBtn) {
    saveBtn.addEventListener("click", function () {
      var start = new Date(target),
        end = new Date(target + 2 * 36e5),
        fmt = function (d) {
          return d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
        },
        ics = [
          "BEGIN:VCALENDAR",
          "VERSION:2.0",
          "PRODID:-//Dina & Dimas//Save The Date//ID",
          "BEGIN:VEVENT",
          "UID:akad-dina-dimas@alyads.github.io",
          "DTSTAMP:" + fmt(new Date()),
          "DTSTART:" + fmt(start),
          "DTEND:" + fmt(end),
          "SUMMARY:Akad Nikah Dina & Dimas",
          "LOCATION:Kediaman Mempelai Wanita\\, Jl. Sukoharjo\\, Gang Bahagia\\, No 23 C\\, Desa Manunggal\\, Kecamatan Labuhan Deli\\, Kabupaten Deli Serdang",
          "DESCRIPTION:Info lengkap: https://alyads.github.io/01/dina-dimas/",
          "BEGIN:VALARM",
          "TRIGGER:-P1D",
          "ACTION:DISPLAY",
          "DESCRIPTION:Akad Nikah Dina & Dimas besok",
          "END:VALARM",
          "END:VEVENT",
          "END:VCALENDAR",
        ].join("\r\n"),
        blob = new Blob([ics], { type: "text/calendar" }),
        a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "Akad-Dina-Dimas.ics";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () {
        URL.revokeObjectURL(a.href);
      }, 1000);
    });
  }
  var gcalBtn = $("#btn-gcal");
  if (gcalBtn) {
    var gStart = new Date(target),
      gEnd = new Date(target + 2 * 36e5),
      gFmt = function (d) {
        return d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
      };
    gcalBtn.href =
      "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" +
      encodeURIComponent("Akad Nikah Dina & Dimas") +
      "&dates=" +
      gFmt(gStart) +
      "/" +
      gFmt(gEnd) +
      "&details=" +
      encodeURIComponent(
        "Akad nikah Dina Salsabilla dan Dimas Ahmad Raihan. Info lengkap: https://alyads.github.io/01/dina-dimas/",
      ) +
      "&location=" +
      encodeURIComponent(
        "Kediaman Mempelai Wanita, Jl. Sukoharjo, Gang Bahagia, No 23 C, Desa Manunggal, Kecamatan Labuhan Deli, Kabupaten Deli Serdang",
      );
  }

  var stdLoaded = false;
  window.addEventListener("invitation-open", function () {
    if (stdLoaded) return;
    stdLoaded = true;
    $("#stdVid video").play().catch(() => {});
  });
  $("#klik").addEventListener("click", function () {
    $("#amplop").classList.toggle("show");
  });
  $$("[data-copy]").forEach(function (b) {
    b.addEventListener("click", function () {
      var v = b.dataset.copy,
        done = function () {
          var o = b.textContent;
          b.textContent = "Tersalin.";
          setTimeout(function () {
            b.textContent = o;
          }, 1500);
        };
      if (navigator.clipboard && navigator.clipboard.writeText)
        navigator.clipboard.writeText(v).then(done, function () {
          b.textContent = "Gagal";
        });
      else {
        var t = document.createElement("textarea");
        t.value = v;
        document.body.appendChild(t);
        t.select();
        try {
          document.execCommand("copy");
          done();
        } catch (e) {}
        t.remove();
      }
    });
  });

})();