
/* =========================================
   THOLABUL ILMI V2
   MODUL DATA SANTRI
   PREMIUM PROFILE V2
   COMPACT + GROUP TIMELINE
   SCHOOL + MULTI CURRICULUM STREAM
   SUPABASE CRUD

   CSS TERPISAH:
   css/data-santri.css
========================================= */

window.DataSantri = {
  students: [],
  streams: [],
  studentStreams: [],
  groups: [],
  groupHistory: [],

  searchKeyword: "",
  statusFilter: "semua",
  saving: false,
  editingId: null,
  returnView: "list",

  /* =====================================
     HELPER
  ===================================== */

  escape(value) {
    return window.App?.escapeHTML
      ? window.App.escapeHTML(value ?? "")
      : String(value ?? "").replace(/[&<>"']/g, char => ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;"
        }[char]));
  },

  getStudent(id) {
    return this.students.find(item => item.id === id);
  },

  getInitials(name) {
    return window.App?.getInitials
      ? window.App.getInitials(name || "Santri")
      : String(name || "S").trim().split(/\s+/).slice(0, 2)
          .map(part => part[0] || "").join("").toUpperCase();
  },

  formatDate(value, withTime = false) {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      ...(withTime ? {
        hour: "2-digit",
        minute: "2-digit"
      } : {})
    });
  },

  statusLabel(status) {
    return ({
      aktif: "Aktif",
      nonaktif: "Nonaktif",
      lulus: "Lulus"
    })[status] || "Belum ditentukan";
  },

  genderLabel(gender) {
    return ({
      laki_laki: "Laki-laki",
      perempuan: "Perempuan"
    })[gender] || "Belum diisi";
  },

  getActiveStreams(studentId) {
    const ids = this.studentStreams
      .filter(row =>
        row.student_id === studentId &&
        !row.ended_at
      )
      .map(row => Number(row.stream_id));

    return this.streams.filter(stream =>
      ids.includes(Number(stream.id))
    );
  },

  getActiveGroupRows(studentId) {
    return this.groupHistory
      .filter(row =>
        row.student_id === studentId &&
        !row.ended_at
      )
      .sort((a, b) =>
        Number(a.stream_id) - Number(b.stream_id)
      );
  },

  getGroup(groupId) {
    return this.groups.find(group => group.id === groupId);
  },

  getStream(streamId) {
    return this.streams.find(stream =>
      Number(stream.id) === Number(streamId)
    );
  },

  getGroupForStream(studentId, streamId) {
    return this.getActiveGroupRows(studentId)
      .find(row =>
        Number(row.stream_id) === Number(streamId)
      ) || null;
  },

  getStreamName(streamId) {
    return this.getStream(streamId)?.name || "Program";
  },

  refreshIcons() {
    if (window.lucide) {
      window.lucide.createIcons();
    }
  },

  /* =====================================
     STYLE CHECK
     CSS SUDAH DIPINDAHKAN KE FILE TERPISAH
  ===================================== */

  ensureStyles() {
    const stylesheet = document.querySelector(
      'link[href*="data-santri.css"]'
    );

    if (!stylesheet) {
      console.warn(
        "DataSantri: css/data-santri.css belum dimuat. Periksa index.html."
      );
    }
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
            <p>Kelola identitas dan kelompok belajar santri.</p>
          </div>

          <button type="button" class="ds-primary" id="ds-add">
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

        document.querySelectorAll("[data-filter]").forEach(item =>
          item.classList.toggle(
            "active",
            item.dataset.filter === this.statusFilter
          )
        );

        this.renderList();
      });
    });

    this.refreshIcons();

    await this.load();
  },

  /* =====================================
     LOAD DATA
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
      return false;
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
        assignmentResult,
        groupResult,
        historyResult
      ] = await Promise.all([
        window.db.from("students")
          .select("id,student_number,full_name,birth_date,gender,status,notes,registration_year,school_name,school_class,created_at")
          .order("created_at", { ascending: false }),

        window.db.from("curriculum_streams")
          .select("id,name,description")
          .order("id"),

        window.db.from("student_curriculum_streams")
          .select("id,student_id,stream_id,assigned_at,ended_at"),

        window.db.from("learning_groups")
          .select("id,group_name,description,is_active,stream_id")
          .order("group_name"),

        window.db.from("student_group_history")
          .select("id,student_id,group_id,stream_id,started_at,ended_at,notes")
          .order("started_at", { ascending: false })
      ]);

      for (const result of [
        studentResult,
        streamResult,
        assignmentResult,
        groupResult,
        historyResult
      ]) {
        if (result.error) throw result.error;
      }

      this.students = studentResult.data || [];
      this.streams = streamResult.data || [];
      this.studentStreams = assignmentResult.data || [];
      this.groups = groupResult.data || [];
      this.groupHistory = historyResult.data || [];

      const total = document.getElementById("ds-total");

      if (total) {
        total.textContent = this.students.length;
      }

      this.renderList();

      return true;

    } catch (error) {
      console.error("Gagal memuat Data Santri:", error);

      if (list) {
        list.innerHTML = `
          <div class="ds-empty">
            Gagal mengambil data santri.<br>
            ${this.escape(error.message)}
          </div>
        `;
      }

      return false;
    }
  },

  /* =====================================
     LIST
  ===================================== */

  renderList() {
    const list = document.getElementById("ds-list");

    if (!list) return;

    const filtered = this.students.filter(student => {
      const name = (student.full_name || "").toLowerCase();
      const number = (student.student_number || "").toLowerCase();

      return (
        (name.includes(this.searchKeyword) ||
          number.includes(this.searchKeyword)) &&
        (
          this.statusFilter === "semua" ||
          student.status === this.statusFilter
        )
      );
    });

    if (!filtered.length) {
      list.innerHTML = `
        <div class="ds-empty">
          ${
            this.searchKeyword || this.statusFilter !== "semua"
              ? "Data santri yang dicari tidak ditemukan."
              : "Belum ada data santri. Silakan tambahkan santri pertama."
          }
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
          <small>
            ${this.escape(student.student_number || "Nomor belum tersedia")}
          </small>
        </div>

        <span class="ds-status ${this.escape(student.status || "aktif")}">
          ${this.escape(this.statusLabel(student.status || "aktif"))}
        </span>

        <i class="ds-chevron" data-lucide="chevron-right"></i>
      </article>
    `).join("");

    list.querySelectorAll("[data-open-student]").forEach(card => {
      card.addEventListener("click", () =>
        this.showDetail(card.dataset.openStudent)
      );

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
     DETAIL SANTRI
     PREMIUM PROFILE V2
  ===================================== */

  showDetail(id) {
    const student = this.getStudent(id);
    const container = document.getElementById("app-content");

    if (!student || !container) return;

    this.ensureStyles();

    const activeStreams = this.getActiveStreams(id);
    const activeGroups = this.getActiveGroupRows(id);

    const history = this.groupHistory
      .filter(row => row.student_id === id)
      .sort((a, b) =>
        new Date(b.started_at) - new Date(a.started_at)
      );

    /* KELOMPOK AKTIF */

    const activeGroupRows = activeGroups.length
      ? activeGroups.map(row => {
          const group = this.getGroup(row.group_id);

          return `
            <div class="ds-profile-group">
              <div class="ds-profile-group-icon">
                <i data-lucide="users-round"></i>
              </div>

              <div class="ds-profile-group-main">
                <strong>
                  ${this.escape(
                    group?.group_name || "Kelompok tidak ditemukan"
                  )}
                </strong>

                <small>
                  ${this.escape(this.getStreamName(row.stream_id))}
                  · Bergabung ${this.escape(this.formatDate(row.started_at))}
                </small>
              </div>

              <span class="ds-status aktif">Aktif</span>
            </div>
          `;
        }).join("")
      : `
        <div class="ds-profile-empty">
          Santri belum terdaftar dalam kelompok belajar.
        </div>
      `;

    /* RIWAYAT KELOMPOK */

    const historyRows = history.length
      ? history.map(row => {
          const group = this.getGroup(row.group_id);
          const isActive = !row.ended_at;

          return `
            <div class="ds-profile-history-item ${isActive ? "current" : ""}">
              <strong>
                ${this.escape(
                  group?.group_name || "Kelompok tidak ditemukan"
                )}
              </strong>

              <small>
                ${this.escape(this.getStreamName(row.stream_id))}
                · ${this.escape(this.formatDate(row.started_at))}
                ${row.ended_at
                  ? " – " + this.escape(this.formatDate(row.ended_at))
                  : " – Masih aktif"}
              </small>
            </div>
          `;
        }).join("")
      : `
        <div class="ds-profile-empty">
          Belum ada riwayat perpindahan kelompok.
        </div>
      `;

    /* PROGRAM BELAJAR */

    const programRows = activeStreams.length
      ? activeStreams.map(stream => `
          <div class="ds-profile-program ${Number(stream.id) === 1 ? "mengaji" : ""}">
            <i data-lucide="${Number(stream.id) === 1 ? "book-open" : "book"}"></i>
            ${this.escape(stream.name)}
          </div>
        `).join("")
      : `
        <div class="ds-profile-empty" style="width:100%">
          Belum ada program belajar aktif.
        </div>
      `;

    /* INFORMASI */

    const birthDate = student.birth_date
      ? this.formatDate(student.birth_date)
      : "Belum diisi";

    const gender = this.genderLabel(student.gender);

    const registrationYear = student.registration_year || "—";

    const schoolName = student.school_name || "Belum diisi";
    const schoolClass = student.school_class || "Belum diisi";

    const studentStatus = student.status || "aktif";

    container.innerHTML = `
      <section class="ds-page">

        <div class="ds-profile-head">
          <button class="ds-back" id="ds-back">
            <i data-lucide="arrow-left"></i>
            Kembali
          </button>
        </div>

        <div class="ds-profile-hero">

          <div class="ds-profile-avatar">
            ${this.escape(this.getInitials(student.full_name))}
          </div>

          <div class="ds-profile-identity">
            <h1>${this.escape(student.full_name)}</h1>

            <div class="ds-profile-number">
              ${this.escape(
                student.student_number || "Nomor induk belum tersedia"
              )}
            </div>

            <div class="ds-profile-meta">
              <span class="ds-status ${this.escape(studentStatus)}">
                ${this.escape(this.statusLabel(studentStatus))}
              </span>
            </div>
          </div>

          <button
            class="ds-profile-edit"
            id="ds-edit"
            title="Edit profil"
          >
            <i data-lucide="pencil"></i>
          </button>

        </div>

        <div class="ds-profile-overview">

          <div class="ds-overview-item">
            <span>PROGRAM AKTIF</span>
            <strong>${activeStreams.length} Program</strong>
          </div>

          <div class="ds-overview-item">
            <span>KELOMPOK AKTIF</span>
            <strong>${activeGroups.length} Kelompok</strong>
          </div>

          <div class="ds-overview-item">
            <span>TAHUN DAFTAR</span>
            <strong>${this.escape(registrationYear)}</strong>
          </div>

        </div>

        <section class="ds-profile-card">

          <div class="ds-profile-card-head">
            <div class="ds-profile-card-icon">
              <i data-lucide="user-round"></i>
            </div>

            <div class="ds-profile-card-title">
              <strong>Informasi Pribadi</strong>
              <small>Identitas dasar santri</small>
            </div>
          </div>

          <div class="ds-profile-info-grid">

            <div class="ds-profile-info">
              <span>Nama Lengkap</span>
              <strong>${this.escape(student.full_name)}</strong>
            </div>

            <div class="ds-profile-info">
              <span>Jenis Kelamin</span>
              <strong>${this.escape(gender)}</strong>
            </div>

            <div class="ds-profile-info">
              <span>Tanggal Lahir</span>
              <strong>${this.escape(birthDate)}</strong>
            </div>

            <div class="ds-profile-info">
              <span>Nomor Induk</span>
              <strong>${this.escape(student.student_number || "—")}</strong>
            </div>

          </div>

        </section>

        <section class="ds-profile-card">

          <div class="ds-profile-card-head">
            <div class="ds-profile-card-icon">
              <i data-lucide="graduation-cap"></i>
            </div>

            <div class="ds-profile-card-title">
              <strong>Pendidikan & Program</strong>
              <small>Informasi sekolah dan program belajar</small>
            </div>
          </div>

          <div class="ds-profile-info-grid" style="margin-bottom:14px">

            <div class="ds-profile-info">
              <span>Nama Sekolah</span>
              <strong>${this.escape(schoolName)}</strong>
            </div>

            <div class="ds-profile-info">
              <span>Kelas Sekolah</span>
              <strong>${this.escape(schoolClass)}</strong>
            </div>

          </div>

          <div class="ds-profile-programs">
            ${programRows}
          </div>

        </section>

        <section class="ds-profile-card">

          <div class="ds-profile-card-head">
            <div class="ds-profile-card-icon">
              <i data-lucide="users-round"></i>
            </div>

            <div class="ds-profile-card-title">
              <strong>Kelompok Belajar</strong>
              <small>Kelompok yang sedang diikuti</small>
            </div>
          </div>

          ${activeGroupRows}

        </section>

        <section class="ds-profile-card">

          <div class="ds-profile-card-head">
            <div class="ds-profile-card-icon">
              <i data-lucide="history"></i>
            </div>

            <div class="ds-profile-card-title">
              <strong>Riwayat Kelompok</strong>
              <small>Catatan perpindahan kelompok belajar</small>
            </div>
          </div>

          <div class="ds-profile-history">
            ${historyRows}
          </div>

        </section>

        <section class="ds-profile-card">

          <div class="ds-profile-card-head">
            <div class="ds-profile-card-icon">
              <i data-lucide="notebook-pen"></i>
            </div>

            <div class="ds-profile-card-title">
              <strong>Catatan Santri</strong>
              <small>Informasi tambahan</small>
            </div>
          </div>

          <div class="ds-profile-notes">
            ${student.notes
              ? this.escape(student.notes)
              : "Belum ada catatan tambahan."}
          </div>

        </section>

        <div class="ds-profile-footer">
          <i data-lucide="book-open-check"></i>

          <span>
            Riwayat perkembangan materi dan penilaian akan tersedia
            setelah modul pembelajaran diaktifkan.
          </span>
        </div>

      </section>
    `;

    document.getElementById("ds-back")
      ?.addEventListener("click", () => this.render());

    document.getElementById("ds-edit")
      ?.addEventListener("click", () => this.showForm(id));

    this.refreshIcons();
  },

  /* =====================================
     FORM TAMBAH / EDIT
  ===================================== */

  showForm(id = null) {
    const student = id ? this.getStudent(id) : null;

    if (id && !student) {
      return alert("Data santri tidak ditemukan.");
    }

    this.editingId = id;
    this.returnView = id ? "detail" : "list";

    const container = document.getElementById("app-content");

    if (!container) return;

    this.ensureStyles();

    const groupSelects = this.streams.map(stream => {
      const current = student
        ? this.getGroupForStream(student.id, stream.id)
        : null;

      const currentGroupId = current?.group_id || "";

      const available = this.groups.filter(group =>
        Number(group.stream_id) === Number(stream.id) &&
        (group.is_active || group.id === currentGroupId)
      );

      return `
        <div class="ds-group-select">

          <label for="ds-group-${this.escape(stream.id)}">
            ${this.escape(stream.name)}
          </label>

          <select
            id="ds-group-${this.escape(stream.id)}"
            name="group_${this.escape(stream.id)}"
          >
            <option value="">Belum memilih kelompok</option>

            ${available.map(group => `
              <option
                value="${this.escape(group.id)}"
                ${group.id === currentGroupId ? "selected" : ""}
              >
                ${this.escape(group.group_name)}${group.is_active ? "" : " (Nonaktif)"}
              </option>
            `).join("")}

          </select>

        </div>
      `;
    }).join("");

    container.innerHTML = `
      <section class="ds-page">

        <button class="ds-back" id="ds-form-back">
          <i data-lucide="arrow-left"></i>
          ${student ? "Kembali ke Profil" : "Kembali ke Data Santri"}
        </button>

        <header class="ds-editor-heading">
          <div>
            <span class="ds-eyebrow">MANAJEMEN SANTRI</span>
            <h1>${student ? "Edit Profil" : "Tambah Santri"}</h1>
            <p>Lengkapi informasi santri dan kelompok belajarnya.</p>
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
                <label>Nama Lengkap *</label>

                <input
                  name="full_name"
                  required
                  maxlength="150"
                  placeholder="Nama lengkap santri"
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

            </div>

          </section>

          <section class="ds-editor-card">

            <div class="ds-editor-section-title">
              <div class="ds-section-icon">
                <i data-lucide="school"></i>
              </div>

              <div>
                <h3>Pendidikan</h3>
                <p>Informasi sekolah saat ini</p>
              </div>
            </div>

            <div class="ds-form-grid">

              <div class="ds-field">
                <label>Nama Sekolah</label>

                <input
                  name="school_name"
                  maxlength="150"
                  placeholder="Contoh: SD Negeri 1"
                  value="${this.escape(student?.school_name || "")}"
                >
              </div>

              <div class="ds-field">
                <label>Kelas Sekolah</label>

                <input
                  name="school_class"
                  maxlength="50"
                  placeholder="Contoh: Kelas 3"
                  value="${this.escape(student?.school_class || "")}"
                >
              </div>

            </div>

          </section>

          <section class="ds-editor-card">

            <div class="ds-editor-section-title">
              <div class="ds-section-icon">
                <i data-lucide="users-round"></i>
              </div>

              <div>
                <h3>Kelompok Belajar</h3>
                <p>Pilih maksimal satu kelompok untuk setiap program.</p>
              </div>
            </div>

            <div class="ds-group-selects">
              ${groupSelects || `
                <div class="ds-history-empty">
                  Belum ada program belajar.
                </div>
              `}
            </div>

            <small class="ds-hint">
              Program Belajar akan mengikuti kelompok yang dipilih.
              Jika santri pindah kelompok dalam program yang sama,
              riwayat kelompok diperbarui tanpa memutus program.
            </small>

          </section>

          <section class="ds-editor-card">

            <div class="ds-editor-section-title">
              <div class="ds-section-icon">
                <i data-lucide="clipboard-list"></i>
              </div>

              <div>
                <h3>Status Santri</h3>
                <p>Pengaturan keaktifan</p>
              </div>
            </div>

            <div class="ds-field">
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

          </section>

          <section class="ds-editor-card">

            <div class="ds-editor-section-title">
              <div class="ds-section-icon">
                <i data-lucide="notebook-pen"></i>
              </div>

              <div>
                <h3>Catatan</h3>
                <p>Informasi tambahan (opsional)</p>
              </div>
            </div>

            <div class="ds-field">
              <textarea
                name="notes"
                placeholder="Tambahkan catatan..."
              >${this.escape(student?.notes || "")}</textarea>
            </div>

          </section>

          <div class="ds-editor-actions">

            <button
              type="button"
              class="ds-cancel"
              id="ds-cancel"
            >
              Batal
            </button>

            <button
              type="submit"
              class="ds-save"
              id="ds-save"
            >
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
     SIMPAN PROFIL + RIWAYAT KELOMPOK
  ===================================== */

  async save(form) {
    if (this.saving) return;

    const formData = new FormData(form);

    const fullName = String(
      formData.get("full_name") || ""
    ).trim();

    if (!fullName) {
      return alert("Nama lengkap wajib diisi.");
    }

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

    const selectedByStream = new Map();

    for (const stream of this.streams) {
      const selected = String(
        formData.get(`group_${stream.id}`) || ""
      );

      if (selected) {
        const group = this.getGroup(selected);

        if (
          !group ||
          Number(group.stream_id) !== Number(stream.id)
        ) {
          return alert(
            `Kelompok yang dipilih untuk ${stream.name} tidak valid.`
          );
        }

        selectedByStream.set(Number(stream.id), selected);
      }
    }

    const editedId = this.editingId;
    const isEditing = Boolean(editedId);
    const button = document.getElementById("ds-save");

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

      // 1. Simpan identitas santri.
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

      // 2. Ambil data kelompok dan program aktif terbaru.
      const [groupResult, programResult] = await Promise.all([
        window.db
          .from("student_group_history")
          .select("id,student_id,group_id,stream_id,started_at,ended_at")
          .eq("student_id", studentId)
          .is("ended_at", null),

        window.db
          .from("student_curriculum_streams")
          .select("id,student_id,stream_id,assigned_at,ended_at")
          .eq("student_id", studentId)
          .is("ended_at", null)
      ]);

      if (groupResult.error) throw groupResult.error;
      if (programResult.error) throw programResult.error;

      const currentGroups = groupResult.data || [];
      const currentPrograms = programResult.data || [];

      const now = new Date().toISOString();

      // 3. Tutup keanggotaan lama sebelum memasukkan kelompok baru.
      for (const stream of this.streams) {
        const streamId = Number(stream.id);

        const oldRow = currentGroups.find(
          row => Number(row.stream_id) === streamId
        );

        const newGroupId =
          selectedByStream.get(streamId) || null;

        if (
          oldRow &&
          oldRow.group_id !== newGroupId
        ) {
          const result = await window.db
            .from("student_group_history")
            .update({ ended_at: now })
            .eq("id", oldRow.id);

          if (result.error) throw result.error;
        }

        if (
          newGroupId &&
          (!oldRow || oldRow.group_id !== newGroupId)
        ) {
          const result = await window.db
            .from("student_group_history")
            .insert({
              student_id: studentId,
              group_id: newGroupId,
              stream_id: streamId,
              started_at: now
            });

          if (result.error) throw result.error;
        }
      }

      // 4. Program aktif mengikuti kelompok pada stream tersebut.
      const activeProgramIds = new Set(
        currentPrograms.map(row => Number(row.stream_id))
      );

      const selectedStreamIds = new Set(
        [...selectedByStream.keys()]
      );

      for (const assignment of currentPrograms) {
        const streamId = Number(assignment.stream_id);

        if (!selectedStreamIds.has(streamId)) {
          const result = await window.db
            .from("student_curriculum_streams")
            .update({ ended_at: now })
            .eq("id", assignment.id);

          if (result.error) throw result.error;
        }
      }

      const newProgramRows = [...selectedStreamIds]
        .filter(streamId => !activeProgramIds.has(streamId))
        .map(streamId => ({
          student_id: studentId,
          stream_id: streamId
        }));

      if (newProgramRows.length) {
        const result = await window.db
          .from("student_curriculum_streams")
          .insert(newProgramRows);

        if (result.error) throw result.error;
      }

      // 5. Muat ulang data dan tampilkan profil.
      const loaded = await this.load();

      if (!loaded) {
        throw new Error(
          "Data tersimpan, tetapi gagal memuat ulang. Silakan buka kembali Data Santri."
        );
      }

      this.editingId = null;

      if (isEditing) {
        this.showDetail(studentId);
        alert("Profil santri berhasil diperbarui.");
      } else {
        this.render();
        alert("Santri baru berhasil ditambahkan.");
      }

    } catch (error) {
      console.error("Gagal menyimpan Data Santri:", error);

      alert(
        "Ada bagian data yang gagal disimpan:\n\n" +
        (error.message || "Kesalahan database.") +
        "\n\nPeriksa kembali data santri. Jika profil utama sudah tersimpan, muat ulang sebelum mencoba lagi."
      );

    } finally {
      this.saving = false;

      if (button) {
        button.disabled = false;
      }
    }
  }
};
