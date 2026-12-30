// Gunakan ?to=Budi+Santoso untuk nama tamu.
(() => {
  const params = new URLSearchParams(location.search);
  window.UNDANGAN_CONFIG = {
    guest: (params.get("to") || "").trim().slice(0, 60),
    demo: true, // Jadwal otomatis seperti proyek 01.
    // Isi dengan URL /exec Google Apps Script sesuai skema RSVP proyek 01.
    // Jika kosong, ucapan dan jumlah tamu disimpan di browser masing-masing.
    sheetUrl: "",
    storageKey: "undangan:02:habib-adiba:20261228"
  };
})();
