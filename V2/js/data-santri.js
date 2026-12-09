
/* =========================================
   THOLABUL ILMI V2
   MODUL DATA SANTRI
   PREMIUM PROFILE + FULL PAGE EDITOR
   SCHOOL + MULTI CURRICULUM PROGRAM
   SUPABASE CRUD
========================================= */

window.DataSantri = {

  students: [],
  streams: [],
  studentStreams: [],

  searchKeyword: "",
  statusFilter: "semua",
  loading: false,
  saving: false,
  editingId: null,
  returnView: "list",

  /* =====================================
     HELPER
  ===================================== */

  escape(value) {
    return window.App.escapeHTML(value ?? "");
  },

  getStudent(id) {
    return this.students.find(item => item.id === id);
  },

  getInitials(name) {
    return window.App.getInitials(name || "Santri");
  },

  formatDate(value) {
    if (!value) return "Belum diisi";

    const date = new Date(value + "T00:00:00");

    if (Number.isNaN(date.getTime())) return "Belum diisi";

    return date.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  },

  formatYear(value) {
    return value ? String(value) : "—";
  },

  statusLabel(status) {
    const labels = {
      aktif: "Aktif",
      nonaktif: "Nonaktif",
      lulus: "Lulus"
    };

    return labels[status] || "Belum ditentukan";
  },

  genderLabel(gender) {
    const labels = {
      laki_laki: "Laki-laki",
      perempuan: "Perempuan"
    };

    return labels[gender] || "Belum diisi";
  },

  getActiveStreams(studentId) {
    const activeIds = this.studentStreams
      .filter(item =>
        item.student_id === studentId &&
        !item.ended_at
      )
      .map(item => Number(item.stream_id));

    return this.streams.filter(stream =>
      activeIds.includes(Number(stream.id))
    );
  },

  getSelectedStreamIds(studentId) {
    return this.studentStreams
      .filter(item =>
        item.student_id === studentId &&
        !item.ended_at
      )
      .map(item => Number(item.stream_id));
  },

  refreshIcons() {
    if (window.lucide) window.lucide.createIcons();
  },

  /* =====================================
     STYLE
  ===================================== */

  ensureStyles() {
    if (document.getElementById("data-santri-styles")) return;

    const style = document.createElement("style");
    style.id = "data-santri-styles";

    style.textContent = `
      .ds-page {
        width: 100%;
        max-width: 1120px;
        margin: 0 auto;
        padding: 28px 24px 120px;
        color: #172033;
        box-sizing: border-box;
      }

      .ds-page * {
        box-sizing: border-box;
      }

      .ds-heading {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        margin-bottom: 25px;
      }

      .ds-heading h1 {
        margin: 0;
        font-size: 27px;
        font-weight: 800;
        letter-spacing: -.7px;
      }

      .ds-eyebrow {
        display: block;
        color: #64748b;
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 1.5px;
        margin-bottom: 7px;
      }

      .ds-heading p {
        margin: 7px 0 0;
        color: #8290a3;
        font-size: 13px;
      }

      .ds-primary {
        display: inline-flex;
        justify-content: center;
        align-items: center;
        gap: 8px;
        min-height: 46px;
        padding: 0 18px;
        border: 0;
        border-radius: 12px;
        background: #2459d3;
        color: white;
        font-size: 12px;
        font-weight: 750;
        cursor: pointer;
        transition: .2s;
        white-space: nowrap;
        flex-shrink: 0;
      }

      .ds-primary:hover {
        background: #1949b7;
        transform: translateY(-1px);
        box-shadow: 0 5px 15px rgba(36, 89, 211, .2);
      }

      .ds-primary:active {
        transform: scale(.97);
      }

      .ds-summary {
        display: flex;
        align-items: center;
        gap: 15px;
        padding: 19px;
        margin-bottom: 20px;
        background: white;
        border: 1px solid #e9eef5;
        border-radius: 17px;
        box-shadow: 0 5px 18px rgba(15, 23, 42, .035);
      }

      .ds-summary-icon {
        width: 48px;
        height: 48px;
        display: grid;
        place-items: center;
        flex-shrink: 0;
        border-radius: 14px;
        background: #edf3ff;
        color: #2459d3;
      }

      .ds-summary span {
        display: block;
        color: #8490a1;
        font-size: 12px;
      }

      .ds-summary strong {
        display: block;
        margin-top: 3px;
        font-size: 25px;
        font-weight: 800;
      }

      .ds-toolbar {
        display: flex;
        gap: 10px;
        margin-bottom: 15px;
      }

      .ds-search {
        display: flex;
        align-items: center;
        gap: 10px;
        flex: 1;
        min-width: 0;
        height: 47px;
        padding: 0 14px;
        border: 1px solid #e5eaf1;
        border-radius: 12px;
        background: white;
        color: #94a3b8;
      }

      .ds-search input {
        width: 100%;
        min-width: 0;
        border: 0;
        outline: 0;
        background: transparent;
        color: #172033;
        font: inherit;
        font-size: 13px;
      }

      .ds-refresh {
        width: 47px;
        height: 47px;
        display: grid;
        place-items: center;
        border: 1px solid #e5eaf1;
        border-radius: 12px;
        background: white;
        color: #475569;
        cursor: pointer;
      }

      .ds-filters {
        display: flex;
        gap: 8px;
        overflow-x: auto;
        margin-bottom: 17px;
        padding-bottom: 3px;
      }

      .ds-filter {
        flex-shrink: 0;
        padding: 8px 14px;
        border: 1px solid #e5eaf1;
        border-radius: 30px;
        background: white;
        color: #64748b;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
      }

      .ds-filter.active {
        border-color: #2459d3;
        background: #edf3ff;
        color: #2459d3;
      }

      .ds-list {
        display: grid;
        gap: 11px;
      }

      .ds-student-card {
        display: flex;
        align-items: center;
        gap: 14px;
        padding: 15px;
        border: 1px solid #e9eef5;
        border-radius: 15px;
        background: white;
        cursor: pointer;
        transition: .2s;
      }

      .ds-student-card:hover {
        border-color: #cbd9f4;
        box-shadow: 0 6px 20px rgba(15, 23, 42, .05);
        transform: translateY(-1px);
      }

      .ds-avatar {
        width: 47px;
        height: 47px;
        display: grid;
        place-items: center;
        flex-shrink: 0;
        border-radius: 15px;
        background: linear-gradient(145deg, #e7efff, #dce7ff);
        color: #2856ad;
        font-size: 15px;
        font-weight: 850;
      }

      .ds-student-info {
        flex: 1;
        min-width: 0;
      }

      .ds-student-info strong {
        display: block;
        overflow: hidden;
        color: #1e293b;
        font-size: 13px;
        font-weight: 800;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .ds-student-info small {
        display: block;
        margin-top: 5px;
        color: #94a0b1;
        font-size: 11px;
      }

      .ds-status {
        display: inline-flex;
        align-items: center;
        padding: 6px 10px;
        border-radius: 30px;
        font-size: 10px;
        font-weight: 800;
        white-space: nowrap;
      }

      .ds-status.aktif {
        background: #e5f8ed;
        color: #16834a;
      }

      .ds-status.nonaktif {
        background: #f1f3f6;
        color: #64748b;
      }

      .ds-status.lulus {
        background: #e8f0ff;
        color: #2859ba;
      }

      .ds-arrow {
        color: #a5afbd;
        flex-shrink: 0;
      }

      .ds-empty {
        padding: 40px 18px;
        border: 1px dashed #dbe2ec;
        border-radius: 16px;
        background: white;
        color: #8995a7;
        text-align: center;
        font-size: 13px;
      }

      .ds-back {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 20px;
        padding: 8px 0;
        border: 0;
        background: transparent;
        color: #64748b;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
      }

      .ds-detail-hero {
        position: relative;
        overflow: hidden;
        display: flex;
        align-items: center;
        gap: 20px;
        padding: 27px;
        margin-bottom: 20px;
        border: 1px solid #e8edf5;
        border-radius: 21px;
        background: linear-gradient(120deg, #ffffff 0%, #f3f7ff 100%);
      }

      .ds-detail-hero::after {
        content: "";
        position: absolute;
        width: 190px;
        height: 190px;
        top: -105px;
        right: -55px;
        border-radius: 50%;
        background: rgba(65, 111, 210, .07);
      }

      .ds-detail-avatar {
        width: 82px;
        height: 82px;
        display: grid;
        place-items: center;
        flex-shrink: 0;
        border: 5px solid white;
        border-radius: 25px;
        background: linear-gradient(145deg, #dce8ff, #c6d8ff);
        color: #2856ad;
        font-size: 25px;
        font-weight: 850;
        box-shadow: 0 5px 17px rgba(30, 64, 130, .1);
      }

      .ds-detail-identity {
        flex: 1;
        min-width: 0;
      }

      .ds-detail-identity h1 {
        margin: 0 0 7px;
        color: #172033;
        font-size: 23px;
        font-weight: 850;
        letter-spacing: -.5px;
        overflow-wrap: anywhere;
      }

      .ds-detail-number {
        color: #7c8ba1;
        font-size: 12px;
      }

      .ds-detail-status {
        margin-top: 12px;
      }

      .ds-edit-profile {
        position: relative;
        z-index: 1;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        min-height: 42px;
        padding: 0 15px;
        border: 1px solid #dce5f4;
        border-radius: 11px;
        background: white;
        color: #2859ba;
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
        white-space: nowrap;
      }

      .ds-section {
        margin-bottom: 17px;
        padding: 21px;
        border: 1px solid #e9eef5;
        border-radius: 17px;
        background: white;
        box-shadow: 0 4px 15px rgba(15, 23, 42, .025);
      }

      .ds-section-heading {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-bottom: 19px;
      }

      .ds-section-icon {
        width: 35px;
        height: 35px;
        display: grid;
        place-items: center;
        border-radius: 11px;
        background: #edf3ff;
        color: #2859ba;
      }

      .ds-section-heading h3 {
        margin: 0;
        color: #263449;
        font-size: 14px;
        font-weight: 800;
      }

      .ds-section-heading p {
        margin: 4px 0 0;
        color: #94a0b1;
        font-size: 10px;
      }

      .ds-info-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 18px 24px;
      }

      .ds-info-item span {
        display: block;
        margin-bottom: 6px;
        color: #94a0b1;
        font-size: 10px;
        font-weight: 700;
      }

      .ds-info-item strong {
        display: block;
        color: #334155;
        font-size: 13px;
        font-weight: 750;
        overflow-wrap: anywhere;
      }

      .ds-notes {
        min-height: 48px;
        padding: 13px 15px;
        border-radius: 11px;
        background: #f7f9fc;
        color: #536176;
        font-size: 12px;
        line-height: 1.7;
        white-space: pre-wrap;
        overflow-wrap: anywhere;
      }

      .ds-editor-heading {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 15px;
        margin-bottom: 22px;
      }

      .ds-editor-heading h1 {
        margin: 0;
        color: #172033;
        font-size: 24px;
        font-weight: 850;
        letter-spacing: -.5px;
      }

      .ds-editor-heading p {
        margin: 6px 0 0;
        color: #8490a1;
        font-size: 12px;
      }

      .ds-editor-card {
        padding: 24px;
        margin-bottom: 18px;
        border: 1px solid #e8edf4;
        border-radius: 18px;
        background: white;
        box-shadow: 0 5px 18px rgba(15, 23, 42, .025);
      }

      .ds-editor-section-title {
        display: flex;
        align-items: center;
        gap: 11px;
        padding-bottom: 17px;
        margin-bottom: 20px;
        border-bottom: 1px solid #eef1f5;
      }

      .ds-editor-section-title .ds-section-icon {
        flex-shrink: 0;
      }

      .ds-editor-section-title h3 {
        margin: 0;
        color: #263449;
        font-size: 14px;
        font-weight: 800;
      }

      .ds-editor-section-title p {
        margin: 4px 0 0;
        color: #94a0b1;
        font-size: 10px;
      }

      .ds-form-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 18px;
      }

      .ds-field {
        min-width: 0;
        margin-bottom: 17px;
      }

      .ds-field:last-child {
        margin-bottom: 0;
      }

      .ds-field.full {
        grid-column: 1 / -1;
      }

      .ds-field label {
        display: block;
        margin-bottom: 8px;
        color: #475569;
        font-size: 11px;
        font-weight: 800;
      }

      .ds-field label span {
        color: #dc5555;
      }

      .ds-field input,
      .ds-field select,
      .ds-field textarea {
        display: block;
        width: 100%;
        min-height: 45px;
        padding: 11px 13px;
        border: 1px solid #e1e7ef;
        border-radius: 11px;
        outline: none;
        background: #fff;
        color: #263449;
        font: inherit;
        font-size: 12px;
        transition: .2s;
      }

      .ds-field textarea {
        min-height: 105px;
        resize: vertical;
        line-height: 1.6;
      }

      .ds-field input:focus,
      .ds-field select:focus,
      .ds-field textarea:focus {
        border-color: #7397e5;
        box-shadow: 0 0 0 3px rgba(37, 89, 211, .09);
      }

      .ds-field input::placeholder,
      .ds-field textarea::placeholder {
        color: #b0bac8;
      }

      .ds-school-box {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 16px;
      }

      .ds-stream-list {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
      }

      .ds-stream-option {
        display: flex;
        align-items: center;
        gap: 10px;
        min-height: 60px;
        padding: 12px;
        border: 1px solid #e1e7ef;
        border-radius: 12px;
        background: #fff;
        cursor: pointer;
        transition: .2s;
      }

      .ds-stream-option:has(input:checked) {
        border-color: #7397e5;
        background: #f1f5ff;
      }

      .ds-stream-option input {
        width: 17px;
        height: 17px;
        min-height: auto;
        padding: 0;
        accent-color: #2459d3;
        flex-shrink: 0;
      }

      .ds-stream-option strong {
        display: block;
        color: #334155;
        font-size: 12px;
      }

      .ds-stream-option small {
        display: block;
        margin-top: 4px;
        color: #94a0b1;
        font-size: 10px;
        line-height: 1.4;
      }

      .ds-stream-tags {
        display: flex;
        flex-wrap: wrap;
        gap: 7px;
      }

      .ds-stream-tag {
        display: inline-flex;
        padding: 7px 11px;
        border-radius: 30px;
        background: #edf3ff;
        color: #2859ba;
        font-size: 11px;
        font-weight: 750;
      }

      .ds-editor-actions {
        display: flex;
        justify-content: flex-end;
        align-items: center;
        gap: 10px;
        padding: 17px 0 5px;
      }

      .ds-cancel {
        min-height: 44px;
        padding: 0 18px;
        border: 1px solid #e1e7ef;
        border-radius: 11px;
        background: white;
        color: #64748b;
        font-size: 12px;
        font-weight: 750;
        cursor: pointer;
      }

      .ds-save {
        min-height: 44px;
        padding: 0 21px;
        border: 0;
        border-radius: 11px;
        background: #2459d3;
        color: white;
        font-size: 12px;
        font-weight: 800;
        cursor: pointer;
      }

      .ds-save:disabled {
        opacity: .6;
        cursor: wait;
      }

      @media (max-width: 650px) {
        .ds-page {
          padding: 21px 15px 115px;
        }

        .ds-heading {
          align-items: flex-start;
          flex-wrap: wrap;
        }

        .ds-heading h1 {
          font-size: 23px;
        }

        .ds-heading p {
          font-size: 11px;
        }

        .ds-primary {
          width: 100%;
          min-height: 44px;
          padding: 0 12px;
          font-size: 12px;
        }

        .ds-detail-hero {
          align-items: flex-start;
          flex-wrap: wrap;
          gap: 14px;
          padding: 19px;
        }

        .ds-detail-avatar {
          width: 65px;
          height: 65px;
          border-radius: 19px;
          font-size: 21px;
        }

        .ds-detail-identity h1 {
          font-size: 19px;
        }

        .ds-edit-profile {
          width: 100%;
        }

        .ds-section {
          padding: 17px;
        }

        .ds-info-grid {
          gap: 17px 13px;
        }

        .ds-editor-card {
          padding: 18px;
        }

        .ds-form-grid {
          grid-template-columns: 1fr;
          gap: 0;
        }

        .ds-field.full {
          grid-column: auto;
        }

        .ds-editor-heading h1 {
          font-size: 21px;
        }

        .ds-editor-actions {
          display: grid;
          grid-template-columns: 1fr 1.4fr;
        }

        .ds-cancel,
        .ds-save {
          width: 100%;
          padding: 0 10px;
        }

        .ds-school-box,
        .ds-stream-list {
          grid-template-columns: 1fr;
        }
      }
    `;

    document.head.appendChild(style);
  },

  /* =====================================
     HALAMAN UTAMA
  ===================================== */

  async render() {
    const container = document.getElementById("app-content");
    if (!container) return;

    this.ensureStyles();

    if (window.App?.currentUser?.role !== "admin") {
      container.innerHTML = `
        <section class="ds-page">
          <div class="ds-empty">
            Anda tidak memiliki akses ke halaman ini.
          </div>
        </section>
      `;
      return;
    }

    container.innerHTML = `
      <section class="ds-page">

        <header class="ds-heading">
          <div>
            <span class="ds-eyebrow">MANAJEMEN DATA</span>
            <h1>Data Santri</h1>
            <p>Kelola informasi dan data santri Tholabul Ilmi.</p>
          </div>

          <button
            type="button"
            class="ds-primary"
            id="ds-add"
          >
            <i data-lucide="plus"></i>
            Tambah Santri
          </button>
        </header>

        <div class="ds-summary">
          <div class="ds-summary-icon">
            <i data-lucide="users-round"></i>
          </div>
          <div>
            <span>Total Data Santri</span>
            <strong id="ds-total">0</strong>
          </div>
        </div>

        <div class="ds-toolbar">
          <div class="ds-search">
            <i data-lucide="search"></i>
            <input
              id="ds-search"
              type="search"
              placeholder="Cari nama atau nomor santri..."
              autocomplete="off"
            >
          </div>

          <button
            type="button"
            class="ds-refresh"
            id="ds-refresh"
            title="Muat ulang"
          >
            <i data-lucide="refresh-cw"></i>
          </button>
        </div>

        <div class="ds-filters">
          <button class="ds-filter active" data-filter="semua">Semua</button>
          <button class="ds-filter" data-filter="aktif">Aktif</button>
          <button class="ds-filter" data-filter="nonaktif">Nonaktif</button>
          <button class="ds-filter" data-filter="lulus">Lulus</button>
        </div>

        <div class="ds-list" id="ds-list">
          <div class="ds-empty">Memuat data santri...</div>
        </div>

      </section>
    `;

    document.getElementById("ds-add")
      ?.addEventListener("click", () => this.showForm());

    document.getElementById("ds-refresh")
      ?.addEventListener("click", () => this.load());

    document.getElementById("ds-search")
      ?.addEventListener("input", event => {
        this.searchKeyword = event.target.value.toLowerCase().trim();
        this.renderList();
      });

    document.querySelectorAll("[data-filter]").forEach(button => {
      button.addEventListener("click", () => {
        this.statusFilter = button.dataset.filter;

        document.querySelectorAll("[data-filter]").forEach(item => {
          item.classList.toggle(
            "active",
            item.dataset.filter === this.statusFilter
          );
        });

        this.renderList();
      });
    });

    this.refreshIcons();
    await this.load();
  },

  /* =====================================
     AMBIL DATA SUPABASE
  ===================================== */

  async load() {
    const list = document.getElementById("ds-list");

    if (!window.db) {
      if (list) {
        list.innerHTML = `
          <div class="ds-empty">
            Koneksi database belum tersedia.
          </div>
        `;
      }
      return;
    }

    if (list) {
      list.innerHTML = `
        <div class="ds-empty">Memuat data santri...</div>
      `;
    }

    try {
      const [
        studentResult,
        streamResult,
        assignmentResult
      ] = await Promise.all([

        window.db
          .from("students")
          .select(`
            id,
            student_number,
            full_name,
            birth_date,
            gender,
            status,
            notes,
            registration_year,
            school_name,
            school_class,
            created_at
          `)
          .order("created_at", { ascending: false }),

        window.db
          .from("curriculum_streams")
          .select("id, name, description")
          .order("id"),

        window.db
          .from("student_curriculum_streams")
          .select(`
            id,
            student_id,
            stream_id,
            assigned_at,
            ended_at
          `)
      ]);

      if (studentResult.error) throw studentResult.error;
      if (streamResult.error) throw streamResult.error;
      if (assignmentResult.error) throw assignmentResult.error;

      this.students = studentResult.data || [];
      this.streams = streamResult.data || [];
      this.studentStreams = assignmentResult.data || [];

      const total = document.getElementById("ds-total");

      if (total) {
        total.textContent = this.students.length;
      }

      this.renderList();

    } catch (error) {
      console.error("Gagal memuat data santri:", error);

      if (list) {
        list.innerHTML = `
          <div class="ds-empty">
            Gagal mengambil data santri.<br>
            ${this.escape(error.message)}
          </div>
        `;
      }
    }
  },

  /* =====================================
     TAMPILKAN DAFTAR
  ===================================== */

  renderList() {
    const list = document.getElementById("ds-list");
    if (!list) return;

    const keyword = this.searchKeyword;

    const filtered = this.students.filter(student => {
      const name = (student.full_name || "").toLowerCase();
      const number = (student.student_number || "").toLowerCase();

      const matchesKeyword =
        name.includes(keyword) || number.includes(keyword);

      const matchesStatus =
        this.statusFilter === "semua" ||
        student.status === this.statusFilter;

      return matchesKeyword && matchesStatus;
    });

    if (!filtered.length) {
      list.innerHTML = `
        <div class="ds-empty">
          ${keyword || this.statusFilter !== "semua"
            ? "Data santri yang dicari tidak ditemukan."
            : "Belum ada data santri. Silakan tambahkan santri pertama."}
        </div>
      `;
      return;
    }

    list.innerHTML = filtered.map(student => `
      <article
        class="ds-student-card"
        data-open-student="${this.escape(student.id)}"
        tabindex="0"
        role="button"
      >
        <div class="ds-avatar">
          ${this.escape(this.getInitials(student.full_name))}
        </div>

        <div class="ds-student-info">
          <strong>${this.escape(student.full_name)}</strong>
          <small>${this.escape(student.student_number || "Nomor belum tersedia")}</small>
        </div>

        <span class="ds-status ${this.escape(student.status || "aktif")}">
          ${this.escape(this.statusLabel(student.status || "aktif"))}
        </span>

        <i class="ds-arrow" data-lucide="chevron-right"></i>
      </article>
    `).join("");

    list.querySelectorAll("[data-open-student]").forEach(card => {
      card.addEventListener("click", () => {
        this.showDetail(card.dataset.openStudent);
      });

      card.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          this.showDetail(card.dataset.openStudent);
        }
      });
    });

    this.refreshIcons();
  },

  /* =====================================
     HALAMAN PROFIL SANTRI
  ===================================== */

  showDetail(id) {
    const student = this.getStudent(id);
    if (!student) return;

    const container = document.getElementById("app-content");
    if (!container) return;

    this.ensureStyles();

    const activeStreams = this.getActiveStreams(student.id);

    container.innerHTML = `
      <section class="ds-page">

        <button class="ds-back" id="ds-back">
          <i data-lucide="arrow-left"></i>
          Kembali ke Data Santri
        </button>

        <div class="ds-detail-hero">

          <div class="ds-detail-avatar">
            ${this.escape(this.getInitials(student.full_name))}
          </div>

          <div class="ds-detail-identity">
            <h1>${this.escape(student.full_name)}</h1>

            <div class="ds-detail-number">
              Nomor Induk: ${this.escape(student.student_number || "—")}
            </div>

            <div class="ds-detail-status">
              <span class="ds-status ${this.escape(student.status || "aktif")}">
                ${this.escape(this.statusLabel(student.status || "aktif"))}
              </span>
            </div>
          </div>

          <button class="ds-edit-profile" id="ds-edit">
            <i data-lucide="pencil"></i>
            Edit Profil
          </button>

        </div>

        <section class="ds-section">
          <div class="ds-section-heading">
            <div class="ds-section-icon">
              <i data-lucide="user-round"></i>
            </div>
            <div>
              <h3>Informasi Pribadi</h3>
              <p>Identitas dan informasi dasar santri</p>
            </div>
          </div>

          <div class="ds-info-grid">

            <div class="ds-info-item">
              <span>Nama Lengkap</span>
              <strong>${this.escape(student.full_name)}</strong>
            </div>

            <div class="ds-info-item">
              <span>Nomor Induk Santri</span>
              <strong>${this.escape(student.student_number || "—")}</strong>
            </div>

            <div class="ds-info-item">
              <span>Tanggal Lahir</span>
              <strong>${this.escape(this.formatDate(student.birth_date))}</strong>
            </div>

            <div class="ds-info-item">
              <span>Jenis Kelamin</span>
              <strong>${this.escape(this.genderLabel(student.gender))}</strong>
            </div>

            <div class="ds-info-item">
              <span>Status Santri</span>
              <strong>${this.escape(this.statusLabel(student.status))}</strong>
            </div>

            <div class="ds-info-item">
              <span>Tahun Pendaftaran</span>
              <strong>${this.escape(this.formatYear(student.registration_year))}</strong>
            </div>

          </div>
        </section>

        <section class="ds-section">
          <div class="ds-section-heading">
            <div class="ds-section-icon">
              <i data-lucide="graduation-cap"></i>
            </div>
            <div>
              <h3>Pendidikan dan Program</h3>
              <p>Informasi sekolah dan program belajar santri</p>
            </div>
          </div>

          <div class="ds-info-grid">

            <div class="ds-info-item">
              <span>Nama Sekolah</span>
              <strong>${this.escape(student.school_name || "Belum diisi")}</strong>
            </div>

            <div class="ds-info-item">
              <span>Kelas Sekolah</span>
              <strong>${this.escape(student.school_class || "Belum diisi")}</strong>
            </div>

            <div class="ds-info-item" style="grid-column:1/-1">
              <span>Program Belajar Aktif</span>

              <div class="ds-stream-tags">
                ${
                  activeStreams.length
                    ? activeStreams.map(stream => `
                        <span class="ds-stream-tag">
                          ${this.escape(stream.name)}
                        </span>
                      `).join("")
                    : '<span style="color:#94a0b1;font-size:12px">Belum ada program belajar</span>'
                }
              </div>
            </div>

          </div>
        </section>

        <section class="ds-section">
          <div class="ds-section-heading">
            <div class="ds-section-icon">
              <i data-lucide="notebook-pen"></i>
            </div>
            <div>
              <h3>Catatan Santri</h3>
              <p>Informasi tambahan mengenai santri</p>
            </div>
          </div>

          <div class="ds-notes">
            ${student.notes
              ? this.escape(student.notes)
              : "Belum ada catatan tambahan untuk santri ini."}
          </div>
        </section>

        <section class="ds-section">
          <div class="ds-section-heading">
            <div class="ds-section-icon">
              <i data-lucide="book-open-check"></i>
            </div>
            <div>
              <h3>Riwayat Pembelajaran</h3>
              <p>Perkembangan kegiatan belajar santri</p>
            </div>
          </div>

          <div class="ds-notes">
            Riwayat pembelajaran akan ditampilkan setelah modul pembelajaran diaktifkan.
          </div>
        </section>

      </section>
    `;

    document.getElementById("ds-back")
      ?.addEventListener("click", () => this.render());

    document.getElementById("ds-edit")
      ?.addEventListener("click", () => this.showForm(id));

    this.refreshIcons();
  },

  /* =====================================
     HALAMAN TAMBAH / EDIT SANTRI
  ===================================== */

  showForm(id = null) {
    const student = id ? this.getStudent(id) : null;

    if (id && !student) {
      alert("Data santri tidak ditemukan.");
      return;
    }

    this.editingId = id;
    this.returnView = id ? "detail" : "list";

    const container = document.getElementById("app-content");
    if (!container) return;

    this.ensureStyles();

    container.innerHTML = `
      <section class="ds-page">

        <button class="ds-back" id="ds-form-back">
          <i data-lucide="arrow-left"></i>
          ${student ? "Kembali ke Profil Santri" : "Kembali ke Data Santri"}
        </button>

        <header class="ds-editor-heading">
          <div>
            <span class="ds-eyebrow">MANAJEMEN SANTRI</span>
            <h1>${student ? "Edit Profil Santri" : "Tambah Santri Baru"}</h1>
            <p>
              ${student
                ? "Perbarui informasi dan identitas santri."
                : "Lengkapi informasi untuk mendaftarkan santri baru."}
            </p>
          </div>
        </header>

        <form id="ds-form">

          <section class="ds-editor-card">

            <div class="ds-editor-section-title">
              <div class="ds-section-icon">
                <i data-lucide="user-round"></i>
              </div>
              <div>
                <h3>Informasi Pribadi</h3>
                <p>Identitas dasar santri</p>
              </div>
            </div>

            <div class="ds-form-grid">

              <div class="ds-field full">
                <label>Nama Lengkap <span>*</span></label>
                <input
                  name="full_name"
                  type="text"
                  required
                  maxlength="150"
                  placeholder="Masukkan nama lengkap santri"
                  value="${this.escape(student?.full_name || "")}"
                >
              </div>

              <div class="ds-field">
                <label>Tanggal Lahir</label>
                <input
                  name="birth_date"
                  type="date"
                  value="${this.escape(student?.birth_date || "")}"
                >
              </div>

              <div class="ds-field">
                <label>Jenis Kelamin</label>
                <select name="gender">
                  <option value="">Pilih jenis kelamin</option>
                  <option value="laki_laki" ${student?.gender === "laki_laki" ? "selected" : ""}>
                    Laki-laki
                  </option>
                  <option value="perempuan" ${student?.gender === "perempuan" ? "selected" : ""}>
                    Perempuan
                  </option>
                </select>
              </div>

            </div>
          </section>

          <section class="ds-editor-card">

            <div class="ds-editor-section-title">
              <div class="ds-section-icon">
                <i data-lucide="school"></i>
              </div>
              <div>
                <h3>Pendidikan dan Program Belajar</h3>
                <p>Data sekolah dan program yang diikuti santri</p>
              </div>
            </div>

            <div class="ds-form-grid">

              <div class="ds-field">
                <label>Nama Sekolah</label>
                <input
                  name="school_name"
                  type="text"
                  maxlength="150"
                  placeholder="Contoh: SD Negeri 1"
                  value="${this.escape(student?.school_name || "")}"
                >
              </div>

              <div class="ds-field">
                <label>Kelas Sekolah</label>
                <input
                  name="school_class"
                  type="text"
                  maxlength="50"
                  placeholder="Contoh: Kelas 3"
                  value="${this.escape(student?.school_class || "")}"
                >
              </div>

              <div class="ds-field full">
                <label>Program Belajar</label>

                <div class="ds-stream-list">
                  ${
                    this.streams.length
                      ? this.streams.map(stream => {
                          const selectedIds = student
                            ? this.getSelectedStreamIds(student.id)
                            : [];

                          const checked = selectedIds.includes(Number(stream.id));

                          return `
                            <label class="ds-stream-option">
                              <input
                                type="checkbox"
                                name="stream_ids"
                                value="${this.escape(stream.id)}"
                                ${checked ? "checked" : ""}
                              >
                              <span>
                                <strong>${this.escape(stream.name)}</strong>
                                <small>${this.escape(stream.description || "Program belajar")}</small>
                              </span>
                            </label>
                          `;
                        }).join("")
                      : '<div class="ds-empty">Belum ada program belajar tersedia.</div>'
                  }
                </div>

                <small style="display:block;margin-top:9px;color:#94a0b1;font-size:10px">
                  Kamu bisa memilih lebih dari satu program.
                </small>
              </div>

            </div>
          </section>

          <section class="ds-editor-card">

            <div class="ds-editor-section-title">
              <div class="ds-section-icon">
                <i data-lucide="clipboard-list"></i>
              </div>
              <div>
                <h3>Status Santri</h3>
                <p>Pengaturan status keaktifan</p>
              </div>
            </div>

            <div class="ds-form-grid">

              <div class="ds-field">
                <label>Status</label>
                <select name="status">
                  <option value="aktif" ${!student || student.status === "aktif" ? "selected" : ""}>
                    Aktif
                  </option>
                  <option value="nonaktif" ${student?.status === "nonaktif" ? "selected" : ""}>
                    Nonaktif
                  </option>
                  <option value="lulus" ${student?.status === "lulus" ? "selected" : ""}>
                    Lulus
                  </option>
                </select>
              </div>

            </div>
          </section>

          <section class="ds-editor-card">

            <div class="ds-editor-section-title">
              <div class="ds-section-icon">
                <i data-lucide="notebook-pen"></i>
              </div>
              <div>
                <h3>Catatan Tambahan</h3>
                <p>Informasi lain yang perlu diperhatikan</p>
              </div>
            </div>

            <div class="ds-field">
              <label>Catatan</label>
              <textarea
                name="notes"
                placeholder="Tambahkan catatan mengenai santri (opsional)"
              >${this.escape(student?.notes || "")}</textarea>
            </div>

          </section>

          <div class="ds-editor-actions">
            <button type="button" class="ds-cancel" id="ds-cancel">
              Batal
            </button>

            <button type="submit" class="ds-save" id="ds-save">
              <i data-lucide="save"></i>
              ${student ? "Simpan Perubahan" : "Simpan Santri"}
            </button>
          </div>

        </form>
      </section>
    `;

    const goBack = () => {
      if (this.returnView === "detail" && this.editingId) {
        this.showDetail(this.editingId);
      } else {
        this.render();
      }
    };

    document.getElementById("ds-form-back")
      ?.addEventListener("click", goBack);

    document.getElementById("ds-cancel")
      ?.addEventListener("click", goBack);

    document.getElementById("ds-form")
      ?.addEventListener("submit", event => {
        event.preventDefault();
        this.save(event.currentTarget);
      });

    this.refreshIcons();
  },

  /* =====================================
     SIMPAN DATA
  ===================================== */

  async save(form) {
    if (this.saving) return;

    const button = document.getElementById("ds-save");
    const formData = new FormData(form);

    const fullName = String(
      formData.get("full_name") || ""
    ).trim();

    if (!fullName) {
      alert("Nama lengkap wajib diisi.");
      return;
    }

    const selectedStreamIds = [
      ...new Set(
        formData.getAll("stream_ids")
          .map(value => Number(value))
          .filter(value =>
            Number.isInteger(value) && value > 0
          )
      )
    ];

    const payload = {
      full_name: fullName,
      birth_date: formData.get("birth_date") || null,
      gender: formData.get("gender") || null,
      status: formData.get("status") || "aktif",
      school_name: String(
        formData.get("school_name") || ""
      ).trim() || null,
      school_class: String(
        formData.get("school_class") || ""
      ).trim() || null,
      notes: String(
        formData.get("notes") || ""
      ).trim() || null
    };

    const editedId = this.editingId;
    const isEditing = Boolean(editedId);

    this.saving = true;

    if (button) {
      button.disabled = true;
      button.textContent = "Menyimpan...";
    }

    try {
      if (!window.db) {
        throw new Error("Koneksi database tidak tersedia.");
      }

      let studentId = editedId;

      // 1. Simpan data utama santri
      if (isEditing) {
        const result = await window.db
          .from("students")
          .update(payload)
          .eq("id", editedId);

        if (result.error) throw result.error;

      } else {
        const result = await window.db
          .from("students")
          .insert(payload)
          .select("id")
          .single();

        if (result.error) throw result.error;

        studentId = result.data.id;
      }

      // 2. Ambil penugasan program aktif
      const currentResult = await window.db
        .from("student_curriculum_streams")
        .select("id, stream_id")
        .eq("student_id", studentId)
        .is("ended_at", null);

      if (currentResult.error) throw currentResult.error;

      const currentAssignments = currentResult.data || [];

      const currentSet = new Set(
        currentAssignments.map(item => Number(item.stream_id))
      );

      const selectedSet = new Set(selectedStreamIds);

      // 3. Akhiri program yang dilepas
      const removedAssignments = currentAssignments.filter(item =>
        !selectedSet.has(Number(item.stream_id))
      );

      for (const assignment of removedAssignments) {
        const result = await window.db
          .from("student_curriculum_streams")
          .update({
            ended_at: new Date().toISOString()
          })
          .eq("id", assignment.id);

        if (result.error) throw result.error;
      }

      // 4. Tambahkan program baru
      const newStreamIds = selectedStreamIds.filter(id =>
        !currentSet.has(id)
      );

      if (newStreamIds.length) {
        const rows = newStreamIds.map(streamId => ({
          student_id: studentId,
          stream_id: streamId
        }));

        const result = await window.db
          .from("student_curriculum_streams")
          .insert(rows);

        if (result.error) throw result.error;
      }

      // 5. Muat ulang data
      await this.load();

      this.editingId = null;

      if (isEditing) {
        this.showDetail(studentId);
        alert("Profil santri berhasil diperbarui.");
      } else {
        this.render();
        alert("Santri baru berhasil ditambahkan.");
      }

    } catch (error) {
      console.error("Gagal menyimpan data santri:", error);

      alert(
        "Ada bagian data yang gagal disimpan:\n\n" +
        (error.message || "Kesalahan database.") +
        "\n\nSilakan periksa kembali profil santri."
      );

    } finally {
      this.saving = false;
    }
  }

};
