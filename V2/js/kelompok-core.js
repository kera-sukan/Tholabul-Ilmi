
/* =========================================
   THOLABUL ILMI V2
   MODUL KELOLA KELOMPOK
   CORE + DATA SUPABASE
========================================= */

window.Kelompok = {

  // ===================================
  // STATE
  // ===================================

  groups: [],
  students: [],
  memberships: [],
  teachers: [],
  assignments: [],

  selectedGroupId: null,

  loading: false,
  saving: false,

  // ===================================
  // MEMUAT HALAMAN
  // ===================================

  async render() {
    const container = document.getElementById("app-content");
    if (!container) return;

    if (window.App?.currentUser?.role !== "admin") {
      container.innerHTML = `
        <div class="card" style="padding:25px;text-align:center;">
          <h3>Akses Ditolak</h3>
          <p>Halaman ini hanya dapat diakses Admin.</p>
        </div>
      `;
      return;
    }

    if (!window.db) {
      container.innerHTML = "<p>Koneksi database tidak tersedia.</p>";
      return;
    }

    this.loading = true;

    container.innerHTML = `
      <div style="padding:25px;text-align:center;color:#8491a7;">
        Memuat data kelompok...
      </div>
    `;

    try {
      await this.loadData();

      this.loading = false;
      this.renderContent();

    } catch (error) {
      this.loading = false;

      console.error("Kelola kelompok:", error);

      container.innerHTML = `
        <div style="padding:25px;">
          <h3>Gagal memuat kelompok</h3>
          <p style="color:#8491a7;font-size:13px;">
            ${this.escape(error.message)}
          </p>
          <button onclick="Kelompok.render()">
            Coba Lagi
          </button>
        </div>
      `;
    }
  },

  // ===================================
  // MEMUAT DATA SUPABASE
  // ===================================

  async loadData() {

    const [
      groupResult,
      studentResult,
      historyResult,
      teacherResult,
      assignmentResult
    ] = await Promise.all([

      window.db
        .from("learning_groups")
        .select("id,group_name,description,is_active,stream_id")
        .order("group_name"),

      window.db
        .from("students")
        .select("id,full_name,student_number,status")
        .order("full_name"),

      window.db
        .from("student_group_history")
        .select("id,student_id,group_id,stream_id,started_at,ended_at,notes")
        .is("ended_at", null),

      window.db
        .from("profiles")
        .select("id,full_name")
        .eq("role", "guru")
        .eq("account_status", "active")
        .order("full_name"),

      window.db
        .from("teacher_group_assignments")
        .select("id,teacher_id,group_id,assigned_at,ended_at")
        .is("ended_at", null)
    ]);

    if (groupResult.error) throw groupResult.error;
    if (studentResult.error) throw studentResult.error;
    if (historyResult.error) throw historyResult.error;
    if (teacherResult.error) throw teacherResult.error;
    if (assignmentResult.error) throw assignmentResult.error;

    this.groups = groupResult.data || [];
    this.students = studentResult.data || [];
    this.memberships = historyResult.data || [];
    this.teachers = teacherResult.data || [];
    this.assignments = assignmentResult.data || [];

    if (
      !this.selectedGroupId ||
      !this.groups.some(
        group => group.id === this.selectedGroupId
      )
    ) {
      this.selectedGroupId = this.groups[0]?.id || null;
    }
  },

  // ===================================
  // UTILITAS
  // ===================================

  initials(name) {
    return String(name || "S")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(value => value.charAt(0).toUpperCase())
      .join("");
  },

  escape(value) {
    if (window.App?.escapeHTML) {
      return window.App.escapeHTML(String(value ?? ""));
    }

    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  },

  // ===================================
  // STYLE
  // ===================================

  ensureStyles() {
    const stylesheet = document.querySelector(
      'link[href*="kelompok.css"]'
    );

    if (!stylesheet) {
      console.warn(
        "Kelompok: css/kelompok.css belum dimuat. Periksa index.html."
      );
    }
  }

};
