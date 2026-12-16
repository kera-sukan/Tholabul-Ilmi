/* =========================================
   THOLABUL ILMI V2
   MODUL ABSENSI
   SUPABASE CRUD
   ADMIN + GURU + ORANG TUA
========================================= */

window.Absensi = {

  schedules: [],
  groups: [],
  students: [],
  records: [],
  selectedSchedule: null,
  selectedGroupId: null,
  selectedDate: "",
  manualEnabled: false,
  manualMode: false,
  loading: false,
  saving: false,
  summaryPeriod: "30",
  summaryGroupId: "all",
  summaryRows: [],

  statuses: [
    { value: "hadir", label: "Hadir", color: "#dcfce7", text: "#15803d" },
    { value: "izin", label: "Izin", color: "#dbeafe", text: "#1d4ed8" },
    { value: "sakit", label: "Sakit", color: "#fef3c7", text: "#b45309" },
    { value: "alpa", label: "Alpa", color: "#fee2e2", text: "#b91c1c" }
  ],

  today() {
    const d = new Date();
    const offset = d.getTimezoneOffset();
    return new Date(d.getTime() - offset * 60000)
      .toISOString().slice(0, 10);
  },

  escape(value) {
    return App.escapeHTML(value);
  },

  isAdmin() {
    return App.currentUser?.role === "admin";
  },

  isTeacher() {
    return ["teacher", "guru"].includes(App.currentUser?.role);
  },

  isParent() {
    return ["parent", "wali"].includes(App.currentUser?.role);
  },

  async render() {
    const container = document.getElementById("app-content");
    if (!container) return;

    this.selectedDate = this.selectedDate || this.today();
    this.selectedSchedule = null;
    this.selectedGroupId = null;
    this.manualMode = false;
    this.students = [];
    this.records = [];

    container.innerHTML = `
      <div class="ti-attendance">
        <div class="ti-attendance-heading">
          <div>
            <h2>Absensi</h2>
            <p>Catat dan pantau kehadiran santri.</p>
          </div>
          <div class="ti-attendance-heading-icon">
            <i data-lucide="calendar-check"></i>
          </div>
        </div>
        <div id="ti-attendance-content">
          <div class="ti-attendance-loading">
            <i data-lucide="loader-circle"></i>
            Memuat data absensi...
          </div>
        </div>
      </div>
    `;

    this.ensureStyles();
    App.refreshIcons();

    if (!window.db) {
      this.showError("Koneksi database tidak tersedia.");
      return;
    }

    if (this.isParent()) {
      await this.loadParentHistory();
      return;
    }

    if (!this.isAdmin() && !this.isTeacher()) {
      this.showError("Akun Anda tidak memiliki akses ke fitur Absensi.");
      return;
    }

    await this.loadSettings();
    await this.loadGroups();
    await this.loadSchedules();
    this.renderMain();
  },

  ensureStyles() {
    if (document.getElementById("ti-attendance-styles")) return;

    const style = document.createElement("style");
    style.id = "ti-attendance-styles";

    style.textContent = `
      .ti-attendance {
        max-width:760px;
        margin:0 auto;
        padding:8px 0 35px;
        color:#1c2b43;
      }

      .ti-attendance-heading {
        display:flex;
        align-items:center;
        justify-content:space-between;
        margin-bottom:22px;
      }

      .ti-attendance-heading h2 {
        margin:0;
        font-size:23px;
        font-weight:800;
        letter-spacing:-.5px;
      }

      .ti-attendance-heading p {
        margin:6px 0 0;
        color:#8995a8;
        font-size:12px;
      }

      .ti-attendance-heading-icon {
        width:45px;
        height:45px;
        display:grid;
        place-items:center;
        border-radius:15px;
        background:#edf3ff;
        color:#246bfd;
      }

      .ti-attendance-card {
        margin-bottom:14px;
        padding:17px;
        border:1px solid #e9edf4;
        border-radius:17px;
        background:#fff;
        box-shadow:0 5px 18px rgba(31,55,90,.035);
      }

      .ti-attendance-card h3 {
        margin:0 0 12px;
        font-size:14px;
        font-weight:800;
      }

      .ti-attendance-muted {
        color:#8995a8;
        font-size:11px;
        line-height:1.7;
      }

      .ti-attendance-label {
        display:block;
        margin:0 0 7px;
        color:#66758c;
        font-size:11px;
        font-weight:700;
      }

      .ti-attendance-input {
        width:100%;
        min-height:44px;
        box-sizing:border-box;
        padding:10px 12px;
        border:1px solid #dfe6ef;
        border-radius:11px;
        background:#fff;
        color:#263650;
        font-family:inherit;
        font-size:12px;
        outline:none;
      }

      .ti-attendance-input:focus {
        border-color:#246bfd;
        box-shadow:0 0 0 3px rgba(36,107,253,.08);
      }

      .ti-attendance-field {
        margin-bottom:14px;
      }

      .ti-attendance-schedule {
        display:flex;
        align-items:center;
        justify-content:space-between;
        gap:12px;
        width:100%;
        margin-top:9px;
        padding:13px;
        border:1px solid #e8edf5;
        border-radius:12px;
        background:#fff;
        color:#263650;
        text-align:left;
        font-family:inherit;
        cursor:pointer;
      }

      .ti-attendance-schedule.active {
        border-color:#246bfd;
        background:#f3f7ff;
      }

      .ti-attendance-schedule strong {
        display:block;
        font-size:12px;
      }

      .ti-attendance-schedule small {
        display:block;
        margin-top:5px;
        color:#8995a8;
        font-size:10px;
      }

      .ti-attendance-button {
        display:flex;
        align-items:center;
        justify-content:center;
        gap:8px;
        width:100%;
        min-height:45px;
        padding:11px 15px;
        border:0;
        border-radius:11px;
        background:#246bfd;
        color:#fff;
        font-family:inherit;
        font-size:12px;
        font-weight:800;
        cursor:pointer;
      }

      .ti-attendance-button:disabled {
        opacity:.55;
        cursor:not-allowed;
      }

      .ti-attendance-button.secondary {
        margin-top:10px;
        border:1px solid #e3e9f2;
        background:#f7f9fc;
        color:#53627a;
      }

      .ti-attendance-student {
        padding:13px 0;
        border-bottom:1px solid #edf0f4;
      }

      .ti-attendance-student:last-child {
        border-bottom:0;
      }

      .ti-attendance-student-top {
        display:flex;
        align-items:center;
        gap:10px;
        margin-bottom:11px;
      }

      .ti-attendance-avatar {
        width:35px;
        height:35px;
        flex-shrink:0;
        display:grid;
        place-items:center;
        border-radius:11px;
        background:#edf3ff;
        color:#246bfd;
        font-size:12px;
        font-weight:800;
      }

      .ti-attendance-student-info {
        min-width:0;
        flex:1;
      }

      .ti-attendance-student-info strong {
        display:block;
        font-size:12px;
        overflow-wrap:anywhere;
      }

      .ti-attendance-student-info small {
        display:block;
        margin-top:4px;
        color:#94a0b0;
        font-size:10px;
      }

      .ti-attendance-statuses {
        display:grid;
        grid-template-columns:repeat(4,minmax(0,1fr));
        gap:6px;
      }

      .ti-attendance-status {
        min-height:34px;
        padding:7px 3px;
        border:1px solid #e5eaf1;
        border-radius:8px;
        background:#fff;
        color:#758297;
        font-family:inherit;
        font-size:10px;
        font-weight:700;
        cursor:pointer;
      }

      .ti-attendance-status.selected {
        border-color:#246bfd;
        background:#edf3ff;
        color:#246bfd;
      }

      .ti-attendance-note {
        width:100%;
        box-sizing:border-box;
        margin-top:9px;
        padding:9px 10px;
        border:1px solid #e8edf3;
        border-radius:9px;
        font-family:inherit;
        font-size:11px;
        outline:none;
      }

      .ti-attendance-note:focus {
        border-color:#246bfd;
      }

      .ti-attendance-empty {
        padding:22px 12px;
        text-align:center;
        color:#929eb0;
        font-size:11px;
        line-height:1.8;
      }

      .ti-attendance-setting {
        display:flex;
        align-items:center;
        justify-content:space-between;
        gap:12px;
      }

      .ti-attendance-switch {
        width:44px;
        height:25px;
        flex-shrink:0;
        position:relative;
        border:0;
        border-radius:20px;
        background:#cbd3df;
        cursor:pointer;
      }

      .ti-attendance-switch::after {
        content:"";
        position:absolute;
        top:3px;
        left:3px;
        width:19px;
        height:19px;
        border-radius:50%;
        background:#fff;
        transition:transform .2s;
      }

      .ti-attendance-switch.on {
        background:#246bfd;
      }

      .ti-attendance-switch.on::after {
        transform:translateX(19px);
      }

      .ti-attendance-badge {
        display:inline-block;
        padding:5px 8px;
        border-radius:7px;
        background:#edf3ff;
        color:#246bfd;
        font-size:10px;
        font-weight:800;
      }

      .ti-attendance-history-row {
        display:flex;
        align-items:center;
        justify-content:space-between;
        gap:10px;
        padding:12px 0;
        border-bottom:1px solid #edf0f4;
      }

      .ti-attendance-history-row:last-child {
        border-bottom:0;
      }

      .ti-attendance-loading {
        display:flex;
        align-items:center;
        justify-content:center;
        gap:9px;
        padding:30px 10px;
        color:#8b97a9;
        font-size:12px;
      }

      .ti-attendance-tabs {
        display:grid;
        grid-template-columns:1fr 1fr;
        gap:7px;
        margin-bottom:14px;
      }
      .ti-attendance-tab {
        min-height:40px;
        padding:9px 10px;
        border:1px solid #e3e9f2;
        border-radius:10px;
        background:#fff;
        color:#66758c;
        font-family:inherit;
        font-size:11px;
        font-weight:800;
        cursor:pointer;
      }
      .ti-attendance-tab.active {
        border-color:#246bfd;
        background:#edf3ff;
        color:#246bfd;
      }
      .ti-summary-overview {
        margin-bottom:12px;
        padding:14px;
        border-radius:13px;
        background:#f3f7ff;
      }
      .ti-summary-overview strong {
        display:block;
        color:#1d4ed8;
        font-size:20px;
        font-weight:800;
      }
      .ti-summary-overview small {
        display:block;
        margin-top:4px;
        color:#66758c;
        font-size:10px;
      }
      .ti-summary-table-wrap {
        width:100%;
        overflow-x:auto;
      }
      .ti-summary-table {
        width:100%;
        min-width:420px;
        border-collapse:collapse;
        font-size:11px;
        text-align:center;
      }
      .ti-summary-table th {
        padding:10px 6px;
        background:#f6f8fb;
        color:#718096;
        font-size:10px;
        font-weight:800;
        white-space:nowrap;
      }
      .ti-summary-table td {
        padding:11px 6px;
        border-bottom:1px solid #edf0f4;
        color:#43516a;
        white-space:nowrap;
      }
      .ti-summary-table th:first-child,
      .ti-summary-table td:first-child {
        text-align:left;
        padding-left:9px;
      }
      .ti-summary-table td:first-child strong {
        color:#263650;
      }
      .ti-summary-percent {
        color:#1d4ed8 !important;
        font-weight:800;
      }

      @media(max-width:380px) {
        .ti-attendance-card {
          padding:14px;
        }
        .ti-attendance-statuses {
          gap:4px;
        }
        .ti-attendance-status {
          font-size:9px;
        }
      }
    `;

    document.head.appendChild(style);
  },

  content() {
    return document.getElementById("ti-attendance-content");
  },

  showError(message) {
    const el = this.content();
    if (!el) return;

    el.innerHTML = `
      <div class="ti-attendance-card">
        <div class="ti-attendance-empty">
          <i data-lucide="alert-circle"></i>
          <p>${this.escape(message)}</p>
        </div>
      </div>
    `;

    App.refreshIcons();
  },

  async loadSettings() {
    this.manualEnabled = false;

    const { data, error } = await window.db
      .from("app_settings")
      .select("setting_value")
      .eq("setting_key", "attendance_without_schedule")
      .maybeSingle();

    if (error) {
      console.error("Pengaturan absensi:", error);
      return;
    }

    this.manualEnabled = data?.setting_value?.enabled === true;
  },

  async loadGroups() {
    const { data, error } = await window.db
      .from("learning_groups")
      .select("id, group_name, is_active")
      .eq("is_active", true)
      .order("group_name");

    if (error) {
      console.error("Gagal memuat kelompok:", error);
      this.groups = [];
      return;
    }

    this.groups = data || [];
  },

  async loadSchedules() {
    const { data, error } = await window.db
      .from("learning_schedules")
      .select(`
        id,
        title,
        activity_type,
        schedule_type,
        participant_mode,
        group_id,
        teacher_id,
        day_of_week,
        session_date,
        start_date,
        end_date,
        start_time,
        end_time,
        is_active,
        notes,
        schedule_series_id,
        learning_groups(id, group_name, is_active)
      `)
      .eq("is_active", true)
      .order("start_time");

    if (error) {
      console.error("Gagal memuat jadwal:", error);
      this.schedules = [];
      return;
    }

    // Jadwal dari kelompok nonaktif tidak boleh dipakai untuk absensi.
    this.schedules = (data || []).filter(schedule =>
      schedule.group_id &&
      schedule.learning_groups?.is_active === true &&
      this.isScheduleOnDate(schedule, this.selectedDate)
    );
  },

  async checkGroupActive(groupId) {
    if (!groupId) {
      return { active: false, error: null };
    }

    const { data, error } = await window.db
      .from("learning_groups")
      .select("id, group_name, is_active")
      .eq("id", groupId)
      .maybeSingle();

    if (error) {
      console.error("Gagal memeriksa status kelompok:", error);
      return { active: false, error };
    }

    return {
      active: data?.is_active === true,
      error: null,
      group: data || null
    };
  },

  normalizeDay(value) {
    const map = {
      "0": "minggu",
      "1": "senin",
      "2": "selasa",
      "3": "rabu",
      "4": "kamis",
      "5": "jumat",
      "6": "sabtu",
      "sunday": "minggu",
      "monday": "senin",
      "tuesday": "selasa",
      "wednesday": "rabu",
      "thursday": "kamis",
      "friday": "jumat",
      "saturday": "sabtu"
    };

    const key = String(value ?? "").trim().toLowerCase();
    return map[key] || key;
  },

  isScheduleOnDate(schedule, dateValue) {
    const date = new Date(dateValue + "T12:00:00");
    if (Number.isNaN(date.getTime())) return false;

    if (schedule.schedule_type === "one_time") {
      return schedule.session_date === dateValue;
    }

    if (schedule.start_date && dateValue < schedule.start_date) return false;
    if (schedule.end_date && dateValue > schedule.end_date) return false;

    const dayNames = [
      "minggu", "senin", "selasa", "rabu",
      "kamis", "jumat", "sabtu"
    ];

    const currentDay = dayNames[date.getDay()];
    return this.normalizeDay(schedule.day_of_week) === currentDay;
  },

  async changeDate(value) {
    if (!value) return;

    this.selectedDate = value;
    this.selectedSchedule = null;
    this.selectedGroupId = null;
    this.manualMode = false;
    this.students = [];
    this.records = [];

    await this.loadSchedules();
    this.renderMain();
  },

  renderMain() {
    const el = this.content();
    if (!el) return;

    const scheduleCards = this.schedules.map(schedule => `
      <button type="button"
        class="ti-attendance-schedule"
        onclick="Absensi.openSchedule('${schedule.id}')">
        <div>
          <strong>${this.escape(schedule.title || "Jadwal Kegiatan")}</strong>
          <small>
            ${this.escape(schedule.learning_groups?.group_name || "Kelompok")}
            · ${this.escape(schedule.start_time || "--:--")}
            ${schedule.end_time ? "– " + this.escape(schedule.end_time) : ""}
          </small>
        </div>
        <i data-lucide="chevron-right" size="17"></i>
      </button>
    `).join("");

    const manualAllowed = this.isAdmin() || this.manualEnabled;

    el.innerHTML = `
      <div class="ti-attendance-tabs">
        <button type="button" class="ti-attendance-tab active"
          onclick="Absensi.renderMain()">Absensi</button>
        <button type="button" class="ti-attendance-tab"
          onclick="Absensi.openSummary()">Ringkasan Kehadiran</button>
      </div>

      ${this.isAdmin() ? this.renderAdminSetting() : ""}

      <div class="ti-attendance-card">
        <h3>Tanggal Absensi</h3>
        <div class="ti-attendance-field">
          <input class="ti-attendance-input" type="date"
            value="${this.escape(this.selectedDate)}"
            onchange="Absensi.changeDate(this.value)">
        </div>
        <p class="ti-attendance-muted">
          Pilih tanggal untuk melihat jadwal kegiatan yang berlangsung.
        </p>
      </div>

      <div class="ti-attendance-card">
        <h3>Jadwal Kegiatan</h3>
        ${
          scheduleCards ||
          `<div class="ti-attendance-empty">
            Belum ada jadwal aktif pada tanggal ini.
          </div>`
        }
        ${
          manualAllowed
            ? `<button type="button" class="ti-attendance-button secondary"
                onclick="Absensi.openManual()">
                <i data-lucide="plus-circle" size="16"></i>
                Buat Absensi Tanpa Jadwal
              </button>`
            : ""
        }
        ${
          !this.isAdmin() && !this.manualEnabled
            ? `<p class="ti-attendance-muted" style="margin-top:12px;">
                Absensi tanpa jadwal belum diizinkan oleh Admin.
              </p>`
            : ""
        }
      </div>

      <div id="ti-attendance-editor"></div>
    `;

    App.refreshIcons();
  },

  async openSummary() {
    this.summaryGroupId = this.summaryGroupId || "all";
    await this.renderSummary();
  },

  async renderSummary() {
    const el = this.content();
    if (!el) return;

    el.innerHTML = `
      <div class="ti-attendance-tabs">
        <button type="button" class="ti-attendance-tab"
          onclick="Absensi.backFromSummary()">
          ${this.isParent() ? "Riwayat Anak" : "Absensi"}
        </button>
        <button type="button" class="ti-attendance-tab active">
          Ringkasan Kehadiran
        </button>
      </div>
      <div class="ti-attendance-card">
        <h3>Ringkasan Kehadiran</h3>
        <div class="ti-attendance-loading">
          <i data-lucide="loader-circle"></i>
          Menghitung kehadiran...
        </div>
      </div>
    `;
    App.refreshIcons();

    const { data, error } = await this.loadSummaryRecords();
    if (error) {
      console.error("Ringkasan kehadiran:", error);
      el.innerHTML = `
        <div class="ti-attendance-card">
          <p class="ti-attendance-muted">
            Ringkasan belum dapat dimuat: ${this.escape(error.message || "Terjadi kesalahan.")}
          </p>
          <button type="button" class="ti-attendance-button secondary"
            onclick="Absensi.renderSummary()">Coba Lagi</button>
        </div>
      `;
      return;
    }

    this.summaryRows = data || [];
    const groupMap = new Map();
    this.summaryRows.forEach(row => {
      if (row.group_id && row.learning_groups?.group_name) {
        groupMap.set(row.group_id, row.learning_groups.group_name);
      }
    });

    const groupOptions = Array.from(groupMap.entries())
      .sort((a, b) => String(a[1]).localeCompare(String(b[1])))
      .map(([id, name]) => `
        <option value="${this.escape(id)}"
          ${this.summaryGroupId === id ? "selected" : ""}>
          ${this.escape(name)}
        </option>
      `).join("");

    const periodLabel = this.summaryPeriod === "all"
      ? "Semua waktu"
      : `${this.summaryPeriod} hari terakhir`;

    const filtered = this.summaryRows.filter(row =>
      this.summaryGroupId === "all" || row.group_id === this.summaryGroupId
    );

    const students = new Map();
    filtered.forEach(row => {
      const student = row.students;
      if (!student?.id) return;

      if (!students.has(student.id)) {
        students.set(student.id, {
          id: student.id,
          name: student.full_name || "Santri",
          hadir: 0, izin: 0, sakit: 0, alpa: 0
        });
      }
