
/* =========================================
   THOLABUL ILMI V2
   POSISI AWAL MENGAJI
   IQRO & TILAWATI
========================================= */

window.PosisiMengaji = {
  materialId: 1,
  materialName: "Iqro",
  students: [],
  levels: [],
  selectedStudentId: "",
  loading: false,
  saving: false,

  getUser() {
    return window.Auth?.currentUser || window.App?.currentUser || null;
  },

  getRole() {
    return this.getUser()?.role || "";
  },

  async render(materialId = 1) {
    if (![1, 2].includes(Number(materialId))) materialId = 1;

    this.materialId = Number(materialId);
    this.materialName = this.materialId === 1 ? "Iqro" : "Tilawati";
    this.students = [];
    this.levels = [];
    this.selectedStudentId = "";

    const role = this.getRole();

    if (!["admin", "guru"].includes(role)) {
      window.App?.showPlaceholder?.("Akses Ditolak", "Fitur ini hanya untuk Admin dan Guru.");
      return;
    }

    const container = document.getElementById("app-content");

    if (!container) {
      console.error("Elemen app-content tidak ditemukan.");
      return;
    }

    this.loading = true;
    this.renderLoading();

    await this.loadData();
  },

  renderLoading() {
    const container = document.getElementById("app-content");
    if (!container) return;

    container.innerHTML = `
      <section style="padding:20px;">
        <p>Memuat data posisi mengaji...</p>
      </section>
    `;
  },

  async loadData() {
    const db = window.db;

    if (!db) {
      this.showError("Koneksi database belum tersedia.");
      return;
    }

    try {
      const [studentResult, levelResult] = await Promise.all([
        db.rpc("get_reading_assessment_students", {
          p_material_id: this.materialId
        }),

        db
          .from("curriculum_levels")
          .select("id, material_id, level_number, level_name, total_pages")
          .eq("material_id", this.materialId)
          .order("level_number", { ascending: true })
      ]);

      if (studentResult.error) throw studentResult.error;
      if (levelResult.error) throw levelResult.error;

      this.students = studentResult.data || [];
      this.levels = levelResult.data || [];

      if (
        this.selectedStudentId &&
        this.students.some(s => s.student_id === this.selectedStudentId)
      ) {
        // Pertahankan santri yang sedang dipilih.
      } else {
        this.selectedStudentId = this.students[0]?.student_id || "";
      }

      this.loading = false;
      this.renderPage();

    } catch (error) {
      console.error("Gagal memuat posisi mengaji:", error);
      this.loading = false;
      this.showError(error.message || "Gagal memuat data posisi mengaji.");
    }
  },

  renderPage() {
    const container = document.getElementById("app-content");
    if (!container) return;

    const student = this.getSelectedStudent();

    container.innerHTML = `
      <section style="padding:18px 16px 100px;">

        <div style="display:flex;align-items:center;gap:10px;margin-bottom:18px;">
          <button id="pm-back" type="button"
            style="border:0;background:transparent;font-size:22px;cursor:pointer;">
            ←
          </button>
          <div>
            <h2 style="margin:0;font-size:20px;">Posisi Awal Mengaji</h2>
            <p style="margin:4px 0 0;color:#64748b;font-size:13px;">
              Tetapkan atau ubah posisi belajar santri.
            </p>
          </div>
        </div>

        <div style="display:flex;gap:8px;margin-bottom:18px;">
          <button id="pm-iqro" type="button"
            style="${this.materialId === 1 ? this.activeTabStyle() : this.inactiveTabStyle()}">
            Iqro
          </button>
          <button id="pm-tilawati" type="button"
            style="${this.materialId === 2 ? this.activeTabStyle() : this.inactiveTabStyle()}">
            Tilawati
          </button>
        </div>

        <div style="background:white;border:1px solid #e2e8f0;border-radius:14px;padding:16px;margin-bottom:16px;">
          <label style="display:block;font-weight:700;margin-bottom:8px;">
            Pilih Santri
          </label>

          <select id="pm-student"
            style="width:100%;padding:12px;border:1px solid #cbd5e1;border-radius:9px;background:white;">
            ${
              this.students.length
                ? this.students.map(s => `
                    <option value="${this.escapeHTML(s.student_id)}"
                      ${s.student_id === this.selectedStudentId ? "selected" : ""}>
                      ${this.escapeHTML(s.full_name)}
                      ${s.student_number ? " — " + this.escapeHTML(s.student_number) : ""}
                    </option>
                  `).join("")
                : `<option value="">Tidak ada santri yang dapat dikelola</option>`
            }
          </select>

          ${
            !this.students.length
              ? `<p style="font-size:13px;color:#64748b;margin:12px 0 0;">
                  Tidak ditemukan santri aktif dalam cakupan akun ini.
                </p>`
              : ""
          }
        </div>

        ${
          student
            ? this.renderStudentCard(student)
            : ""
        }

        ${
          student
            ? this.renderPositionForm(student)
            : ""
        }

        <div id="pm-message" style="margin-top:14px;"></div>

      </section>
    `;

    this.bindEvents();
  },

  renderStudentCard(student) {
    const hasPosition = !!student.position_id;

    return `
      <div style="background:white;border:1px solid #e2e8f0;border-radius:14px;padding:16px;margin-bottom:16px;">
        <div style="font-weight:700;font-size:16px;">
          ${this.escapeHTML(student.full_name)}
        </div>

        <div style="font-size:12px;color:#64748b;margin-top:4px;">
          ${this.escapeHTML(student.student_number || "Nomor santri belum tersedia")}
        </div>

        <div style="margin-top:14px;padding:12px;background:#f8fafc;border-radius:10px;">
          <div style="font-size:12px;color:#64748b;margin-bottom:5px;">
            Posisi ${this.materialName} saat ini
          </div>

          ${
            hasPosition
              ? `
                <div style="font-weight:700;">
                  ${this.escapeHTML(student.level_name || "Level belum diketahui")}
                </div>
                <div style="font-size:13px;color:#475569;margin-top:4px;">
                  Halaman ${student.current_page} dari ${student.total_pages ?? "?"}
                </div>
                <div style="font-size:12px;color:#64748b;margin-top:4px;">
                  Status: ${this.escapeHTML(student.position_status || "aktif")}
                </div>
              `
              : `
                <div style="font-weight:700;color:#b45309;">
                  Belum ada posisi
                </div>
                <div style="font-size:12px;color:#64748b;margin-top:4px;">
                  Tetapkan level dan halaman awal untuk santri ini.
                </div>
              `
          }
        </div>
      </div>
    `;
  },

  renderPositionForm(student) {
    const currentLevel = student.level_id
      ? String(student.level_id)
      : "";

    const currentPage = student.current_page || 1;

    return `
      <form id="pm-form"
        style="background:white;border:1px solid #e2e8f0;border-radius:14px;padding:16px;">

        <h3 style="font-size:16px;margin:0 0 14px;">
          ${student.position_id ? "Ubah Posisi Belajar" : "Tetapkan Posisi Awal"}
        </h3>

        <label style="display:block;font-size:13px;font-weight:700;margin-bottom:7px;">
          Jilid / Level
        </label>

        <select id="pm-level" required
          style="width:100%;padding:12px;border:1px solid #cbd5e1;border-radius:9px;background:white;margin-bottom:14px;">
          <option value="">Pilih jilid atau level</option>
          ${this.levels.map(level => `
            <option value="${level.id}"
              ${String(level.id) === currentLevel ? "selected" : ""}
              data-total="${level.total_pages || 0}">
              ${this.escapeHTML(level.level_name)}
            </option>
          `).join("")}
        </select>

        <label style="display:block;font-size:13px;font-weight:700;margin-bottom:7px;">
          Halaman Awal
        </label>

        <input id="pm-page" type="number" min="1"
          max="${student.total_pages || 999}"
          value="${currentPage}" required
          style="width:100%;box-sizing:border-box;padding:12px;border:1px solid #cbd5e1;border-radius:9px;margin-bottom:14px;">

        <label style="display:block;font-size:13px;font-weight:700;margin-bottom:7px;">
          Catatan (opsional)
        </label>

        <textarea id="pm-note" rows="3" maxlength="500"
          placeholder="Contoh: Penempatan awal berdasarkan hasil tes membaca."
          style="width:100%;box-sizing:border-box;padding:12px;border:1px solid #cbd5e1;border-radius:9px;margin-bottom:16px;resize:vertical;"></textarea>

        <button id="pm-save" type="submit"
          style="width:100%;padding:13px;border:0;border-radius:10px;background:#2563eb;color:white;font-weight:700;cursor:pointer;">
          Simpan Posisi
        </button>
      </form>
    `;
  },

  bindEvents() {
    document.getElementById("pm-back")?.addEventListener("click", () => {
      window.App?.navigate("menu");
    });

    document.getElementById("pm-iqro")?.addEventListener("click", () => {
      this.render(1);
    });

    document.getElementById("pm-tilawati")?.addEventListener("click", () => {
      this.render(2);
    });

    document.getElementById("pm-student")?.addEventListener("change", event => {
      this.selectedStudentId = event.target.value;
      this.renderPage();
    });

    document.getElementById("pm-level")?.addEventListener("change", event => {
      const option = event.target.selectedOptions[0];
      const total = Number(option?.dataset.total || 0);
      const pageInput = document.getElementById("pm-page");

      if (pageInput && total > 0) {
        pageInput.max = total;

        if (Number(pageInput.value) > total) {
          pageInput.value = total;
        }
      }
    });

    document.getElementById("pm-form")?.addEventListener("submit", event => {
      event.preventDefault();
      this.savePosition();
    });
  },

  async savePosition() {
    if (this.saving) return;

    const student = this.getSelectedStudent();
    const levelId = Number(document.getElementById("pm-level")?.value);
    const page = Number(document.getElementById("pm-page")?.value);
    const note = document.getElementById("pm-note")?.value?.trim() || "";

    if (!student) {
      this.showMessage("Pilih santri terlebih dahulu.", "error");
      return;
    }

    const level = this.levels.find(item => Number(item.id) === levelId);

    if (!level) {
      this.showMessage("Pilih jilid atau level yang valid.", "error");
      return;
    }

    if (!Number.isInteger(page) || page < 1) {
      this.showMessage("Halaman harus berupa angka minimal 1.", "error");
      return;
    }

    if (level.total_pages && page > level.total_pages) {
      this.showMessage(
        `Halaman maksimal untuk level ini adalah ${level.total_pages}.`,
        "error"
      );
      return;
    }

    const button = document.getElementById("pm-save");
    this.saving = true;

    if (button) {
      button.disabled = true;
      button.textContent = "Menyimpan...";
      button.style.opacity = "0.65";
    }

    try {
      const { error } = await window.db.rpc("assign_reading_position", {
        p_student_id: student.student_id,
        p_material_id: this.materialId,
        p_level_id: levelId,
        p_page: page,
        p_note: note || null
      });

      if (error) throw error;

      this.showMessage("Posisi belajar berhasil disimpan.", "success");

      await this.loadData();

      const refreshed = this.getSelectedStudent();

      if (refreshed) {
        this.showMessage("Posisi belajar berhasil disimpan.", "success");
      }

    } catch (error) {
      console.error("Gagal menyimpan posisi:", error);
      this.showMessage(
        error.message || "Gagal menyimpan posisi belajar.",
        "error"
      );

    } finally {
      this.saving = false;

      const currentButton = document.getElementById("pm-save");

      if (currentButton) {
        currentButton.disabled = false;
        currentButton.textContent = "Simpan Posisi";
        currentButton.style.opacity = "1";
      }
    }
  },

  getSelectedStudent() {
    return this.students.find(
      student => student.student_id === this.selectedStudentId
    ) || null;
  },

  showMessage(message, type = "success") {
    const container = document.getElementById("pm-message");
    if (!container) return;

    const color = type === "error" ? "#b91c1c" : "#166534";
    const background = type === "error" ? "#fef2f2" : "#f0fdf4";

    container.innerHTML = `
      <div style="padding:12px;border-radius:9px;color:${color};background:${background};font-size:13px;">
        ${this.escapeHTML(message)}
      </div>
    `;
  },

  showError(message) {
    const container = document.getElementById("app-content");
    if (!container) return;

    container.innerHTML = `
      <section style="padding:20px;">
        <h3>Gagal Memuat Posisi Mengaji</h3>
        <p style="color:#b91c1c;">${this.escapeHTML(message)}</p>
        <button id="pm-retry"
          style="padding:10px 16px;border:0;border-radius:8px;background:#2563eb;color:white;">
          Coba Lagi
        </button>
      </section>
    `;

    document.getElementById("pm-retry")?.addEventListener("click", () => {
      this.render(this.materialId);
    });
  },

  activeTabStyle() {
    return "flex:1;padding:11px;border:1px solid #2563eb;border-radius:9px;background:#2563eb;color:white;font-weight:700;";
  },

  inactiveTabStyle() {
    return "flex:1;padding:11px;border:1px solid #cbd5e1;border-radius:9px;background:white;color:#334155;font-weight:600;";
  },

  escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]);
  }
};
