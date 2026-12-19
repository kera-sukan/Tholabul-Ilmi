/* =========================================
   THOLABUL ILMI V2
   MODUL DATA SANTRI
   CORE + LIST + SUPABASE LOAD
   + STUDY MENGAJI

   CSS: css/data-santri.css
   PROFILE: js/data-santri-profile.js
   FORM: js/data-santri-form.js

   Memerlukan tabel student_study_assignments:
   id, student_id, material_id, assigned_by,
   assigned_at, ended_at, notes
========================================= */

window.DataSantri = {

  students: [],
  streams: [],
  studentStreams: [],
  groups: [],
  groupHistory: [],
  materials: [],
  studyAssignments: [],

  searchKeyword: "",
  statusFilter: "semua",
  saving: false,
  editingId: null,
  returnView: "list",

  escape(value) {
    return window.App?.escapeHTML
      ? window.App.escapeHTML(value ?? "")
      : String(value ?? "").replace(/[&<>"']/g, char => ({
          "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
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
      day: "numeric", month: "short", year: "numeric",
      ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {})
    });
  },

  statusLabel(status) {
    return ({ aktif: "Aktif", nonaktif: "Nonaktif", lulus: "Lulus" })[status]
      || "Belum ditentukan";
  },

  genderLabel(gender) {
    return ({ laki_laki: "Laki-laki", perempuan: "Perempuan" })[gender]
      || "Belum diisi";
  },

  getActiveStreams(studentId) {
    const ids = this.studentStreams
      .filter(row => row.student_id === studentId && !row.ended_at)
      .map(row => Number(row.stream_id));
    return this.streams.filter(stream => ids.includes(Number(stream.id)));
  },

  getActiveStudy(studentId) {
    const rows = this.studyAssignments
      .filter(row => row.student_id === studentId && !row.ended_at)
      .sort((a, b) => new Date(b.assigned_at || 0) - new Date(a.assigned_at || 0));
    return rows[0] || null;
  },

  getStudyName(studentId) {
    const assignment = this.getActiveStudy(studentId);
    if (!assignment) return null;
    const material = this.materials.find(item =>
      Number(item.id) === Number(assignment.material_id)
    );
    return material?.name || null;
  },

  getStudyOptions() {
    return this.materials
      .filter(item =>
        Number(item.stream_id) === 1 &&
        item.material_type === "utama" &&
        item.is_active &&
        !item.is_optional &&
        ["Iqro", "Tilawati", "Al-Qur'an"].includes(item.name)
      )
      .sort((a, b) => {
        const order = { "Iqro": 1, "Tilawati": 2, "Al-Qur'an": 3 };
        return (order[a.name] || 99) - (order[b.name] || 99);
      });
  },

  getActiveGroupRows(studentId) {
    return this.groupHistory
      .filter(row => row.student_id === studentId && !row.ended_at)
      .sort((a, b) => Number(a.stream_id) - Number(b.stream_id));
  },

  getGroup(groupId) {
    return this.groups.find(group => group.id === groupId);
  },

  getStream(streamId) {
    return this.streams.find(stream => Number(stream.id) === Number(streamId));
  },

  getGroupForStream(studentId, streamId) {
    return this.getActiveGroupRows(studentId)
      .find(row => Number(row.stream_id) === Number(streamId)) || null;
  },

  getStreamName(streamId) {
    return this.getStream(streamId)?.name || "Program";
  },

  refreshIcons() {
    if (window.lucide) window.lucide.createIcons();
  },

  ensureStyles() {
    const stylesheet = document.querySelector('link[href*="data-santri.css"]');
    if (!stylesheet) {
      console.warn("DataSantri: css/data-santri.css belum dimuat. Periksa index.html.");
    }
  },

  async render() {
    const container = document.getElementById("app-content");
    if (!container) return;
    this.ensureStyles();

const role = window.App?.currentUser?.role;

if (!["admin", "guru", "wali"].includes(role)) {
  container.innerHTML = `
    <section class="ds-page">
      <div class="ds-empty">Anda tidak memiliki akses ke halaman ini.</div>
    </section>`;
  return;
}

const isAdmin = role === "admin";
const isWali = role === "wali";

    container.innerHTML = `
      <section class="ds-page">
        <header class="ds-heading">
          <div>
            <span class="ds-eyebrow">MANAJEMEN DATA</span>
            <h1>Data Santri</h1>
            <p>Kelola identitas, program, Study, dan kelompok belajar santri.</p>
          </div>
   ${isAdmin ? `
      <button type="button" class="ds-primary" id="ds-add">
         <i data-lucide="plus"></i> Tambah Santri
        </button>
        ` : ""}
        </header>
        <div class="ds-summary">
          <div class="ds-summary-icon"><i data-lucide="users-round"></i></div>
          <div><span>Total Data Santri</span><strong id="ds-total">0</strong></div>
        </div>
        <div class="ds-toolbar">
          <div class="ds-search">
            <i data-lucide="search"></i>
            <input id="ds-search" type="search"
              placeholder="Cari nama atau nomor santri..." autocomplete="off">
          </div>
          <button type="button" class="ds-refresh" id="ds-refresh" title="Muat ulang">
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
      </section>`;

    document.getElementById("ds-add")?.addEventListener("click", () => this.showForm());
    document.getElementById("ds-refresh")?.addEventListener("click", () => this.load());
    document.getElementById("ds-search")?.addEventListener("input", event => {
      this.searchKeyword = event.target.value.toLowerCase().trim();
      this.renderList();
    });

    document.querySelectorAll("[data-filter]").forEach(button => {
      button.addEventListener("click", () => {
        this.statusFilter = button.dataset.filter;
        document.querySelectorAll("[data-filter]").forEach(item =>
          item.classList.toggle("active", item.dataset.filter === this.statusFilter)
        );
        this.renderList();
      });
    });

    this.refreshIcons();
    await this.load();
  },

  async load() {
    const list = document.getElementById("ds-list");
    if (!window.db) {
      if (list) list.innerHTML = `<div class="ds-empty">Koneksi database belum tersedia.</div>`;
      return false;
    }
    if (list) list.innerHTML = `<div class="ds-empty">Memuat data santri...</div>`;

    try {
      const [
        studentResult, streamResult, assignmentResult,
        groupResult, historyResult, materialResult, studyResult
      ] = await Promise.all([
        window.db.from("students")
          .select("id,student_number,full_name,birth_date,gender,status,notes,registration_year,school_name,school_class,created_at")
          .order("created_at", { ascending: false }),
        window.db.from("curriculum_streams")
          .select("id,name,description").order("id"),
        window.db.from("student_curriculum_streams")
          .select("id,student_id,stream_id,assigned_at,ended_at"),
        window.db.from("learning_groups")
          .select("id,group_name,description,is_active,stream_id").order("group_name"),
        window.db.from("student_group_history")
          .select("id,student_id,group_id,stream_id,started_at,ended_at,notes")
          .order("started_at", { ascending: false }),
        window.db.from("curriculum_materials")
          .select("id,stream_id,name,material_type,is_optional,is_active")
          .order("id"),
        window.db.from("student_study_assignments")
          .select("id,student_id,material_id,assigned_by,assigned_at,ended_at,notes")
          .order("assigned_at", { ascending: false })
      ]);

      for (const result of [
        studentResult, streamResult, assignmentResult, groupResult,
        historyResult, materialResult, studyResult
      ]) {
        if (result.error) throw result.error;
      }

      this.students = studentResult.data || [];
      this.streams = streamResult.data || [];
      this.studentStreams = assignmentResult.data || [];
      this.groups = groupResult.data || [];
      this.groupHistory = historyResult.data || [];
      this.materials = materialResult.data || [];
      this.studyAssignments = studyResult.data || [];

      const total = document.getElementById("ds-total");
      if (total) total.textContent = this.students.length;
      this.renderList();
      return true;
    } catch (error) {
      console.error("Gagal memuat Data Santri:", error);
      if (list) {
        const message = /student_study_assignments|does not exist|schema cache/i.test(error.message || "")
          ? "Tabel Study belum tersedia. Jalankan SQL pembuatan student_study_assignments terlebih dahulu."
          : this.escape(error.message);
        list.innerHTML = `<div class="ds-empty">Gagal mengambil data santri.<br>${message}</div>`;
      }
      return false;
    }
  },

  renderList() {
    const list = document.getElementById("ds-list");
    if (!list) return;

    const filtered = this.students.filter(student => {
      const name = (student.full_name || "").toLowerCase();
      const number = (student.student_number || "").toLowerCase();
      return (name.includes(this.searchKeyword) || number.includes(this.searchKeyword)) &&
        (this.statusFilter === "semua" || student.status === this.statusFilter);
    });

    if (!filtered.length) {
      list.innerHTML = `<div class="ds-empty">${
        this.searchKeyword || this.statusFilter !== "semua"
          ? "Data santri yang dicari tidak ditemukan."
          : "Belum ada data santri. Silakan tambahkan santri pertama."
      }</div>`;
      return;
    }

    list.innerHTML = filtered.map(student => {
      const study = this.getStudyName(student.id);
      return `
        <article class="ds-student-card"
          data-open-student="${this.escape(student.id)}" tabindex="0" role="button">
          <div class="ds-avatar">${this.escape(this.getInitials(student.full_name))}</div>
          <div class="ds-student-info">
            <strong>${this.escape(student.full_name)}</strong>
            <small>${this.escape(student.student_number || "Nomor belum tersedia")}${
              study ? " · Study " + this.escape(study) : ""
            }</small>
          </div>
          <span class="ds-status ${this.escape(student.status || "aktif")}">
            ${this.escape(this.statusLabel(student.status || "aktif"))}
          </span>
          <i class="ds-chevron" data-lucide="chevron-right"></i>
        </article>`;
    }).join("");

    list.querySelectorAll("[data-open-student]").forEach(card => {
      card.addEventListener("click", () => this.showDetail(card.dataset.openStudent));
      card.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          this.showDetail(card.dataset.openStudent);
        }
      });
    });
    this.refreshIcons();
  }

};
