/* =========================================================
   THOLABUL ILMI V2
   MODUL LAPORAN SANTRI
   ---------------------------------------------------------
   Halaman 1 : Laporan Kehadiran
   Halaman 2 : Laporan Nilai & Evaluasi

   Fitur:
   - Filter tanggal
   - Filter kelompok
   - Filter santri
   - Download PDF gabungan
   - Download PDF terpisah untuk semua santri
   - Nama file PDF menyesuaikan filter

   Akses: Admin, Guru, Wali (mengikuti RLS Supabase)
========================================================= */

window.Laporan = {

  // =======================================================
  // DATA
  // =======================================================

  students: [],
  attendance: [],
  readingSessions: [],
  quranSessions: [],
  schedules: [],
  holidays: [],
  groups: [],
  groupHistory: [],
  materials: [],
  levels: [],
  streams: [],
  scales: [],

  filters: {
    startDate: "",
    endDate: "",
    groupId: "all",
    studentId: "all"
  },

  loading: false,
  exporting: false,

  // =======================================================
  // UTILITAS
  // =======================================================

  escape(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  },

  today() {
    const date = new Date();
    const local = new Date(
      date.getTime() - date.getTimezoneOffset() * 60000
    );

    return local.toISOString().slice(0, 10);
  },

  firstDayOfMonth() {
    const date = new Date();

    return [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      "01"
    ].join("-");
  },

  formatDate(value) {
    if (!value) return "-";

    const date = new Date(value + "T00:00:00");

    if (Number.isNaN(date.getTime())) return "-";

    return date.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  },

  formatPeriod() {
    if (
      this.filters.startDate.slice(0, 7) ===
      this.filters.endDate.slice(0, 7)
    ) {
      return new Date(
        this.filters.startDate + "T00:00:00"
      ).toLocaleDateString("id-ID", {
        month: "long",
        year: "numeric"
      });
    }

    return (
      this.formatDate(this.filters.startDate) +
      " – " +
      this.formatDate(this.filters.endDate)
    );
  },

  role() {
    return window.App?.currentUser?.role || "";
  },

  canAccess() {
    return ["admin", "guru", "wali"].includes(this.role());
  },

  notify(message) {
    if (window.App?.showNotice) {
      window.App.showNotice(message);
    } else {
      alert(message);
    }
  },

  inRange(date) {
    return Boolean(
      date &&
      date >= this.filters.startDate &&
      date <= this.filters.endDate
    );
  },

  getStudent(id) {
    return this.students.find(s => s.id === id) || null;
  },

  getStudentName(id) {
    return this.getStudent(id)?.full_name || "-";
  },

  getStudentNumber(id) {
    return this.getStudent(id)?.student_number || "-";
  },

  getGroup(id) {
    return this.groups.find(g => g.id === id) || null;
  },

  getGroupName(id) {
    return this.getGroup(id)?.group_name || "-";
  },

  getMaterial(id) {
    return this.materials.find(
      m => Number(m.id) === Number(id)
    ) || null;
  },

  getMaterialName(id) {
    return this.getMaterial(id)?.name || "Materi Mengaji";
  },

  getLevel(id) {
    return this.levels.find(
      l => Number(l.id) === Number(id)
    ) || null;
  },

  getLevelName(id) {
    return this.getLevel(id)?.level_name || "";
  },

  getPoints(stars) {
    const value = Number(stars) || 0;

    const scale = this.scales.find(
      item => Number(item.stars) === value
    );

    return Number(scale?.points ?? value * 25);
  },

  renderStars(value) {
    const count = Math.max(
      0,
      Math.min(4, Number(value) || 0)
    );

    return `
      <span class="tl-report-stars"
        aria-label="${count} dari 4 bintang">
        ${"★".repeat(count)}${"☆".repeat(4 - count)}
      </span>
    `;
  },

  // =======================================================
  // MEMUAT HALAMAN
  // =======================================================

  async render() {
    const container = document.getElementById("app-content");

    if (!container) return;

    if (!this.canAccess()) {
      container.innerHTML = `
        <div class="tl-report-message">
          Akun ini tidak memiliki akses ke laporan.
        </div>
      `;
      return;
    }

    if (!window.db) {
      container.innerHTML = `
        <div class="tl-report-message">
          Koneksi database belum tersedia.
        </div>
      `;
      return;
    }

    if (this.loading) return;

    this.filters.startDate ||= this.firstDayOfMonth();
    this.filters.endDate ||= this.today();

    this.loading = true;

    container.innerHTML = `
      <div class="tl-report-loading">
        <span class="tl-report-spinner"></span>
        <p>Memuat data laporan...</p>
      </div>
    `;

   
    try {
      await this.loadData();
      this.renderContent();

    } catch (error) {
      console.error("Laporan:", error);

      container.innerHTML = `
        <div class="tl-report-error">
          <strong>Gagal memuat laporan</strong>
          <p>${this.escape(error.message)}</p>
          <button onclick="Laporan.render()">
            Coba Lagi
          </button>
        </div>
      `;

    } finally {
      this.loading = false;
    }
  },

  // =======================================================
// MEMUAT DATA SUPABASE
// =======================================================

async loadData() {
  const db = window.db;
  const role = this.role();

  let studentIds = null;
  let groupIds = null;

  // =========================================
  // KHUSUS WALI: AMBIL DAFTAR ANAK TERHUBUNG
  // =========================================

  if (role === "wali") {
    const { data: authData, error: authError } =
      await db.auth.getUser();

    if (authError) throw authError;

    const userId = authData?.user?.id;

    if (!userId) {
      throw new Error("Identitas akun Wali tidak ditemukan.");
    }

    const { data: guardianRows, error: guardianError } =
      await db
        .from("student_guardians")
        .select("student_id")
        .eq("guardian_profile_id", userId);

    if (guardianError) throw guardianError;

    studentIds = [
      ...new Set(
        (guardianRows || [])
          .map(row => row.student_id)
          .filter(Boolean)
      )
    ];

    // Jika Wali belum memiliki anak terhubung
    if (studentIds.length === 0) {
      this.students = [];
      this.attendance = [];
      this.readingSessions = [];
      this.quranSessions = [];
      this.schedules = [];
      this.holidays = [];
      this.groups = [];
      this.groupHistory = [];
      this.materials = [];
      this.levels = [];
      this.streams = [];
      this.scales = [];

      return;
    }

    // =========================================
    // AMBIL RIWAYAT KELOMPOK ANAK WALI
    // =========================================

    const { data: historyRows, error: historyError } =
      await db
        .from("student_group_history")
        .select("*")
        .in("student_id", studentIds);

    if (historyError) throw historyError;

    this.groupHistory = historyRows || [];

    groupIds = [
      ...new Set(
        this.groupHistory
          .map(row => row.group_id)
          .filter(Boolean)
      )
    ];
  }

  // =========================================
  // QUERY DATA
  // =========================================

  const studentQuery = () => {
    let query = db
      .from("students")
      .select("*");

    if (role === "wali") {
      query = query.in("id", studentIds);
    }

    return query.order("full_name");
  };

  const attendanceQuery = () => {
    let query = db
      .from("attendance_records")
      .select("*")
      .gte("attendance_date", this.filters.startDate)
      .lte("attendance_date", this.filters.endDate);

    if (role === "wali") {
      query = query.in("student_id", studentIds);
    }

    return query.order("attendance_date");
  };

  const readingQuery = () => {
    let query = db
      .from("reading_progress_sessions")
      .select("*")
      .gte("session_date", this.filters.startDate)
      .lte("session_date", this.filters.endDate);

    if (role === "wali") {
      query = query.in("student_id", studentIds);
    }

    return query.order("session_date");
  };

  const quranQuery = () => {
    let query = db
      .from("quran_reading_sessions")
      .select("*")
      .gte("session_date", this.filters.startDate)
      .lte("session_date", this.filters.endDate);

    if (role === "wali") {
      query = query.in("student_id", studentIds);
    }

    return query.order("session_date");
  };

  const groupQuery = () => {
    let query = db
      .from("learning_groups")
      .select("*");

    if (role === "wali") {
      if (!groupIds.length) {
        return Promise.resolve({
          data: [],
          error: null
        });
      }

      query = query.in("id", groupIds);
    }

    return query;
  };

  const scheduleQuery = () => {
    let query = db
      .from("learning_schedules")
      .select("*");

    if (role === "wali") {
      if (!groupIds.length) {
        return Promise.resolve({
          data: [],
          error: null
        });
      }

      query = query.in("group_id", groupIds);
    }

    return query;
  };

  const historyQuery = () => {
    if (role === "wali") {
      return Promise.resolve({
        data: this.groupHistory,
        error: null
      });
    }

    return db
      .from("student_group_history")
      .select("*");
  };

  // =========================================
  // JALANKAN SEMUA QUERY
  // =========================================

  const [
    studentResult,
    attendanceResult,
    readingResult,
    quranResult,
    scheduleResult,
    holidayResult,
    groupResult,
    historyResult,
    materialResult,
    levelResult,
    streamResult,
    scaleResult
  ] = await Promise.all([
    studentQuery(),

    attendanceQuery(),

    readingQuery(),

    quranQuery(),

    scheduleQuery(),

    db
      .from("schedule_holidays")
      .select("*")
      .gte("holiday_date", this.filters.startDate)
      .lte("holiday_date", this.filters.endDate),

    groupQuery(),

    historyQuery(),

    db
      .from("curriculum_materials")
      .select("*"),

    db
      .from("curriculum_levels")
      .select("*"),

    db
      .from("curriculum_streams")
      .select("*"),

    db
      .from("assessment_scales")
      .select("*")
  ]);

  // =========================================
  // PERIKSA ERROR
  // =========================================

  const results = [
    studentResult,
    attendanceResult,
    readingResult,
    quranResult,
    scheduleResult,
    holidayResult,
    groupResult,
    historyResult,
    materialResult,
    levelResult,
    streamResult,
    scaleResult
  ];

  for (const result of results) {
    if (result.error) {
      throw result.error;
    }
  }

  // =========================================
  // SIMPAN DATA KE STATE LAPORAN
  // =========================================

  this.students = studentResult.data || [];
  this.attendance = attendanceResult.data || [];
  this.readingSessions = readingResult.data || [];
  this.quranSessions = quranResult.data || [];
  this.schedules = scheduleResult.data || [];
  this.holidays = holidayResult.data || [];
  this.groups = groupResult.data || [];
  this.groupHistory = historyResult.data || [];
  this.materials = materialResult.data || [];
  this.levels = levelResult.data || [];
  this.streams = streamResult.data || [];
  this.scales = scaleResult.data || [];
},
   
  // =======================================================
  // FILTER
  // =======================================================

  async changeFilter(name, value) {
    if (!["startDate", "endDate", "groupId", "studentId"].includes(name)) {
      return;
    }

    const previous = { ...this.filters };

    this.filters[name] = value;

    if (name === "groupId") {
      this.filters.studentId = "all";
    }

    if (
      this.filters.startDate &&
      this.filters.endDate &&
      this.filters.startDate > this.filters.endDate
    ) {
      this.filters = previous;
      this.notify("Tanggal awal tidak boleh melewati tanggal akhir.");
      this.renderContent();
      return;
    }

    await this.render();
  },

  studentMatchesGroup(studentId) {
    if (this.filters.groupId === "all") return true;

    return this.groupHistory.some(history => {
      if (
        history.student_id !== studentId ||
        history.group_id !== this.filters.groupId
      ) return false;

      const joined = history.started_at
        ? String(history.started_at).slice(0, 10)
        : "0000-01-01";

      const ended = history.ended_at
        ? String(history.ended_at).slice(0, 10)
        : "9999-12-31";

      return joined <= this.filters.endDate && ended >= this.filters.startDate;
    });
  },

  studentsForSelectedGroup() {
    if (this.filters.groupId === "all") return this.students;

    return this.students.filter(student =>
      this.studentMatchesGroup(student.id)
    );
  },

  selectedStudents() {
    let students = this.studentsForSelectedGroup();

    if (this.filters.studentId !== "all") {
      students = students.filter(
        student => student.id === this.filters.studentId
      );
    }

    return students;
  },

  // =======================================================
  // IDENTIFIKASI PROGRAM
  // =======================================================

  getStreamName(groupId) {
    const group = this.getGroup(groupId);

    if (!group) return "";

    const stream = this.streams.find(
      s => Number(s.id) === Number(group.stream_id)
    );

    return String(stream?.name || "").toLowerCase();
  },

  getActivityType(record) {
    const schedule = this.schedules.find(
      s => s.id === record.schedule_id
    );

    if (schedule?.activity_type === "mengaji") {
      return "mengaji";
    }

    if (schedule?.activity_type === "les") {
      return "membaca";
    }

    const streamName = this.getStreamName(record.group_id);

    if (streamName.includes("mengaji")) {
      return "mengaji";
    }

    if (
      streamName.includes("membaca") ||
      streamName.includes("les")
    ) {
      return "membaca";
    }

    return "lainnya";
  },

  // =======================================================
  // REKAP ABSENSI
  // =======================================================

  getStudentAttendance(studentId) {
    return this.attendance.filter(a =>
      a.student_id === studentId &&
      (this.filters.groupId === "all" || a.group_id === this.filters.groupId)
    );
  },

  getAttendanceSummary(studentId, type) {
    const rows = this.getStudentAttendance(studentId)
      .filter(a => this.getActivityType(a) === type);

    return {
      hadir: rows.filter(a => String(a.status).toLowerCase() === "hadir").length,
      izin: rows.filter(a => String(a.status).toLowerCase() === "izin").length,
      sakit: rows.filter(a => String(a.status).toLowerCase() === "sakit").length,
      alpa: rows.filter(a => String(a.status).toLowerCase() === "alpa").length,
      libur: rows.filter(a => String(a.status).toLowerCase() === "libur").length,
      total: rows.length
    };
  },

  // =======================================================
  // TANGGAL JADWAL EFEKTIF
  // =======================================================

  getScheduledDates(schedule) {
    const dates = [];

    if (schedule.schedule_type === "one_time") {
      if (
        schedule.session_date &&
        this.inRange(schedule.session_date)
      ) {
        dates.push(schedule.session_date);
      }

      return dates;
    }

    if (schedule.schedule_type !== "recurring") {
      return dates;
    }

    const from = [
      schedule.start_date || this.filters.startDate,
      this.filters.startDate
    ].sort().pop();

    const to = [
      schedule.end_date || this.filters.endDate,
      this.filters.endDate
    ].sort()[0];

    if (
      schedule.day_of_week === null ||
      schedule.day_of_week === undefined
    ) {
      return dates;
    }

    if (from > to) return dates;

    const cursor = new Date(from + "T00:00:00");
    const last = new Date(to + "T00:00:00");

    while (cursor <= last) {
      if (cursor.getDay() === Number(schedule.day_of_week)) {
        dates.push(
          cursor.getFullYear() + "-" +
          String(cursor.getMonth() + 1).padStart(2, "0") + "-" +
          String(cursor.getDate()).padStart(2, "0")
        );
      }

      cursor.setDate(cursor.getDate() + 1);
    }

    return dates;
  },

  studentWasInGroup(studentId, groupId, date) {
    return this.groupHistory.some(history => {
      if (
        history.student_id !== studentId ||
        history.group_id !== groupId
      ) {
        return false;
      }

      const joined = history.started_at
        ? history.started_at.slice(0, 10)
        : "0000-01-01";

      const ended = history.ended_at
        ? history.ended_at.slice(0, 10)
        : "9999-12-31";

      return date >= joined && date <= ended;
    });
  },

  isScheduleHoliday(scheduleId, date) {
    return this.holidays.some(holiday =>
      holiday.schedule_id === scheduleId &&
      holiday.holiday_date === date
    );
  },

  getEffectiveDates(studentId, type) {
    const dates = new Set();

    this.schedules.forEach(schedule => {
      const activity = schedule.activity_type;

      const matches =
        type === "mengaji"
          ? activity === "mengaji"
          : activity === "les";

      if (!matches) return;

      if (
        this.filters.groupId !== "all" &&
        schedule.group_id !== this.filters.groupId
      ) return;

      this.getScheduledDates(schedule).forEach(date => {
        if (
          !this.studentWasInGroup(
            studentId,
            schedule.group_id,
            date
          )
        ) {
          return;
        }

        if (this.isScheduleHoliday(schedule.id, date)) {
          return;
        }

        dates.add(date);
      });
    });

    return [...dates].sort();
  },

  getWeeklyAverage(studentId, type) {
    const effectiveDates = this.getEffectiveDates(
      studentId,
      type
    );

    if (!effectiveDates.length) return null;

    const presentDates = new Set(
      this.getStudentAttendance(studentId)
        .filter(a =>
          this.getActivityType(a) === type &&
          String(a.status).toLowerCase() === "hadir" &&
          effectiveDates.includes(a.attendance_date)
        )
        .map(a => a.attendance_date)
    );

    const normalDays = type === "mengaji" ? 6 : 4;

    return Math.min(
      normalDays,
      (presentDates.size / effectiveDates.length) * normalDays
    );
  },

  // =======================================================
  // RIWAYAT PENILAIAN
  // =======================================================

  getStudentReading(studentId) {
    return this.readingSessions.filter(
      s => s.student_id === studentId
    );
  },

  getStudentQuran(studentId) {
    return this.quranSessions.filter(
      s => s.student_id === studentId
    );
  },

  getAllAssessmentRows() {
    const rows = [];

    this.readingSessions.forEach(session => {
      rows.push({
        student_id: session.student_id,
        date: session.session_date,
        material: this.getMaterialName(session.material_id),
        level: this.getLevelName(session.level_id),
        position: "Halaman " + (session.page_number ?? "-"),

        readingStars: session.fluency_stars ?? session.stars ?? null,
        tajwidStars: session.tajwid_stars ?? null,
        makhrajStars: session.makhraj_stars ?? null,

        note: session.general_notes || "-"
      });
    });

    this.quranSessions.forEach(session => {
      const quranNotes = [
        session.reading_notes ? `Bacaan: ${session.reading_notes}` : "",
        session.tajwid_notes ? `Tajwid: ${session.tajwid_notes}` : "",
        session.makhraj_notes ? `Makhraj: ${session.makhraj_notes}` : ""
      ].filter(Boolean).join("\n");

      rows.push({
        student_id: session.student_id,
        date: session.session_date,
        material: "Al-Qur'an",
        level: "",
        position:
          "Surah " + session.surah_number +
          " (Ayat " + session.start_ayah +
          "–" + session.end_ayah + ")",

        readingStars: session.reading_stars ?? null,
        tajwidStars: session.tajwid_stars ?? null,
        makhrajStars: session.makhraj_stars ?? null,

        note: quranNotes || "-"
      });
    });

    return rows.sort((a, b) =>
      String(a.date).localeCompare(String(b.date))
    );
  },

  getStudentAssessment(studentId) {
    return this.getAllAssessmentRows().filter(row => {
      if (row.student_id !== studentId) return false;
      if (this.filters.groupId === "all") return true;

      return this.studentWasInGroup(
        studentId,
        this.filters.groupId,
        row.date
      );
    });
  },

  getLatestAssessment(studentId) {
    const rows = this.getStudentAssessment(studentId);

    return rows.length ? rows[rows.length - 1] : null;
  },

  getStudentScore(studentId) {
    const rows = this.getStudentAssessment(studentId);

    const scoredRows = rows.filter(row =>
      [row.readingStars, row.tajwidStars, row.makhrajStars].every(value =>
        value !== null && value !== undefined &&
        Number.isFinite(Number(value)) &&
        Number(value) >= 1 && Number(value) <= 4
      )
    );

    const sessionAverages = scoredRows.map(row =>
      (
        Number(row.readingStars) +
        Number(row.tajwidStars) +
        Number(row.makhrajStars)
      ) / 3
    );

    const totalPoints = sessionAverages.reduce(
      (sum, average) => sum + (average * 25),
      0
    );

    const averageStars = sessionAverages.length
      ? sessionAverages.reduce((sum, value) => sum + value, 0) /
        sessionAverages.length
      : 0;

    return {
      count: scoredRows.length,
      totalPoints: Math.round(totalPoints * 100) / 100,
      averageStars,
      averageScore: averageStars
        ? Math.round((averageStars / 4) * 100)
        : 0
    };
  },

  getRanking(students) {
    return students
      .map(student => ({
        student,
        ...this.getStudentScore(student.id)
      }))
      .filter(item => item.count > 0)
      .sort((a, b) =>
        b.totalPoints - a.totalPoints ||
        b.averageScore - a.averageScore
      );
  },
  // =======================================================
  // RENDER HALAMAN
  // =======================================================

  renderContent() {
    const container = document.getElementById("app-content");

    if (!container) return;

    const students = this.selectedStudents();
    const studentIds = students.map(s => s.id);

    const assessmentRows = this.getAllAssessmentRows()
      .filter(row => {
        if (!studentIds.includes(row.student_id)) return false;

        if (this.filters.groupId === "all") return true;

        return this.studentWasInGroup(
          row.student_id,
          this.filters.groupId,
          row.date
        );
      });

    const ranking = this.getRanking(students);

    container.innerHTML = `
      <div class="tl-report-page">

        <div class="tl-report-toolbar">
          <div>
            <h2>Laporan</h2>
            <p>Rekap kehadiran dan perkembangan santri.</p>
          </div>

          <div class="tl-report-toolbar-actions">

            <button type="button"
              class="tl-report-print-button"
              onclick="Laporan.printPDF()">
              <i data-lucide="download"></i>
              Download PDF
            </button>

            <button type="button"
              class="tl-report-print-button tl-report-download-all-button"
              onclick="Laporan.downloadAllPDF()">
              <i data-lucide="files"></i>
              Download Semua PDF
            </button>

          </div>
        </div>

        <section class="tl-report-filter">

          <div class="tl-report-filter-field">
            <label for="tl-report-start">Tanggal Awal</label>
            <input
              id="tl-report-start"
              type="date"
              value="${this.escape(this.filters.startDate)}"
              onchange="Laporan.changeFilter('startDate', this.value)">
          </div>

          <div class="tl-report-filter-field">
            <label for="tl-report-end">Tanggal Akhir</label>
            <input
              id="tl-report-end"
              type="date"
              value="${this.escape(this.filters.endDate)}"
              onchange="Laporan.changeFilter('endDate', this.value)">
          </div>

          <div class="tl-report-filter-field">
            <label for="tl-report-group">Kelompok</label>
            <select
              id="tl-report-group"
              onchange="Laporan.changeFilter('groupId', this.value)">
              <option value="all"
                ${this.filters.groupId === "all" ? "selected" : ""}>
                Semua Kelompok
              </option>
              ${this.groups
                .slice()
                .sort((a, b) => String(a.group_name || "").localeCompare(String(b.group_name || ""), "id"))
                .map(group => `
                  <option
                    value="${this.escape(group.id)}"
                    ${this.filters.groupId === group.id ? "selected" : ""}>
                    ${this.escape(group.group_name)}
                  </option>
                `).join("")}
            </select>
          </div>

          <div class="tl-report-filter-field">
            <label for="tl-report-student">Santri</label>
            <select
              id="tl-report-student"
              onchange="Laporan.changeFilter('studentId', this.value)">

              <option value="all"
                ${this.filters.studentId === "all" ? "selected" : ""}>
                Semua Santri
              </option>

              ${this.studentsForSelectedGroup().map(student => `
                <option
                  value="${this.escape(student.id)}"
                  ${this.filters.studentId === student.id ? "selected" : ""}>
                  ${this.escape(student.full_name)}
                </option>
              `).join("")}

            </select>
          </div>

        </section>

        <div id="tl-report-print-area">

          <section class="tl-report-sheet">
            ${this.renderHeader(1, "LAPORAN KEHADIRAN")}
            ${this.renderAttendancePage(students)}
          </section>

          <section class="tl-report-sheet">
            ${this.renderHeader(2, "LAPORAN NILAI & EVALUASI")}
            ${this.renderAssessmentPage(
              students,
              assessmentRows,
              ranking
            )}
          </section>

        </div>
      </div>
    `;

    this.ensureStyles();

    if (window.lucide?.createIcons) {
      window.lucide.createIcons();
    }
  },

  // =======================================================
  // HEADER PDF
  // =======================================================

  renderHeader(page, title) {
    return `
      <header class="tl-report-header">
        <div class="tl-report-brand">
          <h1>THOLABUL ILMI</h1>
          <p>Belajar • Mengaji • Berkembang</p>
        </div>

        <div class="tl-report-header-info">
          <strong>HALAMAN ${page} — ${title}</strong>
          <span>Periode: ${this.escape(this.formatPeriod())}</span>
          <span>Kelompok: ${this.escape(
            this.filters.groupId === "all"
              ? "Semua Kelompok"
              : this.getGroupName(this.filters.groupId)
          )}</span>
        </div>
      </header>
    `;
  },

  // =======================================================
  // HALAMAN 1 : KEHADIRAN
  // =======================================================

  renderAttendancePage(students) {
    const integrated = students.filter(student => {
      const mengaji = this.getAttendanceSummary(
        student.id,
        "mengaji"
      ).total;

      const membaca = this.getAttendanceSummary(
        student.id,
        "membaca"
      ).total;

      return mengaji > 0 && membaca > 0;
    });

    const single = students.filter(student => {
      const mengaji = this.getAttendanceSummary(
        student.id,
        "mengaji"
      ).total;

      const membaca = this.getAttendanceSummary(
        student.id,
        "membaca"
      ).total;

      return (mengaji > 0) !== (membaca > 0);
    });

    return `
      <div class="tl-report-section">
        <h3 class="tl-report-title blue">
          A. Kehadiran Program Terpadu (Mengaji & Membaca)
        </h3>

        ${this.renderAttendanceSummary(integrated)}

        <h3 class="tl-report-title green">
          B. Kehadiran Program Tunggal (Mengaji Saja / Membaca Saja)
        </h3>

        ${this.renderAttendanceSummary(single)}

        <h3 class="tl-report-title cyan">
          C. Rincian Kehadiran Harian
        </h3>

        ${this.renderAttendanceDetails(students)}

        <div class="tl-report-footnote">
          Rata-rata kehadiran dihitung terpisah dari peringkat belajar.
          Patokan normal Mengaji adalah 6 hari per minggu dan Membaca
          4 hari per minggu. Jadwal libur yang tercatat dikecualikan
          dari hari kegiatan efektif.
        </div>
      </div>
    `;
  },

  renderAttendanceSummary(students) {
    if (!students.length) {
      return `
        <div class="tl-report-empty">
          Tidak ada data kehadiran untuk kelompok ini pada periode laporan.
        </div>
      `;
    }

    return `
      <div class="tl-report-table-wrap">
        <table class="tl-report-table">
          <thead class="blue">
            <tr>
              <th>No</th>
              <th>ID Santri</th>
              <th>Nama Santri</th>
              <th>Program</th>
              <th>Hadir Mengaji</th>
              <th>Hadir Membaca</th>
              <th>Rata-rata / Minggu</th>
            </tr>
          </thead>

          <tbody>
            ${students.map((student, index) => {
              const mengaji = this.getAttendanceSummary(
                student.id,
                "mengaji"
              );

              const membaca = this.getAttendanceSummary(
                student.id,
                "membaca"
              );

              const averageMengaji = this.getWeeklyAverage(
                student.id,
                "mengaji"
              );

              const averageMembaca = this.getWeeklyAverage(
                student.id,
                "membaca"
              );

              const program =
                mengaji.total && membaca.total
                  ? "Keduanya"
                  : mengaji.total
                    ? "Mengaji"
                    : "Membaca";

              return `
                <tr>
                  <td>${index + 1}</td>
                  <td>${this.escape(student.student_number)}</td>
                  <td>${this.escape(student.full_name)}</td>
                  <td>${program}</td>
                  <td>${mengaji.hadir} Sesi</td>
                  <td>${membaca.hadir} Sesi</td>
                  <td>
                    M: ${averageMengaji == null ? "-" : averageMengaji.toFixed(1)}
                    <br>
                    B: ${averageMembaca == null ? "-" : averageMembaca.toFixed(1)}
                  </td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>
      </div>
    `;
  },

  renderAttendanceDetails(students) {
    const ids = students.map(s => s.id);

    const rows = this.attendance
      .filter(a =>
        ids.includes(a.student_id) &&
        (this.filters.groupId === "all" || a.group_id === this.filters.groupId)
      )
      .slice()
      .sort((a, b) =>
        String(a.attendance_date).localeCompare(
          String(b.attendance_date)
        )
      );

    if (!rows.length) {
      return `
        <div class="tl-report-empty">
          Belum ada rincian kehadiran pada periode ini.
        </div>
      `;
    }

    return `
      <div class="tl-report-table-wrap">
        <table class="tl-report-table">
          <thead class="cyan">
            <tr>
              <th>No</th>
              <th>Tanggal</th>
              <th>ID Santri</th>
              <th>Nama Santri</th>
              <th>Kelompok</th>
              <th>Program</th>
              <th>Status</th>
              <th>Keterangan</th>
            </tr>
          </thead>

          <tbody>
            ${rows.map((row, index) => {
              const activity = this.getActivityType(row);

              const label =
                activity === "mengaji"
                  ? "Mengaji"
                  : activity === "membaca"
                    ? "Membaca"
                    : "Lainnya";

              const statusClass = String(
                row.status || ""
              ).toLowerCase();

              return `
                <tr>
                  <td>${index + 1}</td>
                  <td>${this.formatDate(row.attendance_date)}</td>
                  <td>${this.escape(this.getStudentNumber(row.student_id))}</td>
                  <td>${this.escape(this.getStudentName(row.student_id))}</td>
                  <td>${this.escape(this.getGroupName(row.group_id))}</td>
                  <td>${label}</td>
                  <td>
                    <span class="tl-report-status ${this.escape(statusClass)}">
                      ${this.escape(row.status || "-")}
                    </span>
                  </td>
                  <td>${this.escape(row.notes || "-")}</td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>
      </div>
    `;
  },

  // =======================================================
  // HALAMAN 2 : NILAI DAN EVALUASI
  // =======================================================

  renderAssessmentPage(
    students,
    assessmentRows,
    ranking,
    individualStudentId = null
  ) {
    return `
      <div class="tl-report-section">

        <h3 class="tl-report-title blue">
          Rekap Gabungan Perkembangan Santri
        </h3>

        ${this.renderStudentSummary(students)}

        <h3 class="tl-report-title green">
          A. Tabel Perkembangan & Nilai Mengaji
        </h3>

        ${this.renderAssessmentTable(assessmentRows)}

        <h3 class="tl-report-title cyan">
          B. Perkembangan Program Membaca
        </h3>

        <div class="tl-report-note">
          Program Membaca belum memiliki tabel penilaian khusus
          dalam struktur database saat ini. Karena itu laporan tidak
          membuat nilai atau skor yang belum tercatat.
        </div>

        <h3 class="tl-report-title gold">
          C. Peringkat Berdasarkan Penilaian Mengaji
        </h3>

        ${this.renderRanking(ranking, individualStudentId)}

        <h3 class="tl-report-title purple">
          D. Catatan Evaluasi Pengajar
        </h3>

        ${this.renderEvaluationNotes(assessmentRows)}

        <div class="tl-report-signature">
          <div>
            <p>Mengetahui,</p>
            <strong>Pengajar Tholabul Ilmi</strong>
            <div class="tl-report-sign-line"></div>
            <span>Admin / Pengajar</span>
          </div>
        </div>

      </div>
    `;
  },

  renderStudentSummary(students) {
    if (!students.length) {
      return `
        <div class="tl-report-empty">
          Tidak ada data santri.
        </div>
      `;
    }

    return `
      <div class="tl-report-table-wrap">
        <table class="tl-report-table">
          <thead class="blue">
            <tr>
              <th>No</th>
              <th>ID Santri</th>
              <th>Nama Santri</th>
              <th>Capaian Mengaji Terakhir</th>
              <th>Rata-rata Nilai</th>
              <th>Total Poin</th>
            </tr>
          </thead>

          <tbody>
            ${students.map((student, index) => {
              const latest = this.getLatestAssessment(student.id);
              const score = this.getStudentScore(student.id);

              const latestText = latest
                ? `${latest.material} ${latest.level} (${latest.position})`
                : "-";

              return `
                <tr>
                  <td>${index + 1}</td>
                  <td>${this.escape(student.student_number)}</td>
                  <td>${this.escape(student.full_name)}</td>
                  <td>${this.escape(latestText)}</td>
                  <td>${score.count ? score.averageScore + "%" : "-"}</td>
                  <td>${score.count ? score.totalPoints : "-"}</td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>
      </div>
    `;
  },

  renderAssessmentTable(rows) {
    if (!rows.length) {
      return `
        <div class="tl-report-empty">
          Belum ada hasil penilaian Mengaji pada periode ini.
        </div>
      `;
    }

    return `
      <div class="tl-report-table-wrap">
        <table class="tl-report-table">
          <thead class="green">
            <tr>
              <th>No</th>
              <th>Tanggal</th>
              <th>ID Santri</th>
              <th>Nama Santri</th>
              <th>Bacaan / Posisi</th>
              <th>Bacaan</th>
              <th>Tajwid</th>
              <th>Makhraj</th>
              <th>Catatan</th>
            </tr>
          </thead>

          <tbody>
            ${rows.map((row, index) => `
              <tr>
                <td>${index + 1}</td>
                <td>${this.formatDate(row.date)}</td>
                <td>${this.escape(this.getStudentNumber(row.student_id))}</td>
                <td>${this.escape(this.getStudentName(row.student_id))}</td>
                <td>
                  <strong>${this.escape(row.material)}</strong>
                  ${row.level ? `<br>${this.escape(row.level)}` : ""}
                  <br>${this.escape(row.position)}
                </td>
                <td>${this.renderStars(row.readingStars)}</td>
                <td>${this.renderStars(row.tajwidStars)}</td>
                <td>${this.renderStars(row.makhrajStars)}</td>
                <td>${this.escape(row.note).replace(/\n/g, "<br>")}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `;
  },

  renderRanking(rows, individualStudentId = null) {
    if (individualStudentId) {
      const allRanking = this.getRanking(this.studentsForSelectedGroup());

      const position = allRanking.findIndex(
        item => item.student.id === individualStudentId
      );

      const item = allRanking[position];

      if (!item) {
        return `
          <div class="tl-report-empty">
            Belum ada data penilaian lengkap untuk peringkat santri ini.
          </div>
        `;
      }

      return `
        <div class="tl-report-table-wrap">
          <table class="tl-report-table">
            <thead class="gold">
              <tr>
                <th>Peringkat</th>
                <th>ID Santri</th>
                <th>Nama Santri</th>
                <th>Total Poin</th>
                <th>Rata-rata Nilai</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>${position + 1}</strong></td>
                <td>${this.escape(item.student.student_number)}</td>
                <td>${this.escape(item.student.full_name)}</td>
                <td>${item.totalPoints}</td>
                <td>${item.averageScore}%</td>
              </tr>
            </tbody>
          </table>
        </div>
      `;
    }

    if (!rows.length) {
      return `
        <div class="tl-report-empty">
          Belum ada data penilaian untuk peringkat.
        </div>
      `;
    }

    return `
      <div class="tl-report-table-wrap">
        <table class="tl-report-table">
          <thead class="gold">
            <tr>
              <th>Peringkat</th>
              <th>ID Santri</th>
              <th>Nama Santri</th>
              <th>Total Poin</th>
              <th>Rata-rata Nilai</th>
            </tr>
          </thead>

          <tbody>
            ${rows.map((item, index) => `
              <tr>
                <td><strong>${index + 1}</strong></td>
                <td>${this.escape(item.student.student_number)}</td>
                <td>${this.escape(item.student.full_name)}</td>
                <td>${item.totalPoints}</td>
                <td>${item.averageScore}%</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>

      <p class="tl-report-footnote">
        Poin setiap sesi Mengaji dihitung dari rata-rata tiga aspek:
        Bacaan, Tajwid, dan Makhraj, kemudian dikalikan 25.
        Sesi yang belum memiliki nilai lengkap pada ketiga aspek
        ditampilkan dalam riwayat, tetapi belum masuk perhitungan peringkat.
        Rata-rata kehadiran tidak memengaruhi peringkat.
      </p>
    `;
  },

  renderEvaluationNotes(rows) {
    const notes = rows.filter(row =>
      row.note && row.note !== "-"
    );

    if (!notes.length) {
      return `
        <div class="tl-report-note">
          Belum ada catatan evaluasi pengajar pada periode ini.
        </div>
      `;
    }

    return `
      <div class="tl-report-evaluation-list">
        ${notes.map(row => `
          <div class="tl-report-evaluation-item">
            <strong>
              ${this.escape(this.getStudentName(row.student_id))}
              — ${this.formatDate(row.date)}
            </strong>
            <p>${this.escape(row.note).replace(/\n/g, "<br>")}</p>
          </div>
        `).join("")}
      </div>
    `;
  },
  // =======================================================
  // LIBRARY PDF
  // =======================================================

  async loadPdfLibraries() {
    const loadScript = (id, src, check) => {
      if (check()) return Promise.resolve();

      return new Promise((resolve, reject) => {
        let script = document.getElementById(id);

        if (script) {
          script.addEventListener("load", () => {
            if (check()) {
              resolve();
            } else {
              reject(new Error("Library PDF gagal dimuat."));
            }
          }, { once: true });

          script.addEventListener("error", () => {
            reject(new Error(
              "Tidak dapat memuat library PDF. Periksa koneksi internet."
            ));
          }, { once: true });

          setTimeout(() => {
            if (check()) resolve();
          }, 100);

          return;
        }

        script = document.createElement("script");
        script.id = id;
        script.src = src;
        script.async = true;

        script.addEventListener("load", () => {
          if (check()) {
            resolve();
          } else {
            reject(new Error("Library PDF gagal dimuat."));
          }
        }, { once: true });

        script.addEventListener("error", () => {
          reject(new Error(
            "Tidak dapat memuat library PDF. Periksa koneksi internet."
          ));
        }, { once: true });

        document.head.appendChild(script);
      });
    };

    await loadScript(
      "tl-html2canvas",
      "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js",
      () => typeof window.html2canvas === "function"
    );

    await loadScript(
      "tl-jspdf",
      "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js",
      () => Boolean(window.jspdf?.jsPDF)
    );
  },

  // =======================================================
  // TANGGAL DAN NAMA FILE
  // =======================================================

  downloadDate() {
    const date = new Date();

    return [
      String(date.getDate()).padStart(2, "0"),
      String(date.getMonth() + 1).padStart(2, "0"),
      date.getFullYear()
    ].join("-");
  },

  safeFilename(value) {
    return String(value || "Santri")
      .replace(/[\\/:*?"<>|]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  },

  // =======================================================
  // MEMBUAT PDF DARI BEBERAPA HALAMAN
  // =======================================================

  async createPdfFromSheets(sheets, filename) {
    const { jsPDF } = window.jspdf;

    const pdf = new jsPDF({
      orientation: "landscape",
      unit: "mm",
      format: "a4",
      compress: true
    });

    const exportRoot = document.createElement("div");

    exportRoot.className = "tl-report-export-root";

    Object.assign(exportRoot.style, {
      position: "fixed",
      left: "-100000px",
      top: "0",
      width: "277mm",
      padding: "0",
      margin: "0",
      background: "#ffffff",
      color: "#26344b",
      fontFamily: "Arial, sans-serif",
      boxSizing: "border-box"
    });

    const exportStyle = document.createElement("style");

    exportStyle.textContent = `
      .tl-report-export-root .tl-report-sheet {
        width: 100%;
        margin: 0;
        padding: 0;
        background: #fff;
        box-sizing: border-box;
      }

      .tl-report-export-root .tl-report-header {
        padding: 15px 18px;
        margin-bottom: 14px;
      }

      .tl-report-export-root .tl-report-brand h1 {
        font-size: 24px;
      }

      .tl-report-export-root .tl-report-brand p {
        font-size: 12px;
      }

      .tl-report-export-root .tl-report-header-info {
        font-size: 12px;
      }

      .tl-report-export-root .tl-report-title {
        font-size: 16px;
        margin: 15px 0 9px;
      }

      .tl-report-export-root .tl-report-table-wrap {
        overflow: visible;
        width: 100%;
        margin-bottom: 12px;
      }

      .tl-report-export-root .tl-report-table {
        width: 100%;
        min-width: 0;
        font-size: 14px;
        border-collapse: collapse;
      }

      .tl-report-export-root .tl-report-table th,
      .tl-report-export-root .tl-report-table td {
        padding: 8px 8px;
        line-height: 1.4;
      }

      .tl-report-export-root .tl-report-stars {
        font-size: 14px;
      }

      .tl-report-export-root .tl-report-status {
        font-size: 11px;
        padding: 3px 6px;
      }

      .tl-report-export-root .tl-report-empty,
      .tl-report-export-root .tl-report-note,
      .tl-report-export-root .tl-report-footnote {
        font-size: 12px;
        line-height: 1.6;
      }

      .tl-report-export-root .tl-report-evaluation-item {
        font-size: 12px;
      }

      .tl-report-export-root .tl-report-signature {
        font-size: 12px;
      }

      .tl-report-export-root .tl-report-table tr {
        break-inside: avoid;
      }
    `;

    exportRoot.appendChild(exportStyle);

    sheets.forEach(sheet => {
      exportRoot.appendChild(sheet.cloneNode(true));
    });

    document.body.appendChild(exportRoot);

    try {
      const exportSheets = Array.from(
        exportRoot.querySelectorAll(".tl-report-sheet")
      );

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      const margin = 8;
      const availableWidth = pageWidth - margin * 2;
      const availableHeight = pageHeight - margin * 2;

      for (let index = 0; index < exportSheets.length; index++) {
        const canvas = await window.html2canvas(
          exportSheets[index],
          {
            scale: 2,
            backgroundColor: "#ffffff",
            useCORS: true,
            logging: false,
            scrollX: 0,
            scrollY: 0
          }
        );

        const imageData = canvas.toDataURL("image/jpeg", 0.96);

        const ratio = Math.min(
          availableWidth / canvas.width,
          availableHeight / canvas.height
        );

        const imageWidth = canvas.width * ratio;
        const imageHeight = canvas.height * ratio;

        const x = (pageWidth - imageWidth) / 2;
        const y = (pageHeight - imageHeight) / 2;

        if (index > 0) {
          pdf.addPage("a4", "landscape");
        }

        pdf.addImage(
          imageData,
          "JPEG",
          x,
          y,
          imageWidth,
          imageHeight,
          undefined,
          "FAST"
        );
      }

      pdf.save(filename);

    } finally {
      exportRoot.remove();
    }
  },

  // =======================================================
  // DOWNLOAD PDF GABUNGAN
  // =======================================================

  async printPDF() {
    if (this.exporting) return;

    const area = document.getElementById("tl-report-print-area");

    if (!area) {
      this.notify("Laporan belum tersedia.");
      return;
    }

    const sheets = Array.from(
      area.querySelectorAll(".tl-report-sheet")
    );

    if (!sheets.length) {
      this.notify("Halaman laporan tidak ditemukan.");
      return;
    }

    this.exporting = true;

    const button = document.querySelector(
      ".tl-report-print-button:not(.tl-report-download-all-button)"
    );

    const originalButtonHTML = button?.innerHTML;

    if (button) {
      button.disabled = true;
      button.innerHTML = "Menyiapkan PDF...";
      button.style.opacity = "0.7";
    }

    try {
      await this.loadPdfLibraries();

      const start = this.filters.startDate || this.today();
      const end = this.filters.endDate || this.today();

      const groupPart = this.filters.groupId === "all"
        ? "Semua-Kelompok"
        : this.safeFilename(this.getGroupName(this.filters.groupId)).replace(/\s+/g, "-");

      const filename =
        `Laporan-Tholabul-Ilmi-${groupPart}-${start}-${end}.pdf`;

      await this.createPdfFromSheets(sheets, filename);

      this.notify("PDF berhasil dibuat dan diunduh.");

    } catch (error) {
      console.error("Ekspor PDF:", error);

      this.notify(
        "Gagal membuat PDF: " +
        (error.message || "Terjadi kesalahan.")
      );

    } finally {
      this.exporting = false;

      if (button) {
        button.disabled = false;
        button.innerHTML = originalButtonHTML || "Download PDF";
        button.style.opacity = "";
      }

      if (window.lucide?.createIcons) {
        window.lucide.createIcons();
      }
    }
  },

  // =======================================================
  // DOWNLOAD SEMUA PDF TERPISAH PER SANTRI
  // =======================================================

  async downloadAllPDF() {
    if (this.exporting) return;

    const students = this.studentsForSelectedGroup().slice();

    if (!students.length) {
      this.notify("Tidak ada data santri untuk diunduh.");
      return;
    }

    this.exporting = true;

    const button = document.querySelector(
      ".tl-report-download-all-button"
    );

    const originalButtonHTML = button?.innerHTML;

    if (button) {
      button.disabled = true;
      button.innerHTML = "Menyiapkan PDF...";
      button.style.opacity = "0.7";
    }

    try {
      await this.loadPdfLibraries();

      const downloadDate = this.downloadDate();

      let successCount = 0;
      const failedStudents = [];

      for (let index = 0; index < students.length; index++) {
        const student = students[index];

        if (button) {
          button.innerHTML =
            `Membuat ${index + 1}/${students.length}...`;
        }

        try {
          const studentRows = this.getStudentAssessment(student.id);

          const studentRanking = this.getRanking([student]);

          const temporaryArea = document.createElement("div");

          temporaryArea.innerHTML = `
            <section class="tl-report-sheet">
              ${this.renderHeader(1, "LAPORAN KEHADIRAN")}
              ${this.renderAttendancePage([student])}
            </section>

            <section class="tl-report-sheet">
              ${this.renderHeader(2, "LAPORAN NILAI & EVALUASI")}
              ${this.renderAssessmentPage(
                [student],
                studentRows,
                studentRanking,
                student.id
              )}
            </section>
          `;

          const sheets = Array.from(
            temporaryArea.querySelectorAll(".tl-report-sheet")
          );

          const groupPart = this.filters.groupId === "all"
            ? "Semua-Kelompok"
            : this.safeFilename(this.getGroupName(this.filters.groupId)).replace(/\s+/g, "-");

          const filename =
            `Laporan_${this.safeFilename(student.full_name)}_${groupPart}_${downloadDate}.pdf`;

          await this.createPdfFromSheets(sheets, filename);

          successCount++;

        } catch (studentError) {
          console.error(
            "Gagal membuat laporan:",
            student.full_name,
            studentError
          );

          failedStudents.push(student.full_name);
        }

        if (index < students.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 900));
        }
      }

      if (failedStudents.length) {
        this.notify(
          `${successCount} PDF berhasil diunduh. ` +
          `${failedStudents.length} laporan gagal: ` +
          failedStudents.join(", ")
        );
      } else {
        this.notify(
          `Selesai! ${successCount} file PDF laporan berhasil dibuat.`
        );
      }

    } catch (error) {
      console.error("Download semua laporan:", error);

      this.notify(
        "Gagal menjalankan download semua PDF: " +
        (error.message || "Terjadi kesalahan.")
      );

    } finally {
      this.exporting = false;

      if (button) {
        button.disabled = false;
        button.innerHTML = originalButtonHTML || "Download Semua PDF";
        button.style.opacity = "";
      }

      if (window.lucide?.createIcons) {
        window.lucide.createIcons();
      }
    }
  },

  // =======================================================
  // STYLE LAPORAN
  // =======================================================

  ensureStyles() {
    if (document.getElementById("tl-report-styles")) return;

    const style = document.createElement("style");

    style.id = "tl-report-styles";

    style.textContent = `
      .tl-report-page {
        width:100%;
        padding:8px 0 35px;
        color:#26344b;
        font-family:inherit;
      }

      .tl-report-toolbar {
        display:flex;
        align-items:center;
        justify-content:space-between;
        gap:12px;
        margin-bottom:18px;
      }

      .tl-report-toolbar-actions {
        display:flex;
        align-items:center;
        justify-content:flex-end;
        gap:8px;
        flex-wrap:wrap;
      }

      .tl-report-toolbar h2 {
        margin:0;
        font-size:22px;
        font-weight:800;
      }

      .tl-report-toolbar p {
        margin:5px 0 0;
        color:#8995a8;
        font-size:12px;
      }

      .tl-report-print-button {
        display:flex;
        align-items:center;
        justify-content:center;
        gap:8px;
        border:0;
        border-radius:11px;
        padding:11px 14px;
        background:#24458e;
        color:#fff;
        font-size:12px;
        font-weight:700;
        cursor:pointer;
      }

      .tl-report-print-button:disabled {
        cursor:wait;
      }

      .tl-report-filter {
        display:grid;
        grid-template-columns:repeat(4,minmax(0,1fr));
        gap:10px;
        padding:14px;
        margin-bottom:20px;
        border:1px solid #e8edf4;
        border-radius:14px;
        background:#fff;
      }

      .tl-report-filter-field {
        display:flex;
        flex-direction:column;
        gap:7px;
        min-width:0;
      }

      .tl-report-filter-field label {
        color:#68778d;
        font-size:11px;
        font-weight:700;
      }

      .tl-report-filter-field input,
      .tl-report-filter-field select {
        width:100%;
        min-width:0;
        box-sizing:border-box;
        padding:10px;
        border:1px solid #dfe5ed;
        border-radius:9px;
        background:#fff;
        color:#26344b;
        font:inherit;
        font-size:11px;
      }

      .tl-report-sheet {
        width:100%;
        margin-bottom:25px;
        padding:0;
        background:#fff;
      }

      .tl-report-header {
        display:flex;
        align-items:center;
        justify-content:space-between;
        gap:15px;
        padding:17px 19px;
        margin-bottom:15px;
        border-radius:7px;
        background:#243f83;
        color:#fff;
      }

      .tl-report-brand h1 {
        margin:0 0 5px;
        font-size:21px;
        letter-spacing:1px;
      }

      .tl-report-brand p {
        margin:0;
        font-size:10px;
        opacity:.9;
      }

      .tl-report-header-info {
        display:flex;
        flex-direction:column;
        align-items:flex-end;
        gap:6px;
        text-align:right;
        font-size:10px;
      }

      .tl-report-section {
        width:100%;
      }

      .tl-report-title {
        margin:18px 0 9px;
        font-size:13px;
        font-weight:800;
      }

      .tl-report-title.blue { color:#4038bd; }
      .tl-report-title.green { color:#08715f; }
      .tl-report-title.cyan { color:#168a82; }
      .tl-report-title.gold { color:#9a6b08; }
      .tl-report-title.purple { color:#7751a7; }

      .tl-report-table-wrap {
        width:100%;
        overflow-x:auto;
        margin-bottom:14px;
        border:1px solid #dfe4eb;
        border-radius:7px;
        background:#fff;
      }

      .tl-report-table {
        width:100%;
        min-width:650px;
        border-collapse:collapse;
        font-size:13px;
      }

      .tl-report-table th,
      .tl-report-table td {
        padding:10px 9px;
        border:1px solid #d9dee6;
        text-align:left;
        vertical-align:top;
        line-height:1.5;
      }

      .tl-report-table th {
        color:#fff;
        font-weight:800;
        white-space:nowrap;
      }

      .tl-report-table thead.blue { background:#4038bd; }
      .tl-report-table thead.green { background:#08715f; }
      .tl-report-table thead.gold { background:#a77a1e; }
      .tl-report-table thead.cyan {
        background:#c9f5ee;
        color:#174b4a;
      }

      .tl-report-table thead.cyan th {
        color:#174b4a;
      }

      .tl-report-table tbody tr:nth-child(even) {
        background:#f7f9fc;
      }

      .tl-report-table tbody tr {
        break-inside:avoid;
      }

      .tl-report-stars {
        color:#e6a817;
        white-space:nowrap;
        letter-spacing:1px;
        font-size:12px;
      }

      .tl-report-status {
        display:inline-block;
        padding:3px 6px;
        border-radius:5px;
        background:#edf1f7;
        color:#53627a;
        font-size:9px;
        font-weight:700;
        white-space:nowrap;
      }

      .tl-report-status.hadir {
        background:#dff6e9;
        color:#167343;
      }

      .tl-report-status.izin {
        background:#fff2d6;
        color:#96650b;
      }

      .tl-report-status.sakit {
        background:#e4efff;
        color:#285caa;
      }

      .tl-report-status.alpa {
        background:#ffe4e4;
        color:#b33d3d;
      }

      .tl-report-status.libur {
        background:#edf0f5;
        color:#68778d;
      }
            .tl-report-empty,
      .tl-report-note,
      .tl-report-footnote {
        padding:11px 12px;
        border-radius:8px;
        background:#f2f6fb;
        color:#718097;
        font-size:10px;
        line-height:1.7;
      }

      .tl-report-footnote {
        margin-top:10px;
      }

      .tl-report-evaluation-list {
        display:flex;
        flex-direction:column;
        gap:8px;
      }

      .tl-report-evaluation-item {
        padding:10px 12px;
        border:1px solid #e5e9f0;
        border-radius:8px;
        background:#fff;
        font-size:10px;
      }

      .tl-report-evaluation-item p {
        margin:5px 0 0;
        line-height:1.6;
      }

      .tl-report-signature {
        display:flex;
        justify-content:flex-end;
        margin-top:30px;
        text-align:center;
        font-size:10px;
      }

      .tl-report-signature > div {
        min-width:210px;
      }

      .tl-report-signature p {
        margin:0 0 5px;
      }

      .tl-report-sign-line {
        height:42px;
        margin-top:8px;
        border-bottom:1px solid #555;
      }

      .tl-report-signature span {
        display:block;
        margin-top:5px;
      }

      .tl-report-loading,
      .tl-report-error,
      .tl-report-message {
        padding:25px;
        text-align:center;
        color:#718097;
      }

      .tl-report-spinner {
        display:inline-block;
        width:25px;
        height:25px;
        border:3px solid #dce6f7;
        border-top-color:#246bfd;
        border-radius:50%;
        animation:tl-report-spin .8s linear infinite;
      }

      @keyframes tl-report-spin {
        to { transform:rotate(360deg); }
      }

      .tl-report-error button {
        margin-top:10px;
        padding:10px 15px;
        border:0;
        border-radius:9px;
        background:#246bfd;
        color:#fff;
      }

      @media(max-width:600px) {
        .tl-report-toolbar {
          align-items:flex-start;
          flex-direction:column;
        }

        .tl-report-toolbar-actions {
          width:100%;
          justify-content:flex-start;
        }

        .tl-report-filter {
          grid-template-columns:1fr;
        }

        .tl-report-header {
          align-items:flex-start;
          flex-direction:column;
        }

        .tl-report-header-info {
          align-items:flex-start;
          text-align:left;
        }
      }

      @page {
        size:A4 landscape;
        margin:10mm;
      }

      @media print {

        body.tl-report-printing * {
          visibility:hidden !important;
        }

        body.tl-report-printing #tl-report-print-area,
        body.tl-report-printing #tl-report-print-area * {
          visibility:visible !important;
        }

        body.tl-report-printing #tl-report-print-area {
          position:absolute;
          top:0;
          left:0;
          width:100%;
          margin:0;
          padding:0;
          background:#fff;
          color:#222;
        }

        body.tl-report-printing .tl-report-filter,
        body.tl-report-printing .tl-report-toolbar {
          display:none !important;
        }

        body.tl-report-printing .tl-report-sheet {
          margin:0;
          padding:0;
          break-after:page;
          page-break-after:always;
        }

        body.tl-report-printing .tl-report-sheet:last-child {
          break-after:auto;
          page-break-after:auto;
        }

        body.tl-report-printing .tl-report-header,
        body.tl-report-printing .tl-report-table th {
          -webkit-print-color-adjust:exact !important;
          print-color-adjust:exact !important;
        }

        body.tl-report-printing .tl-report-table {
          min-width:0;
          font-size:13px;
        }

        body.tl-report-printing .tl-report-table th,
        body.tl-report-printing .tl-report-table td {
          padding:9px 10px;
          line-height:1.5;
        }

        body.tl-report-printing .tl-report-table-wrap {
          overflow:visible;
          border-radius:0;
        }

        body.tl-report-printing .tl-report-table tr {
          break-inside:avoid;
          page-break-inside:avoid;
        }

        body.tl-report-printing .tl-report-title {
          break-after:avoid;
          page-break-after:avoid;
        }

      }
    `;

    document.head.appendChild(style);
  }

};
