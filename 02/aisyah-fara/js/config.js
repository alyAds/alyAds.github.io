// Gunakan ?to=Budi+Santoso untuk nama tamu.
(() => {
  const params = new URLSearchParams(location.search);
  window.UNDANGAN_CONFIG = {
    guest: (params.get("to") || "").trim().slice(0, 60),
    demo: false,
    // Isi dengan URL /exec Google Apps Script sesuai skema RSVP proyek 01.
    // Jika kosong, ucapan dan jumlah tamu disimpan di browser masing-masing.
    sheetUrl: "",
    dana: "", // Aktifkan setelah nomor dikonfirmasi oleh klien.
    storageKey: "undangan:02:aisyah-fara:20270117"
  };
})();
