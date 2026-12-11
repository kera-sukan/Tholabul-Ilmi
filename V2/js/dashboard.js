
/* =========================================
   THOLABUL ILMI V2
   DASHBOARD ADMIN
   LIVE SUPABASE STATISTICS
========================================= */

window.Dashboard = {

  stats: {
    students: 0,
    teachers: 0,
    learning: 0
  },

  loading: false,

  getUser() {
    return window.App?.currentUser || {};
  },

  getInitials(name) {
    if (!name) return "A";

    return String(name)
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

  // ===================================
  // AMBIL STATISTIK DARI SUPABASE
  // SETIAP STATISTIK BERJALAN MANDIRI
  // ===================================

  async loadStats() {
    if (!window.db) {
      this.showStatError("Koneksi Supabase tidak tersedia.");
      return;
    }

    if (this.loading) return;

    this.loading = true;

    const studentsElement = document.getElementById("stat-students");
    const teachersElement = document.getElementById("stat-teachers");
    const learningElement = document.getElementById("stat-learning");

    if (studentsElement) studentsElement.textContent = "...";
    if (teachersElement) teachersElement.textContent = "...";
    if (learningElement) learningElement.textContent = "...";

    const errors = [];

    // Tanggal hari ini berdasarkan waktu lokal perangkat
    const now = new Date();

    const today = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0")
    ].join("-");

    try {

      // -----------------------------------
      // 1. TOTAL SANTRI AKTIF
      // -----------------------------------

      try {
        const { count, error } = await window.db
          .from("students")
          .select("id", { count: "exact", head: true })
          .eq("status", "aktif");

        if (error) throw error;

        this.stats.students = count ?? 0;

        if (studentsElement) {
          studentsElement.textContent = this.stats.students;
        }

      } catch (error) {
        console.error("Gagal mengambil data santri:", error);

        if (studentsElement) {
          studentsElement.textContent = "!";
        }

        errors.push("Data santri: " + error.message);
      }

      // -----------------------------------
      // 2. TOTAL GURU AKTIF
      // -----------------------------------

      try {
        const { count, error } = await window.db
          .from("profiles")
          .select("id", { count: "exact", head: true })
          .eq("role", "guru")
          .eq("account_status", "active");

        if (error) throw error;

        this.stats.teachers = count ?? 0;

        if (teachersElement) {
          teachersElement.textContent = this.stats.teachers;
        }

      } catch (error) {
        console.error("Gagal mengambil data guru:", error);

        if (teachersElement) {
          teachersElement.textContent = "!";
        }

        errors.push("Data guru: " + error.message);
      }

      // -----------------------------------
      // 3. PEMBELAJARAN AL-QUR'AN
      // -----------------------------------

      let quranCount = 0;
      let quranSuccess = false;

      try {
        const { count, error } = await window.db
          .from("quran_reading_sessions")
          .select("id", { count: "exact", head: true })
          .eq("session_date", today);

        if (error) throw error;

        quranCount = count ?? 0;
        quranSuccess = true;

      } catch (error) {
        console.error("Gagal mengambil pembelajaran Al-Qur'an:", error);

        errors.push(
          "Pembelajaran Al-Qur'an: " + error.message
        );
      }

      // -----------------------------------
      // 4. PEMBELAJARAN MEMBACA
      // -----------------------------------

      let readingCount = 0;
      let readingSuccess = false;

      try {
        const { count, error } = await window.db
          .from("reading_progress_sessions")
          .select("id", { count: "exact", head: true })
          .eq("session_date", today);

        if (error) throw error;

        readingCount = count ?? 0;
        readingSuccess = true;

      } catch (error) {
        console.error("Gagal mengambil pembelajaran membaca:", error);

        errors.push(
          "Pembelajaran membaca: " + error.message
        );
      }

      // -----------------------------------
      // 5. GABUNGKAN HASIL PEMBELAJARAN
      // -----------------------------------

      if (quranSuccess && readingSuccess) {

        this.stats.learning = quranCount + readingCount;

        if (learningElement) {
          learningElement.textContent = this.stats.learning;
        }

      } else {

        if (learningElement) {
          learningElement.textContent = "!";
        }

      }

      // -----------------------------------
      // 6. TAMPILKAN PESAN KESALAHAN
      // -----------------------------------

      if (errors.length > 0) {
        this.showStatError(errors.join(" | "));
      } else {
        this.showStatError("");
      }

      console.log(
        "Hasil statistik dashboard:",
        {
          ...this.stats,
          quran: quranCount,
          reading: readingCount,
          tanggal: today,
          errors
        }
      );

    } catch (error) {
      console.error("Kesalahan dashboard:", error);

      this.showStatError(
        error.message || "Gagal mengambil data statistik."
      );

    } finally {
      this.loading = false;
    }
  },

  // ===================================
  // TAMPILKAN ANGKA STATISTIK
  // ===================================

  updateStatDisplay() {
    const students = document.getElementById("stat-students");
    const teachers = document.getElementById("stat-teachers");
    const learning = document.getElementById("stat-learning");

    if (students) {
      students.textContent = this.stats.students;
    }

    if (teachers) {
      teachers.textContent = this.stats.teachers;
    }

    if (learning) {
      learning.textContent = this.stats.learning;
    }
  },

  // ===================================
  // TAMPILKAN PESAN KESALAHAN
  // ===================================

  showStatError(message) {
    const element = document.getElementById("stat-error");

    if (!element) return;

    if (!message) {
      element.style.display = "none";
      element.textContent = "";
      return;
    }

    element.textContent = message;
    element.style.display = "block";
  },

  // ===================================
  // TAMPILKAN DASHBOARD
  // ===================================

  render() {
    const container = document.getElementById("app-content");
    if (!container) return;

    const user = this.getUser();
    const role = user.role || "guru";
    const roleLabels = { admin: "Administrator", guru: "Guru Pengajar", wali: "Orang Tua / Wali" };
    const nama = this.escapeHTML(user.full_name || user.username || "Pengguna");
    const inisial = this.escapeHTML(this.getInitials(user.full_name || user.username || "P"));
    const greeting = role === "wali" ? "Pantau perkembangan belajar putra/putri Anda." :
      role === "guru" ? "Kelola kegiatan belajar dan kehadiran kelompok tugas Anda." :
      "Pantau kegiatan belajar dan pengelolaan Kaji & Les hari ini.";

    const quickActions = role === "admin" ? [
      ["Data Santri", "users-round", "santri"],
      ["Kelompok", "users", "kelompok"],
      ["Jadwal", "calendar-days", "jadwal"],
      ["Absensi", "calendar-check", "absensi"]
    ] : role === "guru" ? [
      ["Absensi", "calendar-check", "absensi"],
      ["Jadwal", "calendar-days", "jadwal"],
      ["Data Santri", "users-round", "data"],
      ["Menu Lain", "grid-2x2", "menu"]
    ] : [
      ["Absensi", "calendar-check", "absensi"],
      ["Jadwal", "calendar-days", "jadwal"],
      ["Data Anak", "users-round", "data"],
      ["Menu Lain", "grid-2x2", "menu"]
    ];

    const stats = role === "admin" ? [
      ["users-round", "blue", "stat-students", "Santri Aktif"],
      ["user-round-check", "green", "stat-teachers", "Guru Aktif"],
      ["calendar-check", "orange", "stat-attendance", "Kehadiran Hari Ini"],
      ["book-open", "purple", "stat-learning", "Pembelajaran Hari Ini"]
    ] : role === "guru" ? [
      ["users-round", "blue", "—", "Kelompok Tugas"],
      ["calendar-days", "green", "—", "Jadwal Aktif"],
      ["calendar-check", "orange", "—", "Absensi Hari Ini"],
      ["book-open", "purple", "—", "Kegiatan Belajar"]
    ] : [
      ["users-round", "blue", "—", "Anak Terhubung"],
      ["calendar-days", "green", "—", "Jadwal Belajar"],
      ["calendar-check", "orange", "—", "Kehadiran"],
      ["book-open", "purple", "—", "Progress Belajar"]
    ];

    container.innerHTML = `
      <div class="ti-dashboard-v2">
        <header class="ti-topbar">
          <div class="ti-brand-v2">
            <div class="ti-brand-mark"><i data-lucide="graduation-cap"></i></div>
            <div><strong>Tholabul Ilmi</strong><small>Kaji &amp; Les</small></div>
          </div>
          <div class="ti-top-actions">
            <button type="button" class="ti-top-icon" onclick="Dashboard.showNotification()" aria-label="Notifikasi"><i data-lucide="bell"></i></button>
            <button type="button" class="ti-top-icon" onclick="App.navigate('profil')" aria-label="Pengaturan Profil"><i data-lucide="settings"></i></button>
          </div>
        </header>

        <section class="ti-hero-v2">
          <div class="ti-hero-copy">
            <span>Assalamu'alaikum</span>
            <h1>Hai, ${nama}!</h1>
            <p>${greeting}</p>
            <div class="ti-user-chip"><span>${inisial}</span><div><b>${nama}</b><small>${roleLabels[role] || "Pengguna"}</small></div></div>
          </div>
          <i class="ti-hero-decoration" data-lucide="graduation-cap"></i>
        </section>

        <section class="ti-dashboard-section">
          <div class="ti-section-title"><h2>Ringkasan</h2><span>${role === "wali" ? "Informasi keluarga" : "Aktivitas aplikasi"}</span></div>
          <div class="ti-stat-grid-v2">
            ${stats.map(([icon, tone, id, label]) => `
              <article class="ti-stat-card-v2"><span class="ti-stat-icon-v2 ${tone}"><i data-lucide="${icon}"></i></span>
              <strong ${id.startsWith("stat-") ? `id="${id}"` : ""}>${id === "—" ? "—" : "..."}</strong><small>${label}</small></article>
            `).join("")}
          </div>
          ${role === "admin" ? '<div id="stat-error" class="ti-stat-error"></div>' : ""}
        </section>

        <section class="ti-dashboard-section">
          <div class="ti-section-title"><h2>Aksi Cepat</h2><button type="button" onclick="App.navigate('menu')">Lihat Semua <i data-lucide="chevron-right"></i></button></div>
          <div class="ti-quick-grid-v2">
            ${quickActions.map(([label, icon, page]) => `
              <button type="button" class="ti-quick-card-v2" onclick="${page === "data" ? "App.navigate('data')" : page === "menu" ? "App.navigate('menu')" : page === "santri" || page === "kelompok" || page === "jadwal" ? `App.openMenu('${page}')` : `App.navigate('${page}')`}">
                <span><i data-lucide="${icon}"></i></span><b>${label}</b>
              </button>
            `).join("")}
          </div>
        </section>

        <section class="ti-dashboard-section">
          <div class="ti-section-title"><h2>Informasi</h2><span>Tholabul Ilmi</span></div>
          <article class="ti-info-card-v2"><span><i data-lucide="info"></i></span><div><b>Selamat beraktivitas!</b><p>Gunakan menu sesuai hak akses akun. Data dan fitur yang tampil mengikuti peran Anda.</p></div></article>
        </section>
        <footer class="ti-dashboard-footer">Tholabul Ilmi · Kaji &amp; Les</footer>
      </div>
    `;

    if (window.lucide) window.lucide.createIcons();
    if (role === "admin") this.loadStats();
  },

  showNotification() {
    window.App.showNotice("Belum ada notifikasi baru.");
  }

};
