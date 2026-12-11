
/* =========================================
   THOLABUL ILMI V2
   MODUL KELOLA KELOMPOK
   ADMIN - SUPABASE CRUD
   MULTI GROUP MEMBERSHIP FIX
========================================= */

window.Kelompok = {

  groups: [],
  students: [],
  memberships: [],
  selectedGroupId: null,
  loading: false,
  saving: false,

  // ===================================
  // MEMUAT DATA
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
      const [groupResult, studentResult, historyResult] =
        await Promise.all([

          window.db
            .from("learning_groups")
            .select("id,group_name,description,is_active")
            .order("group_name"),

          window.db
            .from("students")
            .select("id,full_name,student_number,status")
            .order("full_name"),

          window.db
            .from("student_group_history")
            .select("id,student_id,group_id,started_at,ended_at,notes")
            .is("ended_at", null)

        ]);

      if (groupResult.error) throw groupResult.error;
      if (studentResult.error) throw studentResult.error;
      if (historyResult.error) throw historyResult.error;

      this.groups = groupResult.data || [];
      this.students = studentResult.data || [];
      this.memberships = historyResult.data || [];

      if (
        !this.selectedGroupId ||
        !this.groups.some(g => g.id === this.selectedGroupId)
      ) {
        this.selectedGroupId = this.groups[0]?.id || null;
      }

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
  // TAMPILAN UTAMA
  // ===================================

  renderContent() {
    const container = document.getElementById("app-content");
    if (!container) return;

    const selected = this.groups.find(
      g => g.id === this.selectedGroupId
    );

    // Anggota hanya dihitung berdasarkan kelompok terpilih.
    const members = this.memberships.filter(
      m => m.group_id === this.selectedGroupId
    );

    const memberIds = members.map(m => m.student_id);

    /*
      PENTING:
      Santri yang sudah masuk kelompok lain
      tetap boleh dipilih.

      Yang dikecualikan hanya santri yang sudah
      menjadi anggota kelompok TERPILIH.
    */

    const availableStudents = this.students.filter(
      student => !memberIds.includes(student.id)
    );

    const options = availableStudents.map(student => `
      <option value="${this.escape(student.id)}">
        ${this.escape(student.full_name)}
        ${student.student_number
          ? " — " + this.escape(student.student_number)
          : ""}
      </option>
    `).join("");

    container.innerHTML = `
      <div class="ti-group-page">

        <div class="ti-group-heading">
          <div>
            <h2>Kelola Kelompok</h2>
            <p>Atur anggota dan keanggotaan santri.</p>
          </div>

          <div class="ti-group-total">
            ${this.groups.length} Kelompok
          </div>
        </div>

        <div class="ti-group-grid">

          ${this.groups.map(group => {

            const count = this.memberships.filter(
              m => m.group_id === group.id
            ).length;

            const active =
              group.id === this.selectedGroupId;

            return `
              <button
                type="button"
                class="ti-group-card ${active ? "active" : ""}"
                onclick="Kelompok.selectGroup('${this.escape(group.id)}')">

                <div class="ti-group-card-icon">
                  <i data-lucide="users-round"></i>
                </div>

                <div class="ti-group-card-name">
                  ${this.escape(group.group_name)}
                </div>

                <div class="ti-group-card-count">
                  ${count} Santri
                </div>

              </button>
            `;

          }).join("")}

        </div>

        ${selected ? `

          <section class="ti-group-section">

            <div class="ti-group-section-heading">

              <div>
                <h3>${this.escape(selected.group_name)}</h3>

                <p>
                  ${this.escape(
                    selected.description || "Kelompok belajar"
                  )}
                </p>
              </div>

              <span class="ti-group-count">
                ${members.length} Anggota
              </span>

            </div>

            <div class="ti-group-add">

              <label for="ti-group-student">
                Tambahkan Santri
              </label>

              <select
                id="ti-group-student"
                class="ti-group-input">

                <option value="">Pilih santri...</option>

                ${options}

              </select>

              <button
                type="button"
                class="ti-group-button"
                id="ti-group-add-button"
                onclick="Kelompok.addStudent()">

                <i data-lucide="user-plus"></i>
                Tambahkan ke Kelompok

              </button>

              <p class="ti-group-help">
                Santri boleh mengikuti beberapa kelompok
                sekaligus. Santri yang sudah terdaftar
                di kelompok ini tidak ditampilkan kembali.
              </p>

            </div>

            <div class="ti-group-member-heading">
              Daftar Anggota
            </div>

            ${members.length ? `

              <div class="ti-group-members">

                ${members.map(membership => {

                  const student = this.students.find(
                    s => s.id === membership.student_id
                  );

                  if (!student) return "";

                  return `
                    <div class="ti-group-member">

                      <div class="ti-group-avatar">
                        ${this.escape(
                          this.initials(student.full_name)
                        )}
                      </div>

                      <div class="ti-group-member-info">

                        <strong>
                          ${this.escape(student.full_name)}
                        </strong>

                        <span>
                          ${this.escape(
                            student.student_number || "Santri"
                          )}
                        </span>

                      </div>

                      <button
                        type="button"
                        class="ti-group-remove"
                        title="Keluarkan dari kelompok"
                        aria-label="Keluarkan santri"
                        onclick="Kelompok.removeStudent('${this.escape(membership.id)}')">

                        <i data-lucide="user-minus"></i>

                      </button>

                    </div>
                  `;

                }).join("")}

              </div>

            ` : `

              <div class="ti-group-empty">

                <i data-lucide="users"></i>

                <strong>Belum ada anggota</strong>

                <span>
                  Tambahkan santri ke kelompok ini.
                </span>

              </div>

            `}

          </section>

        ` : `

          <div class="ti-group-empty">
            Belum ada kelompok belajar.
          </div>

        `}

      </div>
    `;

    this.ensureStyles();

    if (window.App) {
      App.refreshIcons();
    }
  },

  // ===================================
  // PILIH KELOMPOK
  // ===================================

  selectGroup(groupId) {
    this.selectedGroupId = groupId;
    this.renderContent();
  },

  // ===================================
  // TAMBAH SANTRI
  // ===================================

  async addStudent() {
    if (this.saving) return;

    if (window.App?.currentUser?.role !== "admin") {
      window.App.showNotice("Akses hanya untuk Admin.");
      return;
    }

    const select = document.getElementById("ti-group-student");
    const studentId = select?.value;

    if (!studentId) {
      window.App.showNotice("Pilih santri terlebih dahulu.");
      return;
    }

    if (!this.selectedGroupId) {
      window.App.showNotice("Kelompok belum dipilih.");
      return;
    }

    // Cek keanggotaan pada kelompok yang sedang dipilih saja.
    const alreadyMember = this.memberships.some(
      membership =>
        membership.group_id === this.selectedGroupId &&
        membership.student_id === studentId
    );

    if (alreadyMember) {
      window.App.showNotice("Santri sudah menjadi anggota kelompok ini.");
      return;
    }

    this.saving = true;

    const button = document.getElementById("ti-group-add-button");

    if (button) {
      button.disabled = true;
      button.textContent = "Menyimpan...";
    }

    try {

      const { error } = await window.db
        .from("student_group_history")
        .insert({
          student_id: studentId,
          group_id: this.selectedGroupId,
          started_at: new Date().toISOString(),
          notes: "Keanggotaan melalui modul Kelola Kelompok"
        });

      if (error) throw error;

      window.App.showNotice("Santri berhasil ditambahkan ke kelompok.");

      await this.render();

    } catch (error) {

      console.error("Tambah anggota:", error);

      window.App.showNotice(
        "Gagal menambahkan santri.\n\n" +
        (error.message || "Terjadi kesalahan.")
      );

    } finally {

      this.saving = false;

    }
  },

  // ===================================
  // KELUARKAN SANTRI
  // ===================================

  async removeStudent(historyId) {
    if (this.saving) return;

    if (window.App?.currentUser?.role !== "admin") {
      window.App.showNotice("Akses hanya untuk Admin.");
      return;
    }

    // Cari data berdasarkan ID riwayat.
    const membership = this.memberships.find(
      m => m.id === historyId
    );

    if (!membership) {
      window.App.showNotice("Data keanggotaan tidak ditemukan. Muat ulang halaman.");
      return;
    }

    const student = this.students.find(
      s => s.id === membership.student_id
    );

    const studentName = student
      ? student.full_name
      : "Santri";

    const group = this.groups.find(
      g => g.id === membership.group_id
    );

    const groupName = group
      ? group.group_name
      : "kelompok ini";

    const confirmed = await window.TIUI.confirm(
      "Keluarkan " + studentName +
      " dari " + groupName + "?\n\n" +
      "Santri tetap menjadi anggota kelompok lainnya.\n" +
      "Riwayat keanggotaannya tetap disimpan.",
      { danger: true, confirmText: "Ya, keluarkan" }
    );

    if (!confirmed) return;

    this.saving = true;

    try {

      const { data, error } = await window.db
        .from("student_group_history")
        .update({
          ended_at: new Date().toISOString()
        })
        .eq("id", historyId)
        .is("ended_at", null)
        .select("id");

      if (error) throw error;

      if (!data || data.length === 0) {
        throw new Error(
          "Data tidak berubah. Periksa izin UPDATE dan kebijakan RLS."
        );
      }

      window.App.showNotice("Santri berhasil dikeluarkan dari kelompok.");

      await this.render();

    } catch (error) {

      console.error("Mengeluarkan anggota:", error);

      window.App.showNotice(
        "Gagal mengeluarkan santri.\n\n" +
        (error.message || "Terjadi kesalahan.")
      );

    } finally {

      this.saving = false;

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
    if (document.getElementById("ti-group-styles")) return;

    const style = document.createElement("style");
    style.id = "ti-group-styles";

    style.textContent = `

      .ti-group-page {
        padding:8px 0 30px;
        color:#1c2b43;
      }

      .ti-group-heading {
        display:flex;
        justify-content:space-between;
        align-items:center;
        gap:12px;
        margin-bottom:22px;
      }

      .ti-group-heading h2 {
        margin:0;
        font-size:23px;
        font-weight:800;
      }

      .ti-group-heading p {
        margin:6px 0 0;
        color:#8995a8;
        font-size:12px;
      }

      .ti-group-total {
        padding:8px 11px;
        background:#edf3ff;
        color:#246bfd;
        border-radius:9px;
        font-size:10px;
        font-weight:800;
        white-space:nowrap;
      }

      .ti-group-grid {
        display:grid;
        grid-template-columns:repeat(2,minmax(0,1fr));
        gap:10px;
        margin-bottom:22px;
      }

      .ti-group-card {
        padding:15px;
        text-align:left;
        border:1px solid #e8edf5;
        border-radius:15px;
        background:white;
        color:#263650;
        cursor:pointer;
      }

      .ti-group-card.active {
        border-color:#246bfd;
        background:#f4f7ff;
      }

      .ti-group-card-icon {
        width:35px;
        height:35px;
        display:grid;
        place-items:center;
        border-radius:11px;
        background:#edf3ff;
        color:#246bfd;
        margin-bottom:12px;
      }

      .ti-group-card-name {
        font-size:12px;
        font-weight:800;
        line-height:1.5;
      }

      .ti-group-card-count {
        margin-top:5px;
        color:#8995a8;
        font-size:10px;
      }

      .ti-group-section {
        padding:18px;
        border:1px solid #e8edf5;
        border-radius:17px;
        background:white;
      }

      .ti-group-section-heading {
        display:flex;
        justify-content:space-between;
        align-items:flex-start;
        gap:10px;
        margin-bottom:20px;
      }

      .ti-group-section-heading h3 {
        margin:0;
        font-size:16px;
        font-weight:800;
      }

      .ti-group-section-heading p {
        margin:5px 0 0;
        color:#8995a8;
        font-size:11px;
        line-height:1.5;
      }

      .ti-group-count {
        padding:6px 9px;
        border-radius:8px;
        background:#f0f4fa;
        color:#64738a;
        font-size:10px;
        font-weight:700;
        white-space:nowrap;
      }

      .ti-group-add {
        padding:15px;
        border-radius:13px;
        background:#f7f9fc;
      }

      .ti-group-add label {
        display:block;
        margin-bottom:9px;
        font-size:11px;
        font-weight:800;
      }

      .ti-group-input {
        width:100%;
        min-height:45px;
        padding:10px 12px;
        border:1px solid #dfe5ed;
        border-radius:10px;
        background:white;
        color:#263650;
        font-family:inherit;
        font-size:12px;
        box-sizing:border-box;
      }

      .ti-group-button {
        width:100%;
        min-height:44px;
        margin-top:10px;
        display:flex;
        justify-content:center;
        align-items:center;
        gap:8px;
        border:0;
        border-radius:10px;
        background:#246bfd;
        color:white;
        font-family:inherit;
        font-size:11px;
        font-weight:800;
        cursor:pointer;
      }

      .ti-group-button:disabled {
        opacity:.6;
        cursor:wait;
      }

      .ti-group-help {
        margin:9px 0 0;
        color:#929daf;
        font-size:10px;
        line-height:1.6;
      }

      .ti-group-member-heading {
        margin:22px 0 10px;
        font-size:12px;
        font-weight:800;
      }

      .ti-group-member {
        display:flex;
        align-items:center;
        gap:11px;
        padding:12px 0;
        border-bottom:1px solid #edf0f4;
      }

      .ti-group-member:last-child {
        border-bottom:0;
      }

      .ti-group-avatar {
        width:39px;
        height:39px;
        flex-shrink:0;
        display:grid;
        place-items:center;
        border-radius:12px;
        background:#edf3ff;
        color:#246bfd;
        font-size:12px;
        font-weight:800;
      }

      .ti-group-member-info {
        min-width:0;
        flex:1;
        display:flex;
        flex-direction:column;
        gap:4px;
      }

      .ti-group-member-info strong {
        font-size:12px;
        overflow-wrap:anywhere;
      }

      .ti-group-member-info span {
        color:#929daf;
        font-size:10px;
      }

      .ti-group-remove {
        width:36px;
        height:36px;
        flex-shrink:0;
        display:grid;
        place-items:center;
        border:0;
        border-radius:10px;
        background:#fff1f1;
        color:#d94b52;
        cursor:pointer;
      }

      .ti-group-empty {
        display:flex;
        flex-direction:column;
        align-items:center;
        gap:9px;
        padding:28px 15px;
        color:#929daf;
        text-align:center;
        font-size:11px;
      }

      .ti-group-empty i {
        width:30px;
        height:30px;
        color:#aab6c8;
      }

      .ti-group-empty strong {
        color:#53627a;
        font-size:12px;
      }

    `;

    document.head.appendChild(style);
  }

};
