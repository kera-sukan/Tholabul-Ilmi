
/* =====================================
   THOLABUL ILMI V2
   HALAMAN TES NOTIFIKASI
===================================== */

window.TesNotifikasi = {
  render() {
    const content = document.getElementById("app-content");

    if (!content) return;

    content.innerHTML = `
      <div style="
        padding:20px;
        font-family:'Plus Jakarta Sans',sans-serif;
      ">
        <h2 style="margin-bottom:6px;">Tes Notifikasi</h2>

        <p style="color:#718096;font-size:13px;margin-bottom:24px;">
          Periksa apakah semua jenis popup sudah berjalan.
        </p>

        <div style="display:grid;gap:12px;">

          <button onclick="TesNotifikasi.alert()" style="
            padding:15px;border:0;border-radius:13px;
            background:#2563eb;color:white;font-weight:700;
          ">
            Tes Popup Sukses
          </button>

          <button onclick="TesNotifikasi.confirm()" style="
            padding:15px;border:0;border-radius:13px;
            background:#fff;border:1px solid #dbe3ef;
            color:#263449;font-weight:700;
          ">
            Tes Konfirmasi
          </button>

          <button onclick="TesNotifikasi.toast()" style="
            padding:15px;border:0;border-radius:13px;
            background:#fff;border:1px solid #dbe3ef;
            color:#263449;font-weight:700;
          ">
            Tes Toast
          </button>

          <button onclick="TesNotifikasi.loading()" style="
            padding:15px;border:0;border-radius:13px;
            background:#fff;border:1px solid #dbe3ef;
            color:#263449;font-weight:700;
          ">
            Tes Loading
          </button>

        </div>
      </div>
    `;
  },

  alert() {
    TIUI.alert("Data santri berhasil disimpan.", {
      title: "Berhasil",
      type: "success"
    });
  },

  async confirm() {
    const hasil = await TIUI.confirm(
      "Apakah kamu yakin ingin menghapus anggota ini?",
      {
        title: "Hapus anggota",
        confirmText: "Ya, hapus",
        cancelText: "Batal",
        danger: true
      }
    );

    TIUI.toast(
      hasil ? "Kamu memilih Ya, hapus." : "Penghapusan dibatalkan.",
      hasil ? "success" : "info"
    );
  },

  toast() {
    TIUI.toast("Perubahan berhasil disimpan.", "success");
  },

  loading() {
    const tutup = TIUI.loading("Sedang menyimpan data...");

    setTimeout(() => {
      tutup();
      TIUI.toast("Proses selesai.", "success");
    }, 2500);
  }
};

console.log("Halaman tes notifikasi siap.");
