
/* =====================================
   THOLABUL ILMI
   APPLICATION CONTROLLER V2
===================================== */

window.App = {

  currentPage: "beranda",
  currentUser: null,

  // ===================================
  // MULAI APLIKASI
  // ===================================

  async init() {
    const dock = document.getElementById("bottom-dock");

    if (dock) {
      dock.style.display = "none";
    }

    // Periksa sesi login sebelumnya
    if (!window.Auth) {
      document.getElementById("app-content").innerHTML =
        "<p>Modul login tidak ditemukan.</p>";
      return;
    }

    const profile = await Auth.restoreSession();

    if (profile) {
      this.onLogin(profile);
    } else {
      Auth.renderLogin();
    }
  },

  // ===================================
  // SETELAH LOGIN BERHASIL
  // ===================================

  onLogin(profile) {
    this.currentUser = profile;

    const dock = document.getElementById("bottom-dock");

    if (dock) {
      dock.style.display = "";
    }

    console.log("Pengguna masuk:", profile.role);

    if (window.Navigasi) {
      Navigasi.init();
    }

    this.navigate("beranda");
  },

  // ===================================
  // SETELAH LOGOUT
  // ===================================

  onLogout() {
    this.currentUser = null;
    this.currentPage = "beranda";

    const dock = document.getElementById("bottom-dock");

    if (dock) {
      dock.style.display = "none";
      dock.innerHTML = "";
    }

    if (window.Auth) {
      Auth.renderLogin();
    }
  },

  // ===================================
  // NAVIGASI HALAMAN
  // ===================================

  navigate(page) {

    if (!this.currentUser) {
      if (window.Auth) Auth.renderLogin();
      return;
    }

    this.currentPage = page;

    if (window.Navigasi) {
      Navigasi.activeTab = page;
      Navigasi.render();
    }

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
        this.showProfile();
        break;

      default:
        this.showDashboard();
        break;
    }

    if (window.lucide) {
      window.lucide.createIcons();
    }
  },

  // ===================================
  // DASHBOARD
  // ===================================

  showDashboard() {

    const role = this.currentUser?.role;

    if (role === "admin" && window.Dashboard) {
      Dashboard.render();
      return;
    }

    const nama = this.currentUser?.full_name || "Pengguna";

    this.showPlaceholder(
      "Assalamu'alaikum",
      "graduation-cap",
      "Selamat datang, " + nama +
      ". Dashboard sesuai peran akun Anda sedang dipersiapkan."
    );
  },

  // ===================================
  // HALAMAN SEMENTARA
  // ===================================

  showPlaceholder(title, icon, description) {

    const content = document.getElementById("app-content");

    if (!content) return;

    content.innerHTML = `
      <section style="padding-top:20px;">

        <div style="
          display:flex;
          align-items:center;
          gap:12px;
          margin-bottom:25px;
        ">

          <div style="
            width:46px;
            height:46px;
            border-radius:15px;
            background:#EAF2FF;
            color:#246BFD;
            display:flex;
            align-items:center;
            justify-content:center;
          ">
            <i data-lucide="${icon}"></i>
          </div>

          <div>
            <h1 style="
              font-size:21px;
              font-weight:800;
              color:#172B50;
            ">${title}</h1>

            <p style="
              font-size:11px;
              color:#8995A8;
              margin-top:4px;
            ">Tholabul Ilmi</p>
          </div>

        </div>

        <div style="
          background:white;
          border:1px solid #E8EDF5;
          border-radius:22px;
          padding:30px 20px;
          text-align:center;
          box-shadow:0 8px 28px rgba(30,65,130,.05);
        ">

          <div style="
            width:55px;
            height:55px;
            margin:0 auto 15px;
            border-radius:18px;
            background:#F0F5FF;
            color:#3980F5;
            display:flex;
            align-items:center;
            justify-content:center;
          ">
            <i data-lucide="construction"
              style="width:26px;height:26px;"></i>
          </div>

          <h2 style="
            font-size:14px;
            color:#253653;
            margin-bottom:8px;
          ">Sedang Dipersiapkan</h2>

          <p style="
            font-size:11px;
            line-height:1.7;
            color:#8995A8;
          ">${description}</p>

        </div>

      </section>
    `;

    if (window.lucide) {
      window.lucide.createIcons();
    }
  },

  // ===================================
  // MENU UTAMA
  // ===================================

  showMenu() {

    const content = document.getElementById("app-content");

    if (!content) return;

    content.innerHTML = `
      <section style="padding-top:20px;">

        <h1 style="
          font-size:21px;
          font-weight:800;
          color:#172B50;
          margin-bottom:7px;
        ">Menu Utama</h1>

        <p style="
          font-size:11px;
          color:#8995A8;
          margin-bottom:22px;
        ">Pilih fitur pengelolaan lembaga.</p>

        <div style="
          display:grid;
          grid-template-columns:repeat(2,minmax(0,1fr));
          gap:12px;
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
          border:1px solid #E8EDF5;
          border-radius:19px;
          background:white;
          padding:18px 12px;
          text-align:left;
          color:#253653;
          box-shadow:0 5px 16px rgba(30,65,130,.04);
        "
      >

        <div style="
          width:42px;
          height:42px;
          border-radius:14px;
          background:#EAF2FF;
          color:#246BFD;
          display:flex;
          align-items:center;
          justify-content:center;
          margin-bottom:13px;
        ">
          <i data-lucide="${icon}"></i>
        </div>

        <span style="
          font-size:11px;
          font-weight:800;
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
  },

  // ===================================
  // PROFIL DAN KELUAR
  // ===================================

  showProfile() {

    const content = document.getElementById("app-content");

    if (!content) return;

    const user = this.currentUser || {};

    const roleNames = {
      admin: "Administrator",
      guru: "Guru",
      wali: "Orang Tua / Wali"
    };

    content.innerHTML = `
      <section style="padding-top:20px;">

        <h1 style="
          font-size:21px;
          font-weight:800;
          color:#172B50;
          margin-bottom:20px;
        ">Profil Akun</h1>

        <div style="
          background:white;
          border:1px solid #E8EDF5;
          border-radius:22px;
          padding:22px;
          text-align:center;
        ">

          <div style="
            width:65px;
            height:65px;
            margin:0 auto 14px;
            border-radius:22px;
            background:#EAF2FF;
            color:#246BFD;
            display:flex;
            align-items:center;
            justify-content:center;
          ">
            <i data-lucide="user-round"
              style="width:30px;height:30px;"></i>
          </div>

          <h2 style="
            font-size:16px;
            color:#172B50;
          ">${user.full_name || "Pengguna"}</h2>

          <p style="
            font-size:11px;
            color:#8995A8;
            margin-top:6px;
          ">${roleNames[user.role] || "Pengguna"}</p>

          <p style="
            font-size:11px;
            color:#8995A8;
            margin-top:5px;
          ">${user.username || ""}</p>

          <button
            type="button"
            onclick="Auth.logout()"
            style="
              width:100%;
              height:47px;
              margin-top:25px;
              border:0;
              border-radius:13px;
              background:#FFF0F0;
              color:#D93645;
              font-size:12px;
              font-weight:800;
            "
          >
            <i data-lucide="log-out"
              style="width:15px;height:15px;vertical-align:middle;"></i>
            Keluar dari Aplikasi
          </button>

        </div>

      </section>
    `;

    if (window.lucide) {
      window.lucide.createIcons();
    }
  }

};

// =====================================
// JALANKAN APLIKASI
// =====================================

document.addEventListener("DOMContentLoaded", function () {
  App.init();
});
