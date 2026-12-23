/* =========================================
   THOLABUL ILMI V2
   DASHBOARD TERPADU
   LIVE SUPABASE STATISTICS
   CUSTOMIZABLE 4 STATISTIC CARDS
   CLICKABLE STATISTIC CARDS
   + KALENDER AKADEMIK DI PENGUMUMAN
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

  waliData: {
    studentIds: [],
    students: [],
    attendance: [],
    activities: [],
    loading: false
  },

  // ===================================
  // KONFIGURASI STATISTIK
  // ===================================

  statisticOptions: {
    active_students: {
      label: "Santri Aktif",
      icon: "users-round",
      tone: "blue"
    },
    active_teachers: {
      label: "Guru Aktif",
      icon: "user-round-check",
      tone: "green"
    },
    today_sessions: {
      label: "Sesi Belajar",
      icon: "calendar-check",
      tone: "orange"
    },
    present_total: {
      label: "Total Hadir",
      icon: "check-circle-2",
      tone: "purple"
    },
    present_mengaji: {
      label: "Hadir Mengaji",
      icon: "book-open",
      tone: "blue"
    },
    present_membaca: {
      label: "Hadir Membaca",
      icon: "book-open-check",
      tone: "green"
    },
    absent_total: {
      label: "Tidak Hadir",
      icon: "user-round-x",
      tone: "orange"
    },
    izin_total: {
      label: "Izin",
      icon: "clipboard-check",
      tone: "purple"
    },
    sakit_total: {
      label: "Sakit",
      icon: "heart-pulse",
      tone: "blue"
    },
    alpa_total: {
      label: "Alpa",
      icon: "user-round-x",
      tone: "orange"
    }
  },

  defaultStatisticCards: [
    "active_students",
    "active_teachers",
    "today_sessions",
    "present_total"
  ],

  selectedStatisticCards: [
    "active_students",
    "active_teachers",
    "today_sessions",
    "present_total"
  ],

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

  getTodayDate() {
    const now = new Date();

    return [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0")
    ].join("-");
  },

  // ===================================
  // ILUSTRASI AVATAR
  // ===================================

  renderAvatarIllustration(initials) {
    return `
      <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <circle cx="40" cy="40" r="40" fill="#DCEBFF"/>
        <path d="M18 76C19.5 62.5 28.5 56 40 56C51.5 56 60.5 62.5 62 76" fill="#FFFFFF"/>
        <path d="M33 56L40 65L47 56" fill="#E2ECFF"/>
        <path d="M40 60L37.5 76H42.5L40 60Z" fill="#2563EB"/>
        <rect x="35" y="47" width="10" height="11" rx="5" fill="#F6C39B"/>
        <circle cx="23.5" cy="37" r="4.2" fill="#F6C39B"/>
        <circle cx="56.5" cy="37" r="4.2" fill="#F6C39B"/>
        <path d="M24 34C24 24.5 31 19 40 19C49 19 56 24.5 56 34C56 44.5 49.5 51 40 51C30.5 51 24 44.5 24 34Z" fill="#FCD1AE"/>
        <path d="M23 34C22.5 22 30 14 40.5 14C50.5 14 57.5 21.5 57 34C55.5 27 51.5 24.5 46 24.5C41 24.5 36.5 27 31 27C26.5 27 24.2 29.5 23 34Z" fill="#3B2417"/>
        <path d="M30 31.5C31.5 30.3 33.8 30.3 35.2 31.5" stroke="#3B2417" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M44.8 31.5C46.2 30.3 48.5 30.3 50 31.5" stroke="#3B2417" stroke-width="1.8" stroke-linecap="round"/>
        <circle cx="33" cy="35.5" r="2.2" fill="#1E293B"/>
        <circle cx="47" cy="35.5" r="2.2" fill="#1E293B"/>
        <circle cx="33.7" cy="34.8" r="0.7" fill="#FFFFFF"/>
        <circle cx="47.7" cy="34.8" r="0.7" fill="#FFFFFF"/>
        <circle cx="29.5" cy="40" r="2.5" fill="#F89B8B" fill-opacity="0.45"/>
        <circle cx="50.5" cy="40" r="2.5" fill="#F89B8B" fill-opacity="0.45"/>
        <path d="M36 42.5C37.5 44.5 42.5 44.5 44 42.5" stroke="#B4533C" stroke-width="2" stroke-linecap="round"/>
      </svg>
    `;
  },

  // ===================================
  // ILUSTRASI TROFI
  // ===================================

  renderTrophyIllustration() {
    return `
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M12 16L13.5 19.5L17 21L13.5 22.5L12 26L10.5 22.5L7 21L10.5 19.5L12 16Z" fill="#FBBF24"/>
        <path d="M53 14L54 16.5L56.5 17.5L54 18.5L53 21L52 18.5L49.5 17.5L52 16.5L53 14Z" fill="#F59E0B"/>
        <circle cx="52" cy="36" r="2" fill="#FCD34D"/>
        <circle cx="13" cy="39" r="1.8" fill="#FDE68A"/>
        <path d="M21 20H15C13.3 20 12 21.3 12 23V26C12 30.4 15.6 34 20 34H22" stroke="#F59E0B" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M43 20H49C50.7 20 52 21.3 52 23V26C52 30.4 48.4 34 44 34H42" stroke="#F59E0B" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M20 15H44V28C44 34.6 38.6 40 32 40C25.4 40 20 34.6 20 28V15Z" fill="url(#trophyGold)"/>
        <path d="M23 18H28V28C28 31 29.2 33.8 31 36C26.2 35.2 23 31.8 23 28V18Z" fill="#FEF3C7" fill-opacity="0.55"/>
        <path d="M32 21L33.7 24.4L37.5 25L34.7 27.6L35.4 31.4L32 29.6L28.6 31.4L29.3 27.6L26.5 25L30.3 24.4L32 21Z" fill="#FFFBEB"/>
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

  // ===================================
  // ILUSTRASI GALERI
  // ===================================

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
  // AMBIL KONFIGURASI KARTU STATISTIK
  // ===================================

  async loadStatisticSettings() {
    const db = window.db;

    const { data, error } = await db
      .from("app_settings")
      .select("setting_value")
      .eq("setting_key", "dashboard_statistics")
      .maybeSingle();

    if (error) throw error;

    const cards = data?.setting_value?.cards;

    if (Array.isArray(cards) && cards.length === 4) {
      this.selectedStatisticCards = cards.map((key, index) =>
        this.statisticOptions[key]
          ? key
          : this.defaultStatisticCards[index]
      );
    } else {
      this.selectedStatisticCards = [
        ...this.defaultStatisticCards
      ];
    }
  },

  // ===================================
  // STATISTIK LIVE SUPABASE
  // ===================================

  async loadStats() {
    if (!window.db) {
      this.showStatError("Koneksi Supabase tidak tersedia.");
      return;
    }

    if (this.loading) return;

    this.loading = true;

    const db = window.db;
    const today = this.getTodayDate();

    const errors = [];

    const values = {
      active_students: "—",
      active_teachers: "—",
      today_sessions: "—",
      present_total: "—",
      present_mengaji: "—",
      present_membaca: "—",
      absent_total: "—",
      izin_total: "—",
      sakit_total: "—",
      alpa_total: "—"
    };

    try {
      try {
        await this.loadStatisticSettings();
      } catch (error) {
        console.error("Gagal membaca pengaturan statistik:", error);
        this.selectedStatisticCards = [...this.defaultStatisticCards];
        errors.push("Pengaturan statistik: " + error.message);
      }

      // SANTRI AKTIF

      try {
        const { count, error } = await db
          .from("students")
          .select("id", { count: "exact", head: true })
          .eq("status", "aktif");

        if (error) throw error;

        values.active_students = count ?? 0;
        this.stats.students = count ?? 0;
      } catch (error) {
        console.error("Gagal mengambil data santri:", error);
        errors.push("Data santri: " + error.message);
      }

      // GURU AKTIF

      try {
        const { count, error } = await db
          .from("profiles")
          .select("id", { count: "exact", head: true })
          .eq("role", "guru")
          .eq("account_status", "active");

        if (error) throw error;

        values.active_teachers = count ?? 0;
        this.stats.teachers = count ?? 0;
      } catch (error) {
        console.error("Gagal mengambil data guru:", error);
        errors.push("Data guru: " + error.message);
      }

      // JADWAL HARI INI

      try {
        const { data: schedules, error } = await db
          .from("learning_schedules")
          .select("id,schedule_type,day_of_week,session_date,start_date,end_date")
          .eq("is_active", true);

        if (error) throw error;

        const todayDay = new Date().getDay();

        const todaySchedules = (schedules || []).filter(schedule => {
          if (schedule.schedule_type === "recurring") {
            return (
              Number(schedule.day_of_week) === todayDay &&
              (!schedule.start_date || schedule.start_date <= today) &&
              (!schedule.end_date || schedule.end_date >= today)
            );
          }

          if (schedule.schedule_type === "one_time") {
            return schedule.session_date === today;
          }

          return false;
        });

        values.today_sessions = todaySchedules.length;
        this.stats.learning = todaySchedules.length;
      } catch (error) {
        console.error("Gagal mengambil jadwal:", error);
        errors.push("Jadwal: " + error.message);
      }

      // ABSENSI HARI INI

      let attendanceRows = [];

      try {
        const { data, error } = await db
          .from("attendance_records")
          .select("student_id,group_id,status")
          .eq("attendance_date", today);

        if (error) throw error;

        attendanceRows = data || [];
      } catch (error) {
        console.error("Gagal mengambil absensi:", error);
        errors.push("Absensi: " + error.message);
      }

      if (attendanceRows.length === 0) {
        values.present_total = "—";
        values.present_mengaji = "—";
        values.present_membaca = "—";
        values.absent_total = "—";
        values.izin_total = "—";
        values.sakit_total = "—";
        values.alpa_total = "—";

        this.stats.attendance = "—";
      } else {
        const groupIds = [
          ...new Set(
            attendanceRows.map(row => row.group_id).filter(Boolean)
          )
        ];

        const groupStreams = {};

        if (groupIds.length > 0) {
          const { data: groups, error } = await db
            .from("learning_groups")
            .select("id,stream_id")
            .in("id", groupIds);

          if (error) throw error;

          (groups || []).forEach(group => {
            groupStreams[group.id] = Number(group.stream_id);
          });
        }

        const normalizedRows = attendanceRows.map(row => ({
          ...row,
          normalizedStatus: String(row.status || "").toLowerCase().trim(),
          streamId: groupStreams[row.group_id] ?? null
        }));

        const hadirRows = normalizedRows.filter(
          row => row.normalizedStatus === "hadir"
        );

        const tidakHadirRows = normalizedRows.filter(
          row => ["izin", "sakit", "alpa"].includes(row.normalizedStatus)
        );

        const izinRows = normalizedRows.filter(
          row => row.normalizedStatus === "izin"
        );

        const sakitRows = normalizedRows.filter(
          row => row.normalizedStatus === "sakit"
        );

        const alpaRows = normalizedRows.filter(
          row => row.normalizedStatus === "alpa"
        );

        const uniqueStudents = rows =>
          new Set(rows.map(row => row.student_id).filter(Boolean)).size;

        const hadirTotal = uniqueStudents(hadirRows);
        const hadirMengaji = uniqueStudents(
          hadirRows.filter(row => row.streamId === 1)
        );
        const hadirMembaca = uniqueStudents(
          hadirRows.filter(row => row.streamId === 2)
        );

        values.present_total = hadirTotal;
        values.present_mengaji = hadirMengaji;
        values.present_membaca = hadirMembaca;
        values.absent_total = uniqueStudents(tidakHadirRows);
        values.izin_total = uniqueStudents(izinRows);
        values.sakit_total = uniqueStudents(sakitRows);
        values.alpa_total = uniqueStudents(alpaRows);

        this.stats.attendance = hadirTotal;
      }

      // TAMPILKAN EMPAT KARTU

      this.selectedStatisticCards.forEach((key, index) => {
        const option = this.statisticOptions[key];
        if (!option) return;

        const card = document.getElementById(`stat-card-${index}`);
        const label = document.getElementById(`stat-card-${index}-label`);
        const icon = document.getElementById(`stat-card-${index}-icon`);

        if (card) card.textContent = values[key];
        if (label) label.textContent = option.label;

        if (icon) {
          icon.className = `ti-stat-icon-v2 ${option.tone}`;
          icon.innerHTML = `<i data-lucide="${option.icon}"></i>`;
        }
      });

      if (window.lucide) window.lucide.createIcons();

      this.showStatError(errors.length ? errors.join(" | ") : "");

    } catch (error) {
      console.error("Kesalahan dashboard:", error);
      this.showStatError(error.message || "Gagal mengambil data statistik.");
    } finally {
      this.loading = false;
    }
  },

  // ===================================
  // KLIK KARTU STATISTIK
  // ===================================

  openStatisticCard(index) {
    const key = this.selectedStatisticCards[index];

    if (!key) return;

    const routes = {
      active_students: () => window.App.navigate("data"),
      active_teachers: () => window.App.openMenu("kelola-akun"),
      today_sessions: () => window.App.openMenu("jadwal"),

      present_total: () => window.App.navigate("absensi"),
      present_mengaji: () => window.App.navigate("absensi"),
      present_membaca: () => window.App.navigate("absensi"),
      absent_total: () => window.App.navigate("absensi"),
      izin_total: () => window.App.navigate("absensi"),
      sakit_total: () => window.App.navigate("absensi"),
      alpa_total: () => window.App.navigate("absensi")
    };

    if (typeof routes[key] === "function") {
      routes[key]();
    } else {
      console.warn("Tujuan kartu statistik belum tersedia:", key);
    }
  },

  handleStatisticCardKey(event, index) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      this.openStatisticCard(index);
    }
  },

  // ===================================
  // PROGRESS DONUT
  // ===================================

  updateDonutProgress(pct) {
    const ring = document.getElementById("ti-progress-ring");
    const val = document.getElementById("ti-progress-val");

    const safePct = Math.max(0, Math.min(100, Number(pct) || 0));

    if (ring) ring.style.setProperty("--pct", `${safePct}%`);
    if (val) val.textContent = `${safePct}%`;
  },

  // ===================================
  // PENGUMUMAN, KALENDER DAN GALERI
  // ===================================

  async loadDashboardContent() {
    const db = window.db;
    const role = this.getUser().role || "guru";

    if (!db) return;

    try {
      const { data, error } = await db
        .from("app_settings")
        .select("setting_key,setting_value")
        .in("setting_key", [
          "announcements",
          "dashboard_gallery",
          "academic_calendar"
        ]);

      if (error) throw error;

      const settings = {};

      (data || []).forEach(row => {
        settings[row.setting_key] = row.setting_value || {};
      });

      // PENGUMUMAN BIASA

      const announcementSetting = settings.announcements || {};

      const announcements = announcementSetting.enabled === true
        ? (announcementSetting.items || []).filter(item =>
            item &&
            item.active !== false &&
            (
              !Array.isArray(item.target_roles) ||
              item.target_roles.length === 0 ||
              item.target_roles.includes("all") ||
              item.target_roles.includes(role)
            )
          )
        : [];

      // KALENDER AKADEMIK

      const calendarSetting = settings.academic_calendar || {};

      const today = this.getTodayDate();

      const agendas = (calendarSetting.items || []).filter(item => {
        if (!item || item.active === false) return false;

        const target = item.target || "all";

        if (target !== "all" && target !== role) {
          return false;
        }

        // Agenda yang sudah lewat tidak ditampilkan.
        // Agenda tanpa tanggal mulai tidak ditampilkan.
        if (!item.start_date) return false;

        const endDate = item.end_date || item.start_date;

        return endDate >= today;
      });

      agendas.sort((a, b) =>
        String(a.start_date || "")
          .localeCompare(String(b.start_date || ""))
      );

      // GALERI DOKUMENTASI

      const gallerySetting = settings.dashboard_gallery || {};

      const gallery = gallerySetting.enabled === true
        ? (gallerySetting.items || []).filter(item =>
            item &&
            item.active !== false &&
            item.image_url &&
            (
              !Array.isArray(item.target_roles) ||
              item.target_roles.length === 0 ||
              item.target_roles.includes("all") ||
              item.target_roles.includes(role)
            )
          )
        : [];

      this.renderDashboardAnnouncements(announcements, agendas);
      this.renderDashboardGallery(gallery);

    } catch (error) {
      console.error(
        "Gagal memuat pengumuman, kalender, dan galeri:",
        error
      );

      const announcementBox = document.getElementById(
        "dashboard-announcements"
      );

      const galleryBox = document.getElementById(
        "dashboard-gallery"
      );

      if (announcementBox) {
        announcementBox.innerHTML =
          '<p class="ti-empty-state">Pengumuman dan agenda belum dapat dimuat.</p>';
      }

      if (galleryBox) {
        galleryBox.innerHTML =
          '<p class="ti-empty-state">Dokumentasi belum dapat dimuat.</p>';
      }
    }
  },

  // ===================================
  // RENDER PENGUMUMAN + AGENDA
  // ===================================

  renderDashboardAnnouncements(items, agendas = []) {
    const box = document.getElementById("dashboard-announcements");

    if (!box) return;

    const formatDate = (value) => {
      if (!value) return "-";

      const parts = String(value).split("-");

      if (parts.length !== 3) return value;

      const date = new Date(
        Number(parts[0]),
        Number(parts[1]) - 1,
        Number(parts[2])
      );

      return date.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric"
      });
    };

    const categoryLabel = (category) => {
      const labels = {
        kegiatan: "Kegiatan",
        libur: "Libur",
        ujian: "Ujian",
        pertemuan: "Pertemuan",
        pengumuman: "Pengumuman"
      };

      return labels[category] || "Agenda Akademik";
    };

    // PENGUMUMAN BIASA

    const announcementHTML = items.length
      ? items.slice(0, 5).map(item => `
          <div class="ti-announce-banner">
            <span class="ti-announce-icon">i</span>

            <span class="ti-announce-text">
              <strong>
                ${this.escapeHTML(item.title || "Pengumuman")}
              </strong>

              <span>
                ${this.escapeHTML(item.message || "")}
              </span>
            </span>
          </div>
        `).join("")
      : `
          <div class="ti-announce-banner">
            <span class="ti-announce-icon">i</span>

            <span class="ti-announce-text">
              Belum ada pengumuman terbaru.
            </span>
          </div>
        `;

    // AGENDA AKADEMIK

    const agendaHTML = agendas.length
      ? `
          <div style="
            margin-top:22px;
            margin-bottom:12px;
            display:flex;
            align-items:center;
            gap:9px;
          ">
            <span style="
              width:34px;
              height:34px;
              display:flex;
              align-items:center;
              justify-content:center;
              border-radius:10px;
              background:#eff6ff;
              color:#2563eb;
            ">
              <i data-lucide="calendar-days"></i>
            </span>

            <strong style="
              font-size:16px;
              font-weight:700;
              line-height:1.4;
              color:#1e293b;
            ">
              Agenda Akademik
            </strong>
          </div>

          <div style="
            display:flex;
            flex-direction:column;
            gap:12px;
          ">

            ${agendas.slice(0, 5).map(item => {
              const start = formatDate(item.start_date);

              const end = item.end_date &&
                item.end_date !== item.start_date
                  ? formatDate(item.end_date)
                  : "";

              return `
                <div style="
                  padding:16px;
                  border:1px solid #dbeafe;
                  border-radius:16px;
                  background:#f8fbff;
                ">

                  <div style="
                    display:flex;
                    align-items:center;
                    justify-content:space-between;
                    flex-wrap:wrap;
                    gap:8px;
                  ">

                    <span style="
                      padding:5px 10px;
                      border-radius:30px;
                      background:#dbeafe;
                      color:#1d4ed8;
                      font-size:11px;
                      font-weight:700;
                    ">
                      ${this.escapeHTML(
                        categoryLabel(item.category)
                      )}
                    </span>

                    <span style="
                      color:#64748b;
                      font-size:12px;
                    ">
                      ${start}${end ? " – " + end : ""}
                    </span>

                  </div>

                  <strong style="
                    display:block;
                    margin-top:12px;
                    color:#1e293b;
                    font-size:16px;
                  ">
                    ${this.escapeHTML(item.title || "Agenda Akademik")}
                  </strong>

                  ${
                    item.location
                      ? `
                        <div style="
                          margin-top:7px;
                          color:#64748b;
                          font-size:13px;
                        ">
                          <i data-lucide="map-pin" style="
                            width:14px;
                            height:14px;
                            vertical-align:middle;
                          "></i>
                          ${this.escapeHTML(item.location)}
                        </div>
                      `
                      : ""
                  }

                  ${
                    item.description
                      ? `
                        <p style="
                          margin:9px 0 0;
                          color:#475569;
                          font-size:13px;
                          line-height:1.6;
                          white-space:pre-wrap;
                        ">
                          ${this.escapeHTML(item.description)}
                        </p>
                      `
                      : ""
                  }

                </div>
              `;
            }).join("")}

          </div>
        `
      : `
          <div style="
            margin-top:18px;
            padding:14px;
            border:1px dashed #cbd5e1;
            border-radius:14px;
            color:#94a3b8;
            font-size:13px;
          ">
            Belum ada agenda akademik mendatang.
          </div>
        `;

    // GABUNGKAN PENGUMUMAN DAN KALENDER

    box.innerHTML = `
      ${announcementHTML}
      ${agendaHTML}
    `;

    if (window.lucide) {
      window.lucide.createIcons();
    }
  },

  // ===================================
  // RENDER GALERI
  // ===================================

  renderDashboardGallery(items) {
    const box = document.getElementById("dashboard-gallery");

    if (!box) return;

    if (!items.length) {
      box.innerHTML =
        '<p class="ti-empty-state">Belum ada dokumentasi kegiatan.</p>';
      return;
    }

    box.innerHTML = items.slice(0, 10).map(item => `
      <div class="ti-gallery-card">
        <div class="ti-gallery-thumb">
          <img
            src="${this.escapeHTML(item.image_url)}"
            alt="${this.escapeHTML(item.title || "Dokumentasi kegiatan")}"
            loading="lazy"
            style="width:100%;height:100%;object-fit:cover;"
            onerror="this.style.display='none'"
          >
        </div>

        <b>${this.escapeHTML(item.title || "Kegiatan Tholabul Ilmi")}</b>

        <small>
          <i data-lucide="calendar"></i>
          ${this.escapeHTML(item.activity_date || "")}
        </small>

        ${
          item.description
            ? `<p>${this.escapeHTML(item.description)}</p>`
            : ""
        }
      </div>
    `).join("");

    if (window.lucide) window.lucide.createIcons();
  },

  // ===================================
  // PESAN ERROR STATISTIK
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
  // DASHBOARD WALI
  // ===================================

  async loadWaliDashboard() {
    const db = window.db;
    const user = this.getUser();
    const userId = user.id;

    if (!db || !userId || this.waliData.loading) return;

    this.waliData.loading = true;

    try {
      // Anak yang terhubung dengan akun Wali

      const { data: links, error: linkError } = await db
        .from("student_guardians")
        .select("student_id")
        .eq("guardian_profile_id", userId);

      if (linkError) throw linkError;

      const studentIds = [
        ...new Set((links || []).map(x => x.student_id).filter(Boolean))
      ];

      this.waliData.studentIds = studentIds;

      if (!studentIds.length) {
        this.waliData.students = [];
        this.waliData.attendance = [];
        this.waliData.activities = [];
        this.updateWaliDashboardUI();
        return;
      }

      // Data anak

      const { data: students, error: studentError } = await db
        .from("students")
        .select("id,full_name,status")
        .in("id", studentIds);

      if (studentError) throw studentError;

      this.waliData.students = students || [];

      // Absensi hari ini

      const today = this.getTodayDate();

      const { data: attendance, error: attendanceError } = await db
        .from("attendance_records")
        .select("student_id,status,attendance_date")
        .in("student_id", studentIds)
        .eq("attendance_date", today);

      if (attendanceError) throw attendanceError;

      this.waliData.attendance = attendance || [];

      // Riwayat Membaca

      const { data: reading, error: readingError } = await db
        .from("reading_activity_sessions")
        .select("student_id,session_date,created_at,general_notes")
        .in("student_id", studentIds)
        .order("session_date", { ascending: false })
        .limit(10);

      if (readingError) throw readingError;

      // Riwayat penilaian Mengaji

      const { data: progress, error: progressError } = await db
        .from("reading_progress_sessions")
        .select("student_id,session_date,created_at,general_notes")
        .in("student_id", studentIds)
        .order("session_date", { ascending: false })
        .limit(10);

      if (progressError) throw progressError;

      // Riwayat Al-Qur'an

      const { data: quran, error: quranError } = await db
        .from("quran_reading_sessions")
        .select("student_id,session_date,created_at,reading_notes")
        .in("student_id", studentIds)
        .order("session_date", { ascending: false })
        .limit(10);

      if (quranError) throw quranError;

      const studentNames = {};

      this.waliData.students.forEach(student => {
        studentNames[student.id] = student.full_name;
      });

      const activities = [
        ...(reading || []).map(row => ({
          student_id: row.student_id,
          date: row.session_date,
          title: "Penilaian Membaca",
          sub: studentNames[row.student_id] || "Anak",
          type: "Membaca"
        })),

        ...(progress || []).map(row => ({
          student_id: row.student_id,
          date: row.session_date,
          title: "Penilaian Mengaji",
          sub: studentNames[row.student_id] || "Anak",
          type: "Mengaji"
        })),

        ...(quran || []).map(row => ({
          student_id: row.student_id,
          date: row.session_date,
          title: "Penilaian Al-Qur'an",
          sub: studentNames[row.student_id] || "Anak",
          type: "Al-Qur'an"
        }))
      ];

      this.waliData.activities = activities
        .sort((a, b) => String(b.date).localeCompare(String(a.date)))
        .slice(0, 5);

      this.updateWaliDashboardUI();

    } catch (error) {
      console.error("Gagal memuat dashboard Wali:", error);

      const timeline = document.getElementById("wali-timeline");

      if (timeline) {
        timeline.innerHTML =
          '<p class="ti-empty-state">Data belum dapat dimuat. Silakan coba lagi.</p>';
      }

    } finally {
      this.waliData.loading = false;
    }
  },

  updateWaliDashboardUI() {
    const students = this.waliData.students || [];
    const attendance = this.waliData.attendance || [];
    const activities = this.waliData.activities || [];

    const setText = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    };

    setText("stat-wali-mapel", students.length);

    setText(
      "stat-wali-aktif",
      students.filter(
        s => String(s.status || "").toLowerCase() === "aktif"
      ).length
    );

    setText("stat-wali-avg", attendance.length);
    setText("stat-wali-rank", activities.length);

    const timeline = document.getElementById("wali-timeline");

    if (timeline) {
      if (!activities.length) {
        timeline.innerHTML =
          '<p class="ti-empty-state">Belum ada riwayat belajar.</p>';
      } else {
        timeline.innerHTML = activities.map(item => `
          <div class="ti-timeline-item">
            <div class="ti-timeline-track">
              <span class="ti-timeline-dot blue"></span>
            </div>

            <div class="ti-timeline-icon purple">
              <i data-lucide="book-open"></i>
            </div>

            <div class="ti-timeline-content">
              <b>${this.escapeHTML(item.title)}</b>
              <small>${this.escapeHTML(item.sub)}</small>
            </div>

            <span class="ti-timeline-date">
              ${this.escapeHTML(item.date || "")}
            </span>
          </div>
        `).join("");
      }
    }

    if (window.lucide) window.lucide.createIcons();
  },

  // ===================================
  // RENDER DASHBOARD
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

    const nama = this.escapeHTML(
      user.full_name || user.username || "Pengguna"
    );

    const inisial = this.escapeHTML(
      this.getInitials(user.full_name || user.username || "P")
    );

    const headerGreeting = roleTitles[role] || "Hai, Pengguna!";

    const subMeta = this.escapeHTML(
      roleMeta[role] || "Kaji & Les • Tholabul Ilmi"
    );

    const tanggalHariIni = this.escapeHTML(
      this.formatTanggalIndonesia(new Date())
    );

    // ===================================
    // 4 KARTU STATISTIK
    // ===================================

    const stats = role === "admin" ? [
      ["users-round", "blue", "stat-card-0", "...", "Santri Aktif"],
      ["user-round-check", "green", "stat-card-1", "...", "Guru Aktif"],
      ["calendar-check", "orange", "stat-card-2", "...", "Sesi Belajar"],
      ["check-circle-2", "purple", "stat-card-3", "...", "Total Hadir"]
    ] : role === "guru" ? [
      ["users-round", "blue", "stat-guru-group", "Aktif", "Kelompok"],
      ["calendar-check", "green", "stat-guru-att", "Hadir", "Absensi"],
      ["percent", "orange", "stat-guru-avg", "92%", "Rata-rata"],
      ["award", "purple", "stat-guru-rank", "Guru", "Status"]
    ] : [
      ["users-round", "blue", "stat-wali-mapel", "—", "Anak Terhubung"],
      ["user-check", "green", "stat-wali-aktif", "—", "Santri Aktif"],
      ["calendar-check", "orange", "stat-wali-avg", "—", "Absensi Hari Ini"],
      ["book-open", "purple", "stat-wali-rank", "—", "Riwayat Belajar"]
    ];

    // ===================================
    // AKSI CEPAT
    // ===================================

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

    // ===================================
    // TIMELINE
    // ===================================

    const timelineItems = [];

    // GALERI
    const galleryItems = [];

    // ===================================
    // HTML DASHBOARD
    // ===================================

    container.innerHTML = `
      <div class="ti-dashboard-v2">

        <header class="ti-topbar">
          <div class="ti-brand-v2">
            <div class="ti-brand-mark">
              <i data-lucide="graduation-cap"></i>
            </div>

            <div class="ti-greeting-head">
              <div class="ti-greeting-title">
                <span>${headerGreeting}</span>
                <span class="ti-wave-emoji" aria-hidden="true">👋</span>
              </div>

              <small class="ti-greeting-sub">
                Selamat datang di Tholabul Ilmi
              </small>
            </div>
          </div>

          <div class="ti-top-actions">
            <button
              type="button"
              class="ti-top-icon"
              onclick="Dashboard.showNotification()"
              aria-label="Notifikasi"
            >
              <i data-lucide="bell"></i>
              <span class="ti-notif-dot"></span>
            </button>

            <button
              type="button"
              class="ti-top-icon"
              onclick="App.navigate('profil')"
              aria-label="Pengaturan Profil"
            >
              <i data-lucide="settings"></i>
            </button>
          </div>
        </header>

        <section class="ti-hero-v2">
          <div class="ti-hero-avatar" aria-hidden="true">
            ${this.renderAvatarIllustration(inisial)}
          </div>

          <div class="ti-hero-info">
            <h1>${nama}</h1>
            <p class="ti-hero-meta">${subMeta}</p>

            <button
              type="button"
              class="ti-hero-pill"
              onclick="App.navigate('profil')"
            >
              Lihat Detail
              <i data-lucide="chevron-right"></i>
            </button>
          </div>

          <i class="ti-hero-decoration" data-lucide="graduation-cap"></i>
        </section>

        <!-- 4 KARTU STATISTIK -->

        <section
          class="ti-stat-grid-v2"
          aria-label="Ringkasan Statistik"
        >
          ${stats.map(([icon, tone, id, initialVal, label], index) => `
            <article
              class="ti-stat-card-v2 ${role === "admin" ? "ti-stat-clickable" : ""}"
              ${
                role === "admin"
                  ? `
                    role="button"
                    tabindex="0"
                    onclick="Dashboard.openStatisticCard(${index})"
                    onkeydown="Dashboard.handleStatisticCardKey(event, ${index})"
                    aria-label="${this.escapeHTML(label)}. Buka detail"
                  `
                  : ""
              }
            >

              <span
                id="${role === "admin" ? `stat-card-${index}-icon` : ""}"
                class="ti-stat-icon-v2 ${tone}"
              >
                <i data-lucide="${icon}"></i>
              </span>

              <strong id="${id}">${initialVal}</strong>

              <small id="${role === "admin" ? `stat-card-${index}-label` : ""}">
                ${label}
              </small>

            </article>
          `).join("")}
        </section>

        ${
          role === "admin"
            ? '<div id="stat-error" class="ti-stat-error"></div>'
            : ""
        }

        <section class="ti-section-box">
          <div class="ti-section-head">
            <div class="ti-section-head-left">
              <span class="ti-sec-badge blue">
                <i data-lucide="zap"></i>
              </span>
              <h2>Aksi Cepat</h2>
            </div>

            <button
              type="button"
              class="ti-link-btn"
              onclick="App.navigate('menu')"
            >
              Lihat Semua
              <i data-lucide="chevron-right"></i>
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
                  (
                    page === "santri" ||
                    page === "kelompok" ||
                    page === "jadwal"
                  )
                    ? `App.openMenu('${page}')`
                    : `App.navigate('${page}')`
                }"
              >
                <span class="ti-quick-icon-circle">
                  <i data-lucide="${icon}"></i>
                </span>
                <b>${label}</b>
              </button>
            `).join("")}
          </div>
        </section>

        <section class="ti-section-box">
          <div class="ti-section-head">
            <div class="ti-section-head-left">
              <span class="ti-sec-badge orange">
                <i data-lucide="megaphone"></i>
              </span>
              <h2>Pengumuman</h2>
            </div>

            <span class="ti-date-pill">${tanggalHariIni}</span>
          </div>

          <div id="dashboard-announcements">
            <p class="ti-empty-state">Memuat pengumuman...</p>
          </div>
        </section>

        <section class="ti-section-box">
          <div class="ti-section-head">
            <div class="ti-section-head-left">
              <span class="ti-sec-badge sky">
                <i data-lucide="trending-up"></i>
              </span>
              <h2>Progress Belajar</h2>
            </div>

            <span class="ti-filter-pill">
              Minggu Ini
              <i data-lucide="chevron-down"></i>
            </span>
          </div>

          <div class="ti-progress-body">
            <div class="ti-progress-copy">
              <strong>Data progress belum tersedia</strong>
              <p>
                Ringkasan perkembangan belajar akan ditampilkan
                setelah data penilaian terhubung.
              </p>
            </div>
          </div>
        </section>

        <section class="ti-section-box">
          <div class="ti-section-head">
            <div class="ti-section-head-left">
              <span class="ti-sec-badge indigo">
                <i data-lucide="clock"></i>
              </span>
              <h2>Aktivitas Terbaru</h2>
            </div>

            <button
              type="button"
              class="ti-link-btn"
              onclick="App.navigate('absensi')"
            >
              Lihat Semua
              <i data-lucide="chevron-right"></i>
            </button>
          </div>

          <div class="ti-timeline-list" id="wali-timeline">
            ${role === "wali"
              ? '<p class="ti-empty-state">Memuat riwayat belajar...</p>'
              : timelineItems.map(item => `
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

                    ${
                      item.badge
                        ? `<span class="ti-timeline-badge">${this.escapeHTML(item.badge)}</span>`
                        : `<span class="ti-timeline-date">${this.escapeHTML(item.date || "")}</span>`
                    }
                  </div>
                `).join("")}
          </div>
        </section>

        <section class="ti-section-box">
          <div class="ti-section-head">
            <div class="ti-section-head-left">
              <span class="ti-sec-badge blue">
                <i data-lucide="image"></i>
              </span>
              <h2>Dokumentasi Kegiatan</h2>
            </div>

            <button
              type="button"
              class="ti-link-btn"
              onclick="App.navigate('menu')"
            >
              Lihat Semua
              <i data-lucide="chevron-right"></i>
            </button>
          </div>

          <div class="ti-gallery-strip" id="dashboard-gallery">
            <p class="ti-empty-state">Memuat dokumentasi kegiatan...</p>
          </div>
        </section>

        <footer class="ti-dashboard-footer">
          Tholabul Ilmi · Kaji &amp; Les
        </footer>

      </div>
    `;

    // Efek interaksi kartu statistik

    if (role === "admin") {
      const styleId = "ti-stat-click-style";

      if (!document.getElementById(styleId)) {
        const style = document.createElement("style");
        style.id = styleId;
        style.textContent = `
          .ti-stat-clickable {
            cursor: pointer;
            -webkit-tap-highlight-color: transparent;
            transition:
              transform .15s ease,
              box-shadow .15s ease;
          }

          .ti-stat-clickable:active {
            transform: scale(.97);
          }

          .ti-stat-clickable:focus-visible {
            outline: 2px solid #2563EB;
            outline-offset: 3px;
          }
        `;

        document.head.appendChild(style);
      }
    }

    if (window.lucide) {
      window.lucide.createIcons();
    }

    if (role === "admin") {
      this.loadStats();
    }

    if (role === "wali") {
      this.loadWaliDashboard();
    }

    this.loadDashboardContent();
  },

  // ===================================
  // NOTIFIKASI
  // ===================================

  showNotification() {
    window.App.showNotice(
      "Belum ada notifikasi baru saat ini.",
      {
        title: "Notifikasi",
        type: "info"
      }
    );
  },

  // ===================================
  // DETAIL PENGUMUMAN
  // ===================================

  showAnnouncementDetail() {
    window.App.showNotice(
      "Jadwal kegiatan Kaji & Les pekan ini telah tersedia. Silakan periksa menu Jadwal dan Absensi sesuai hak akses akun Anda.",
      {
        title: "Pengumuman Tholabul Ilmi",
        type: "info"
      }
    );
  },

  // ===================================
  // DETAIL GALERI
  // ===================================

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
