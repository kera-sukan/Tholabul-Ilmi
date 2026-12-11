
/* =========================================
   THOLABUL ILMI V2
   MODUL DATA SANTRI
   CRUD SUPABASE + FILTER STATUS
========================================= */

window.DataSantri = {

  students: [],
  searchKeyword: "",
  statusFilter: "semua",
  loading: false,
  saving: false,
  editingId: null,

  escape(value) {
    return window.App.escapeHTML(value ?? "");
  },

  async render() {
    const container = document.getElementById("app-content");
    if (!container) return;

    if (window.App?.currentUser?.role !== "admin") {
      container.innerHTML = `
        <div class="card" style="padding:25px;text-align:center;">
          <h3>Akses tidak tersedia</h3>
          <p>Halaman ini khusus Administrator.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="student-page">

        <div class="student-heading">
          <div>
            <h2>Data Santri</h2>
            <p>Kelola data peserta didik</p>
          </div>

          <button class="student-add"
            onclick="DataSantri.showForm()">
            <i data-lucide="plus"></i>
            Tambah
          </button>
        </div>

        <div class="student-summary">
          <div>
            <span>Total Santri</span>
            <strong id="student-total">—</strong>
          </div>
          <i data-lucide="users-round"></i>
        </div>

        <div class="student-search">
          <i data-lucide="search"></i>
          <input
            id="student-search"
            type="search"
            placeholder="Cari nama atau nomor induk..."
            oninput="DataSantri.search(this.value)"
          >
        </div>

        <div class="student-filter-wrap">
          <button
            type="button"
            class="student-filter active"
            data-status="semua"
            onclick="DataSantri.setStatusFilter('semua')">
            Semua
          </button>

          <button
            type="button"
            class="student-filter"
            data-status="aktif"
            onclick="DataSantri.setStatusFilter('aktif')">
            Aktif
          </button>

          <button
            type="button"
            class="student-filter"
            data-status="nonaktif"
            onclick="DataSantri.setStatusFilter('nonaktif')">
            Nonaktif
          </button>

          <button
            type="button"
            class="student-filter"
            data-status="lulus"
            onclick="DataSantri.setStatusFilter('lulus')">
            Lulus
          </button>
        </div>

        <div id="student-list">
          <div class="student-loading">
            Memuat data santri...
          </div>
        </div>

      </div>

      <style>
        .student-page {
          display:flex;
          flex-direction:column;
          gap:18px;
          padding-bottom:20px;
        }

        .student-heading {
          display:flex;
          justify-content:space-between;
          align-items:center;
          gap:12px;
        }

        .student-heading h2 {
          font-size:23px;
          font-weight:800;
          color:#17233c;
        }

        .student-heading p {
          font-size:12px;
          color:#8491a7;
          margin-top:5px;
        }

        .student-add {
          display:flex;
          align-items:center;
          gap:6px;
          border:0;
          border-radius:12px;
          padding:11px 14px;
          background:#246bfd;
          color:white;
          font-size:12px;
          font-weight:800;
          cursor:pointer;
        }

        .student-add svg {
          width:16px;
          height:16px;
        }

        .student-summary {
          display:flex;
          align-items:center;
          justify-content:space-between;
          padding:19px;
          background:linear-gradient(135deg,#246bfd,#164dbd);
          color:white;
          border-radius:18px;
        }

        .student-summary span {
          display:block;
          font-size:11px;
          opacity:.8;
          margin-bottom:7px;
        }

        .student-summary strong {
          font-size:27px;
          font-weight:800;
        }

        .student-summary svg {
          width:30px;
          height:30px;
          opacity:.8;
        }

        .student-search {
          display:flex;
          align-items:center;
          gap:10px;
          padding:0 14px;
          height:48px;
          border:1px solid #e5eaf2;
          border-radius:14px;
          background:white;
          color:#8491a7;
        }

        .student-search svg {
          width:18px;
          height:18px;
          flex-shrink:0;
        }

        .student-search input {
          width:100%;
          border:0;
          outline:none;
          background:transparent;
          font:inherit;
          font-size:12px;
          color:#17233c;
        }

        /* FILTER STATUS */

        .student-filter-wrap {
          display:flex;
          align-items:center;
          gap:8px;
          overflow-x:auto;
          padding-bottom:3px;
          scrollbar-width:none;
        }

        .student-filter-wrap::-webkit-scrollbar {
          display:none;
        }

        .student-filter {
          flex-shrink:0;
          padding:9px 15px;
          border:1px solid #e5eaf2;
          border-radius:30px;
          background:white;
          color:#64748b;
          font-size:11px;
          font-weight:800;
          cursor:pointer;
          transition:.2s ease;
        }

        .student-filter.active {
          background:#246bfd;
          border-color:#246bfd;
          color:white;
          box-shadow:0 4px 10px rgba(36,107,253,.18);
        }

        .student-filter:active {
          transform:scale(.96);
        }

        .student-list {
          display:flex;
          flex-direction:column;
          gap:11px;
        }

        .student-card {
          display:flex;
          align-items:center;
          gap:12px;
          padding:15px;
          background:white;
          border:1px solid #e8edf5;
          border-radius:16px;
        }

        .student-avatar {
          width:43px;
          height:43px;
          flex-shrink:0;
          display:grid;
          place-items:center;
          border-radius:14px;
          background:#eaf1ff;
          color:#246bfd;
          font-size:14px;
          font-weight:800;
        }

        .student-info {
          min-width:0;
          flex:1;
        }

        .student-info strong {
          display:block;
          color:#17233c;
          font-size:12px;
          margin-bottom:5px;
          overflow-wrap:anywhere;
        }

        .student-info small {
          display:block;
          color:#8491a7;
          font-size:10px;
          line-height:1.6;
        }

        .student-status {
          display:inline-block;
          margin-top:5px;
          padding:4px 8px;
          border-radius:20px;
          font-size:9px;
          font-weight:800;
          background:#e8f8ef;
          color:#19965a;
        }

        .student-status.nonaktif {
          background:#fff0f0;
          color:#d94343;
        }

        .student-status.lulus {
          background:#edf0ff;
          color:#5968c9;
        }

        .student-actions {
          display:flex;
          flex-direction:column;
          gap:7px;
        }

        .student-actions button {
          width:32px;
          height:32px;
          border:0;
          border-radius:10px;
          display:grid;
          place-items:center;
          background:#f2f5fa;
          color:#52617a;
          cursor:pointer;
        }

        .student-actions svg {
          width:15px;
          height:15px;
        }

        .student-loading,
        .student-empty {
          padding:30px 15px;
          text-align:center;
          color:#8491a7;
          font-size:12px;
          background:white;
          border:1px solid #e8edf5;
          border-radius:16px;
        }

        .student-form-wrap {
          background:white;
          border:1px solid #e8edf5;
          border-radius:18px;
          padding:19px;
        }

        .student-form-wrap h3 {
          font-size:17px;
          margin-bottom:18px;
          color:#17233c;
        }

        .student-field {
          margin-bottom:15px;
        }

        .student-field label {
          display:block;
          font-size:11px;
          font-weight:700;
          color:#52617a;
          margin-bottom:7px;
        }

        .student-field input,
        .student-field select,
        .student-field textarea {
          width:100%;
          box-sizing:border-box;
          padding:12px;
          border:1px solid #dce4f0;
          border-radius:11px;
          outline:none;
          background:white;
          color:#17233c;
          font:inherit;
          font-size:12px;
        }

        .student-field textarea {
          min-height:75px;
          resize:vertical;
        }

        .student-field input:focus,
        .student-field select:focus,
        .student-field textarea:focus {
          border-color:#246bfd;
        }

        .student-form-buttons {
          display:flex;
          gap:9px;
          margin-top:18px;
        }

        .student-form-buttons button {
          flex:1;
          padding:13px;
          border:0;
          border-radius:11px;
          font-size:12px;
          font-weight:800;
          cursor:pointer;
        }

        .student-save {
          background:#246bfd;
          color:white;
        }

        .student-cancel {
          background:#f0f3f8;
          color:#52617a;
        }

        .student-back {
          border:0;
          background:none;
          color:#246bfd;
          font-size:12px;
          font-weight:700;
          cursor:pointer;
          padding:0;
          margin-bottom:15px;
        }

        @media(max-width:480px) {
          .student-filter {
            padding:9px 13px;
          }
        }
      </style>
    `;

    this.refreshIcons();
    await this.load();
  },

  async load() {
    const list = document.getElementById("student-list");
    if (!list) return;

    this.loading = true;

    try {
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
          registration_year
        `)
        .order("created_at", { ascending: false });

      if (error) throw error;

      this.students = data || [];
      this.updateTotal();
      this.renderList();

    } catch (error) {
      console.error("Gagal memuat santri:", error);

      list.innerHTML = `
        <div class="student-empty">
          Gagal memuat data santri.<br><br>
          ${this.escape(error.message)}
        </div>
      `;

    } finally {
      this.loading = false;
    }
  },

  updateTotal() {
    const element = document.getElementById("student-total");

    if (element) {
      element.textContent = this.students.length;
    }
  },

  search(keyword) {
    this.searchKeyword = String(keyword || "")
      .toLowerCase()
      .trim();

    this.renderList();
  },

  setStatusFilter(status) {
    this.statusFilter = status;

    document.querySelectorAll(".student-filter").forEach(button => {
      button.classList.toggle(
        "active",
        button.dataset.status === status
      );
    });

    this.renderList();
  },

  renderList() {
    const list = document.getElementById("student-list");
    if (!list) return;

    const keyword = this.searchKeyword;

    const filtered = this.students.filter(student => {

      const matchesSearch =
        String(student.full_name || "")
          .toLowerCase()
          .includes(keyword) ||
        String(student.student_number || "")
          .toLowerCase()
          .includes(keyword);

      const matchesStatus =
        this.statusFilter === "semua" ||
        student.status === this.statusFilter;

      return matchesSearch && matchesStatus;
    });

    if (!filtered.length) {
      let message = "Belum ada data santri.";

      if (keyword) {
        message = "Santri yang dicari tidak ditemukan.";
      } else if (this.statusFilter !== "semua") {
        message = "Belum ada santri dengan status " +
          this.statusFilter + ".";
      }

      list.innerHTML = `
        <div class="student-empty">
          ${this.escape(message)}
        </div>
      `;
      return;
    }

    list.innerHTML = `
      <div class="student-list">
        ${filtered.map(student => {
          const initials = window.App.getInitials(student.full_name);
          const status = ["aktif", "nonaktif", "lulus"]
            .includes(student.status)
            ? student.status
            : "aktif";

          return `
            <article class="student-card">

              <div class="student-avatar">
                ${this.escape(initials)}
              </div>

              <div class="student-info">
                <strong>${this.escape(student.full_name)}</strong>
                <small>${this.escape(student.student_number)}</small>

                <span class="student-status ${status}">
                  ${this.escape(status.toUpperCase())}
                </span>
              </div>

              <div class="student-actions">
                <button
                  type="button"
                  title="Edit data"
                  onclick="DataSantri.showForm('${student.id}')">
                  <i data-lucide="pencil"></i>
                </button>
              </div>

            </article>
          `;
        }).join("")}
      </div>
    `;

    this.refreshIcons();
  },

  showForm(id = null) {
    this.editingId = id;

    const student = id
      ? this.students.find(item => item.id === id)
      : null;

    if (id && !student) return;

    const container = document.getElementById("app-content");
    if (!container) return;

    container.innerHTML = `
      <div style="padding-top:8px;">

        <button class="student-back"
          onclick="DataSantri.render()">
          ← Kembali ke Data Santri
        </button>

        <h2 style="font-size:23px;font-weight:800;margin-bottom:6px;">
          ${student ? "Edit Data Santri" : "Tambah Santri"}
        </h2>

        <p style="font-size:12px;color:#8491a7;margin-bottom:20px;">
          ${student
            ? "Perbarui informasi santri."
            : "Nomor induk akan dibuat otomatis oleh sistem."}
        </p>

        <div class="student-form-wrap">

          <form id="student-form">

            <div class="student-field">
              <label>Nama Lengkap *</label>
              <input
                id="sf-name"
                type="text"
                maxlength="150"
                required
                value="${this.escape(student?.full_name || "")}"
                placeholder="Nama lengkap santri"
              >
            </div>

            <div class="student-field">
              <label>Tanggal Lahir</label>
              <input
                id="sf-birth"
                type="date"
                value="${this.escape(student?.birth_date || "")}"
              >
            </div>

            <div class="student-field">
              <label>Jenis Kelamin</label>
              <select id="sf-gender">
                <option value="">Belum dipilih</option>
                <option value="laki_laki"
                  ${student?.gender === "laki_laki" ? "selected" : ""}>
                  Laki-laki
                </option>
                <option value="perempuan"
                  ${student?.gender === "perempuan" ? "selected" : ""}>
                  Perempuan
                </option>
              </select>
            </div>

            <div class="student-field">
              <label>Status</label>
              <select id="sf-status">
                <option value="aktif"
                  ${!student || student.status === "aktif" ? "selected" : ""}>
                  Aktif
                </option>
                <option value="nonaktif"
                  ${student?.status === "nonaktif" ? "selected" : ""}>
                  Nonaktif
                </option>
                <option value="lulus"
                  ${student?.status === "lulus" ? "selected" : ""}>
                  Lulus
                </option>
              </select>
            </div>

            <div class="student-field">
              <label>Catatan</label>
              <textarea
                id="sf-notes"
                maxlength="2000"
                placeholder="Catatan tambahan (opsional)"
              >${this.escape(student?.notes || "")}</textarea>
            </div>

            <div class="student-form-buttons">
              <button type="button"
                class="student-cancel"
                onclick="DataSantri.render()">
                Batal
              </button>

              <button type="submit"
                id="sf-save"
                class="student-save">
                ${student ? "Simpan Perubahan" : "Simpan Santri"}
              </button>
            </div>

          </form>

        </div>
      </div>
    `;

    document.getElementById("student-form")
      ?.addEventListener("submit", event => {
        event.preventDefault();
        this.save();
      });

    this.refreshIcons();
  },

  async save() {
    if (this.saving) return;

    const nama = document.getElementById("sf-name")?.value.trim();

    if (!nama) {
      alert("Nama lengkap santri wajib diisi.");
      return;
    }

    const payload = {
      full_name: nama,
      birth_date: document.getElementById("sf-birth").value || null,
      gender: document.getElementById("sf-gender").value || null,
      status: document.getElementById("sf-status").value,
      notes: document.getElementById("sf-notes").value.trim() || null
    };

    const button = document.getElementById("sf-save");
    const isEditing = Boolean(this.editingId);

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
          .eq("id", this.editingId)
          .select("id")
          .single();

      } else {
        // Nomor induk dan tahun pendaftaran
        // dibuat otomatis oleh trigger database.
        result = await window.db
          .from("students")
          .insert(payload)
          .select("id, student_number")
          .single();
      }

      if (result.error) throw result.error;

      if (!isEditing) {
        alert(
          "Santri berhasil ditambahkan!\n\n" +
          "Nomor Induk: " + result.data.student_number
        );
      } else {
        alert("Data santri berhasil diperbarui.");
      }

      this.searchKeyword = "";
      this.editingId = null;

      await this.render();

    } catch (error) {
      console.error("Gagal menyimpan santri:", error);

      alert(
        "Data belum berhasil disimpan.\n\n" +
        (error.message || "Terjadi kesalahan.")
      );

      if (button) {
        button.disabled = false;
        button.textContent = isEditing
          ? "Simpan Perubahan"
          : "Simpan Santri";
      }

    } finally {
      this.saving = false;
    }
  },

  refreshIcons() {
    if (window.lucide) {
      window.lucide.createIcons();
    }
  }

};
