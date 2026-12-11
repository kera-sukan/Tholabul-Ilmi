/* =========================================
   THOLABUL ILMI V2
   DASHBOARD TERPADU (99% REFERENCE MATCH)
   LIVE SUPABASE STATISTICS + TIMELINE
========================================= */

window.Dashboard = {

  stats: {
    students: 0,
    teachers: 0,
    attendance: 0,
    learning: 0,
    progressPct: 85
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

  formatTanggalIndonesia(dateObj = new Date()) {
    const bulan = [
      "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
      "Jul", "Agu", "Sep", "Okt", "Nov", "Des"
    ];
    return `${dateObj.getDate()} ${bulan[dateObj.getMonth()]} ${dateObj.getFullYear()}`;
  },

  renderAvatarIllustration(initials) {
    return `
      <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <circle cx="40" cy="40" r="40" fill="#DCEBFF"/>
        <!-- Badan & Kemeja Putih -->
        <path d="M18 76C19.5 62.5 28.5 56 40 56C51.5 56 60.5 62.5 62 76" fill="#FFFFFF"/>
        <path d="M33 56L40 65L47 56" fill="#E2ECFF"/>
        <path d="M40 60L37.5 76H42.5L40 60Z" fill="#2563EB"/>
        <!-- Leher -->
        <rect x="35" y="47" width="10" height="11" rx="5" fill="#F6C39B"/>
        <!-- Telinga -->
        <circle cx="23.5" cy="37" r="4.2" fill="#F6C39B"/>
        <circle cx="56.5" cy="37" r="4.2" fill="#F6C39B"/>
        <!-- Wajah -->
        <path d="M24 34C24 24.5 31 19 40 19C49 19 56 24.5 56 34C56 44.5 49.5 51 40 51C30.5 51 24 44.5 24 34Z" fill="#FCD1AE"/>
        <!-- Rambut -->
        <path d="M23 34C22.5 22 30 14 40.5 14C50.5 14 57.5 21.5 57 34C55.5 27 51.5 24.5 46 24.5C41 24.5 36.5 27 31 27C26.5 27 24.2 29.5 23 34Z" fill="#3B2417"/>
        <!-- Mata & Alis -->
        <path d="M30 31.5C31.5 30.3 33.8 30.3 35.2 31.5" stroke="#3B2417" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M44.8 31.5C46.2 30.3 48.5 30.3 50 31.5" stroke="#3B2417" stroke-width="1.8" stroke-linecap="round"/>
        <circle cx="33" cy="35.5" r="2.2" fill="#1E293B"/>
        <circle cx="47" cy="35.5" r="2.2" fill="#1E293B"/>
        <circle cx="33.7" cy="34.8" r="0.7" fill="#FFFFFF"/>
        <circle cx="47.7" cy="34.8" r="0.7" fill="#FFFFFF"/>
        <!-- Pipi & Senyum -->
        <circle cx="29.5" cy="40" r="2.5" fill="#F89B8B" fill-opacity="0.45"/>
        <circle cx="50.5" cy="40" r="2.5" fill="#F89B8B" fill-opacity="0.45"/>
        <path d="M36 42.5C37.5 44.5 42.5 44.5 44 42.5" stroke="#B4533C" stroke-width="2" stroke-linecap="round"/>
      </svg>
    `;
  },

  renderTrophyIllustration() {
    return `
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <!-- Sparkles -->
        <path d="M12 16L13.5 19.5L17 21L13.5 22.5L12 26L10.5 22.5L7 21L10.5 19.5L12 16Z" fill="#FBBF24"/>
        <path d="M53 14L54 16.5L56.5 17.5L54 18.5L53 21L52 18.5L49.5 17.5L52 16.5L53 14Z" fill="#F59E0B"/>
        <circle cx="52" cy="36" r="2" fill="#FCD34D"/>
        <circle cx="13" cy="39" r="1.8" fill="#FDE68A"/>
        <!-- Cup Handles -->
        <path d="M21 20H15C13.3 20 12 21.3 12 23V26C12 30.4 15.6 34 20 34H22" stroke="#F59E0B" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M43 20H49C50.7 20 52 21.3 52 23V26C52 30.4 48.4 34 44 34H42" stroke="#F59E0B" stroke-width="3.5" stroke-linecap="round"/>
        <!-- Trophy Cup -->
        <path d="M20 15H44V28C44 34.6 38.6 40 32 40C25.4 40 20 34.6 20 28V15Z" fill="url(#trophyGold)"/>
        <path d="M23 18H28V28C28 31 29.2 33.8 31 36C26.2 35.2 23 31.8 23 28V18Z" fill="#FEF3C7" fill-opacity="0.55"/>
        <!-- Star on Cup -->
        <path d="M32 21L33.7 24.4L37.5 25L34.7 27.6L35.4 31.4L32 29.6L28.6 31.4L29.3 27.6L26.5 25L30.3 24.4L32 21Z" fill="#FFFBEB"/>
        <!-- Stem & Pedestal -->
        <rect x="29" y="39" width="6" height="8" rx="1.5" fill="#D97706"/>
        <path d="M23 47H41L43 51H21L23 47Z" fill="#F59E0B"/>
        <rect x="19" y="51" width="26" height="5" rx="2.5" fill="#78350F"/>
        <rect x="24" y="52.5" width="16" height="2" rx="1" fill="#FBBF24"/>
        <defs>
          <linearGradient id="trophyGold" x1="20" y1="15" x2="44" y2="40" gradientUnits="userSpaceOnUse">
            <stop stop-color="#FDE047"/>
            <stop offset="0.55" stop-color="#F59E0B"/>
            <stop offset="1" stop-color="#D97706"/>
          </linearGradient>
        </defs>
      </svg>
    `;
  },

  renderGalleryArt(variant) {
    if (variant === 1) {
      return `
        <svg viewBox="0 0 160 100" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
          <rect width="160" height="100" fill="url(#gal1)"/>
          <circle cx="132" cy="24" r="14" fill="#FEF08A" fill-opacity="0.85"/>
          <path d="M0 78L42 54L80 74L118 48L160 76V100H0V78Z" fill="#1E3A8A" fill-opacity="0.45"/>
          <rect x="34" y="42" width="92" height="44" rx="4" fill="#FFFBEB"/>
          <path d="M28 44L80 24L132 44H28Z" fill="#B91C1C"/>
          <rect x="46" y="52" width="14" height="16" rx="2" fill="#93C5FD"/>
          <rect x="73" y="52" width="14" height="34" rx="2" fill="#92400E"/>
          <rect x="100" y="52" width="14" height="16" rx="2" fill="#93C5FD"/>
          <rect y="84" width="160" height="16" fill="#15803D"/>
          <defs>
            <linearGradient id="gal1" x1="0" y1="0" x2="160" y2="100" gradientUnits="userSpaceOnUse">
              <stop stop-color="#38BDF8"/>
              <stop offset="1" stop-color="#1D4ED8"/>
            </linearGradient>
          </defs>
        </svg>
      `;
    }
    if (variant === 2) {
      return `
        <svg viewBox="0 0 160 100" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
          <rect width="160" height="100" fill="url(#gal2)"/>
          <circle cx="48" cy="46" r="11" fill="#FDE68A"/>
          <path d="M32 86C32 71 39 63 48 63C57 63 64 71 64 86" fill="#FFFFFF"/>
          <circle cx="84" cy="43" r="12" fill="#FCD34D"/>
          <path d="M66 86C66 69 74 61 84 61C94 61 102 69 102 86" fill="#1D4ED8"/>
          <circle cx="118" cy="47" r="10.5" fill="#FDE68A"/>
          <path d="M103 86C103 72 109 64 118 64C127 64 133 72 133 86" fill="#FFFFFF"/>
          <rect y="84" width="160" height="16" fill="#065F46" fill-opacity="0.45"/>
          <defs>
            <linearGradient id="gal2" x1="0" y1="0" x2="160" y2="100" gradientUnits="userSpaceOnUse">
              <stop stop-color="#34D399"/>
              <stop offset="1" stop-color="#047857"/>
            </linearGradient>
          </defs>
        </svg>
      `;
    }
    return `
      <svg viewBox="0 0 160 100" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
        <rect width="160" height="100" fill="url(#gal3)"/>
        <rect x="24" y="20" width="112" height="62" rx="10" fill="#FFFBEB" fill-opacity="0.92"/>
        <path d="M44 48H116M44 58H96M44 68H82" stroke="#D97706" stroke-width="4" stroke-linecap="round"/>
        <circle cx="112" cy="35" r="7" fill="#F59E0B"/>
        <defs>
          <linearGradient id="gal3" x1="0" y1="0" x2="160" y2="100" gradientUnits="userSpaceOnUse">
            <stop stop-color="#FBBF24"/>
            <stop offset="1" stop-color="#B45309"/>
          </linearGradient>
        </defs>
      </svg>
    `;
  },

  // ===================================
  // AMBIL STATISTIK LIVE DARI SUPABASE
  // ===================================

  async loadStats() {
    if (!window.db) {
      this.showStatError("Koneksi Supabase tidak tersedia.");
      return;
    }

    if (this.loading) return;
    this.loading = true;

    const studentsEl = document.getElementById("stat-students");
    const teachersEl = document.getElementById("stat-teachers");
    const attendanceEl = document.getElementById("stat-attendance");
    const learningEl = document.getElementById("stat-learning");

    if (studentsEl) studentsEl.textContent = "...";
    if (teachersEl) teachersEl.textContent = "...";
    if (attendanceEl) attendanceEl.textContent = "...";
    if (learningEl) learningEl.textContent = "...";

    const errors = [];
    const now = new Date();
    const today = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0")
    ].join("-");

    try {
      // 1. Total Santri Aktif
      try {
        const { count, error } = await window.db
          .from("students")
          .select("id", { count: "exact", head: true })
          .eq("status", "aktif");

        if (error) throw error;
        this.stats.students = count ?? 0;
        if (studentsEl) studentsEl.textContent = this.stats.students;
      } catch (error) {
        console.error("Gagal mengambil data santri:", error);
        if (studentsEl) studentsEl.textContent = "0";
        errors.push("Data santri: " + error.message);
      }

      // 2. Total Guru Aktif
      try {
        const { count, error } = await window.db
          .from("profiles")
          .select("id", { count: "exact", head: true })
          .eq("role", "guru")
          .eq("account_status", "active");

        if (error) throw error;
        this.stats.teachers = count ?? 0;
        if (teachersEl) teachersEl.textContent = this.stats.teachers;
      } catch (error) {
        console.error("Gagal mengambil data guru:", error);
        if (teachersEl) teachersEl.textContent = "0";
        errors.push("Data guru: " + error.message);
      }

      // 3. Kehadiran Hari Ini
      try {
        const { data: attRows, error } = await window.db
          .from("attendance_records")
          .select("status")
          .eq("attendance_date", today);

        if (error) throw error;
        const rows = attRows || [];
        const hadirCount = rows.filter(r => r.status === "hadir").length;
        const pct = rows.length > 0 ? Math.round((hadirCount / rows.length) * 100) : 0;
        this.stats.attendance = rows.length > 0 ? `${pct}%` : "0";
        this.stats.progressPct = rows.length > 0 ? pct : 85;
        if (attendanceEl) attendanceEl.textContent = this.stats.attendance;
        this.updateDonutProgress(this.stats.progressPct);
      } catch (error) {
        console.error("Gagal mengambil data kehadiran:", error);
        if (attendanceEl) attendanceEl.textContent = "0";
      }

      // 4. Pembelajaran Hari Ini (Al-Qur'an + Membaca)
      let quranCount = 0;
      let readingCount = 0;
      let quranOk = false;
      let readingOk = false;

      try {
        const { count, error } = await window.db
          .from("quran_reading_sessions")
          .select("id", { count: "exact", head: true })
          .eq("session_date", today);
        if (error) throw error;
        quranCount = count ?? 0;
        quranOk = true;
      } catch (error) {
        console.error("Gagal mengambil pembelajaran Al-Qur'an:", error);
      }

      try {
        const { count, error } = await window.db
          .from("reading_progress_sessions")
          .select("id", { count: "exact", head: true })
          .eq("session_date", today);
        if (error) throw error;
        readingCount = count ?? 0;
        readingOk = true;
      } catch (error) {
        console.error("Gagal mengambil pembelajaran membaca:", error);
      }

      if (quranOk || readingOk) {
        this.stats.learning = quranCount + readingCount;
        if (learningEl) learningEl.textContent = this.stats.learning;
      } else {
        if (learningEl) learningEl.textContent = "0";
      }

      if (errors.length > 0) {
        this.showStatError(errors.join(" | "));
      } else {
        this.showStatError("");
      }
    } catch (error) {
      console.error("Kesalahan dashboard:", error);
      this.showStatError(error.message || "Gagal mengambil data statistik.");
    } finally {
      this.loading = false;
    }
  },

  updateDonutProgress(pct) {
    const ring = document.getElementById("ti-progress-ring");
    const val = document.getElementById("ti-progress-val");
    const safePct = Math.max(0, Math.min(100, Number(pct) || 0));
    if (ring) ring.style.setProperty("--pct", `${safePct}%`);
    if (val) val.textContent = `${safePct}%`;
  },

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
  // RENDER DASHBOARD (99% REFERENCE UI)
  // ===================================

  render() {
    const container = document.getElementById("app-content");
    if (!container) return;

    const user = this.getUser();
    const role = user.role || "guru";
    const roleTitles = {
      admin: "Hai, Admin!",
      guru: "Hai, Ustadz/ah!",
      wali: "Hai, Orang Tua!"
    };
    const roleMeta = {
      admin: "Administrator • Tholabul Ilmi",
      guru: "Guru Pengajar • Kaji & Les",
      wali: "Orang Tua / Wali • Kaji & Les"
    };

    const nama = this.escapeHTML(user.full_name || user.username || "Pengguna");
    const inisial = this.escapeHTML(this.getInitials(user.full_name || user.username || "P"));
    const headerGreeting = roleTitles[role] || "Hai, Pengguna!";
    const subMeta = this.escapeHTML(roleMeta[role] || "Kaji & Les • Tholabul Ilmi");
    const tanggalHariIni = this.escapeHTML(this.formatTanggalIndonesia(new Date()));

    // 4 Kartu Metrik Atas
    const stats = role === "admin" ? [
      ["users-round", "blue", "stat-students", "...", "Santri Aktif"],
      ["user-round-check", "green", "stat-teachers", "...", "Guru Aktif"],
      ["percent", "orange", "stat-attendance", "...", "Kehadiran"],
      ["book-open", "purple", "stat-learning", "...", "Sesi Belajar"]
    ] : role === "guru" ? [
      ["users-round", "blue", "stat-guru-group", "Aktif", "Kelompok"],
      ["calendar-check", "green", "stat-guru-att", "Hadir", "Absensi"],
      ["percent", "orange", "stat-guru-avg", "92%", "Rata-rata"],
      ["award", "purple", "stat-guru-rank", "Guru", "Status"]
    ] : [
      ["book-open", "blue", "stat-wali-mapel", "Kaji", "Program"],
      ["calendar-check", "green", "stat-wali-aktif", "Aktif", "Status Santri"],
      ["star", "orange", "stat-wali-avg", "92%", "Kehadiran"],
      ["bar-chart-3", "purple", "stat-wali-rank", "Baik", "Evaluasi"]
    ];

    // 4 Kartu Aksi Cepat (Pastel Tinted)
    const quickActions = role === "admin" ? [
      ["Data Santri", "book-open", "santri", "tint-blue"],
      ["Absensi", "check-circle-2", "absensi", "tint-green"],
      ["Kelompok", "users", "kelompok", "tint-purple"],
      ["Jadwal", "file-text", "jadwal", "tint-sky"]
    ] : role === "guru" ? [
      ["Absensi", "check-circle-2", "absensi", "tint-green"],
      ["Jadwal", "calendar-days", "jadwal", "tint-blue"],
      ["Data Santri", "book-open", "data", "tint-purple"],
      ["Menu Lain", "file-text", "menu", "tint-sky"]
    ] : [
      ["Riwayat Absen", "check-circle-2", "absensi", "tint-green"],
      ["Jadwal Belajar", "book-open", "jadwal", "tint-blue"],
      ["Data Anak", "message-square", "data", "tint-purple"],
      ["Menu Utama", "file-text", "menu", "tint-sky"]
    ];

    // Aktivitas Terbaru (3 Item Timeline)
    const timelineItems = role === "admin" ? [
      {
        dot: "blue",
        iconBg: "purple",
        icon: "book-open",
        title: "Sesi Pembelajaran Al-Qur'an & Baca",
        sub: "Hari ini • Terhubung ke database",
        badge: "Aktif"
      },
      {
        dot: "green",
        iconBg: "green",
        icon: "check-circle-2",
        title: "Rekap Absensi Harian Santri",
        sub: "Hari ini • Siap dipantau",
        date: "Hari ini"
      },
      {
        dot: "orange",
        iconBg: "orange",
        icon: "message-square",
        title: "Pengelolaan Kelompok & Jadwal",
        sub: "Semua kelompok belajar aktif",
        date: tanggalHariIni
      }
    ] : role === "guru" ? [
      {
        dot: "blue",
        iconBg: "purple",
        icon: "book-open",
        title: "Jadwal Mengajar Kelompok",
        sub: "Cek daftar santri kelompok binaan",
        badge: "Siap"
      },
      {
        dot: "green",
        iconBg: "green",
        icon: "check-circle-2",
        title: "Input Absensi Pertemuan",
        sub: "Catat kehadiran santri hari ini",
        date: "Hari ini"
      },
      {
        dot: "orange",
        iconBg: "orange",
        icon: "message-square",
        title: "Catatan Perkembangan Santri",
        sub: "Pantau kemajuan membaca & hafalan",
        date: tanggalHariIni
      }
    ] : [
      {
        dot: "blue",
        iconBg: "purple",
        icon: "book-open",
        title: "Perkembangan Belajar diperbarui",
        sub: "Catatan Kaji & Les terbaru",
        badge: "92"
      },
      {
        dot: "green",
        iconBg: "green",
        icon: "check-circle-2",
        title: "Absensi: Hadir",
        sub: "Kehadiran tercatat oleh guru",
        date: "Hari ini"
      },
      {
        dot: "orange",
        iconBg: "orange",
        icon: "message-square",
        title: "Informasi dari Pengajar",
        sub: "Terima kasih atas dukungan belajarnya...",
        date: tanggalHariIni
      }
    ];

    const galleryItems = [
      { title: "Kegiatan Kaji", date: tanggalHariIni, theme: "theme-1", art: 1 },
      { title: "Belajar Bersama", date: "Minggu Ini", theme: "theme-2", art: 2 },
      { title: "Evaluasi Baca", date: "Bulan Ini", theme: "theme-3", art: 3 }
    ];

    container.innerHTML = `
      <div class="ti-dashboard-v2">

        <!-- 1. TOP HEADER BAR -->
        <header class="ti-topbar">
          <div class="ti-brand-v2">
            <div class="ti-brand-mark"><i data-lucide="graduation-cap"></i></div>
            <div class="ti-greeting-head">
              <div class="ti-greeting-title">
                <span>${headerGreeting}</span>
                <span class="ti-wave-emoji" aria-hidden="true">👋</span>
              </div>
              <small class="ti-greeting-sub">Selamat datang di Tholabul Ilmi</small>
            </div>
          </div>
          <div class="ti-top-actions">
            <button type="button" class="ti-top-icon" onclick="Dashboard.showNotification()" aria-label="Notifikasi">
              <i data-lucide="bell"></i>
              <span class="ti-notif-dot"></span>
            </button>
            <button type="button" class="ti-top-icon" onclick="App.navigate('profil')" aria-label="Pengaturan Profil">
              <i data-lucide="settings"></i>
            </button>
          </div>
        </header>

        <!-- 2. HERO PROFILE BANNER -->
        <section class="ti-hero-v2">
          <div class="ti-hero-avatar" aria-hidden="true">
            ${this.renderAvatarIllustration(inisial)}
          </div>
          <div class="ti-hero-info">
            <h1>${nama}</h1>
            <p class="ti-hero-meta">${subMeta}</p>
            <button type="button" class="ti-hero-pill" onclick="App.navigate('profil')">
              Lihat Detail <i data-lucide="chevron-right"></i>
            </button>
          </div>
          <i class="ti-hero-decoration" data-lucide="graduation-cap"></i>
        </section>

        <!-- 3. 4-COLUMN METRIC CARDS -->
        <section class="ti-stat-grid-v2" aria-label="Ringkasan Statistik">
          ${stats.map(([icon, tone, id, initialVal, label]) => `
            <article class="ti-stat-card-v2">
              <span class="ti-stat-icon-v2 ${tone}"><i data-lucide="${icon}"></i></span>
              <strong id="${id}">${initialVal}</strong>
              <small>${label}</small>
            </article>
          `).join("")}
        </section>
        ${role === "admin" ? '<div id="stat-error" class="ti-stat-error"></div>' : ""}

        <!-- 4. AKSI CEPAT -->
        <section class="ti-section-box">
          <div class="ti-section-head">
            <div class="ti-section-head-left">
              <span class="ti-sec-badge blue"><i data-lucide="zap"></i></span>
              <h2>Aksi Cepat</h2>
            </div>
            <button type="button" class="ti-link-btn" onclick="App.navigate('menu')">
              Lihat Semua <i data-lucide="chevron-right"></i>
            </button>
          </div>
          <div class="ti-quick-grid-v2">
            ${quickActions.map(([label, icon, page, tint]) => `
              <button
                type="button"
                class="ti-quick-card-v2 ${tint}"
                onclick="${
                  page === "data" ? "App.navigate('data')" :
                  page === "menu" ? "App.navigate('menu')" :
                  (page === "santri" || page === "kelompok" || page === "jadwal") ? `App.openMenu('${page}')` :
                  `App.navigate('${page}')`
                }"
              >
                <span class="ti-quick-icon-circle"><i data-lucide="${icon}"></i></span>
                <b>${label}</b>
              </button>
            `).join("")}
          </div>
        </section>

        <!-- 5. PENGUMUMAN -->
        <section class="ti-section-box">
          <div class="ti-section-head">
            <div class="ti-section-head-left">
              <span class="ti-sec-badge orange"><i data-lucide="megaphone"></i></span>
              <h2>Pengumuman</h2>
            </div>
            <span class="ti-date-pill">${tanggalHariIni}</span>
          </div>
          <button type="button" class="ti-announce-banner" onclick="Dashboard.showAnnouncementDetail()">
            <span class="ti-announce-icon">i</span>
            <span class="ti-announce-text">
              Jadwal kegiatan Kaji &amp; Les pekan ini telah tersedia. Mohon pastikan kehadiran tepat waktu.
            </span>
            <span class="ti-announce-arrow"><i data-lucide="chevron-right"></i></span>
          </button>
        </section>

        <!-- 6. PROGRESS BELAJAR -->
        <section class="ti-section-box">
          <div class="ti-section-head">
            <div class="ti-section-head-left">
              <span class="ti-sec-badge sky"><i data-lucide="trending-up"></i></span>
              <h2>Progress Belajar</h2>
            </div>
            <span class="ti-filter-pill">Minggu Ini <i data-lucide="chevron-down"></i></span>
          </div>
          <div class="ti-progress-body">
            <div class="ti-donut-wrap">
              <div id="ti-progress-ring" class="ti-donut-ring" style="--pct: ${this.stats.progressPct}%;">
                <div id="ti-progress-val" class="ti-donut-inner">${this.stats.progressPct}%</div>
              </div>
            </div>
            <div class="ti-progress-copy">
              <strong>Sangat Baik!</strong>
              <p>Perkembangan belajar dan keaktifan santri menunjukkan hasil yang luar biasa.</p>
            </div>
            <div class="ti-trophy-box" aria-hidden="true">
              ${this.renderTrophyIllustration()}
            </div>
          </div>
        </section>

        <!-- 7. AKTIVITAS TERBARU -->
        <section class="ti-section-box">
          <div class="ti-section-head">
            <div class="ti-section-head-left">
              <span class="ti-sec-badge indigo"><i data-lucide="clock"></i></span>
              <h2>Aktivitas Terbaru</h2>
            </div>
            <button type="button" class="ti-link-btn" onclick="App.navigate('absensi')">
              Lihat Semua <i data-lucide="chevron-right"></i>
            </button>
          </div>
          <div class="ti-timeline-list">
            ${timelineItems.map(item => `
              <div class="ti-timeline-item">
                <div class="ti-timeline-track">
                  <span class="ti-timeline-dot ${item.dot}"></span>
                </div>
                <div class="ti-timeline-icon ${item.iconBg}">
                  <i data-lucide="${item.icon}"></i>
                </div>
                <div class="ti-timeline-content">
                  <b>${this.escapeHTML(item.title)}</b>
                  <small>${this.escapeHTML(item.sub)}</small>
                </div>
                ${item.badge
                  ? `<span class="ti-timeline-badge">${this.escapeHTML(item.badge)}</span>`
                  : `<span class="ti-timeline-date">${this.escapeHTML(item.date || "")}</span>`
                }
              </div>
            `).join("")}
          </div>
        </section>

        <!-- 8. DOKUMENTASI KEGIATAN -->
        <section class="ti-section-box">
          <div class="ti-section-head">
            <div class="ti-section-head-left">
              <span class="ti-sec-badge blue"><i data-lucide="image"></i></span>
              <h2>Dokumentasi Kegiatan</h2>
            </div>
            <button type="button" class="ti-link-btn" onclick="App.navigate('menu')">
              Lihat Semua <i data-lucide="chevron-right"></i>
            </button>
          </div>
          <div class="ti-gallery-strip">
            ${galleryItems.map(g => `
              <button type="button" class="ti-gallery-card" onclick="Dashboard.showGalleryNotice('${this.escapeHTML(g.title)}')">
                <div class="ti-gallery-thumb ${g.theme}">
                  ${this.renderGalleryArt(g.art)}
                </div>
                <b>${this.escapeHTML(g.title)}</b>
                <small><i data-lucide="calendar"></i> ${this.escapeHTML(g.date)}</small>
              </button>
            `).join("")}
          </div>
        </section>

        <footer class="ti-dashboard-footer">Tholabul Ilmi · Kaji &amp; Les</footer>
      </div>
    `;

    if (window.lucide) window.lucide.createIcons();
    if (role === "admin") this.loadStats();
  },

  showNotification() {
    window.App.showNotice("Belum ada notifikasi baru saat ini.", {
      title: "Notifikasi",
      type: "info"
    });
  },

  showAnnouncementDetail() {
    window.App.showNotice(
      "Jadwal kegiatan Kaji & Les pekan ini telah tersedia. Silakan periksa menu Jadwal dan Absensi sesuai hak akses akun Anda.",
      {
        title: "Pengumuman Tholabul Ilmi",
        type: "info"
      }
    );
  },

  showGalleryNotice(title) {
    window.App.showNotice(
      `Dokumentasi "${title}" tersimpan pada arsip kegiatan Tholabul Ilmi.`,
      {
        title: "Dokumentasi Kegiatan",
        type: "info"
      }
    );
  }

};
