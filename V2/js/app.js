
/* =========================================
   THOLABUL ILMI
   APPLICATION CONTROLLER V2
   PROFILE PAGE REDESIGN
========================================= */

window.App = {

  currentPage: "beranda",
  currentUser: null,
  profileEditMode: false,
  savingProfile: false,

  async init() {
    const dock = document.getElementById("bottom-dock");

    if (dock) dock.style.display = "none";

    if (!window.Auth) {
      document.getElementById("app-content").innerHTML =
        "<p>Modul login tidak ditemukan.</p>";
      return;
    }

    try {
      const profile = await Auth.restoreSession();

      if (profile) {
        this.onLogin(profile);
      } else {
        Auth.renderLogin();
      }
    } catch (error) {
      console.error("Inisialisasi aplikasi:", error);
      Auth.renderLogin();
    }
  },

  onLogin(profile) {
    this.currentUser = profile;
    this.profileEditMode = false;

    const dock = document.getElementById("bottom-dock");
    if (dock) dock.style.display = "";

    if (window.Navigasi) {
      Navigasi.init();
    }

    this.navigate("beranda");
  },

  onLogout() {
    this.currentUser = null;
    this.currentPage = "beranda";
    this.profileEditMode = false;

    const dock = document.getElementById("bottom-dock");

    if (dock) {
      dock.style.display = "none";
      dock.innerHTML = "";
    }

    if (window.Auth) Auth.renderLogin();
  },

  navigate(page) {
    if (!this.currentUser) {
      if (window.Auth) Auth.renderLogin();
      return;
    }

    this.currentPage = page;
    this.profileEditMode = false;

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
      case "santri":
        if (window.DataSantri) {
          DataSantri.render();
        } else {
          this.showPlaceholder(
            "Data Santri",
            "users-round",
            "Modul Data Santri belum berhasil dimuat."
          );
        }
        break;

      case "menu":
        this.showMenu();
        break;

      case "profil":
        this.showProfile();
        break;

      default:
        this.showDashboard();
    }

    this.refreshIcons();
  },

  showDashboard() {
    const role = this.currentUser?.role;

    if (role === "admin" && window.Dashboard) {
      Dashboard.render();
      return;
    }

    const nama = this.escapeHTML(
      this.currentUser?.full_name ||
      this.currentUser?.username ||
      "Pengguna"
    );

    this.showPlaceholder(
      "Assalamu'alaikum",
      "graduation-cap",
      "Selamat datang, " + nama +
      ". Dashboard sesuai peran akun Anda sedang dipersiapkan."
    );
  },

  showPlaceholder(title, icon, description) {
    const container = document.getElementById("app-content");
    if (!container) return;

    container.innerHTML = `
      <div class="card" style="
        padding:30px 22px;
        text-align:center;
        margin-top:25px;
      ">
        <div style="
          width:60px;
          height:60px;
          margin:0 auto 18px;
          display:grid;
          place-items:center;
          border-radius:18px;
          background:#eaf1ff;
          color:#246bfd;
        ">
          <i data-lucide="${icon}"></i>
        </div>

        <h2 style="font-size:20px;margin-bottom:10px;">
          ${this.escapeHTML(title)}
        </h2>

        <p style="
          color:#8491a7;
          font-size:13px;
          line-height:1.7;
        ">
          ${this.escapeHTML(description)}
        </p>
      </div>
    `;

    this.refreshIcons();
  },

  showMenu() {
    const container = document.getElementById("app-content");
    if (!container) return;

    container.innerHTML = `
      <div style="padding-top:8px;">
        <h2 style="font-size:23px;font-weight:800;">
          Menu Utama
        </h2>

        <p style="
          color:#8491a7;
          font-size:12px;
          margin-top:6px;
          margin-bottom:22px;
        ">
          Pilih fitur yang ingin dibuka.
        </p>

        <div style="
          display:grid;
          grid-template-columns:repeat(2,minmax(0,1fr));
          gap:12px;
        ">
          ${this.menuCard("Data Santri","users-round","santri")}
          ${this.menuCard("Absensi","calendar-check","absensi")}
          ${this.menuCard("Pembelajaran","book-open","pelajaran")}
          ${this.menuCard("Laporan","file-chart-column","laporan")}
          ${this.menuCard("Pengaturan","settings","pengaturan")}
          ${this.menuCard("Profil","user-round","profil")}
        </div>
      </div>
    `;

    this.refreshIcons();
  },

  menuCard(title, icon, page) {
    return `
      <button type="button"
        onclick="App.openMenu('${page}')"
        style="
          border:1px solid #e8edf5;
          background:white;
          border-radius:18px;
          padding:20px 14px;
          text-align:left;
          min-height:115px;
          color:#17233c;
        ">

        <div style="
          width:39px;
          height:39px;
          display:grid;
          place-items:center;
          border-radius:13px;
          background:#eaf1ff;
          color:#246bfd;
          margin-bottom:13px;
        ">
          <i data-lucide="${icon}"></i>
        </div>

        <strong style="font-size:12px;">
          ${this.escapeHTML(title)}
        </strong>
      </button>
    `;
  },

  openMenu(page) {
    if (page === "profil") {
      this.navigate("profil");
      return;
    }

    if (page === "santri") {
      this.navigate("data");
      return;
    }

    if (page === "absensi") {
      this.navigate("absensi");
      return;
    }

    const titles = {
      santri: "Data Santri",
      pelajaran: "Pembelajaran",
      laporan: "Laporan",
      pengaturan: "Pengaturan"
    };

    const icons = {
      santri: "users-round",
      pelajaran: "book-open",
      laporan: "file-chart-column",
      pengaturan: "settings"
    };

    this.showPlaceholder(
      titles[page] || "Menu",
      icons[page] || "layout-grid",
      "Fitur ini akan kita bangun pada tahap berikutnya."
    );
  },

  /* =========================================
     PROFILE STYLES
  ========================================= */

  ensureProfileStyles() {
    if (document.getElementById("profile-page-styles")) return;

    const style = document.createElement("style");
    style.id = "profile-page-styles";

    style.textContent = `
      .ti-profile {
        display:flex;
        flex-direction:column;
        gap:18px;
        padding-top:5px;
        padding-bottom:25px;
        color:#17233c;
      }

      .ti-profile-heading {
        display:flex;
        flex-direction:column;
        gap:5px;
      }

      .ti-profile-heading h2 {
        font-size:24px;
        font-weight:850;
        letter-spacing:-.7px;
        margin:0;
      }

      .ti-profile-heading p {
        color:#8995a9;
        font-size:12px;
        margin:0;
      }

      .ti-profile-hero {
        position:relative;
        overflow:hidden;
        border-radius:23px;
        padding:25px 21px;
        color:white;
        background:linear-gradient(135deg,#246bfd 0%,#164bb5 100%);
        box-shadow:0 12px 28px rgba(36,107,253,.17);
      }

      .ti-profile-hero::before {
        content:"";
        position:absolute;
        width:180px;
        height:180px;
        right:-65px;
        top:-85px;
        border:1px solid rgba(255,255,255,.12);
        border-radius:50%;
        box-shadow:
          0 0 0 22px rgba(255,255,255,.035),
          0 0 0 44px rgba(255,255,255,.025);
      }

      .ti-profile-hero-content {
        position:relative;
        z-index:1;
        display:flex;
        align-items:center;
        gap:16px;
      }

      .ti-profile-avatar {
        flex-shrink:0;
        width:68px;
        height:68px;
        display:grid;
        place-items:center;
        border-radius:21px;
        background:rgba(255,255,255,.18);
        border:1px solid rgba(255,255,255,.3);
        font-size:23px;
        font-weight:850;
        letter-spacing:1px;
      }

      .ti-profile-identity {
        min-width:0;
      }

      .ti-profile-identity h3 {
        font-size:18px;
        font-weight:800;
        line-height:1.35;
        overflow-wrap:anywhere;
        margin:0;
      }

      .ti-profile-identity p {
        font-size:11px;
        color:rgba(255,255,255,.78);
        margin:6px 0 0;
      }

      .ti-profile-role {
        display:inline-flex;
        align-items:center;
        gap:6px;
        margin-top:11px;
        padding:6px 10px;
        border-radius:30px;
        background:rgba(255,255,255,.15);
        font-size:10px;
        font-weight:700;
      }

      .ti-profile-card {
        padding:20px;
        background:#fff;
        border:1px solid #e9eef5;
        border-radius:20px;
        box-shadow:0 4px 14px rgba(25,48,85,.025);
      }

      .ti-profile-card-heading {
        display:flex;
        align-items:center;
        gap:11px;
        margin-bottom:19px;
      }

      .ti-profile-card-icon {
        width:38px;
        height:38px;
        display:grid;
        place-items:center;
        flex-shrink:0;
        border-radius:12px;
        background:#edf3ff;
        color:#246bfd;
      }

      .ti-profile-card-heading h3 {
        font-size:14px;
        font-weight:800;
        margin:0;
      }

      .ti-profile-card-heading p {
        color:#98a3b5;
        font-size:10px;
        margin:4px 0 0;
      }

      .ti-profile-info {
        display:flex;
        flex-direction:column;
        gap:15px;
      }

      .ti-profile-info-row {
        display:flex;
        align-items:center;
        justify-content:space-between;
        gap:12px;
        padding-bottom:14px;
        border-bottom:1px solid #f0f3f8;
      }

      .ti-profile-info-row:last-child {
        padding-bottom:0;
        border-bottom:0;
      }

      .ti-profile-info-label {
        display:flex;
        align-items:center;
        gap:9px;
        min-width:0;
        color:#8a96aa;
        font-size:11px;
      }

      .ti-profile-info-label i {
        width:16px;
        color:#9aa8bd;
      }

      .ti-profile-info-value {
        color:#263653;
        font-size:12px;
        font-weight:750;
        text-align:right;
        overflow-wrap:anywhere;
      }

      .ti-profile-actions {
        display:flex;
        flex-direction:column;
        gap:10px;
      }

      .ti-profile-button {
        width:100%;
        min-height:47px;
        display:flex;
        align-items:center;
        justify-content:center;
        gap:9px;
        border:0;
        border-radius:14px;
        padding:13px 16px;
        font-family:inherit;
        font-size:12px;
        font-weight:800;
        cursor:pointer;
        transition:transform .15s ease, opacity .15s ease;
      }

      .ti-profile-button:active {
        transform:scale(.985);
      }

      .ti-profile-button:disabled {
        opacity:.6;
        cursor:not-allowed;
      }

      .ti-profile-primary {
        color:white;
        background:#246bfd;
        box-shadow:0 7px 16px rgba(36,107,253,.16);
      }

      .ti-profile-secondary {
        color:#52617a;
        background:#f1f4f8;
      }

      .ti-profile-danger {
        color:#d94b52;
        background:#fff1f1;
      }

      .ti-profile-note {
        display:flex;
        align-items:flex-start;
        gap:10px;
        padding:13px 14px;
        border-radius:14px;
        background:#f5f8fd;
        color:#7d8ba2;
        font-size:10px;
        line-height:1.7;
      }

      .ti-profile-note i {
        flex-shrink:0;
        margin-top:1px;
        color:#7393c9;
      }

      .ti-profile-back {
        display:inline-flex;
        align-items:center;
        gap:8px;
        width:max-content;
        border:0;
        padding:5px 0;
        background:transparent;
        color:#64738a;
        font-family:inherit;
        font-size:12px;
        font-weight:700;
        cursor:pointer;
      }

      .ti-profile-form {
        display:flex;
        flex-direction:column;
        gap:17px;
      }

      .ti-profile-form-group {
        display:flex;
        flex-direction:column;
        gap:8px;
      }

      .ti-profile-form-group label {
        color:#697891;
        font-size:11px;
        font-weight:750;
      }

      .ti-profile-input {
        width:100%;
        min-height:48px;
        box-sizing:border-box;
        padding:13px 14px;
        border:1px solid #dfe6f0;
        border-radius:13px;
        outline:none;
        background:#fbfcfe;
        color:#17233c;
        font-family:inherit;
        font-size:13px;
        transition:border-color .2s, box-shadow .2s;
      }

      .ti-profile-input:focus {
        border-color:#246bfd;
        background:#fff;
        box-shadow:0 0 0 3px rgba(36,107,253,.09);
      }

      .ti-profile-help {
        color:#98a3b5;
        font-size:10px;
        line-height:1.7;
        margin:0;
      }

      .ti-profile-form-actions {
        display:flex;
        flex-direction:column;
        gap:9px;
        margin-top:3px;
      }

      @media(min-width:650px) {
        .ti-profile {
          max-width:650px;
          margin:0 auto;
        }
      }
    `;

    document.head.appendChild(style);
  },

  /* =========================================
     PROFILE PAGE
  ========================================= */

  showProfile() {
    const container = document.getElementById("app-content");
    if (!container) return;

    this.profileEditMode = false;
    this.ensureProfileStyles();

    const user = this.currentUser || {};
    const nama = user.full_name || "";
    const username = user.username || "-";

    const roleLabels = {
      admin: "Administrator",
      guru: "Guru",
      wali: "Orang Tua / Wali"
    };

    const role = roleLabels[user.role] || "Pengguna";
    const initials = this.getInitials(nama || username);

    container.innerHTML = `
      <div class="ti-profile">

        <div class="ti-profile-heading">
          <h2>Profil Saya</h2>
          <p>Kelola informasi pribadi dan akun Anda.</p>
        </div>

        <section class="ti-profile-hero">
          <div class="ti-profile-hero-content">

            <div class="ti-profile-avatar">
              ${this.escapeHTML(initials)}
            </div>

            <div class="ti-profile-identity">
              <h3>${this.escapeHTML(nama || "Nama belum diisi")}</h3>
              <p>@${this.escapeHTML(username)}</p>

              <div class="ti-profile-role">
                <i data-lucide="shield-check" size="13"></i>
                ${this.escapeHTML(role)}
              </div>
            </div>

          </div>
        </section>

        <section class="ti-profile-card">

          <div class="ti-profile-card-heading">
            <div class="ti-profile-card-icon">
              <i data-lucide="user-round" size="18"></i>
            </div>

            <div>
              <h3>Informasi Akun</h3>
              <p>Informasi dasar akun Anda</p>
            </div>
          </div>

          <div class="ti-profile-info">

            <div class="ti-profile-info-row">
              <div class="ti-profile-info-label">
                <i data-lucide="user" size="15"></i>
                Nama Lengkap
              </div>

              <div class="ti-profile-info-value">
                ${this.escapeHTML(nama || "Belum diisi")}
              </div>
            </div>

            <div class="ti-profile-info-row">
              <div class="ti-profile-info-label">
                <i data-lucide="at-sign" size="15"></i>
                Username
              </div>

              <div class="ti-profile-info-value">
                ${this.escapeHTML(username)}
              </div>
            </div>

            <div class="ti-profile-info-row">
              <div class="ti-profile-info-label">
                <i data-lucide="shield-check" size="15"></i>
                Jenis Akun
              </div>

              <div class="ti-profile-info-value">
                ${this.escapeHTML(role)}
              </div>
            </div>

          </div>

        </section>

        <div class="ti-profile-actions">

          <button type="button"
            class="ti-profile-button ti-profile-primary"
            onclick="App.editProfile()">

            <i data-lucide="pencil" size="16"></i>
            Edit Informasi Profil

          </button>

          <button type="button"
            class="ti-profile-button ti-profile-danger"
            onclick="Auth.logout()">

            <i data-lucide="log-out" size="16"></i>
            Keluar dari Akun

          </button>

        </div>

        <div class="ti-profile-note">
          <i data-lucide="info" size="15"></i>
          <span>
            Username merupakan identitas login akun dan tidak dapat
            diubah melalui halaman ini. Pengaturan PIN dilakukan
            melalui mekanisme pengelolaan akun.
          </span>
        </div>

      </div>
    `;

    this.refreshIcons();
  },

  /* =========================================
     EDIT PROFILE PAGE
  ========================================= */

  editProfile() {
    const container = document.getElementById("app-content");
    if (!container) return;

    this.profileEditMode = true;
    this.ensureProfileStyles();

    const nama = this.currentUser?.full_name || "";

    container.innerHTML = `
      <div class="ti-profile">

        <button type="button"
          class="ti-profile-back"
          onclick="App.cancelProfileEdit()">

          <i data-lucide="arrow-left" size="16"></i>
          Kembali ke Profil

        </button>

        <div class="ti-profile-heading">
          <h2>Edit Profil</h2>
          <p>Perbarui informasi pribadi akun Anda.</p>
        </div>

        <section class="ti-profile-card">

          <div class="ti-profile-card-heading">
            <div class="ti-profile-card-icon">
              <i data-lucide="user-pen" size="18"></i>
            </div>

            <div>
              <h3>Informasi Pribadi</h3>
              <p>Pastikan nama Anda ditulis dengan benar</p>
            </div>
          </div>

          <form id="profile-edit-form" class="ti-profile-form">

            <div class="ti-profile-form-group">
              <label for="profile-name-input">
                Nama Lengkap
              </label>

              <input
                id="profile-name-input"
                class="ti-profile-input"
                type="text"
                maxlength="100"
                value="${this.escapeHTML(nama)}"
                placeholder="Masukkan nama lengkap"
                autocomplete="name"
                required
              >

              <p class="ti-profile-help">
                Nama ini akan ditampilkan pada dashboard,
                profil, dan informasi akun Anda.
              </p>
            </div>

            <div class="ti-profile-note">
              <i data-lucide="lock-keyhole" size="15"></i>
              <span>
                Username dan PIN tidak diubah melalui formulir ini.
                Perubahan hanya berlaku untuk nama tampilan akun.
              </span>
            </div>

            <div class="ti-profile-form-actions">

              <button
                id="profile-save-button"
                type="submit"
                class="ti-profile-button ti-profile-primary">

                <i data-lucide="save" size="16"></i>
                Simpan Perubahan

              </button>

              <button
                type="button"
                class="ti-profile-button ti-profile-secondary"
                onclick="App.cancelProfileEdit()">

                Batal

              </button>

            </div>

          </form>

        </section>

      </div>
    `;

    this.refreshIcons();

    const form = document.getElementById("profile-edit-form");

    if (form) {
      form.addEventListener("submit", event => {
        event.preventDefault();
        this.saveProfile();
      });
    }

    const input = document.getElementById("profile-name-input");

    if (input) {
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    }
  },

  cancelProfileEdit() {
    this.profileEditMode = false;
    this.showProfile();
  },

  /* =========================================
     SAVE PROFILE TO SUPABASE
  ========================================= */

  async saveProfile() {
    if (this.savingProfile) return;

    const input = document.getElementById("profile-name-input");
    const button = document.getElementById("profile-save-button");

    if (!input) return;

    const namaBaru = input.value.trim();

    if (!namaBaru) {
      alert("Nama tidak boleh kosong.");
      input.focus();
      return;
    }

    if (namaBaru.length > 100) {
      alert("Nama maksimal 100 karakter.");
      input.focus();
      return;
    }

    if (!this.currentUser?.id || !window.db) {
      alert("Informasi akun atau koneksi Supabase tidak tersedia.");
      return;
    }

    this.savingProfile = true;

    if (button) {
      button.disabled = true;
      button.innerHTML = `
        <i data-lucide="loader-circle" size="16"></i>
        Menyimpan...
      `;
      this.refreshIcons();
    }

    try {
      const { data, error } = await window.db
        .from("profiles")
        .update({ full_name: namaBaru })
        .eq("id", this.currentUser.id)
        .select("id, full_name")
        .single();

      if (error) throw error;

      if (!data) {
        throw new Error("Data profil tidak ditemukan setelah disimpan.");
      }

      this.currentUser.full_name = data.full_name;

      if (window.Auth?.currentUser) {
        window.Auth.currentUser.full_name = data.full_name;
      }

      this.profileEditMode = false;

      this.showProfile();

      alert("Nama profil berhasil diperbarui!");

    } catch (error) {
      console.error("Gagal menyimpan profil:", error);

      alert(
        "Nama belum berhasil disimpan.\n\n" +
        (error.message || "Terjadi kesalahan.")
      );

      if (button) {
        button.disabled = false;
        button.innerHTML = `
          <i data-lucide="save" size="16"></i>
          Simpan Perubahan
        `;
        this.refreshIcons();
      }

    } finally {
      this.savingProfile = false;
    }
  },

  /* =========================================
     HELPERS
  ========================================= */

  getInitials(name) {
    return String(name || "A")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(word => word.charAt(0).toUpperCase())
      .join("");
  },

  escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  },

  refreshIcons() {
    if (window.lucide) window.lucide.createIcons();
  }

};

document.addEventListener("DOMContentLoaded", function () {
  App.init();
});
