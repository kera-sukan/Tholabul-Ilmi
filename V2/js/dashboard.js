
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

    const nama = user.full_name || user.username || "Administrator";
    const namaAman = this.escapeHTML(nama);
    const inisial = this.escapeHTML(this.getInitials(nama));

    container.innerHTML = `
      <style>
        .ti-dashboard {
          display:flex;
          flex-direction:column;
          gap:22px;
          padding-bottom:20px;
        }

        .ti-header {
          display:flex;
          justify-content:space-between;
          align-items:center;
          gap:12px;
        }

        .ti-brand {
          display:flex;
          align-items:center;
          gap:10px;
        }

        .ti-brand-icon {
          width:43px;
          height:43px;
          display:grid;
          place-items:center;
          border-radius:14px;
          color:white;
          background:linear-gradient(145deg,#347cff,#1554d1);
          box-shadow:0 6px 15px rgba(36,107,253,.22);
        }

        .ti-brand-name {
          font-size:15px;
          font-weight:800;
          letter-spacing:-.5px;
        }

        .ti-brand-caption {
          color:#8491a7;
          font-size:10px;
          margin-top:3px;
          letter-spacing:1px;
          font-weight:700;
        }

        .ti-notification {
          width:43px;
          height:43px;
          border:1px solid #e8edf5;
          border-radius:14px;
          background:white;
          color:#263653;
          display:grid;
          place-items:center;
          position:relative;
        }

        .ti-notification::after {
          content:"";
          position:absolute;
          width:7px;
          height:7px;
          border-radius:50%;
          background:#ff6b6b;
          top:9px;
          right:10px;
          border:2px solid white;
        }

        .ti-welcome {
          background:linear-gradient(135deg,#246bfd,#164dbd);
          color:white;
          border-radius:24px;
          padding:23px 21px;
          position:relative;
          overflow:hidden;
          box-shadow:0 12px 28px rgba(36,107,253,.18);
        }

        .ti-welcome::after {
          content:"";
          position:absolute;
          width:180px;
          height:180px;
          border-radius:50%;
          background:rgba(255,255,255,.08);
          right:-65px;
          top:-85px;
        }

        .ti-welcome-label {
          font-size:11px;
          font-weight:700;
          letter-spacing:1.3px;
          opacity:.8;
        }

        .ti-welcome h2 {
          font-size:23px;
          margin-top:10px;
          font-weight:800;
          letter-spacing:-.8px;
        }

        .ti-welcome p {
          font-size:12px;
          line-height:1.7;
          margin-top:8px;
          opacity:.85;
          max-width:260px;
        }

        .ti-admin-profile {
          display:flex;
          align-items:center;
          gap:12px;
          margin-top:20px;
          position:relative;
          z-index:1;
        }

        .ti-avatar {
          width:42px;
          height:42px;
          display:grid;
          place-items:center;
          border-radius:50%;
          background:rgba(255,255,255,.2);
          border:1px solid rgba(255,255,255,.3);
          font-size:14px;
          font-weight:800;
        }

        .ti-profile-name {
          font-size:13px;
          font-weight:800;
        }

        .ti-profile-role {
          font-size:10px;
          opacity:.8;
          margin-top:4px;
        }

        .ti-section-heading {
          display:flex;
          justify-content:space-between;
          align-items:center;
          margin-bottom:12px;
        }

        .ti-section-heading h3 {
          font-size:15px;
          font-weight:800;
        }

        .ti-section-heading span {
          font-size:10px;
          color:#8491a7;
        }

        .ti-stats {
          display:grid;
          grid-template-columns:repeat(2,minmax(0,1fr));
          gap:12px;
        }

        .ti-stat-card {
          background:white;
          border:1px solid #e8edf5;
          border-radius:18px;
          padding:16px;
        }

        .ti-stat-icon {
          width:36px;
          height:36px;
          border-radius:12px;
          display:grid;
          place-items:center;
          margin-bottom:13px;
        }

        .ti-stat-icon.blue {
          background:#eaf1ff;
          color:#246bfd;
        }

        .ti-stat-icon.green {
          background:#e8f8f0;
          color:#16a36a;
        }

        .ti-stat-icon.orange {
          background:#fff3e5;
          color:#ed9637;
        }

        .ti-stat-icon.purple {
          background:#f1ebff;
          color:#8962d8;
        }

        .ti-stat-number {
          font-size:23px;
          font-weight:800;
          letter-spacing:-.8px;
        }

        .ti-stat-label {
          font-size:11px;
          color:#8491a7;
          margin-top:5px;
        }

        .ti-quick-grid {
          display:grid;
          grid-template-columns:repeat(4,minmax(0,1fr));
          gap:10px;
        }

        .ti-quick-item {
          border:1px solid #e8edf5;
          background:white;
          border-radius:17px;
          min-height:88px;
          display:flex;
          flex-direction:column;
          align-items:center;
          justify-content:center;
          gap:9px;
          color:#263653;
          font-size:10px;
          font-weight:700;
          text-align:center;
          padding:9px 4px;
        }

        .ti-quick-item i {
          color:#246bfd;
          width:21px;
          height:21px;
        }

        .ti-activity {
          background:white;
          border:1px solid #e8edf5;
          border-radius:18px;
          padding:19px;
          text-align:center;
        }

        .ti-activity-icon {
          width:43px;
          height:43px;
          display:grid;
          place-items:center;
          margin:0 auto 10px;
          border-radius:14px;
          background:#f0f4fb;
          color:#8491a7;
        }

        .ti-activity strong {
          font-size:12px;
          display:block;
        }

        .ti-activity p {
          color:#8491a7;
          font-size:10px;
          margin-top:6px;
          line-height:1.6;
        }

        .ti-footer {
          text-align:center;
          color:#a0aabd;
          font-size:10px;
          padding:5px 0 10px;
        }

        .ti-stat-error {
          display:none;
          margin-top:10px;
          padding:11px 13px;
          border-radius:12px;
          background:#fff0f0;
          color:#c73543;
          font-size:11px;
          line-height:1.6;
          overflow-wrap:anywhere;
        }

        @media(max-width:360px) {
          .ti-quick-grid {
            grid-template-columns:repeat(2,minmax(0,1fr));
          }
        }
      </style>

      <div class="ti-dashboard">

        <header class="ti-header">
          <div class="ti-brand">
            <div class="ti-brand-icon">
              <i data-lucide="graduation-cap"></i>
            </div>
            <div>
              <div class="ti-brand-name">THOLABUL ILMI</div>
              <div class="ti-brand-caption">LEARNING MANAGEMENT</div>
            </div>
          </div>

          <button class="ti-notification"
            type="button"
            onclick="Dashboard.showNotification()"
            aria-label="Notifikasi">
            <i data-lucide="bell"></i>
          </button>
        </header>

        <section class="ti-welcome">
          <div class="ti-welcome-label">PANEL ADMINISTRATOR</div>
          <h2>Assalamu'alaikum!</h2>
          <p>
            Selamat datang kembali.
            Mari pantau perkembangan kegiatan belajar santri hari ini.
          </p>

          <div class="ti-admin-profile">
            <div class="ti-avatar">${inisial}</div>
            <div>
              <div class="ti-profile-name">${namaAman}</div>
              <div class="ti-profile-role">Administrator</div>
            </div>
          </div>
        </section>

        <section>
          <div class="ti-section-heading">
            <h3>Ringkasan Data</h3>
            <span>Data aplikasi</span>
          </div>

          <div class="ti-stats">

            <div class="ti-stat-card">
              <div class="ti-stat-icon blue">
                <i data-lucide="users-round"></i>
              </div>
              <div class="ti-stat-number" id="stat-students">...</div>
              <div class="ti-stat-label">Total Santri Aktif</div>
            </div>

            <div class="ti-stat-card">
              <div class="ti-stat-icon green">
                <i data-lucide="user-round-check"></i>
              </div>
              <div class="ti-stat-number" id="stat-teachers">...</div>
              <div class="ti-stat-label">Total Guru Aktif</div>
            </div>

            <div class="ti-stat-card">
              <div class="ti-stat-icon orange">
                <i data-lucide="calendar-check"></i>
              </div>
              <div class="ti-stat-number">—</div>
              <div class="ti-stat-label">Kehadiran Hari Ini</div>
            </div>

            <div class="ti-stat-card">
              <div class="ti-stat-icon purple">
                <i data-lucide="book-open"></i>
              </div>
              <div class="ti-stat-number" id="stat-learning">...</div>
              <div class="ti-stat-label">Pembelajaran Hari Ini</div>
            </div>

          </div>

          <div id="stat-error" class="ti-stat-error"></div>
        </section>

        <section>
          <div class="ti-section-heading">
            <h3>Akses Cepat</h3>
            <span>Menu utama</span>
          </div>

          <div class="ti-quick-grid">

            <button class="ti-quick-item"
              onclick="App.openMenu('santri')">
              <i data-lucide="users"></i>
              <span>Data Santri</span>
            </button>

            <button class="ti-quick-item"
              onclick="App.navigate('absensi')">
              <i data-lucide="calendar-check"></i>
              <span>Absensi</span>
            </button>

            <button class="ti-quick-item"
              onclick="App.openMenu('pelajaran')">
              <i data-lucide="book-open"></i>
              <span>Pembelajaran</span>
            </button>

            <button class="ti-quick-item"
              onclick="App.openMenu('laporan')">
              <i data-lucide="file-chart-column"></i>
              <span>Laporan</span>
            </button>

          </div>
        </section>

        <section>
          <div class="ti-section-heading">
            <h3>Aktivitas Terbaru</h3>
            <span>Riwayat</span>
          </div>

          <div class="ti-activity">
            <div class="ti-activity-icon">
              <i data-lucide="clock-3"></i>
            </div>
            <strong>Belum ada aktivitas ditampilkan</strong>
            <p>
              Aktivitas terbaru akan muncul di sini
              setelah fitur pencatatan aktivitas dihubungkan.
            </p>
          </div>
        </section>

        <footer class="ti-footer">
          Tholabul Ilmi · Sistem Informasi Pembelajaran
        </footer>

      </div>
    `;

    if (window.lucide) {
      window.lucide.createIcons();
    }

    this.loadStats();
  },

  showNotification() {
    window.App.showNotice("Belum ada notifikasi baru.");
  }

};
