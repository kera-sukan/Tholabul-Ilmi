/* =========================================
   THOLABUL ILMI V2
   DASHBOARD TERPADU
   LIVE SUPABASE STATISTICS
   CUSTOMIZABLE 4 STATISTIC CARDS
   CLICKABLE STATISTIC CARDS
   KALENDER AKADEMIK DI PENGUMUMAN
   MATERIAL DESIGN 3 - VISUAL REFINEMENT
   LIVE DASHBOARD ADMIN / GURU / WALI
========================================= */

window.Dashboard = {

  stats: {
    students: 0,
    teachers: 0,
    attendance: 0,
    learning: 0,
    progressPct: null
  },

  loading: false,

  waliData: {
    studentIds: [],
    students: [],
    attendance: [],
    activities: [],
    loading: false,
    errors: []
  },

  guruData: {
    groups: 0,
    attendance: 0,
    students: 0,
    accountStatus: "—",
    loading: false
  },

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

  // ===================================
  // DATA PENGGUNA DAN UTILITAS
  // ===================================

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

  formatActivityDate(value) {
    if (!value) return "";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return String(value);
    }

    return date.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  },

  getUniqueStudentCount(rows) {
    return new Set(
      (rows || [])
        .map(row => row.student_id)
        .filter(Boolean)
    ).size;
  },

  // ===================================
  // PENYERAGAMAN TAMPILAN
  // ===================================

  applyDashboardStyles() {
    const styleId = "ti-dashboard-visual-polish";

    if (document.getElementById(styleId)) return;

    const style = document.createElement("style");
    style.id = styleId;

    style.textContent = `
      .ti-dashboard-v2 {
        width:100%;
        max-width:100%;
        box-sizing:border-box;
        padding-bottom:24px;
        color:#1e293b;
      }

      .ti-dashboard-v2 * {
        box-sizing:border-box;
      }

      .ti-dashboard-v2 .ti-topbar {
        display:flex;
        align-items:center;
        justify-content:space-between;
        gap:12px;
        margin-bottom:18px;
      }

      .ti-dashboard-v2 .ti-brand-v2 {
        display:flex;
        align-items:center;
        gap:11px;
        min-width:0;
      }

      .ti-dashboard-v2 .ti-brand-mark {
        width:42px;
        height:42px;
        min-width:42px;
        border-radius:13px;
        display:flex;
        align-items:center;
        justify-content:center;
        background:#eff6ff;
        color:#2563eb;
      }

      .ti-dashboard-v2 .ti-brand-mark svg {
        width:22px;
        height:22px;
      }

      .ti-dashboard-v2 .ti-greeting-title {
        display:flex;
        align-items:center;
        gap:5px;
        font-size:17px;
        font-weight:750;
        line-height:1.3;
        color:#172554;
      }

      .ti-dashboard-v2 .ti-greeting-sub {
        display:block;
        margin-top:3px;
        font-size:12px;
        color:#64748b;
      }

      .ti-dashboard-v2 .ti-top-actions {
        display:flex;
        align-items:center;
        gap:7px;
      }

      .ti-dashboard-v2 .ti-top-icon {
        position:relative;
        width:38px;
        height:38px;
        border:1px solid #e2e8f0;
        border-radius:12px;
        background:#fff;
        color:#475569;
        display:flex;
        align-items:center;
        justify-content:center;
      }

      .ti-dashboard-v2 .ti-top-icon svg {
        width:19px;
        height:19px;
      }

      .ti-dashboard-v2 .ti-hero-v2 {
        position:relative;
        display:flex;
        align-items:center;
        gap:15px;
        overflow:hidden;
        padding:19px;
        margin-bottom:18px;
        border:1px solid #dbeafe;
        border-radius:20px;
        background:linear-gradient(120deg,#eff6ff,#f8fafc);
      }

      .ti-dashboard-v2 .ti-hero-avatar {
        width:66px;
        height:66px;
        min-width:66px;
        overflow:hidden;
        border-radius:50%;
        background:#dcecff;
      }

      .ti-dashboard-v2 .ti-hero-avatar svg {
        display:block;
        width:100%;
        height:100%;
      }

      .ti-dashboard-v2 .ti-hero-info {
        min-width:0;
        position:relative;
        z-index:1;
      }

      .ti-dashboard-v2 .ti-hero-info h1 {
        margin:0;
        font-size:18px;
        line-height:1.35;
        font-weight:750;
        color:#172554;
        overflow-wrap:anywhere;
      }

      .ti-dashboard-v2 .ti-hero-meta {
        margin:4px 0 9px;
        color:#64748b;
        font-size:12px;
        line-height:1.5;
      }

      .ti-dashboard-v2 .ti-hero-pill {
        display:inline-flex;
        align-items:center;
        gap:5px;
        padding:7px 11px;
        border:0;
        border-radius:30px;
        background:#dbeafe;
        color:#1d4ed8;
        font-size:12px;
        font-weight:650;
      }

      .ti-dashboard-v2 .ti-hero-pill svg {
        width:14px;
        height:14px;
      }

      .ti-dashboard-v2 .ti-hero-decoration {
        position:absolute;
        right:15px;
        bottom:10px;
        width:75px;
        height:75px;
        color:#bfdbfe;
        opacity:.55;
      }

      .ti-dashboard-v2 .ti-stat-grid-v2 {
        display:grid;
        grid-template-columns:repeat(2,minmax(0,1fr));
        gap:11px;
        margin-bottom:20px;
      }

      .ti-dashboard-v2 .ti-stat-card-v2 {
        min-width:0;
        min-height:112px;
        padding:14px;
        display:flex;
        flex-direction:column;
        align-items:flex-start;
        justify-content:center;
        gap:7px;
        border:1px solid #e2e8f0;
        border-radius:17px;
        background:#fff;
        box-shadow:0 2px 7px rgba(15,23,42,.035);
      }

      .ti-dashboard-v2 .ti-stat-icon-v2 {
        width:34px;
        height:34px;
        min-width:34px;
        border-radius:11px;
        display:flex;
        align-items:center;
        justify-content:center;
      }

      .ti-dashboard-v2 .ti-stat-icon-v2 svg {
        width:18px;
        height:18px;
      }

      .ti-dashboard-v2 .ti-stat-icon-v2.blue {
        background:#eff6ff;
        color:#2563eb;
      }

      .ti-dashboard-v2 .ti-stat-icon-v2.green {
        background:#ecfdf5;
        color:#059669;
      }

      .ti-dashboard-v2 .ti-stat-icon-v2.orange {
        background:#fff7ed;
        color:#ea580c;
      }

      .ti-dashboard-v2 .ti-stat-icon-v2.purple {
        background:#f5f3ff;
        color:#7c3aed;
      }

      .ti-dashboard-v2 .ti-stat-card-v2 strong {
        font-size:23px;
        line-height:1.2;
        font-weight:750;
        color:#172554;
      }

      .ti-dashboard-v2 .ti-stat-card-v2 small {
        font-size:12px;
        line-height:1.4;
        color:#64748b;
        font-weight:550;
      }

      .ti-dashboard-v2 .ti-section-box {
        min-width:0;
        margin-bottom:16px;
        padding:17px;
        border:1px solid #e2e8f0;
        border-radius:18px;
        background:#fff;
        box-shadow:0 2px 8px rgba(15,23,42,.035);
      }

      .ti-dashboard-v2 .ti-section-head {
        display:flex;
        align-items:center;
        justify-content:space-between;
        gap:10px;
        margin-bottom:15px;
      }

      .ti-dashboard-v2 .ti-section-head-left {
        display:flex;
        align-items:center;
        gap:10px;
        min-width:0;
      }

      .ti-dashboard-v2 .ti-section-head h2 {
        margin:0;
        font-size:15px;
        line-height:1.4;
        font-weight:750;
        color:#1e293b;
      }

      .ti-dashboard-v2 .ti-sec-badge {
        width:34px;
        height:34px;
        min-width:34px;
        display:flex;
        align-items:center;
        justify-content:center;
        border-radius:11px;
      }

      .ti-dashboard-v2 .ti-sec-badge svg {
        width:18px;
        height:18px;
      }

      .ti-dashboard-v2 .ti-sec-badge.blue,
      .ti-dashboard-v2 .ti-sec-badge.indigo {
        background:#eff6ff;
        color:#2563eb;
      }

      .ti-dashboard-v2 .ti-sec-badge.orange {
        background:#fff7ed;
        color:#ea580c;
      }

      .ti-dashboard-v2 .ti-sec-badge.sky {
        background:#f0f9ff;
        color:#0284c7;
      }

      .ti-dashboard-v2 .ti-link-btn {
        display:inline-flex;
        align-items:center;
        gap:3px;
        padding:5px 0;
        border:0;
        background:transparent;
        color:#2563eb;
        font-size:12px;
        font-weight:650;
        white-space:nowrap;
      }

      .ti-dashboard-v2 .ti-link-btn svg {
        width:15px;
        height:15px;
      }

      .ti-dashboard-v2 .ti-date-pill,
      .ti-dashboard-v2 .ti-filter-pill {
        padding:6px 9px;
        border-radius:30px;
        background:#f1f5f9;
        color:#64748b;
        font-size:11px;
        white-space:nowrap;
      }

      .ti-dashboard-v2 .ti-filter-pill {
        display:flex;
        align-items:center;
        gap:4px;
      }

      .ti-dashboard-v2 .ti-filter-pill svg {
        width:13px;
        height:13px;
      }

      .ti-dashboard-v2 .ti-quick-grid-v2 {
        display:grid;
        grid-template-columns:repeat(4,minmax(0,1fr));
        gap:9px;
      }

      .ti-dashboard-v2 .ti-quick-card-v2 {
        min-width:0;
        min-height:91px;
        padding:11px 5px;
        display:flex;
        flex-direction:column;
        align-items:center;
        justify-content:center;
        gap:8px;
        border:1px solid #e2e8f0;
        border-radius:14px;
        background:#fff;
        color:#334155;
      }

      .ti-dashboard-v2 .ti-quick-icon-circle {
        width:39px;
        height:39px;
        display:flex;
        align-items:center;
        justify-content:center;
        border-radius:13px;
      }

      .ti-dashboard-v2 .ti-quick-icon-circle svg {
        width:19px;
        height:19px;
      }

      .ti-dashboard-v2 .ti-quick-card-v2 b {
        font-size:11px;
        font-weight:650;
        line-height:1.3;
        text-align:center;
        overflow-wrap:anywhere;
      }

      .ti-dashboard-v2 .tint-blue .ti-quick-icon-circle {
        background:#eff6ff;
        color:#2563eb;
      }

      .ti-dashboard-v2 .tint-green .ti-quick-icon-circle {
        background:#ecfdf5;
        color:#059669;
      }

      .ti-dashboard-v2 .tint-purple .ti-quick-icon-circle {
        background:#f5f3ff;
        color:#7c3aed;
      }

      .ti-dashboard-v2 .tint-sky .ti-quick-icon-circle {
        background:#f0f9ff;
        color:#0284c7;
      }

      .ti-dashboard-v2 .ti-announce-banner {
        display:flex;
        align-items:flex-start;
        gap:11px;
        padding:13px;
        margin-bottom:9px;
        border:1px solid #e2e8f0;
        border-radius:14px;
        background:#f8fafc;
        color:#334155;
        font-size:13px;
        line-height:1.6;
      }

      .ti-dashboard-v2 .ti-announce-icon {
        width:27px;
        height:27px;
        min-width:27px;
        display:flex;
        align-items:center;
        justify-content:center;
        border-radius:9px;
        background:#dbeafe;
        color:#1d4ed8;
        font-weight:750;
      }

      .ti-dashboard-v2 .ti-announce-text {
        min-width:0;
        display:flex;
        flex-direction:column;
        gap:3px;
      }

      .ti-dashboard-v2 .ti-announce-text strong {
        font-size:13px;
        color:#1e293b;
      }

      .ti-dashboard-v2 .ti-announce-text span {
        color:#64748b;
        overflow-wrap:anywhere;
      }

      .ti-dashboard-v2 .ti-empty-state {
        margin:0;
        padding:15px 12px;
        border:1px dashed #cbd5e1;
        border-radius:13px;
        color:#94a3b8;
        font-size:12px;
        line-height:1.6;
        text-align:center;
      }

      .ti-dashboard-v2 .ti-timeline-item {
        display:flex;
        align-items:center;
        gap:10px;
        min-width:0;
        padding:12px 0;
        border-bottom:1px solid #f1f5f9;
      }

      .ti-dashboard-v2 .ti-timeline-item:last-child {
        border-bottom:0;
      }

      .ti-dashboard-v2 .ti-timeline-icon {
        width:34px;
        height:34px;
        min-width:34px;
        display:flex;
        align-items:center;
        justify-content:center;
        border-radius:11px;
        background:#f5f3ff;
        color:#7c3aed;
      }

      .ti-dashboard-v2 .ti-timeline-icon svg {
        width:17px;
        height:17px;
      }

      .ti-dashboard-v2 .ti-timeline-content {
        flex:1;
        min-width:0;
        display:flex;
        flex-direction:column;
        gap:3px;
      }

      .ti-dashboard-v2 .ti-timeline-content b {
        font-size:12px;
        color:#334155;
      }

      .ti-dashboard-v2 .ti-timeline-content small {
        font-size:11px;
        color:#94a3b8;
        overflow-wrap:anywhere;
      }

      .ti-dashboard-v2 .ti-timeline-date {
        font-size:10px;
        color:#94a3b8;
        white-space:nowrap;
      }

      .ti-dashboard-v2 .ti-gallery-strip {
        display:grid;
        grid-template-columns:repeat(2,minmax(0,1fr));
        gap:11px;
      }

      .ti-dashboard-v2 .ti-gallery-card {
        min-width:0;
        overflow:hidden;
        padding:9px;
        border:1px solid #e2e8f0;
        border-radius:14px;
        background:#fff;
      }

      .ti-dashboard-v2 .ti-gallery-thumb {
        width:100%;
        height:105px;
        overflow:hidden;
        margin-bottom:9px;
        border-radius:10px;
        background:#f1f5f9;
      }

      .ti-dashboard-v2 .ti-gallery-card b {
        display:block;
        font-size:12px;
        line-height:1.5;
        color:#334155;
      }

      .ti-dashboard-v2 .ti-gallery-card small {
        display:flex;
        align-items:center;
        gap:4px;
        margin-top:6px;
        color:#94a3b8;
        font-size:10px;
      }

      .ti-dashboard-v2 .ti-gallery-card small svg {
        width:12px;
        height:12px;
      }

      .ti-dashboard-v2 .ti-gallery-card p {
        margin:7px 0 0;
        color:#64748b;
        font-size:11px;
        line-height:1.5;
      }

      .ti-dashboard-v2 .ti-dashboard-footer {
        padding:15px 5px 5px;
        text-align:center;
        color:#94a3b8;
        font-size:11px;
      }

      .ti-dashboard-v2 .ti-stat-clickable {
        cursor:pointer;
        -webkit-tap-highlight-color:transparent;
        transition:transform .15s ease,box-shadow .15s ease;
      }

      .ti-dashboard-v2 .ti-stat-clickable:active {
        transform:scale(.97);
      }

      .ti-dashboard-v2 .ti-stat-clickable:focus-visible {
        outline:2px solid #2563eb;
        outline-offset:3px;
      }

      .ti-dashboard-v2 .ti-stat-error {
        margin:-9px 0 15px;
        padding:10px 12px;
        border-radius:11px;
        background:#fff7ed;
        color:#c2410c;
        font-size:11px;
        line-height:1.5;
        overflow-wrap:anywhere;
      }

      @media (min-width:600px) {
        .ti-dashboard-v2 .ti-stat-grid-v2 {
          grid-template-columns:repeat(4,minmax(0,1fr));
        }

        .ti-dashboard-v2 .ti-gallery-strip {
          grid-template-columns:repeat(3,minmax(0,1fr));
        }

        .ti-dashboard-v2 .ti-quick-grid-v2 {
          gap:13px;
        }
      }

      @media (max-width:360px) {
        .ti-dashboard-v2 .ti-section-box {
          padding:13px;
        }

        .ti-dashboard-v2 .ti-quick-grid-v2 {
          grid-template-columns:repeat(2,minmax(0,1fr));
        }

        .ti-dashboard-v2 .ti-gallery-thumb {
          height:85px;
        }

        .ti-dashboard-v2 .ti-hero-v2 {
          padding:14px;
        }
      }
    `;

    document.head.appendChild(style);
  },

  // ===================================
  // ILUSTRASI AVATAR
  // ===================================

  renderAvatarIllustration(initials) {
    return `
      <svg viewBox="0 0 80 80" fill="none"
        xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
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
      <svg viewBox="0 0 64 64" fill="none"
        xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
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
        <svg viewBox="0 0 160 100" fill="none"
          xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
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
        <svg viewBox="0 0 160 100" fill="none"
          xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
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
      <svg viewBox="0 0 160 100" fill="none"
        xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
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
  // PENGATURAN KARTU STATISTIK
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
      this.selectedStatisticCards = [...this.defaultStatisticCards];
    }
  },

  // ===================================
  // STATISTIK LIVE SUPABASE ADMIN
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
        errors.push("Pengaturan statistik gagal dimuat.");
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
            return Number(schedule.day_of_week) === todayDay &&
              (!schedule.start_date || schedule.start_date <= today) &&
              (!schedule.end_date || schedule.end_date >= today);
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
      let attendanceLoaded = false;

      try {
        const { data, error } = await db
          .from("attendance_records")
          .select("student_id,group_id,status")
          .eq("attendance_date", today);

        if (error) throw error;

        attendanceRows = data || [];
        attendanceLoaded = true;

      } catch (error) {
        console.error("Gagal mengambil absensi:", error);
        errors.push("Absensi: " + error.message);
      }

      if (attendanceLoaded) {
        const groupIds = [
          ...new Set(
            attendanceRows
              .map(row => row.group_id)
              .filter(Boolean)
          )
        ];

        const groupStreams = {};
        let groupLoaded = true;

        if (groupIds.length) {
          try {
            const { data: groups, error } = await db
              .from("learning_groups")
              .select("id,stream_id")
              .in("id", groupIds);

            if (error) throw error;

            (groups || []).forEach(group => {
              groupStreams[group.id] = Number(group.stream_id);
            });

          } catch (error) {
            console.error("Gagal membaca jenis kelompok:", error);
            groupLoaded = false;
            errors.push("Jenis kelompok absensi tidak dapat dibaca.");
          }
        }

        const normalizedRows = attendanceRows.map(row => ({
          ...row,
          normalizedStatus: String(row.status || "")
            .toLowerCase()
            .trim(),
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

        values.present_total = this.getUniqueStudentCount(hadirRows);
        values.absent_total = this.getUniqueStudentCount(tidakHadirRows);
        values.izin_total = this.getUniqueStudentCount(izinRows);
        values.sakit_total = this.getUniqueStudentCount(sakitRows);
        values.alpa_total = this.getUniqueStudentCount(alpaRows);

        if (groupLoaded) {
          values.present_mengaji = this.getUniqueStudentCount(
            hadirRows.filter(row => row.streamId === 1)
          );

          values.present_membaca = this.getUniqueStudentCount(
            hadirRows.filter(row => row.streamId === 2)
          );
        }

        this.stats.attendance = values.present_total;

      } else {
        this.stats.attendance = "—";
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

      this.showStatError(errors.join(" | "));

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

    const safePct = Math.max(
      0,
      Math.min(100, Number(pct) || 0)
    );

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

      const calendarSetting = settings.academic_calendar || {};
      const today = this.getTodayDate();

      const agendas = (calendarSetting.items || []).filter(item => {
        if (!item || item.active === false) return false;

        const target = item.target || "all";

        if (target !== "all" && target !== role) return false;
        if (!item.start_date) return false;

        const endDate = item.end_date || item.start_date;

        return endDate >= today;
      });

      agendas.sort((a, b) =>
        String(a.start_date || "").localeCompare(
          String(b.start_date || "")
        )
      );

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

    const formatDate = value => {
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

    const categoryLabel = category => ({
      kegiatan: "Kegiatan",
      libur: "Libur",
      ujian: "Ujian",
      pertemuan: "Pertemuan",
      pengumuman: "Pengumuman"
    })[category] || "Agenda Akademik";

    const announcementHTML = items.length
      ? items.slice(0, 5).map(item => `
          <div class="ti-announce-banner">
            <span class="ti-announce-icon">i</span>
            <span class="ti-announce-text">
              <strong>${this.escapeHTML(item.title || "Pengumuman")}</strong>
              <span>${this.escapeHTML(item.message || "")}</span>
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

    const agendaHTML = agendas.length
      ? `
        <div style="
          margin-top:20px;
          margin-bottom:13px;
          display:flex;
          align-items:center;
          gap:10px;
        ">
          <span style="
            width:34px;
            height:34px;
            min-width:34px;
            display:flex;
            align-items:center;
            justify-content:center;
            border-radius:11px;
            background:#eff6ff;
            color:#2563eb;
          ">
            <i data-lucide="calendar-days"></i>
          </span>

          <strong style="
            font-size:15px;
            font-weight:750;
            line-height:1.4;
            color:#1e293b;
          ">Agenda Akademik</strong>
        </div>

        <div style="display:flex;flex-direction:column;gap:10px;">
          ${agendas.slice(0, 5).map(item => {
            const start = formatDate(item.start_date);

            const end =
              item.end_date && item.end_date !== item.start_date
                ? formatDate(item.end_date)
                : "";

            return `
              <div style="
                padding:14px;
                border:1px solid #e2e8f0;
                border-radius:14px;
                background:#f8fafc;
              ">
                <div style="
                  display:flex;
                  align-items:center;
                  justify-content:space-between;
                  flex-wrap:wrap;
                  gap:7px;
                ">
                  <span style="
                    padding:5px 9px;
                    border-radius:30px;
                    background:#dbeafe;
                    color:#1d4ed8;
                    font-size:11px;
                    font-weight:700;
                  ">${this.escapeHTML(categoryLabel(item.category))}</span>

                  <span style="color:#64748b;font-size:11px;">
                    ${start}${end ? " – " + end : ""}
                  </span>
                </div>

                <strong style="
                  display:block;
                  margin-top:10px;
                  color:#1e293b;
                  font-size:14px;
                  line-height:1.5;
                ">${this.escapeHTML(item.title || "Agenda Akademik")}</strong>

                ${item.location ? `
                  <div style="margin-top:7px;color:#64748b;font-size:12px;">
                    <i data-lucide="map-pin" style="
                      width:14px;height:14px;vertical-align:middle;
                    "></i>
                    ${this.escapeHTML(item.location)}
                  </div>
                ` : ""}

                ${item.description ? `
                  <p style="
                    margin:8px 0 0;
                    color:#64748b;
                    font-size:12px;
                    line-height:1.6;
                    white-space:pre-wrap;
                  ">${this.escapeHTML(item.description)}</p>
                ` : ""}
              </div>
            `;
          }).join("")}
        </div>
      `
      : `
        <div style="
          margin-top:17px;
          padding:13px;
          border:1px dashed #cbd5e1;
          border-radius:13px;
          color:#94a3b8;
          font-size:12px;
          text-align:center;
        ">Belum ada agenda akademik mendatang.</div>
      `;

    box.innerHTML = announcementHTML + agendaHTML;

    if (window.lucide) window.lucide.createIcons();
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

        ${item.description
          ? `<p>${this.escapeHTML(item.description)}</p>`
          : ""}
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
  // DASHBOARD GURU
  // ===================================

  async loadGuruDashboard() {
    const db = window.db;
    const user = this.getUser();

    if (!db || this.guruData.loading) return;

    this.guruData.loading = true;

    const today = this.getTodayDate();

    try {
      // KELOMPOK AKTIF
      try {
        const { count, error } = await db
          .from("learning_groups")
          .select("id", { count: "exact", head: true })
          .eq("is_active", true);

        if (error) throw error;

        this.guruData.groups = count ?? 0;

      } catch (error) {
        console.error("Gagal mengambil kelompok Guru:", error);
      }

      // ABSENSI HARI INI
      try {
        const { data, error } = await db
          .from("attendance_records")
          .select("student_id,status")
          .eq("attendance_date", today)
          .eq("status", "hadir");

        if (error) throw error;

        this.guruData.attendance = this.getUniqueStudentCount(data || []);

      } catch (error) {
        console.error("Gagal mengambil absensi Guru:", error);
      }

      // SANTRI AKTIF
      try {
        const { count, error } = await db
          .from("students")
          .select("id", { count: "exact", head: true })
          .eq("status", "aktif");

        if (error) throw error;

        this.guruData.students = count ?? 0;

      } catch (error) {
        console.error("Gagal mengambil santri Guru:", error);
      }

      this.guruData.accountStatus =
        user.account_status === "active" ? "Aktif" : "—";

      this.updateGuruDashboardUI();

    } finally {
      this.guruData.loading = false;
    }
  },

  updateGuruDashboardUI() {
    const setText = (id, value) => {
      const element = document.getElementById(id);
      if (element) element.textContent = value;
    };

    setText("stat-guru-group", this.guruData.groups);
    setText("stat-guru-att", this.guruData.attendance);
    setText("stat-guru-avg", this.guruData.students);
    setText("stat-guru-rank", this.guruData.accountStatus);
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
    this.waliData.errors = [];

    try {
      // ANAK YANG TERHUBUNG DENGAN WALI
      const { data: links, error: linkError } = await db
        .from("student_guardians")
        .select("student_id")
        .eq("guardian_profile_id", userId);

      if (linkError) throw linkError;

      const studentIds = [
        ...new Set(
          (links || [])
            .map(row => row.student_id)
            .filter(Boolean)
        )
      ];

      this.waliData.studentIds = studentIds;

      if (!studentIds.length) {
        this.waliData.students = [];
        this.waliData.attendance = [];
        this.waliData.activities = [];

        this.updateWaliDashboardUI();
        return;
      }

      // DATA SANTRI
      const { data: students, error: studentError } = await db
        .from("students")
        .select("id,full_name,status")
        .in("id", studentIds);

      if (studentError) throw studentError;

      this.waliData.students = students || [];

      // ABSENSI HARI INI
      try {
        const { data, error } = await db
          .from("attendance_records")
          .select("student_id,status,attendance_date")
          .in("student_id", studentIds)
          .eq("attendance_date", this.getTodayDate());

        if (error) throw error;

        this.waliData.attendance = data || [];

      } catch (error) {
        console.error("Gagal mengambil absensi Wali:", error);

        this.waliData.attendance = [];
        this.waliData.errors.push("Absensi belum dapat dimuat.");
      }

      // NAMA SANTRI
      const studentNames = {};

      this.waliData.students.forEach(student => {
        studentNames[student.id] = student.full_name;
      });

      const activities = [];

      // PENGAMBILAN RIWAYAT SECARA TERPISAH
      const loadActivity = async (table, title, noteColumn) => {
        try {
          const columns = noteColumn
            ? `student_id,session_date,created_at,${noteColumn}`
            : "student_id,session_date,created_at";

          const { data, error } = await db
            .from(table)
            .select(columns)
            .in("student_id", studentIds)
            .order("session_date", { ascending: false })
            .limit(10);

          if (error) throw error;

          (data || []).forEach(row => {
            activities.push({
              student_id: row.student_id,
              date: row.session_date || row.created_at || "",
              title,
              sub: studentNames[row.student_id] || "Anak",
              note: noteColumn ? row[noteColumn] || "" : "",
              type: title
            });
          });

        } catch (error) {
          console.error(`Gagal mengambil ${title}:`, error);

          this.waliData.errors.push(
            `${title} belum dapat dimuat.`
          );
        }
      };

      // RIWAYAT MEMBACA
      await loadActivity(
        "reading_activity_sessions",
        "Penilaian Membaca",
        "general_notes"
      );

      // RIWAYAT IQRO / TILAWATI
      await loadActivity(
        "reading_progress_sessions",
        "Penilaian Mengaji",
        "general_notes"
      );

      // RIWAYAT AL-QUR'AN
      await loadActivity(
        "quran_reading_sessions",
        "Penilaian Al-Qur'an",
        "reading_notes"
      );

      this.waliData.activities = activities
        .sort((a, b) =>
          String(b.date).localeCompare(String(a.date))
        )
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
      const element = document.getElementById(id);
      if (element) element.textContent = value;
    };

    const activeStudents = students.filter(student =>
      String(student.status || "").toLowerCase() === "aktif"
    );

    const studentsWithAttendance = new Set(
      attendance
        .map(row => row.student_id)
        .filter(Boolean)
    );

    setText("stat-wali-mapel", students.length);
    setText("stat-wali-aktif", activeStudents.length);
    setText("stat-wali-avg", studentsWithAttendance.size);
    setText("stat-wali-rank", activities.length);

    const timeline = document.getElementById("wali-timeline");

    if (timeline) {
      if (!activities.length) {
        const message = this.waliData.errors.length
          ? "Riwayat belajar belum dapat dimuat sepenuhnya."
          : "Belum ada riwayat belajar.";

        timeline.innerHTML = `
          <p class="ti-empty-state">
            ${this.escapeHTML(message)}
          </p>
        `;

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

              ${
                item.note
                  ? `<small>${this.escapeHTML(item.note)}</small>`
                  : ""
              }
            </div>

            <span class="ti-timeline-date">
              ${this.escapeHTML(this.formatActivityDate(item.date))}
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

    this.applyDashboardStyles();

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

    // EMPAT KARTU STATISTIK

    const stats = role === "admin" ? [
      ["users-round", "blue", "stat-card-0", "...", "Santri Aktif"],
      ["user-round-check", "green", "stat-card-1", "...", "Guru Aktif"],
      ["calendar-check", "orange", "stat-card-2", "...", "Sesi Belajar"],
      ["check-circle-2", "purple", "stat-card-3", "...", "Total Hadir"]

    ] : role === "guru" ? [
      ["users-round", "blue", "stat-guru-group", "—", "Kelompok Aktif"],
      ["calendar-check", "green", "stat-guru-att", "—", "Santri Hadir"],
      ["users", "orange", "stat-guru-avg", "—", "Santri Aktif"],
      ["shield-check", "purple", "stat-guru-rank", "—", "Status Akun"]

    ] : [
      ["users-round", "blue", "stat-wali-mapel", "—", "Anak Terhubung"],
      ["user-check", "green", "stat-wali-aktif", "—", "Santri Aktif"],
      ["calendar-check", "orange", "stat-wali-avg", "—", "Absensi Hari Ini"],
      ["book-open", "purple", "stat-wali-rank", "—", "Riwayat Belajar"]
    ];

    // AKSI CEPAT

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

    // TIDAK ADA DATA DUMMY

    const timelineItems = [];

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

        <section class="ti-stat-grid-v2" aria-label="Ringkasan Statistik">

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
            ? '<div id="stat-error" class="ti-stat-error" style="display:none"></div>'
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
                  page === "data"
                    ? "App.navigate('data')"
                    : page === "menu"
                      ? "App.navigate('menu')"
                      : (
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
            ${
              role === "wali"
                ? '<p class="ti-empty-state">Memuat riwayat belajar...</p>'
                : '<p class="ti-empty-state">Belum ada aktivitas terbaru.</p>'
            }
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

    if (window.lucide) window.lucide.createIcons();

    if (role === "admin") {
      this.loadStats();
    }

    if (role === "guru") {
      this.loadGuruDashboard();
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
