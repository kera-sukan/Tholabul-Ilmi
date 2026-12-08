
/* =========================================
   THOLABUL ILMI
   APPLICATION CONTROLLER V2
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

    if (window.lucide) window.lucide.createIcons();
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
          <i data-lucide="${icon}" size="28"></i>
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
          ${title}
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

  showProfile() {
    const container = document.getElementById("app-content");
    if (!container) return;

    const user = this.currentUser || {};
    const nama = user.full_name || "";
    const username = user.username || "-";

    const roleLabels = {
      admin: "Administrator",
      guru: "Guru",
      wali: "Orang Tua / Wali"
    };

    const role = roleLabels[user.role] || "Pengguna";

    container.innerHTML = `
      <style>
        .profile-page {
          display:flex;
          flex-direction:column;
          gap:18px;
        }

        .profile-top {
          background:linear-gradient(135deg,#246bfd,#164dbd);
          color:white;
          border-radius:23px;
          padding:25px 20px;
          text-align:center;
        }

        .profile-avatar {
          width:75px;
          height:75px;
          margin:0 auto 13px;
          border-radius:50%;
          display:grid;
          place-items:center;
          background:rgba(255,255,255,.2);
          border:2px solid rgba(255,255,255,.4);
          font-size:26px;
          font-weight:800;
        }

        .profile-top h2 {
          font-size:19px;
          font-weight:800;
        }

        .profile-top p {
          font-size:12px;
          opacity:.8;
          margin-top:6px;
        }

        .profile-card {
          background:white;
          border:1px solid #e8edf5;
          border-radius:20px;
          padding:20px;
        }

        .profile-card h3 {
          font-size:15px;
          margin-bottom:18px;
        }

        .profile-field {
          margin-bottom:17px;
        }

        .profile-field label {
          display:block;
          font-size:11px;
          color:#8491a7;
          margin-bottom:8px;
        }

        .profile-value {
          font-size:13px;
          font-weight:700;
          color:#263653;
          padding:13px;
          border-radius:12px;
          background:#f4f7fc;
        }

        .profile-input {
          width:100%;
          padding:13px;
          border:1px solid #dce4f0;
          border-radius:12px;
          outline:none;
          font:inherit;
          font-size:13px;
          color:#17233c;
          background:white;
        }

        .profile-input:focus {
          border-color:#246bfd;
        }

        .profile-button {
          width:100%;
          border:0;
          border-radius:13px;
          padding:14px;
          font-size:12px;
          font-weight:800;
          margin-top:8px;
        }

        .profile-primary {
          background:#246bfd;
          color:white;
        }

        .profile-secondary {
          background:#f0f3f8;
          color:#52617a;
        }

        .profile-danger {
          background:#fff0f0;
          color:#d94343;
        }
      </style>

      <div class="profile-page">

        <div>
          <h2 style="font-size:23px;font-weight:800;">
            Profil Saya
          </h2>
          <p style="
            font-size:12px;
            color:#8491a7;
            margin-top:5px;
          ">
            Informasi akun Anda
          </p>
        </div>

        <section class="profile-top">
          <div class="profile-avatar">
            ${this.escapeHTML(this.getInitials(nama || username))}
          </div>

          <h2>${this.escapeHTML(nama || "Nama belum diisi")}</h2>
          <p>${this.escapeHTML(role)}</p>
        </section>

        <section class="profile-card">
          <h3>Informasi Akun</h3>

          <div class="profile-field">
            <label>Nama Tampilan</label>
            <div class="profile-value">
              ${this.escapeHTML(nama || "Belum diisi")}
            </div>
          </div>

          <div class="profile-field">
            <label>Username</label>
            <div class="profile-value">
              ${this.escapeHTML(username)}
            </div>
          </div>

          <div class="profile-field">
            <label>Jenis Akun</label>
            <div class="profile-value">
              ${this.escapeHTML(role)}
            </div>
          </div>

          <button class="profile-button profile-primary"
            onclick="App.editProfile()">
            <i data-lucide="pencil" size="15"></i>
            &nbsp; Edit Profil
          </button>
        </section>

        <button class="profile-button profile-danger"
          onclick="Auth.logout()">
          <i data-lucide="log-out" size="15"></i>
          &nbsp; Keluar dari Akun
        </button>

      </div>
    `;

    this.refreshIcons();
  },

  editProfile() {
    const container = document.getElementById("app-content");
    if (!container) return;

    const nama = this.currentUser?.full_name || "";

    container.innerHTML = `
      <div style="padding-top:8px;">
        <h2 style="font-size:23px;font-weight:800;">
          Edit Profil
        </h2>

        <p style="
          color:#8491a7;
          font-size:12px;
          margin-top:6px;
          margin-bottom:22px;
        ">
          Ubah nama tampilan akun Anda.
        </p>

        <div class="profile-card">
          <label style="
            display:block;
            font-size:12px;
            color:#8491a7;
            margin-bottom:9px;
          ">
            Nama Lengkap
          </label>

          <input
            id="profile-name-input"
            class="profile-input"
            type="text"
            maxlength="100"
            value="${this.escapeHTML(nama)}"
            placeholder="Masukkan nama Anda"
            autocomplete="name"
          >

          <p style="
            font-size:10px;
            color:#8491a7;
            line-height:1.6;
            margin-top:10px;
          ">
            Nama ini akan ditampilkan pada dashboard dan profil akun.
          </p>

          <button
            id="profile-save-button"
            class="profile-button profile-primary"
            onclick="App.saveProfile()">
            <i data-lucide="save" size="15"></i>
            &nbsp; Simpan Perubahan
          </button>

          <button
            class="profile-button profile-secondary"
            onclick="App.showProfile()">
            Batal
          </button>
        </div>
      </div>
    `;

    this.refreshIcons();

    const input = document.getElementById("profile-name-input");
    if (input) input.focus();
  },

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

    if (!this.currentUser?.id || !window.db) {
      alert("Informasi akun atau koneksi Supabase tidak tersedia.");
      return;
    }

    this.savingProfile = true;

    if (button) {
      button.disabled = true;
      button.textContent = "Menyimpan...";
    }

    try {
      const { data, error } = await window.db
        .from("profiles")
        .update({ full_name: namaBaru })
        .eq("id", this.currentUser.id)
        .select("id, full_name")
        .single();

      if (error) throw error;

      this.currentUser.full_name = data.full_name;

      if (window.Auth?.currentUser) {
        window.Auth.currentUser.full_name = data.full_name;
      }

      alert("Nama profil berhasil diperbarui!");

      if (this.currentPage === "profil") {
        this.showProfile();
      } else {
        this.navigate("beranda");
      }

    } catch (error) {
      console.error("Gagal menyimpan profil:", error);

      alert(
        "Nama belum berhasil disimpan.\n\n" +
        (error.message || "Terjadi kesalahan.")
      );

      if (button) {
        button.disabled = false;
        button.innerHTML =
          '<i data-lucide="save" size="15"></i> &nbsp; Simpan Perubahan';
        this.refreshIcons();
      }

    } finally {
      this.savingProfile = false;
    }
  },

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
