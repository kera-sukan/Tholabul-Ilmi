
/* =====================================
   THOLABUL ILMI
   PENGATUR UTAMA APLIKASI
===================================== */

window.App = {

  currentPage: "beranda",

  init() {
    console.log("Tholabul Ilmi berhasil dimulai.");

    // Aktifkan navigasi bawah
    if (window.Navigasi) {
      Navigasi.init();
    }

    // Tampilkan halaman awal
    this.navigate("beranda");
  },

  navigate(page) {
    this.currentPage = page;

    // Perbarui status menu navigasi
    if (window.Navigasi) {
      Navigasi.activeTab = page;
      Navigasi.render();
    }

    // Tampilkan halaman sesuai pilihan
    switch (page) {

      case "beranda":
        this.showDashboard();
        break;

      case "absensi":
        this.showPlaceholder(
          "Absensi",
          "calendar-check",
          "Pengelolaan kehadiran santri akan tersedia di sini."
        );
        break;

      case "data":
        this.showPlaceholder(
          "Data Santri",
          "users-round",
          "Pengelolaan data santri dan guru akan tersedia di sini."
        );
        break;

      case "menu":
        this.showMenu();
        break;

      case "profil":
        this.showPlaceholder(
          "Profil",
          "user-round",
          "Informasi akun dan pengaturan profil akan tersedia di sini."
        );
        break;

      default:
        this.showDashboard();
        break;
    }

    // Aktifkan kembali ikon Lucide
    if (window.lucide) {
      window.lucide.createIcons();
    }
  },

  showDashboard() {
    if (window.Dashboard) {
      Dashboard.render();
    }
  },

  showPlaceholder(title, icon, description) {
    const content = document.getElementById("app-content");

    if (!content) return;

    content.innerHTML = `
      <section style="
        padding-top: 20px;
      ">

        <div style="
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 25px;
        ">
          <div style="
            width: 46px;
            height: 46px;
            border-radius: 15px;
            background: #EAF2FF;
            color: #246BFD;
            display: flex;
            align-items: center;
            justify-content: center;
          ">
            <i data-lucide="${icon}"></i>
          </div>

          <div>
            <h1 style="
              font-size: 21px;
              font-weight: 800;
              color: #172B50;
            ">${title}</h1>

            <p style="
              font-size: 11px;
              color: #8995A8;
              margin-top: 4px;
            ">Tholabul Ilmi</p>
          </div>
        </div>

        <div style="
          background: white;
          border: 1px solid #E8EDF5;
          border-radius: 22px;
          padding: 30px 20px;
          text-align: center;
          box-shadow: 0 8px 28px rgba(30,65,130,.05);
        ">
          <div style="
            width: 55px;
            height: 55px;
            margin: 0 auto 15px;
            border-radius: 18px;
            background: #F0F5FF;
            color: #3980F5;
            display: flex;
            align-items: center;
            justify-content: center;
          ">
            <i data-lucide="construction"
              style="width: 26px; height: 26px;"></i>
          </div>

          <h2 style="
            font-size: 14px;
            color: #253653;
            margin-bottom: 8px;
          ">Sedang Dipersiapkan</h2>

          <p style="
            font-size: 11px;
            line-height: 1.7;
            color: #8995A8;
          ">${description}</p>
        </div>

      </section>
    `;
  },

  showMenu() {
    const content = document.getElementById("app-content");

    if (!content) return;

    content.innerHTML = `
      <section style="padding-top: 20px;">

        <h1 style="
          font-size: 21px;
          font-weight: 800;
          color: #172B50;
          margin-bottom: 7px;
        ">Menu Utama</h1>

        <p style="
          font-size: 11px;
          color: #8995A8;
          margin-bottom: 22px;
        ">Pilih fitur pengelolaan lembaga.</p>

        <div style="
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
        ">

          ${this.menuCard("Data Santri", "users-round", "data")}
          ${this.menuCard("Absensi", "calendar-check", "absensi")}
          ${this.menuCard("Pembelajaran", "book-open", "pelajaran")}
          ${this.menuCard("Laporan", "clipboard-list", "laporan")}
          ${this.menuCard("Pengaturan", "settings", "pengaturan")}
          ${this.menuCard("Profil", "user-round", "profil")}

        </div>
      </section>
    `;

    if (window.lucide) {
      window.lucide.createIcons();
    }
  },

  menuCard(title, icon, page) {
    return `
      <button
        type="button"
        onclick="App.openMenu('${page}')"
        style="
          border: 1px solid #E8EDF5;
          border-radius: 19px;
          background: white;
          padding: 18px 12px;
          text-align: left;
          color: #253653;
          box-shadow: 0 5px 16px rgba(30,65,130,.04);
        "
      >
        <div style="
          width: 42px;
          height: 42px;
          border-radius: 14px;
          background: #EAF2FF;
          color: #246BFD;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 13px;
        ">
          <i data-lucide="${icon}"></i>
        </div>

        <span style="
          font-size: 11px;
          font-weight: 800;
        ">${title}</span>
      </button>
    `;
  },

  openMenu(page) {
    const pages = {
      pelajaran: [
        "Pembelajaran",
        "book-open",
        "Pengelolaan materi dan perkembangan belajar santri akan tersedia di sini."
      ],
      laporan: [
        "Laporan",
        "clipboard-list",
        "Laporan perkembangan santri akan tersedia di sini."
      ],
      pengaturan: [
        "Pengaturan",
        "settings",
        "Pengaturan aplikasi akan tersedia di sini."
      ]
    };

    if (pages[page]) {
      this.showPlaceholder(...pages[page]);
    } else {
      this.navigate(page);
    }
  }

};

// Jalankan aplikasi setelah halaman selesai dimuat


document.addEventListener("DOMContentLoaded", async function () {

  try {
    App.init();

    const content = document.getElementById("app-content");

    const panel = document.createElement("div");

    panel.style.cssText = `
      margin: 20px 0;
      padding: 18px;
      background: white;
      border: 1px solid #E8EDF5;
      border-radius: 18px;
      font-size: 12px;
      line-height: 1.8;
      color: #253653;
    `;

    panel.innerHTML = `
      <strong>PEMERIKSAAN SISTEM</strong>
      <p id="connection-status">Memeriksa Supabase...</p>
    `;

    content.appendChild(panel);

    const status = document.getElementById("connection-status");

    if (!window.SupabaseConnection) {
      status.textContent = "GAGAL: Modul Supabase tidak ditemukan.";
      return;
    }

    const hasil = await SupabaseConnection.check();

    if (hasil.success) {
      status.textContent = "BERHASIL: " + hasil.message;
      status.style.color = "#15945A";
    } else {
      status.textContent = "GAGAL: " + hasil.message;
      status.style.color = "#D93645";
    }

  } catch (error) {
    console.error(error);
    alert("Terjadi kesalahan aplikasi: " + error.message);
  }

});
, async function () {

  App.init();

  // Periksa koneksi Supabase
  if (window.SupabaseConnection) {

    const hasil = await SupabaseConnection.check();

    if (hasil.success) {
      alert("BERHASIL! Supabase terhubung ke Tholabul Ilmi.");
    } else {
      alert("Supabase belum dapat membaca data: " + hasil.message);
    }

  } else {
    alert("Modul Supabase belum berhasil dimuat.");
  }

});
