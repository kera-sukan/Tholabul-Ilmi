
/* =========================================
   THOLABUL ILMI V2
   MODUL PENILAIAN AL-QUR'AN

   Study:
   - Al-Qur'an (material_id = 3)

   Mode membaca:
   - Mushaf
   - Juz Amma

   Penilaian:
   - Kelancaran
   - Tajwid
   - Makhraj

   Kemajuan:
   - Ketiga aspek minimal 2 bintang
   - Posisi Mushaf dan Juz Amma terpisah

   Database:
   - student_study_assignments
   - student_curriculum_streams
   - student_quran_positions
   - student_juz_amma_positions
   - quran_surahs
   - quran_reading_sessions
   - quran_reading_segments

   RPC:
   - advance_quran_position
   - advance_juz_amma_position

   Hak akses:
   - Admin
   - Guru
========================================= */

window.PenilaianQuran = {

  students: [],
  surahs: [],
  positions: {
    mushaf: {},
    juz_amma: {}
  },

  selectedStudentId: null,
  readingSource: "mushaf",

  draftRatings: {
    reading: 0,
    tajwid: 0,
    makhraj: 0
  },

  loading: false,
  saving: false,

  /* =====================================
     HELPER
  ===================================== */

  getUser() {
    return window.App?.currentUser ||
      window.Auth?.currentUser ||
      null;
  },

  isAuthorized() {
    return ["admin", "guru"].includes(
      this.getUser()?.role
    );
  },

  getContainer() {
    return document.getElementById("app-content");
  },

  getDB() {
    return window.db || null;
  },

  escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]);
  },

  showNotice(message, options = {}) {
    if (window.App?.showNotice) {
      window.App.showNotice(message, options);
    } else {
      alert(message);
    }
  },

  refreshIcons() {
    window.lucide?.createIcons();
  },

  today() {
    const date = new Date();

    return [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0")
    ].join("-");
  },

  formatDate(value) {
    if (!value) return "-";

    const parts = String(value).split("-");

    return parts.length === 3
      ? `${parts[2]}-${parts[1]}-${parts[0]}`
      : value;
  },

  resetRatings() {
    this.draftRatings = {
      reading: 0,
      tajwid: 0,
      makhraj: 0
    };
  },

  getSelectedStudent() {
    return this.students.find(student =>
      String(student.id) === String(this.selectedStudentId)
    ) || null;
  },

  getCurrentPosition(studentId, source = this.readingSource) {
    return this.positions[source]?.[studentId] || null;
  },

  /* =====================================
     MAIN RENDER
  ===================================== */

  async render() {
    if (!this.isAuthorized()) {
      window.App?.showPlaceholder(
        "Penilaian Al-Qur'an",
        "shield-alert",
        "Fitur ini hanya dapat diakses oleh Admin dan Guru."
      );
      return;
    }

    if (!this.getDB()) {
      window.App?.showPlaceholder(
        "Penilaian Al-Qur'an",
        "database",
        "Koneksi Supabase belum tersedia."
      );
      return;
    }

    this.students = [];
    this.surahs = [];

    this.positions = {
      mushaf: {},
      juz_amma: {}
    };

    this.selectedStudentId = null;
    this.readingSource = "mushaf";
    this.resetRatings();

    this.loading = true;
    this.renderLoading();

    await this.loadData();
  },

  renderLoading() {
    const container = this.getContainer();
    if (!container) return;

    container.innerHTML = `
      <section style="padding:30px 18px;text-align:center;">
        <i data-lucide="loader-circle"
           style="width:28px;height:28px;">
        </i>

        <p style="color:#8491a7;font-size:13px;">
          Memuat data Penilaian Al-Qur'an...
        </p>
      </section>
    `;

    this.refreshIcons();
  },

  /* =====================================
     LOAD DATA

     Hanya:
     - Santri aktif
     - Program Mengaji
     - Study Al-Qur'an
  ===================================== */

  async loadData() {
    const db = this.getDB();

    try {
      const [
        studyResult,
        streamResult,
        studentResult,
        surahResult,
        mushafResult,
        juzResult
      ] = await Promise.all([

        db
          .from("student_study_assignments")
          .select("student_id")
          .eq("material_id", 3)
          .is("ended_at", null),

        db
          .from("student_curriculum_streams")
          .select("student_id")
          .eq("stream_id", 1)
          .is("ended_at", null),

        db
          .from("students")
          .select("id, student_number, full_name, status")
          .eq("status", "aktif")
          .order("full_name", { ascending: true }),

        db
          .from("quran_surahs")
          .select("surah_number, name_arabic, name_latin, ayah_count")
          .order("surah_number", { ascending: true }),

        db
          .from("student_quran_positions")
          .select("id, student_id, surah_number, ayah_number, position_status")
          .eq("position_status", "aktif"),

        db
          .from("student_juz_amma_positions")
          .select("id, student_id, surah_number, ayah_number, position_status")
          .eq("position_status", "aktif")
      ]);

      if (studyResult.error) throw studyResult.error;
      if (streamResult.error) throw streamResult.error;
      if (studentResult.error) throw studentResult.error;
      if (surahResult.error) throw surahResult.error;
      if (mushafResult.error) throw mushafResult.error;
      if (juzResult.error) throw juzResult.error;

      const studyIds = new Set(
        (studyResult.data || []).map(row => String(row.student_id))
      );

      const streamIds = new Set(
        (streamResult.data || []).map(row => String(row.student_id))
      );

      this.students = (studentResult.data || [])
        .filter(student =>
          studyIds.has(String(student.id)) &&
          streamIds.has(String(student.id))
        );

      this.surahs = surahResult.data || [];

      (mushafResult.data || []).forEach(position => {
        this.positions.mushaf[position.student_id] = position;
      });

      (juzResult.data || []).forEach(position => {
        this.positions.juz_amma[position.student_id] = position;
      });

      this.loading = false;
      this.renderPage();

    } catch (error) {
      console.error("Penilaian Al-Qur'an: gagal memuat data", error);

      this.loading = false;
      this.showError(
        error.message || "Gagal memuat data Penilaian Al-Qur'an."
      );
    }
  },

  /* =====================================
     ERROR VIEW
  ===================================== */

  showError(message) {
    const container = this.getContainer();
    if (!container) return;

    container.innerHTML = `
      <section style="padding:20px;">

        <button type="button"
          class="ti-profile-back"
          onclick="App.openMenu('menu')">
          <i data-lucide="arrow-left"></i>
          Kembali ke Menu
        </button>

        <div style="
          margin-top:20px;
          padding:16px;
          border-radius:12px;
          background:#fff3f3;
          color:#b84040;
          font-size:12px;
          line-height:1.7;
        ">
          <strong>Gagal memuat Penilaian Al-Qur'an</strong>
          <br><br>
          ${this.escapeHTML(message)}
        </div>

        <button type="button"
          onclick="PenilaianQuran.render()"
          style="
            margin-top:14px;
            padding:12px 18px;
            border:0;
            border-radius:10px;
            background:#246bfd;
            color:white;
            font-weight:700;
          ">
          Coba Lagi
        </button>

      </section>
    `;

    this.refreshIcons();
  },

  /* =====================================
     MAIN PAGE
  ===================================== */

  renderPage() {
    const container = this.getContainer();
    if (!container) return;

    const readyCount = this.students.filter(student =>
      !!this.getCurrentPosition(student.id, "mushaf") ||
      !!this.getCurrentPosition(student.id, "juz_amma")
    ).length;

    container.innerHTML = `
      <div style="padding:8px 16px 100px;">

        <button type="button"
          class="ti-profile-back"
          onclick="App.openMenu('menu')">

          <i data-lucide="arrow-left"></i>
          Kembali ke Menu

        </button>

        <div style="margin-top:20px;">

          <h2 style="
            margin:0;
            font-size:23px;
            font-weight:800;
            color:#1c2b43;
          ">
            Penilaian Al-Qur'an
          </h2>

          <p style="
            margin-top:6px;
            color:#8793a5;
            font-size:12px;
            line-height:1.6;
          ">
            Catat perkembangan bacaan santri pada mode Mushaf atau Juz Amma.
          </p>

        </div>

        <div style="
          display:grid;
          grid-template-columns:1fr 1fr;
          gap:10px;
          margin:20px 0;
        ">

          <div style="
            padding:15px;
            border:1px solid #e8edf5;
            border-radius:13px;
            background:white;
          ">
            <div style="color:#8491a7;font-size:11px;">
              Santri Al-Qur'an
            </div>
            <strong style="
              display:block;
              margin-top:5px;
              font-size:22px;
              color:#263650;
            ">
              ${this.students.length}
            </strong>
          </div>

          <div style="
            padding:15px;
            border:1px solid #e8edf5;
            border-radius:13px;
            background:white;
          ">
            <div style="color:#8491a7;font-size:11px;">
              Memiliki Posisi
            </div>
            <strong style="
              display:block;
              margin-top:5px;
              font-size:22px;
              color:#246bfd;
            ">
              ${readyCount}
            </strong>
          </div>

        </div>

        <div style="margin-bottom:18px;">

          <label style="
            display:block;
            margin-bottom:9px;
            color:#53627a;
            font-size:12px;
            font-weight:700;
          ">
            Pilih Santri
          </label>

          <select id="pq-student"
            style="
              width:100%;
              min-height:48px;
              box-sizing:border-box;
              padding:12px;
              border:1px solid #dfe5ed;
              border-radius:11px;
              background:white;
              color:#263650;
              font-family:inherit;
              font-size:13px;
            ">

            <option value="">Pilih nama santri</option>

            ${this.students.map(student => `
              <option value="${this.escapeHTML(student.id)}">
                ${this.escapeHTML(student.full_name)}
                ${student.student_number
                  ? " — " + this.escapeHTML(student.student_number)
                  : ""}
              </option>
            `).join("")}

          </select>

        </div>

        <div id="pq-workspace"></div>

      </div>
    `;

    document.getElementById("pq-student")
      ?.addEventListener("change", event => {
        this.selectedStudentId = event.target.value || null;
        this.resetRatings();
        this.renderWorkspace();
      });

    if (this.selectedStudentId) {
      const select = document.getElementById("pq-student");

      if (this.students.some(student =>
        String(student.id) === String(this.selectedStudentId)
      )) {
        select.value = String(this.selectedStudentId);
        this.renderWorkspace();
      } else {
        this.selectedStudentId = null;
      }
    }

    this.refreshIcons();
  },

  /* =====================================
     MODE SELECTOR
  ===================================== */

  renderModeSelector() {
    return `
      <div style="
        display:grid;
        grid-template-columns:1fr 1fr;
        gap:8px;
        margin-top:18px;
      ">

        <button type="button"
          id="pq-mode-mushaf"
          style="${this.readingSource === "mushaf"
            ? this.activeModeStyle()
            : this.inactiveModeStyle()}">

          <i data-lucide="book-open"
             style="width:17px;height:17px;">
          </i>

          Mushaf

        </button>

        <button type="button"
          id="pq-mode-juz"
          style="${this.readingSource === "juz_amma"
            ? this.activeModeStyle()
            : this.inactiveModeStyle()}">

          <i data-lucide="book-mark"
             style="width:17px;height:17px;">
          </i>

          Juz Amma

        </button>

      </div>
    `;
  },

  activeModeStyle() {
    return `
      min-height:45px;
      display:flex;
      align-items:center;
      justify-content:center;
      gap:7px;
      border:1px solid #246bfd;
      border-radius:10px;
      background:#246bfd;
      color:white;
      font-family:inherit;
      font-size:12px;
      font-weight:700;
      cursor:pointer;
    `;
  },

  inactiveModeStyle() {
    return `
      min-height:45px;
      display:flex;
      align-items:center;
      justify-content:center;
      gap:7px;
      border:1px solid #dfe5ed;
      border-radius:10px;
      background:white;
      color:#53627a;
      font-family:inherit;
      font-size:12px;
      font-weight:700;
      cursor:pointer;
    `;
  },

  /* =====================================
     WORKSPACE
  ===================================== */

  renderWorkspace() {
    const workspace = document.getElementById("pq-workspace");
    if (!workspace) return;

    const student = this.getSelectedStudent();

    if (!student) {
      workspace.innerHTML = `
        <div style="
          padding:25px 15px;
          border:1px dashed #dfe5ed;
          border-radius:13px;
          text-align:center;
          color:#8995a8;
          font-size:12px;
        ">
          Pilih santri untuk melihat posisi Al-Qur'an dan melakukan penilaian.
        </div>
      `;
      return;
    }

    const position = this.getCurrentPosition(student.id);

    workspace.innerHTML = `
      <section style="
        padding:17px;
        border:1px solid #e8edf5;
        border-radius:15px;
        background:white;
      ">

        <div>
          <h3 style="
            margin:0;
            color:#263650;
            font-size:15px;
            font-weight:800;
          ">
            ${this.escapeHTML(student.full_name)}
          </h3>

          <p style="
            margin:5px 0 0;
            color:#8491a7;
            font-size:11px;
          ">
            ${this.escapeHTML(student.student_number || "-")}
          </p>
        </div>

        ${this.renderModeSelector()}

        <div id="pq-position-card"></div>

        <div id="pq-assessment-area"></div>

      </section>

      <section style="margin-top:22px;">

        <h3 style="
          margin:0 0 12px;
          font-size:15px;
          color:#263650;
        ">
          Riwayat Penilaian
        </h3>

        <div id="pq-history">
          <p style="color:#8995a8;font-size:12px;">
            Memuat riwayat...
          </p>
        </div>

      </section>
    `;

    document.getElementById("pq-mode-mushaf")
      ?.addEventListener("click", () => this.changeMode("mushaf"));

    document.getElementById("pq-mode-juz")
      ?.addEventListener("click", () => this.changeMode("juz_amma"));

    this.renderPositionAndForm(position);
    this.loadHistory(student.id);
    this.refreshIcons();
  },

  changeMode(source) {
    if (!["mushaf", "juz_amma"].includes(source)) return;
    if (this.saving) return;

    this.readingSource = source;
    this.resetRatings();
    this.renderWorkspace();
  },

  /* =====================================
     POSITION CARD
  ===================================== */

  getSurah(surahNumber) {
    return this.surahs.find(
      surah => Number(surah.surah_number) === Number(surahNumber)
    ) || null;
  },

  getSurahName(surahNumber) {
    const surah = this.getSurah(surahNumber);

    return surah
      ? `${surah.name_latin} (${surah.surah_number})`
      : `Surah ${surahNumber}`;
  },

  renderPositionAndForm(position) {
    const positionCard = document.getElementById("pq-position-card");
    const assessmentArea = document.getElementById("pq-assessment-area");

    if (!positionCard || !assessmentArea) return;

    if (!position) {
      positionCard.innerHTML = `
        <div style="
          margin-top:14px;
          padding:14px;
          border-radius:11px;
          background:#fff7e8;
          color:#93651c;
          font-size:11px;
          line-height:1.7;
        ">
          <strong>Posisi awal belum ditentukan</strong>
          <br>
          Santri ini sudah terdaftar pada Study Al-Qur'an, tetapi posisi awal untuk mode ${this.readingSource === "mushaf" ? "Mushaf" : "Juz Amma"} belum ditentukan.
          <br><br>
          Admin perlu menetapkan posisi awal terlebih dahulu sebelum penilaian dapat dilakukan.
        </div>
      `;

      assessmentArea.innerHTML = "";
      return;
    }

    const surah = this.getSurah(position.surah_number);

    positionCard.innerHTML = `
      <div style="
        display:grid;
        grid-template-columns:1fr 1fr;
        gap:10px;
        margin-top:15px;
      ">

        <div style="
          padding:12px;
          border-radius:10px;
          background:#f6f8fc;
        ">
          <div style="color:#8995a8;font-size:10px;">
            Mode Membaca
          </div>
          <strong style="
            display:block;
            margin-top:5px;
            color:#263650;
            font-size:13px;
          ">
            ${this.readingSource === "mushaf" ? "Mushaf" : "Juz Amma"}
          </strong>
        </div>

        <div style="
          padding:12px;
          border-radius:10px;
          background:#f6f8fc;
        ">
          <div style="color:#8995a8;font-size:10px;">
            Posisi Saat Ini
          </div>
          <strong style="
            display:block;
            margin-top:5px;
            color:#263650;
            font-size:13px;
          ">
            ${this.escapeHTML(surah?.name_latin || "Surah tidak ditemukan")}
          </strong>
          <span style="font-size:11px;color:#53627a;">
            Ayat ${position.ayah_number}
          </span>
        </div>

      </div>
    `;

    assessmentArea.innerHTML = this.renderAssessmentForm();
    this.bindAssessmentForm();
  },

  /* =====================================
     SURAH OPTIONS
  ===================================== */

  renderSurahOptions(selectedNumber, juzOnly = false) {
    return this.surahs
      .filter(surah =>
        !juzOnly ||
        (
          Number(surah.surah_number) >= 78 &&
          Number(surah.surah_number) <= 114
        )
      )
      .map(surah => `
        <option value="${surah.surah_number}"
          ${Number(selectedNumber) === Number(surah.surah_number) ? "selected" : ""}>
          ${this.escapeHTML(surah.name_latin)}
          (${surah.surah_number})
        </option>
      `).join("");
  },

  /* =====================================
     SEGMENT FORM
  ===================================== */

  renderSegmentRow(segment, index, juzOnly = false) {
    const surahNumber = Number(segment.surah_number || 114);
    const surah = this.getSurah(surahNumber);
    const startAyah = Number(segment.start_ayah || 1);
    const endAyah = Number(segment.end_ayah || startAyah);

    return `
      <div class="pq-segment"
        data-segment-index="${index}"
        style="
          padding:13px;
          border:1px solid #e8edf5;
          border-radius:11px;
          background:#fafbfd;
          margin-top:10px;
        ">

        <div style="
          display:flex;
          justify-content:space-between;
          align-items:center;
          margin-bottom:10px;
        ">

          <strong style="font-size:12px;color:#263650;">
            Bagian ${index + 1}
          </strong>

          ${index > 0 ? `
            <button type="button"
              class="pq-remove-segment"
              data-index="${index}"
              style="
                border:0;
                background:transparent;
                color:#c04444;
                font-size:11px;
                font-weight:700;
                cursor:pointer;
              ">
              Hapus
            </button>
          ` : ""}

        </div>

        <label style="
          display:block;
          margin-bottom:6px;
          color:#53627a;
          font-size:11px;
          font-weight:700;
        ">
          Surah
        </label>

        <select class="pq-segment-surah"
          data-index="${index}"
          required
          style="
            width:100%;
            min-height:42px;
            padding:9px;
            border:1px solid #dfe5ed;
            border-radius:9px;
            background:white;
            font-family:inherit;
            font-size:12px;
          ">

          ${this.renderSurahOptions(surahNumber, juzOnly)}

        </select>

        <div style="
          display:grid;
          grid-template-columns:1fr 1fr;
          gap:9px;
          margin-top:10px;
        ">

          <div>
            <label style="
              display:block;
              margin-bottom:6px;
              color:#53627a;
              font-size:11px;
              font-weight:700;
            ">
              Dari Ayat
            </label>

            <input type="number"
              class="pq-segment-start"
              data-index="${index}"
              min="1"
              value="${startAyah}"
              required
              style="
                width:100%;
                box-sizing:border-box;
                min-height:42px;
                padding:9px;
                border:1px solid #dfe5ed;
                border-radius:9px;
                font-family:inherit;
                font-size:12px;
              ">
          </div>

          <div>
            <label style="
              display:block;
              margin-bottom:6px;
              color:#53627a;
              font-size:11px;
              font-weight:700;
            ">
              Sampai Ayat
            </label>

            <input type="number"
              class="pq-segment-end"
              data-index="${index}"
              min="1"
              value="${endAyah}"
              required
              style="
                width:100%;
                box-sizing:border-box;
                min-height:42px;
                padding:9px;
                border:1px solid #dfe5ed;
                border-radius:9px;
                font-family:inherit;
                font-size:12px;
              ">
          </div>

        </div>

        ${surah ? `
          <p style="
            margin:8px 0 0;
            color:#8995a8;
            font-size:10px;
          ">
            Jumlah ayat surah: ${surah.ayah_count}
          </p>
        ` : ""}

      </div>
    `;
  },

  renderSegments(position) {
    const initial = {
      surah_number: position.surah_number,
      start_ayah: position.ayah_number,
      end_ayah: position.ayah_number
    };

    return `
      <div id="pq-segments">
        ${this.renderSegmentRow(initial, 0, this.readingSource === "juz_amma")}
      </div>

      ${this.readingSource === "juz_amma" ? `
        <button type="button"
          id="pq-add-segment"
          style="
            width:100%;
            margin-top:10px;
            padding:11px;
            border:1px dashed #a9bddf;
            border-radius:10px;
            background:#f7faff;
            color:#246bfd;
            font-family:inherit;
            font-size:11px;
            font-weight:700;
            cursor:pointer;
          ">
          + Tambah Bagian (Maksimal 3)
        </button>
      ` : ""}
    `;
  },

  /* =====================================
     STAR BUTTONS
  ===================================== */

  renderStarButtons(aspect, label) {
    const selected = Number(this.draftRatings[aspect] || 0);

    return `
      <div data-rating-row="${aspect}"
        style="
          display:flex;
          align-items:center;
          justify-content:space-between;
          gap:10px;
          min-height:43px;
        ">

        <strong style="
          color:#53627a;
          font-size:12px;
          font-weight:700;
        ">
          ${label}
        </strong>

        <div style="display:flex;gap:5px;">

          ${[1, 2, 3, 4].map(value => `
            <button type="button"
              data-rating-aspect="${aspect}"
              data-rating-value="${value}"
              aria-label="${label} ${value} bintang"
              aria-pressed="${selected === value}"
              style="
                width:35px;
                height:40px;
                padding:0;
                border:0;
                background:transparent;
                font-size:27px;
                color:${value <= selected ? "#F5A623" : "#D5DCE6"};
                cursor:pointer;
              ">
              ★
            </button>
          `).join("")}

        </div>

      </div>
    `;
  },

  updateStarRow(aspect) {
    const row = document.querySelector(
      `[data-rating-row="${aspect}"]`
    );

    if (!row) return;

    const labels = {
      reading: "Kelancaran",
      tajwid: "Tajwid",
      makhraj: "Makhraj"
    };

    const wrapper = document.createElement("div");

    wrapper.innerHTML = this.renderStarButtons(
      aspect,
      labels[aspect]
    );

    row.replaceWith(wrapper.firstElementChild);
  },

  /* =====================================
     ASSESSMENT FORM
  ===================================== */

  renderAssessmentForm() {
    const position = this.getCurrentPosition(
      this.selectedStudentId
    );

    if (!position) return "";

    return `
      <form id="pq-form"
        style="
          display:flex;
          flex-direction:column;
          gap:15px;
          margin-top:20px;
          padding-top:18px;
          border-top:1px solid #edf0f4;
        ">

        <div>

          <h4 style="
            margin:0 0 10px;
            color:#263650;
            font-size:13px;
          ">
            Bagian yang Dibaca
          </h4>

          ${this.renderSegments(position)}

        </div>

        <div>

          <h4 style="
            margin:0 0 10px;
            color:#263650;
            font-size:13px;
          ">
            Hasil Penilaian
          </h4>

          <div style="
            display:flex;
            flex-direction:column;
            gap:5px;
          ">
            ${this.renderStarButtons("reading", "Kelancaran")}
            ${this.renderStarButtons("tajwid", "Tajwid")}
            ${this.renderStarButtons("makhraj", "Makhraj")}
          </div>

        </div>

        <div>

          <label for="pq-date"
            style="
              display:block;
              margin-bottom:8px;
              color:#53627a;
              font-size:11px;
              font-weight:700;
            ">
            Tanggal Penilaian
          </label>

          <input id="pq-date"
            type="date"
            value="${this.today()}"
            max="${this.today()}"
            required
            style="
              width:100%;
              min-height:45px;
              box-sizing:border-box;
              padding:11px;
              border:1px solid #dfe5ed;
              border-radius:10px;
              background:white;
              font-family:inherit;
              font-size:13px;
            ">

        </div>

        <div>

          <label for="pq-notes"
            style="
              display:block;
              margin-bottom:8px;
              color:#53627a;
              font-size:11px;
              font-weight:700;
            ">
            Catatan Umum
          </label>

          <textarea id="pq-notes"
            rows="4"
            maxlength="2000"
            placeholder="Tuliskan catatan perkembangan bacaan santri."
            style="
              width:100%;
              box-sizing:border-box;
              padding:11px;
              border:1px solid #dfe5ed;
              border-radius:10px;
              font-family:inherit;
              font-size:12px;
              resize:vertical;
            "></textarea>

        </div>

        <div style="
          padding:11px;
          border-radius:9px;
          background:#f3f7ff;
          color:#53627a;
          font-size:10px;
          line-height:1.7;
        ">
          <strong>Aturan kemajuan:</strong>
          Posisi membaca akan maju jika Kelancaran, Tajwid, dan Makhraj masing-masing memperoleh minimal 2 bintang.
        </div>

        <button id="pq-save"
          type="submit"
          style="
            width:100%;
            min-height:48px;
            display:flex;
            align-items:center;
            justify-content:center;
            gap:8px;
            padding:12px;
            border:0;
            border-radius:11px;
            background:#246bfd;
            color:white;
            font-family:inherit;
            font-size:12px;
            font-weight:750;
            cursor:pointer;
          ">

          <i data-lucide="save"></i>
          Simpan Penilaian

        </button>

      </form>
    `;
  },

  /* =====================================
     FORM EVENTS
  ===================================== */

  bindAssessmentForm() {
    const form = document.getElementById("pq-form");
    if (!form) return;

    form.addEventListener("click", event => {
      const ratingButton = event.target.closest(
        "[data-rating-aspect][data-rating-value]"
      );

      if (ratingButton && !this.saving) {
        const aspect = ratingButton.dataset.ratingAspect;
        const value = Number(ratingButton.dataset.ratingValue);

        if (
          !["reading", "tajwid", "makhraj"].includes(aspect) ||
          ![1, 2, 3, 4].includes(value)
        ) return;

        this.draftRatings[aspect] = value;
        this.updateStarRow(aspect);
        return;
      }

      if (event.target.closest("#pq-add-segment")) {
        this.addSegment();
        return;
      }

      const removeButton = event.target.closest(
        ".pq-remove-segment"
      );

      if (removeButton) {
        this.removeSegment(Number(removeButton.dataset.index));
      }
    });

    form.addEventListener("change", event => {
      if (event.target.classList.contains("pq-segment-surah")) {
        this.updateSegmentAyahLimit(event.target);
      }
    });

    form.addEventListener("submit", event => {
      event.preventDefault();
      this.saveAssessment();
    });
  },

  getSegmentCount() {
    return document.querySelectorAll(
      "#pq-segments .pq-segment"
    ).length;
  },

  getSegmentValues() {
    const rows = [
      ...document.querySelectorAll("#pq-segments .pq-segment")
    ];

    return rows.map(row => ({
      surah_number: Number(
        row.querySelector(".pq-segment-surah")?.value
      ),
      start_ayah: Number(
        row.querySelector(".pq-segment-start")?.value
      ),
      end_ayah: Number(
        row.querySelector(".pq-segment-end")?.value
      )
    }));
  },

  addSegment() {
    if (this.readingSource !== "juz_amma") return;

    const container = document.getElementById("pq-segments");
    if (!container) return;

    const count = this.getSegmentCount();

    if (count >= 3) {
      this.showNotice(
        "Maksimal tiga bagian dalam satu penilaian Juz Amma.",
        {
          title: "Batas Bagian",
          type: "warning"
        }
      );
      return;
    }

    const previous = this.getSegmentValues().at(-1);

    if (!previous) return;

    // Urutan Juz Amma bergerak dari surah 114 menuju 78.
    const nextSurahNumber = previous.surah_number - 1;
    const nextSurah = this.getSurah(nextSurahNumber);

    if (!nextSurah || nextSurahNumber < 78) {
      this.showNotice(
        "Tidak ada surah berikutnya dalam urutan Juz Amma.",
        {
          title: "Batas Juz Amma",
          type: "warning"
        }
      );
      return;
    }

    const html = this.renderSegmentRow({
      surah_number: nextSurahNumber,
      start_ayah: 1,
      end_ayah: 1
    }, count, true);

    container.insertAdjacentHTML("beforeend", html);
  },

  removeSegment(index) {
    if (this.readingSource !== "juz_amma") return;
    if (index === 0) return;

    const rows = [
      ...document.querySelectorAll("#pq-segments .pq-segment")
    ];

    rows[index]?.remove();

    // Susun ulang nomor bagian setelah penghapusan.
    const container = document.getElementById("pq-segments");
    if (!container) return;

    const values = this.getSegmentValues();

    container.innerHTML = values.map((segment, i) =>
      this.renderSegmentRow(segment, i, true)
    ).join("");
  },

  updateSegmentAyahLimit(select) {
    const row = select.closest(".pq-segment");
    if (!row) return;

    const surah = this.getSurah(Number(select.value));
    if (!surah) return;

    const startInput = row.querySelector(".pq-segment-start");
    const endInput = row.querySelector(".pq-segment-end");

    [startInput, endInput].forEach(input => {
      if (!input) return;

      input.max = surah.ayah_count;

      if (Number(input.value) > surah.ayah_count) {
        input.value = surah.ayah_count;
      }
    });
  },

  /* =====================================
     VALIDATE SEGMENTS
  ===================================== */

  validateSegments(segments, position) {
    if (!Array.isArray(segments) || !segments.length) {
      return "Bagian bacaan belum diisi.";
    }

    if (this.readingSource === "mushaf" && segments.length !== 1) {
      return "Mode Mushaf hanya boleh menggunakan satu bagian.";
    }

    if (this.readingSource === "juz_amma" && segments.length > 3) {
      return "Juz Amma maksimal tiga bagian.";
    }

    if (
      Number(segments[0].surah_number) !== Number(position.surah_number) ||
      Number(segments[0].start_ayah) !== Number(position.ayah_number)
    ) {
      return "Bagian pertama harus dimulai dari posisi awal santri.";
    }

    for (let i = 0; i < segments.length; i++) {
      const segment = segments[i];
      const surah = this.getSurah(segment.surah_number);

      if (!surah) {
        return `Surah pada bagian ${i + 1} tidak valid.`;
      }

      if (
        !Number.isInteger(segment.start_ayah) ||
        !Number.isInteger(segment.end_ayah) ||
        segment.start_ayah < 1 ||
        segment.end_ayah < segment.start_ayah ||
        segment.end_ayah > Number(surah.ayah_count)
      ) {
        return `Rentang ayat bagian ${i + 1} tidak valid.`;
      }

      if (this.readingSource === "juz_amma") {
        if (
          segment.surah_number < 78 ||
          segment.surah_number > 114
        ) {
          return "Juz Amma hanya mencakup surah 78 sampai 114.";
        }

        if (i > 0) {
          const previous = segments[i - 1];

          if (segment.surah_number !== previous.surah_number - 1) {
            return "Urutan bagian Juz Amma harus berurutan dari surah yang lebih besar ke surah berikutnya.";
          }

          if (segment.start_ayah !== 1) {
            return "Bagian pada surah berikutnya harus dimulai dari ayat 1.";
          }
        }
      } else if (i > 0) {
        return "Mode Mushaf hanya mendukung satu bagian.";
      }
    }

    return null;
  },

  /* =====================================
     SAVE ASSESSMENT
  ===================================== */

  async saveAssessment() {
    if (this.saving) return;

    if (!this.isAuthorized()) {
      this.showNotice(
        "Akun tidak memiliki akses penilaian.",
        {
          title: "Akses Ditolak",
          type: "error"
        }
      );
      return;
    }

    const user = this.getUser();
    const student = this.getSelectedStudent();
    const position = student
      ? this.getCurrentPosition(student.id)
      : null;

    if (!user?.id || !this.getDB()) {
      this.showNotice(
        "Identitas akun atau koneksi Supabase tidak tersedia.",
        {
          title: "Koneksi Tidak Tersedia",
          type: "error"
        }
      );
      return;
    }

    if (!student || !position) {
      this.showNotice(
        "Santri atau posisi awal tidak tersedia.",
        {
          title: "Tidak Dapat Dinilai",
          type: "warning"
        }
      );
      return;
    }

    const readingStars = Number(this.draftRatings.reading);
    const tajwidStars = Number(this.draftRatings.tajwid);
    const makhrajStars = Number(this.draftRatings.makhraj);

    if (
      ![1, 2, 3, 4].includes(readingStars) ||
      ![1, 2, 3, 4].includes(tajwidStars) ||
      ![1, 2, 3, 4].includes(makhrajStars)
    ) {
      this.showNotice(
        "Silakan tentukan bintang Kelancaran, Tajwid, dan Makhraj.",
        {
          title: "Penilaian Belum Lengkap",
          type: "warning"
        }
      );
      return;
    }

    const sessionDate =
      document.getElementById("pq-date")?.value;

    if (!sessionDate || sessionDate > this.today()) {
      this.showNotice(
        "Tanggal penilaian tidak valid.",
        {
          title: "Tanggal Tidak Valid",
          type: "warning"
        }
      );
      return;
    }

    const segments = this.getSegmentValues();
    const segmentError = this.validateSegments(segments, position);

    if (segmentError) {
      this.showNotice(segmentError, {
        title: "Bagian Bacaan Tidak Valid",
        type: "warning"
      });
      return;
    }

    const generalNotes =
      document.getElementById("pq-notes")?.value.trim() || null;

    const firstSegment = segments[0];
    const lastSegment = segments[segments.length - 1];

    const button = document.getElementById("pq-save");

    this.saving = true;

    if (button) {
      button.disabled = true;
      button.innerHTML = `
        <i data-lucide="loader-circle"></i>
        Menyimpan...
      `;
      button.style.opacity = "0.7";
    }

    try {
      const db = this.getDB();

      const payload = {
        student_id: student.id,
        teacher_id: user.id,

        surah_number: firstSegment.surah_number,
        start_ayah: firstSegment.start_ayah,
        end_ayah: firstSegment.end_ayah,

        reading_stars: readingStars,
        tajwid_stars: tajwidStars,
        makhraj_stars: makhrajStars,

        // Hanya menggunakan satu kolom catatan umum.
        reading_notes: generalNotes,
        tajwid_notes: null,
        makhraj_notes: null,

        session_date: sessionDate,
        reading_source: this.readingSource
      };

      const { data: session, error: sessionError } = await db
        .from("quran_reading_sessions")
        .insert(payload)
        .select("id")
        .single();

      if (sessionError) throw sessionError;

      if (this.readingSource === "juz_amma") {
        const segmentPayload = segments.map((segment, index) => ({
          session_id: session.id,
          segment_order: index + 1,
          surah_number: segment.surah_number,
          start_ayah: segment.start_ayah,
          end_ayah: segment.end_ayah
        }));

        const { error: segmentError } = await db
          .from("quran_reading_segments")
          .insert(segmentPayload);

        if (segmentError) {
          throw new Error(
            "Penilaian tersimpan, tetapi rincian bagian Juz Amma gagal disimpan: " +
            segmentError.message
          );
        }
      }

      const eligibleToAdvance =
        readingStars >= 2 &&
        tajwidStars >= 2 &&
        makhrajStars >= 2;

      if (eligibleToAdvance) {
        const rpcName = this.readingSource === "mushaf"
          ? "advance_quran_position"
          : "advance_juz_amma_position";

        const { error: advanceError } = await db.rpc(rpcName, {
          p_session_id: session.id
        });

        if (advanceError) {
          throw new Error(
            "Penilaian tersimpan, tetapi posisi belum berhasil diperbarui: " +
            advanceError.message
          );
        }
      }

      this.showNotice(
        eligibleToAdvance
          ? "Penilaian berhasil disimpan dan posisi membaca berhasil diproses."
          : "Penilaian berhasil disimpan. Santri perlu mengulang bagian bacaan.",
        {
          title: "Penilaian Berhasil",
          type: "success"
        }
      );

      this.resetRatings();

      await this.loadData();

      // Pertahankan santri dan mode yang sedang dibuka.
      this.selectedStudentId = student.id;
      this.renderPage();

    } catch (error) {
      console.error(
        "Penilaian Al-Qur'an gagal disimpan:",
        error
      );

      this.showNotice(
        error.message || "Penilaian gagal disimpan.",
        {
          title: "Gagal Menyimpan",
          type: "error"
        }
      );

    } finally {
      this.saving = false;

      const currentButton = document.getElementById("pq-save");

      if (currentButton) {
        currentButton.disabled = false;
        currentButton.innerHTML = `
          <i data-lucide="save"></i>
          Simpan Penilaian
        `;
        currentButton.style.opacity = "1";
        this.refreshIcons();
      }
    }
  },

  /* =====================================
     LOAD HISTORY
  ===================================== */

  async loadHistory(studentId) {
    const container = document.getElementById("pq-history");
    if (!container) return;

    try {
      const { data, error } = await this.getDB()
        .from("quran_reading_sessions")
        .select(`
          id,
          surah_number,
          start_ayah,
          end_ayah,
          reading_stars,
          tajwid_stars,
          makhraj_stars,
          reading_notes,
          session_date,
          reading_source,
          created_at
        `)
        .eq("student_id", studentId)
        .order("session_date", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(20);

      if (error) throw error;

      if (
        String(this.selectedStudentId) !== String(studentId)
      ) return;

      this.renderHistory(data || []);

    } catch (error) {
      console.error("Gagal memuat riwayat Al-Qur'an:", error);

      const current = document.getElementById("pq-history");

      if (current) {
        current.innerHTML = `
          <p style="
            padding:12px;
            border-radius:10px;
            background:#fff3f3;
            color:#b84040;
            font-size:11px;
            line-height:1.6;
          ">
            Riwayat belum dapat dimuat.
            <br>
            ${this.escapeHTML(error.message || "")}
          </p>
        `;
      }
    }
  },

  /* =====================================
     HISTORY DISPLAY
  ===================================== */

  renderHistoryStars(value) {
    const stars = Number(value || 0);

    if (stars < 1 || stars > 4) return "-";

    return `
      <span style="
        color:#F5A623;
        font-size:15px;
        letter-spacing:1px;
        white-space:nowrap;
      ">
        ${"★".repeat(stars)}
        <span style="color:#D5DCE6;">
          ${"★".repeat(4 - stars)}
        </span>
      </span>
    `;
  },

  renderHistory(history) {
    const container = document.getElementById("pq-history");
    if (!container) return;

    if (!history.length) {
      container.innerHTML = `
        <div style="
          padding:20px;
          border:1px dashed #dfe5ed;
          border-radius:12px;
          text-align:center;
          color:#8995a8;
          font-size:11px;
        ">
          Belum ada riwayat penilaian Al-Qur'an.
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div style="
        display:flex;
        flex-direction:column;
        gap:10px;
      ">

        ${history.map(item => `
          <article style="
            padding:14px;
            border:1px solid #e8edf5;
            border-radius:12px;
            background:white;
          ">

            <div style="
              display:flex;
              justify-content:space-between;
              align-items:flex-start;
              gap:10px;
            ">

              <strong style="
                color:#263650;
                font-size:12px;
              ">
                ${this.escapeHTML(this.getSurahName(item.surah_number))}
              </strong>

              <span style="
                color:#8995a8;
                font-size:10px;
                white-space:nowrap;
              ">
                ${this.formatDate(item.session_date)}
              </span>

            </div>

            <div style="
              margin-top:5px;
              color:#53627a;
              font-size:11px;
            ">
              Ayat ${item.start_ayah}–${item.end_ayah}
              · ${item.reading_source === "juz_amma" ? "Juz Amma" : "Mushaf"}
            </div>

            <div style="
              display:flex;
              flex-direction:column;
              gap:5px;
              margin-top:12px;
            ">

              <div style="
                display:flex;
                justify-content:space-between;
                align-items:center;
              ">
                <span style="font-size:11px;color:#53627a;">
                  Kelancaran
                </span>
                ${this.renderHistoryStars(item.reading_stars)}
              </div>

              <div style="
                display:flex;
                justify-content:space-between;
                align-items:center;
              ">
                <span style="font-size:11px;color:#53627a;">
                  Tajwid
                </span>
                ${this.renderHistoryStars(item.tajwid_stars)}
              </div>

              <div style="
                display:flex;
                justify-content:space-between;
                align-items:center;
              ">
                <span style="font-size:11px;color:#53627a;">
                  Makhraj
                </span>
                ${this.renderHistoryStars(item.makhraj_stars)}
              </div>

            </div>

            ${item.reading_notes ? `
              <div style="
                margin-top:10px;
                color:#53627a;
                font-size:11px;
                line-height:1.6;
              ">
                <strong>Catatan Umum:</strong>
                ${this.escapeHTML(item.reading_notes)}
              </div>
            ` : ""}

          </article>
        `).join("")}

      </div>
    `;
  }
};
