
/* =========================================
   THOLABUL ILMI V2
   MODUL DATA SANTRI
   DETAIL PROFIL + SUPABASE CRUD
========================================= */

window.DataSantri = {

  students: [],
  searchKeyword: "",
  statusFilter: "semua",
  loading: false,
  saving: false,
  editingId: null,
  activeStudentId: null,

  escape(value) {
    return window.App.escapeHTML(value ?? "");
  },

  getStudent(id) {
    return this.students.find(item => item.id === id);
  },

  formatDate(value) {
    if (!value) return "Belum diisi";

    const date = new Date(value + "T00:00:00");

    return date.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  },

  formatDateTime(value) {
    if (!value) return "—";

    return new Date(value).toLocaleString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  },

  statusLabel(status) {
    const labels = {
      aktif: "Aktif",
      nonaktif: "Nonaktif",
      lulus: "Lulus"
    };

    return labels[status] || status || "Aktif";
  },

  genderLabel(gender) {
    if (gender === "laki_laki") return "Laki-laki";
    if (gender === "perempuan") return "Perempuan";

    return "Belum diisi";
  },

  async render() {
    const container = document.getElementById("app-content");
    if (!container) return;

    if (window.App?.currentUser?.role !== "admin") {
      container.innerHTML = `
        <section class="page-container">
          <h2>Akses Ditolak</h2>
          <p>Halaman ini hanya dapat diakses Admin.</p>
        </section>
      `;
      return;
    }

    this.activeStudentId = null;

    container.innerHTML = `
      <section class="student-page">

        <header class="student-header">
          <div>
            <span class="student-eyebrow">MANAJEMEN DATA</span>
            <h1>Data Santri</h1>
            <p>Kelola data santri Tholabul Ilmi.</p>
          </div>

          <button class="student-add-button" id="student-add">
            <i data-lucide="plus"></i>
            <span>Tambah Santri</span>
          </button>
        </header>

        <div class="student-summary">
          <div class="student-summary-icon">
            <i data-lucide="users-round"></i>
          </div>

          <div>
            <span>Total Santri</span>
            <strong id="student-total">0</strong>
          </div>
        </div>

        <div class="student-toolbar">
          <div class="student-search">
            <i data-lucide="search"></i>

            <input
              id="student-search"
              type="search"
              placeholder="Cari nama atau nomor santri..."
              autocomplete="off"
              value="${this.escape(this.searchKeyword)}"
            >
          </div>

          <button
            class="student-refresh"
            id="student-refresh"
            title="Muat ulang"
          >
            <i data-lucide="refresh-cw"></i>
          </button>
        </div>

        <div class="student-filters">

          <button
            class="student-filter ${this.statusFilter === "semua" ? "active" : ""}"
            data-status-filter="semua"
          >
            Semua
          </button>

          <button
            class="student-filter ${this.statusFilter === "aktif" ? "active" : ""}"
            data-status-filter="aktif"
          >
            Aktif
          </button>

          <button
            class="student-filter ${this.statusFilter === "nonaktif" ? "active" : ""}"
            data-status-filter="nonaktif"
          >
            Nonaktif
          </button>

          <button
            class="student-filter ${this.statusFilter === "lulus" ? "active" : ""}"
            data-status-filter="lulus"
          >
            Lulus
          </button>

        </div>

        <div id="student-list" class="student-list">
          <div class="student-loading">
            Memuat data santri...
          </div>
        </div>

      </section>

      <style>

        /* =================================
           HALAMAN DAFTAR SANTRI
        ================================= */

        .student-page {
          max-width: 1100px;
          margin: 0 auto;
          padding: 28px 24px 110px;
          color: var(--text-primary, #172033);
        }

        .student-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          margin-bottom: 25px;
        }

        .student-eyebrow {
          color: #64748b;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.5px;
        }

        .student-header h1 {
          margin: 7px 0 5px;
          font-size: 27px;
          font-weight: 800;
        }

        .student-header p {
          margin: 0;
          color: #7b8495;
          font-size: 13px;
        }

        .student-add-button {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 12px 17px;
          border: 0;
          border-radius: 13px;
          background: #2563eb;
          color: white;
          font-weight: 700;
          cursor: pointer;
        }

        .student-summary {
          display: flex;
          align-items: center;
          gap: 15px;
          padding: 20px;
          margin-bottom: 22px;
          background: white;
          border: 1px solid #edf0f5;
          border-radius: 17px;
          box-shadow: 0 5px 20px rgba(15, 23, 42, .035);
        }

        .student-summary-icon {
          width: 48px;
          height: 48px;
          display: grid;
          place-items: center;
          border-radius: 14px;
          background: #eff6ff;
          color: #2563eb;
        }

        .student-summary span {
          display: block;
          color: #7b8495;
          font-size: 12px;
        }

        .student-summary strong {
          display: block;
          margin-top: 3px;
          font-size: 25px;
        }

        .student-toolbar {
          display: flex;
          gap: 10px;
          margin-bottom: 13px;
        }

        .student-search {
          flex: 1;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 0 14px;
          background: white;
          border: 1px solid #e8edf4;
          border-radius: 13px;
          color: #94a3b8;
        }

        .student-search input {
          width: 100%;
          height: 47px;
          border: 0;
          outline: none;
          background: transparent;
          color: #172033;
          font: inherit;
          font-size: 13px;
        }

        .student-refresh {
          width: 48px;
          border: 1px solid #e8edf4;
          border-radius: 13px;
          background: white;
          color: #475569;
          cursor: pointer;
        }

        .student-filters {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-bottom: 17px;
        }

        .student-filter {
          padding: 8px 15px;
          border: 1px solid #e8edf4;
          border-radius: 20px;
          background: white;
          color: #64748b;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
        }

        .student-filter.active {
          border-color: #2563eb;
          background: #eff6ff;
          color: #2563eb;
        }

        .student-list {
          display: grid;
          gap: 11px;
        }

        .student-card {
          display: flex;
          align-items: center;
          gap: 13px;
          padding: 16px;
          background: white;
          border: 1px solid #edf0f5;
          border-radius: 15px;
          cursor: pointer;
          transition: border-color .2s, transform .2s;
        }

        .student-card:hover {
          border-color: #bfdbfe;
          transform: translateY(-1px);
        }

        .student-card:focus-visible {
          outline: 3px solid #93c5fd;
          outline-offset: 3px;
        }

        .student-avatar {
          width: 43px;
          height: 43px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 13px;
          background: #eef2ff;
          color: #4056a1;
          font-weight: 800;
        }

        .student-info {
          flex: 1;
          min-width: 0;
        }

        .student-info strong {
          display: block;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          font-size: 14px;
        }

        .student-info small {
          display: block;
          margin-top: 5px;
          color: #8993a4;
          font-size: 11px;
        }

        .student-status {
          display: inline-block;
          padding: 5px 9px;
          border-radius: 20px;
          font-size: 10px;
          font-weight: 800;
          white-space: nowrap;
        }

        .student-status.aktif {
          background: #dcfce7;
          color: #15803d;
        }

        .student-status.nonaktif {
          background: #f1f5f9;
          color: #64748b;
        }

        .student-status.lulus {
          background: #dbeafe;
          color: #1d4ed8;
        }

        .student-edit-button {
          display: grid;
          place-items: center;
          width: 38px;
          height: 38px;
          flex-shrink: 0;
          border: 0;
          border-radius: 11px;
          background: #f1f5f9;
          color: #475569;
          cursor: pointer;
        }

        .student-loading,
        .student-empty {
          padding: 35px 15px;
          text-align: center;
          color: #8993a4;
          background: white;
          border: 1px solid #edf0f5;
          border-radius: 15px;
          font-size: 13px;
        }

        /* =================================
           HALAMAN DETAIL PROFIL
        ================================= */

        .student-detail-page {
          max-width: 1000px;
          margin: 0 auto;
          padding: 28px 24px 110px;
          color: #172033;
        }

        .student-detail-top {
          display: flex;
          align-items: center;
          gap: 13px;
          margin-bottom: 24px;
        }

        .student-back-button {
          width: 43px;
          height: 43px;
          display: grid;
          place-items: center;
          border: 1px solid #e8edf4;
          border-radius: 13px;
          background: white;
          color: #334155;
          cursor: pointer;
        }

        .student-detail-top h1 {
          margin: 0;
          font-size: 23px;
          font-weight: 800;
        }

        .student-detail-top p {
          margin: 5px 0 0;
          color: #8993a4;
          font-size: 12px;
        }

        .student-profile-card {
          padding: 25px;
          margin-bottom: 18px;
          background: white;
          border: 1px solid #edf0f5;
          border-radius: 20px;
          box-shadow: 0 5px 20px rgba(15, 23, 42, .035);
        }

        .student-profile-main {
          display: flex;
          align-items: center;
          gap: 17px;
        }

        .student-profile-avatar {
          width: 72px;
          height: 72px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 22px;
          background: #eef2ff;
          color: #4056a1;
          font-size: 23px;
          font-weight: 800;
        }

        .student-profile-name {
          flex: 1;
          min-width: 0;
        }

        .student-profile-name h2 {
          margin: 0 0 7px;
          font-size: 21px;
          overflow-wrap: anywhere;
        }

        .student-profile-name p {
          margin: 0;
          color: #8993a4;
          font-size: 13px;
        }

        .student-detail-actions {
          display: flex;
          gap: 9px;
          margin-top: 22px;
        }

        .student-detail-edit {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 11px 17px;
          border: 0;
          border-radius: 12px;
          background: #2563eb;
          color: white;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
        }

        .student-detail-section {
          padding: 23px;
          margin-bottom: 17px;
          background: white;
          border: 1px solid #edf0f5;
          border-radius: 18px;
        }

        .student-detail-section h3 {
          margin: 0 0 19px;
          font-size: 15px;
          font-weight: 800;
        }

        .student-detail-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 21px 25px;
        }

        .student-detail-item span {
          display: block;
          margin-bottom: 7px;
          color: #8993a4;
          font-size: 11px;
        }

        .student-detail-item strong {
          display: block;
          color: #273449;
          font-size: 13px;
          font-weight: 700;
          overflow-wrap: anywhere;
        }

        .student-detail-notes {
          padding: 14px;
          border-radius: 12px;
          background: #f8fafc;
          color: #475569;
          font-size: 13px;
          line-height: 1.7;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }

        .student-detail-empty {
          padding: 18px;
          border: 1px dashed #dbe2ec;
          border-radius: 13px;
          color: #8993a4;
          font-size: 12px;
          text-align: center;
        }

        /* =================================
           FORM TAMBAH DAN EDIT
        ================================= */

        .student-modal {
          position: fixed;
          inset: 0;
          z-index: 9999;
          display: grid;
          place-items: center;
          padding: 18px;
          background: rgba(15, 23, 42, .48);
        }

        .student-modal-box {
          width: 100%;
          max-width: 470px;
          max-height: 90vh;
          overflow-y: auto;
          padding: 23px;
          background: white;
          border-radius: 20px;
          box-shadow: 0 20px 60px rgba(0,0,0,.18);
        }

        .student-modal-head {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .student-modal-head h2 {
          margin: 0;
          font-size: 19px;
        }

        .student-close {
          width: 35px;
          height: 35px;
          border: 0;
          border-radius: 10px;
          background: #f1f5f9;
          cursor: pointer;
        }

        .student-field {
          margin-bottom: 15px;
        }

        .student-field label {
          display: block;
          margin-bottom: 7px;
          color: #475569;
          font-size: 12px;
          font-weight: 700;
        }

        .student-field input,
        .student-field select,
        .student-field textarea {
          box-sizing: border-box;
          width: 100%;
          padding: 12px;
          border: 1px solid #e2e8f0;
          border-radius: 11px;
          outline: none;
          background: white;
          color: #172033;
          font: inherit;
          font-size: 13px;
        }

        .student-field textarea {
          min-height: 75px;
          resize: vertical;
        }

        .student-save {
          width: 100%;
          padding: 13px;
          border: 0;
          border-radius: 12px;
          background: #2563eb;
          color: white;
          font-weight: 800;
          cursor: pointer;
        }

        .student-save:disabled {
          opacity: .6;
          cursor: wait;
        }

        /* =================================
           RESPONSIVE
        ================================= */

        @media (max-width: 600px) {

          .student-page,
          .student-detail-page {
            padding: 22px 16px 110px;
          }

          .student-header {
            align-items: flex-start;
          }

          .student-header h1 {
            font-size: 23px;
          }

          .student-add-button {
            padding: 11px;
            font-size: 12px;
          }

          .student-card {
            gap: 10px;
            padding: 13px;
          }

          .student-profile-card,
          .student-detail-section {
            padding: 18px;
          }

          .student-profile-avatar {
            width: 59px;
            height: 59px;
            border-radius: 18px;
          }

          .student-profile-name h2 {
            font-size: 17px;
          }

          .student-detail-grid {
            grid-template-columns: 1fr;
            gap: 17px;
          }
        }

      </style>
    `;

    document.getElementById("student-add")
      ?.addEventListener("click", () => this.showForm());

    document.getElementById("student-refresh")
      ?.addEventListener("click", () => this.load());

    document.getElementById("student-search")
      ?.addEventListener("input", event => {
        this.searchKeyword = event.target.value.toLowerCase().trim();
        this.renderList();
      });

    document.querySelectorAll("[data-status-filter]")
      .forEach(button => {
        button.addEventListener("click", () => {
          this.setStatusFilter(button.dataset.statusFilter);
        });
      });

    this.refreshIcons();

    await this.load();
  },

  /* =========================================
     MEMUAT DATA DARI SUPABASE
  ========================================= */

  async load() {
    const list = document.getElementById("student-list");

    if (!window.db) {
      if (list) {
        list.innerHTML = `
          <div class="student-empty">
            Koneksi database belum tersedia.
          </div>
        `;
      }
      return;
    }

    if (list) {
      list.innerHTML = `
        <div class="student-loading">
          Memuat data santri...
        </div>
      `;
    }

    const { data, error } = await window.db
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
        created_at
      `)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Gagal memuat santri:", error);

      if (list) {
        list.innerHTML = `
          <div class="student-empty">
            Gagal mengambil data santri.<br>
            ${this.escape(error.message)}
          </div>
        `;
      }

      return;
    }

    this.students = data || [];

    const total = document.getElementById("student-total");

    if (total) {
      total.textContent = this.students.length;
    }

    if (list) {
      this.renderList();
    }
  },

  /* =========================================
     FILTER STATUS
  ========================================= */

  setStatusFilter(status) {
    this.statusFilter = status;
    this.render();
  },

  /* =========================================
     MENAMPILKAN DAFTAR SANTRI
  ========================================= */

  renderList() {
    const list = document.getElementById("student-list");

    if (!list) return;

    const keyword = this.searchKeyword;

    const filtered = this.students.filter(student => {
      const name = (student.full_name || "").toLowerCase();
      const number = (student.student_number || "").toLowerCase();

      const matchesSearch =
        name.includes(keyword) || number.includes(keyword);

      const matchesStatus =
        this.statusFilter === "semua" ||
        (student.status || "aktif") === this.statusFilter;

      return matchesSearch && matchesStatus;
    });

    if (!filtered.length) {
      list.innerHTML = `
        <div class="student-empty">
          ${
            keyword || this.statusFilter !== "semua"
              ? "Santri yang dicari tidak ditemukan."
              : "Belum ada data santri. Silakan tambahkan santri pertama."
          }
        </div>
      `;

      return;
    }

    list.innerHTML = filtered.map(student => {
      const initials = window.App.getInitials(student.full_name);
      const status = student.status || "aktif";

      return `
        <article
          class="student-card"
          data-open-student="${this.escape(student.id)}"
          role="button"
          tabindex="0"
          aria-label="Lihat profil ${this.escape(student.full_name)}"
        >

          <div class="student-avatar">
            ${this.escape(initials)}
          </div>

          <div class="student-info">
            <strong>${this.escape(student.full_name)}</strong>
            <small>${this.escape(student.student_number)}</small>
          </div>

          <span class="student-status ${this.escape(status)}">
            ${this.escape(this.statusLabel(status))}
          </span>

          <button
            type="button"
            class="student-edit-button"
            data-edit-student="${this.escape(student.id)}"
            title="Edit data"
            aria-label="Edit data santri"
          >
            <i data-lucide="pencil"></i>
          </button>

        </article>
      `;
    }).join("");

    /*
       EVENT KLIK KARTU SANTRI

       Klik bagian mana pun pada kartu
       akan membuka halaman detail.

       Tombol pensil dikecualikan.
    */

    list.onclick = event => {

      const editButton = event.target.closest("[data-edit-student]");

      if (editButton) {
        event.preventDefault();
        event.stopPropagation();

        this.showForm(editButton.dataset.editStudent);
        return;
      }

      const card = event.target.closest("[data-open-student]");

      if (card) {
        this.showDetail(card.dataset.openStudent);
      }
    };

    /*
       DUKUNGAN KEYBOARD
    */

    list.onkeydown = event => {
      const card = event.target.closest("[data-open-student]");

      if (!card) return;

      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();

        this.showDetail(card.dataset.openStudent);
      }
    };

    this.refreshIcons();
  },

  /* =========================================
     HALAMAN DETAIL PROFIL SANTRI
  ========================================= */

  showDetail(id) {
    const student = this.getStudent(id);
    const container = document.getElementById("app-content");

    if (!student || !container) return;

    this.activeStudentId = id;

    const initials = window.App.getInitials(student.full_name);
    const status = student.status || "aktif";

    container.innerHTML = `
      <section class="student-detail-page">

        <div class="student-detail-top">

          <button
            class="student-back-button"
            id="student-detail-back"
            title="Kembali ke daftar"
          >
            <i data-lucide="arrow-left"></i>
          </button>

          <div>
            <h1>Profil Santri</h1>
            <p>Informasi lengkap data santri</p>
          </div>

        </div>

        <div class="student-profile-card">

          <div class="student-profile-main">

            <div class="student-profile-avatar">
              ${this.escape(initials)}
            </div>

            <div class="student-profile-name">

              <h2>${this.escape(student.full_name)}</h2>

              <p>${this.escape(student.student_number)}</p>

              <div style="margin-top:10px">
                <span class="student-status ${this.escape(status)}">
                  ${this.escape(this.statusLabel(status))}
                </span>
              </div>

            </div>

          </div>

          <div class="student-detail-actions">

            <button
              class="student-detail-edit"
              id="student-detail-edit"
            >
              <i data-lucide="pencil"></i>
              Edit Profil
            </button>

          </div>

        </div>

        <div class="student-detail-section">

          <h3>Informasi Pribadi</h3>

          <div class="student-detail-grid">

            <div class="student-detail-item">
              <span>Nama Lengkap</span>
              <strong>${this.escape(student.full_name)}</strong>
            </div>

            <div class="student-detail-item">
              <span>Nomor Induk Santri</span>
              <strong>${this.escape(student.student_number)}</strong>
            </div>

            <div class="student-detail-item">
              <span>Tanggal Lahir</span>
              <strong>${this.escape(this.formatDate(student.birth_date))}</strong>
            </div>

            <div class="student-detail-item">
              <span>Jenis Kelamin</span>
              <strong>${this.escape(this.genderLabel(student.gender))}</strong>
            </div>

            <div class="student-detail-item">
              <span>Status Santri</span>
              <strong>${this.escape(this.statusLabel(status))}</strong>
            </div>

            <div class="student-detail-item">
              <span>Tahun Pendaftaran</span>
              <strong>${this.escape(student.registration_year || "—")}</strong>
            </div>

            <div class="student-detail-item">
              <span>Terdaftar Sejak</span>
              <strong>${this.escape(this.formatDateTime(student.created_at))}</strong>
            </div>

          </div>

        </div>

        <div class="student-detail-section">

          <h3>Catatan Tambahan</h3>

          ${
            student.notes
              ? `
                <div class="student-detail-notes">
                  ${this.escape(student.notes)}
                </div>
              `
              : `
                <div class="student-detail-empty">
                  Belum ada catatan untuk santri ini.
                </div>
              `
          }

        </div>

        <div class="student-detail-section">

          <h3>Riwayat Pembelajaran</h3>

          <div class="student-detail-empty">
            Riwayat pembelajaran akan ditampilkan setelah modul
            pembelajaran dan laporan terhubung.
          </div>

        </div>

      </section>
    `;

    document.getElementById("student-detail-back")
      ?.addEventListener("click", () => {
        this.render();
      });

    document.getElementById("student-detail-edit")
      ?.addEventListener("click", () => {
        this.showForm(id);
      });

    this.refreshIcons();
  },

  /* =========================================
     FORM TAMBAH DAN EDIT SANTRI
  ========================================= */

  showForm(id = null) {
    this.editingId = id;

    const student = id ? this.getStudent(id) : null;

    if (id && !student) return;

    document.getElementById("student-modal")?.remove();

    const modal = document.createElement("div");

    modal.id = "student-modal";
    modal.className = "student-modal";

    modal.innerHTML = `
      <div class="student-modal-box">

        <div class="student-modal-head">

          <h2>
            ${student ? "Edit Data Santri" : "Tambah Santri"}
          </h2>

          <button class="student-close" id="student-close">
            <i data-lucide="x"></i>
          </button>

        </div>

        <form id="student-form">

          <div class="student-field">

            <label>Nama Lengkap *</label>

            <input
              name="full_name"
              type="text"
              required
              maxlength="150"
              placeholder="Masukkan nama lengkap"
              value="${this.escape(student?.full_name || "")}"
            >

          </div>

          <div class="student-field">

            <label>Tanggal Lahir</label>

            <input
              name="birth_date"
              type="date"
              value="${this.escape(student?.birth_date || "")}"
            >

          </div>

          <div class="student-field">

            <label>Jenis Kelamin</label>

            <select name="gender">

              <option value="">Belum dipilih</option>

              <option
                value="laki_laki"
                ${student?.gender === "laki_laki" ? "selected" : ""}
              >
                Laki-laki
              </option>

              <option
                value="perempuan"
                ${student?.gender === "perempuan" ? "selected" : ""}
              >
                Perempuan
              </option>

            </select>

          </div>

          <div class="student-field">

            <label>Status</label>

            <select name="status">

              <option
                value="aktif"
                ${!student || student.status === "aktif" ? "selected" : ""}
              >
                Aktif
              </option>

              <option
                value="nonaktif"
                ${student?.status === "nonaktif" ? "selected" : ""}
              >
                Nonaktif
              </option>

              <option
                value="lulus"
                ${student?.status === "lulus" ? "selected" : ""}
              >
                Lulus
              </option>

            </select>

          </div>

          <div class="student-field">

            <label>Catatan</label>

            <textarea
              name="notes"
              placeholder="Catatan tambahan (opsional)"
            >${this.escape(student?.notes || "")}</textarea>

          </div>

          <button
            class="student-save"
            id="student-save"
            type="submit"
          >
            ${student ? "Simpan Perubahan" : "Simpan Data Santri"}
          </button>

        </form>

      </div>
    `;

    document.body.appendChild(modal);

    this.refreshIcons();

    document.getElementById("student-close")
      ?.addEventListener("click", () => {
        modal.remove();
        this.editingId = null;
      });

    modal.addEventListener("click", event => {
      if (event.target === modal) {
        modal.remove();
        this.editingId = null;
      }
    });

    document.getElementById("student-form")
      ?.addEventListener("submit", event => {
        event.preventDefault();

        this.save(event.currentTarget);
      });
  },

  /* =========================================
     SIMPAN DATA KE SUPABASE
  ========================================= */

  async save(form) {
    if (this.saving) return;

    const button = document.getElementById("student-save");
    const formData = new FormData(form);

    const fullName = String(
      formData.get("full_name") || ""
    ).trim();

    if (!fullName) {
      alert("Nama lengkap wajib diisi.");
      return;
    }

    const isEditing = Boolean(this.editingId);
    const editedId = this.editingId;

    const payload = {
      full_name: fullName,
      birth_date: formData.get("birth_date") || null,
      gender: formData.get("gender") || null,
      status: formData.get("status") || "aktif",
      notes: String(formData.get("notes") || "").trim() || null
    };

    this.saving = true;

    if (button) {
      button.disabled = true;
      button.textContent = "Menyimpan...";
    }

    try {
      let result;

      if (isEditing) {
        result = await window.db
          .from("students")
          .update(payload)
          .eq("id", editedId);
      } else {
        result = await window.db
          .from("students")
          .insert(payload);
      }

      if (result.error) {
        throw result.error;
      }

      document.getElementById("student-modal")?.remove();

      this.editingId = null;

      await this.load();

      if (isEditing) {
        this.showDetail(editedId);

        alert("Data santri berhasil diperbarui.");
      } else {
        alert("Data santri berhasil disimpan.");
      }

    } catch (error) {
      console.error("Gagal menyimpan santri:", error);

      alert(
        "Gagal menyimpan data: " +
        (error.message || "Kesalahan database.")
      );

    } finally {
      this.saving = false;

      if (button) {
        button.disabled = false;
      }
    }
  },

  /* =========================================
     ICON
  ========================================= */

  refreshIcons() {
    if (window.lucide) {
      window.lucide.createIcons();
    }
  }

};
