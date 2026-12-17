/* =========================================
   THOLABUL ILMI V2
   MODUL KELOLA KELOMPOK
   CORE + DATA SUPABASE
   RIWAYAT MANTAN ANGGOTA: 30 HARI
========================================= */

window.Kelompok = {
  groups: [],
  students: [],
  memberships: [],
  selectedGroupId: null,
  loading: false,
  saving: false,

  async render() {
    const container = document.getElementById("app-content");
    if (!container) return;

    if (window.App?.currentUser?.role !== "admin") {
      container.innerHTML = `
        <div class="card" style="padding:25px;text-align:center;">
          <h3>Akses Ditolak</h3>
          <p>Halaman ini hanya dapat diakses Admin.</p>
        </div>`;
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
      </div>`;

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
          <p style="color:#8491a7;font-size:13px;">${this.escape(error.message)}</p>
          <button onclick="Kelompok.render()">Coba Lagi</button>
        </div>`;
    }
  },

  async loadData() {
    // Satu bulan kalender ke belakang dari waktu sekarang.
    const formerMemberCutoff = new Date();
    formerMemberCutoff.setMonth(formerMemberCutoff.getMonth() - 1);
    this.formerMemberCutoff = formerMemberCutoff;

    const [groupResult, studentResult, historyResult] = await Promise.all([
      window.db
        .from("learning_groups")
        .select("id,group_name,description,is_active,stream_id")
        .order("group_name"),

      window.db
        .from("students")
        .select("id,full_name,student_number,status")
        .order("full_name"),

      // Ambil anggota aktif + mantan anggota yang keluar dalam 1 bulan terakhir.
      // Riwayat lebih lama tetap ada di database, tetapi tidak dibawa ke tampilan.
      window.db
        .from("student_group_history")
        .select("id,student_id,group_id,stream_id,started_at,ended_at,notes")
        .or(`ended_at.is.null,ended_at.gte.${formerMemberCutoff.toISOString()}`)
        .order("started_at", { ascending: false })
    ]);

    if (groupResult.error) throw groupResult.error;
    if (studentResult.error) throw studentResult.error;
    if (historyResult.error) throw historyResult.error;

    this.groups = groupResult.data || [];
    this.students = studentResult.data || [];
    this.memberships = historyResult.data || [];

    if (!this.selectedGroupId || !this.groups.some(group => group.id === this.selectedGroupId)) {
      this.selectedGroupId = this.groups[0]?.id || null;
    }
  },

  initials(name) {
    return String(name || "S")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(value => value.charAt(0).toUpperCase())
      .join("");
  },

  escape(value) {
    if (window.App?.escapeHTML) return window.App.escapeHTML(String(value ?? ""));
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);
  },

  formatMembershipDate(value) {
    if (!value) return "—";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";
    return date.toLocaleDateString("id-ID", {
      day: "numeric", month: "long", year: "numeric"
    });
  },

  ensureStyles() {
    const stylesheet = document.querySelector('link[href*="kelompok.css"]');
    if (!stylesheet) {
      console.warn("Kelompok: css/kelompok.css belum dimuat. Periksa index.html.");
    }
  }
};
