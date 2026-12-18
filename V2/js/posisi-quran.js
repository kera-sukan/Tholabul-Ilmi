
/* =========================================
   THOLABUL ILMI V2
   PENGATURAN POSISI AWAL AL-QUR'AN
   KHUSUS ADMIN
   - Mushaf
   - Juz Amma
========================================= */

window.PosisiQuran = {
  students: [],
  surahs: [],
  selectedStudentId: "",
  readingSource: "mushaf",
  loading: false,
  saving: false,

  getUser() {
    return window.Auth?.currentUser || window.App?.currentUser || null;
  },

  getRole() {
    return this.getUser()?.role || "";
  },

async render() {
  if (
    this.getRole() !== "admin" &&
    this.getRole() !== "guru"
  ) {
    window.App?.showPlaceholder?.(
      "Akses Ditolak",
      "Pengaturan posisi Al-Qur'an hanya dapat dilakukan oleh Admin dan Guru."
    );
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
        <p>Memuat data posisi Al-Qur'an...</p>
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
      const [
        studentResult,
        streamResult,
        studyResult,
        mushafResult,
        juzResult,
        surahResult
      ] = await Promise.all([
        db.from("students")
          .select("id, student_number, full_name")
          .eq("status", "aktif")
          .order("full_name"),

        db.from("student_curriculum_streams")
          .select("student_id")
          .eq("stream_id", 1)
          .is("ended_at", null),

        db.from("student_study_assignments")
          .select("student_id")
          .eq("material_id", 3)
          .is("ended_at", null),

        db.from("student_quran_positions")
          .select("student_id, surah_number, ayah_number, position_status, placement_note")
          .eq("position_status", "aktif"),

        db.from("student_juz_amma_positions")
          .select("student_id, surah_number, ayah_number, position_status, placement_note")
          .eq("position_status", "aktif"),

        db.from("quran_surahs")
          .select("surah_number, name_latin, name_arabic, ayah_count")
          .order("surah_number")
      ]);

      const results = [
        studentResult,
        streamResult,
        studyResult,
        mushafResult,
        juzResult,
        surahResult
      ];

      const failed = results.find(result => result.error);
      if (failed) throw failed.error;

      const activeStreams = new Set(
        (streamResult.data || []).map(row => row.student_id)
      );

      const activeStudies = new Set(
        (studyResult.data || []).map(row => row.student_id)
      );

      const mushafPositions = mushafResult.data || [];
      const juzPositions = juzResult.data || [];

      this.students = (studentResult.data || [])
        .filter(student =>
          activeStreams.has(student.id) &&
          activeStudies.has(student.id)
        )
        .map(student => ({
          student_id: student.id,
          student_number: student.student_number,
          full_name: student.full_name,
          mushaf_position:
            mushafPositions.find(p => p.student_id === student.id) || null,
          juz_position:
            juzPositions.find(p => p.student_id === student.id) || null
        }));

      this.surahs = surahResult.data || [];

      if (
        !this.students.some(
          student => student.student_id === this.selectedStudentId
        )
      ) {
        this.selectedStudentId =
          this.students[0]?.student_id || "";
      }

      this.loading = false;
      this.renderPage();

    } catch (error) {
      console.error("Gagal memuat posisi Al-Qur'an:", error);
      this.loading = false;
      this.showError(
        error.message || "Gagal memuat data posisi Al-Qur'an."
      );
    }
  },

  getSelectedStudent() {
    return this.students.find(
      student => student.student_id === this.selectedStudentId
    ) || null;
  },

  getCurrentPosition(student) {
    if (!student) return null;

    return this.readingSource === "mushaf"
      ? student.mushaf_position
      : student.juz_position;
  },

  getAvailableSurahs() {
    if (this.readingSource === "juz_amma") {
      return this.surahs.filter(
        surah => surah.surah_number >= 78
      );
    }

    return this.surahs;
  },

  renderPage() {
    const container = document.getElementById("app-content");
    if (!container) return;

    const student = this.getSelectedStudent();
    const position = this.getCurrentPosition(student);

    container.innerHTML = `
      <section style="padding:18px 16px 100px;">

        <div style="display:flex;align-items:center;gap:10px;margin-bottom:20px;">
          <button id="pq-back" type="button"
            style="border:0;background:transparent;font-size:22px;cursor:pointer;">
            ←
          </button>

          <div>
            <h2 style="margin:0;font-size:20px;">
              Posisi Awal Al-Qur'an
            </h2>
            <p style="margin:4px 0 0;color:#64748b;font-size:13px;">
              Atur posisi membaca setiap santri.
            </p>
          </div>
        </div>

        <div style="display:flex;gap:8px;margin-bottom:18px;">
          <button id="pq-mushaf" type="button"
            style="${this.readingSource === "mushaf"
              ? this.activeTabStyle()
              : this.inactiveTabStyle()}">
            Mushaf
          </button>

          <button id="pq-juz" type="button"
            style="${this.readingSource === "juz_amma"
              ? this.activeTabStyle()
              : this.inactiveTabStyle()}">
            Juz Amma
          </button>
        </div>

        <div style="background:white;border:1px solid #e2e8f0;border-radius:14px;padding:16px;margin-bottom:16px;">

          <label style="display:block;font-weight:700;margin-bottom:8px;">
            Pilih Santri
          </label>

          <select id="pq-student"
            style="width:100%;padding:12px;border:1px solid #cbd5e1;border-radius:9px;background:white;">

            ${
              this.students.length
                ? this.students.map(s => `
                    <option value="${this.escapeHTML(s.student_id)}"
                      ${s.student_id === this.selectedStudentId ? "selected" : ""}>
                      ${this.escapeHTML(s.full_name)}
                      ${s.student_number
                        ? " — " + this.escapeHTML(s.student_number)
                        : ""}
                    </option>
                  `).join("")
                : `<option value="">Belum ada santri Study Al-Qur'an</option>`
            }

          </select>

          ${
            !this.students.length
              ? `<p style="font-size:13px;color:#64748b;margin:12px 0 0;">
                  Tidak ditemukan santri aktif dengan Study Al-Qur'an.
                </p>`
              : ""
          }
        </div>

        ${
          student ? this.renderStudentCard(student, position) : ""
        }

        ${
          student ? this.renderPositionForm(position) : ""
        }

        <div id="pq-message" style="margin-top:14px;"></div>

      </section>
    `;

    this.bindEvents();
  },

  renderStudentCard(student, position) {
    const surah = position
      ? this.surahs.find(
          s => Number(s.surah_number) === Number(position.surah_number)
        )
      : null;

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
            Posisi ${this.readingSource === "mushaf" ? "Mushaf" : "Juz Amma"} saat ini
          </div>

          ${
            position
              ? `
                <div style="font-weight:700;">
                  ${this.escapeHTML(surah?.name_latin || "Surah tidak diketahui")}
                </div>

                <div style="font-size:13px;color:#475569;margin-top:4px;">
                  Ayat ${position.ayah_number}
                </div>

                <div style="font-size:12px;color:#64748b;margin-top:4px;">
                  Status: ${this.escapeHTML(position.position_status || "aktif")}
                </div>
              `
              : `
                <div style="font-weight:700;color:#b45309;">
                  Belum ada posisi
                </div>

                <div style="font-size:12px;color:#64748b;margin-top:4px;">
                  Silakan tentukan posisi awal santri.
                </div>
              `
          }

        </div>
      </div>
    `;
  },

  renderPositionForm(position) {
    const availableSurahs = this.getAvailableSurahs();

    const selectedSurah = position
      ? String(position.surah_number)
      : "";

    const currentAyah = position
      ? position.ayah_number
      : 1;

    return `
      <form id="pq-form"
        style="background:white;border:1px solid #e2e8f0;border-radius:14px;padding:16px;">

        <h3 style="font-size:16px;margin:0 0 14px;">
          ${position ? "Ubah Posisi Membaca" : "Tetapkan Posisi Awal"}
        </h3>

        <label style="display:block;font-size:13px;font-weight:700;margin-bottom:7px;">
          Surah
        </label>

        <select id="pq-surah" required
          style="width:100%;padding:12px;border:1px solid #cbd5e1;border-radius:9px;background:white;margin-bottom:14px;">

          <option value="">Pilih Surah</option>

          ${availableSurahs.map(surah => `
            <option value="${surah.surah_number}"
              data-total="${surah.ayah_count}"
              ${String(surah.surah_number) === selectedSurah ? "selected" : ""}>
              ${surah.surah_number}. ${this.escapeHTML(surah.name_latin)}
              — ${this.escapeHTML(surah.name_arabic || "")}
            </option>
          `).join("")}

        </select>

        <label style="display:block;font-size:13px;font-weight:700;margin-bottom:7px;">
          Ayat Awal
        </label>

        <input id="pq-ayah" type="number"
          min="1"
          max="${position ? (this.surahs.find(s => String(s.surah_number) === selectedSurah)?.ayah_count || 999) : 999}"
          value="${currentAyah}"
          required
          style="width:100%;box-sizing:border-box;padding:12px;border:1px solid #cbd5e1;border-radius:9px;margin-bottom:14px;">

        <label style="display:block;font-size:13px;font-weight:700;margin-bottom:7px;">
          Catatan (opsional)
        </label>

        <textarea id="pq-note" rows="3" maxlength="500"
          placeholder="Contoh: Penempatan awal berdasarkan hasil tes membaca."
          style="width:100%;box-sizing:border-box;padding:12px;border:1px solid #cbd5e1;border-radius:9px;margin-bottom:16px;resize:vertical;"></textarea>

        <button id="pq-save" type="submit"
          style="width:100%;padding:13px;border:0;border-radius:10px;background:#2563eb;color:white;font-weight:700;cursor:pointer;">
          Simpan Posisi
        </button>

      </form>
    `;
  },

  bindEvents() {
    document.getElementById("pq-back")?.addEventListener("click", () => {
      window.App?.navigate("menu");
    });

    document.getElementById("pq-mushaf")?.addEventListener("click", () => {
      this.readingSource = "mushaf";
      this.renderPage();
    });

    document.getElementById("pq-juz")?.addEventListener("click", () => {
      this.readingSource = "juz_amma";
      this.renderPage();
    });

    document.getElementById("pq-student")?.addEventListener("change", event => {
      this.selectedStudentId = event.target.value;
      this.renderPage();
    });

    document.getElementById("pq-surah")?.addEventListener("change", event => {
      const option = event.target.selectedOptions[0];
      const total = Number(option?.dataset.total || 0);
      const ayahInput = document.getElementById("pq-ayah");

      if (ayahInput && total > 0) {
        ayahInput.max = total;

        if (Number(ayahInput.value) > total) {
          ayahInput.value = total;
        }
      }
    });

    document.getElementById("pq-form")?.addEventListener("submit", event => {
      event.preventDefault();
      this.savePosition();
    });
  },

  async savePosition() {
    if (this.saving) return;

    const student = this.getSelectedStudent();
    const surahNumber = Number(
      document.getElementById("pq-surah")?.value
    );
    const ayahNumber = Number(
      document.getElementById("pq-ayah")?.value
    );
    const note =
      document.getElementById("pq-note")?.value?.trim() || "";

    if (!student) {
      this.showMessage("Pilih santri terlebih dahulu.", "error");
      return;
    }

    const surah = this.surahs.find(
      s => Number(s.surah_number) === surahNumber
    );

    if (!surah) {
      this.showMessage("Pilih surah yang valid.", "error");
      return;
    }

    if (
      !Number.isInteger(ayahNumber) ||
      ayahNumber < 1 ||
      ayahNumber > Number(surah.ayah_count)
    ) {
      this.showMessage(
        `Ayat harus berada antara 1 sampai ${surah.ayah_count}.`,
        "error"
      );
      return;
    }

    if (
      this.readingSource === "juz_amma" &&
      surahNumber < 78
    ) {
      this.showMessage(
        "Mode Juz Amma hanya menggunakan surah 78 sampai 114.",
        "error"
      );
      return;
    }

    const button = document.getElementById("pq-save");

    this.saving = true;

    if (button) {
      button.disabled = true;
      button.textContent = "Menyimpan...";
      button.style.opacity = "0.65";
    }

    try {
      const { error } = await window.db.rpc(
        "set_quran_initial_position",
        {
          p_student_id: student.student_id,
          p_reading_source: this.readingSource,
          p_surah_number: surahNumber,
          p_ayah_number: ayahNumber,
          p_note: note || null
        }
      );

      if (error) throw error;

      await this.loadData();

      this.showMessage(
        "Posisi awal Al-Qur'an berhasil disimpan.",
        "success"
      );

    } catch (error) {
      console.error("Gagal menyimpan posisi Al-Qur'an:", error);

      this.showMessage(
        error.message || "Gagal menyimpan posisi Al-Qur'an.",
        "error"
      );

    } finally {
      this.saving = false;

      const currentButton = document.getElementById("pq-save");

      if (currentButton) {
        currentButton.disabled = false;
        currentButton.textContent = "Simpan Posisi";
        currentButton.style.opacity = "1";
      }
    }
  },

  showMessage(message, type = "success") {
    const container = document.getElementById("pq-message");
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
        <h3>Gagal Memuat Posisi Al-Qur'an</h3>

        <p style="color:#b91c1c;">
          ${this.escapeHTML(message)}
        </p>

        <button id="pq-retry"
          style="padding:10px 16px;border:0;border-radius:8px;background:#2563eb;color:white;">
          Coba Lagi
        </button>
      </section>
    `;

    document.getElementById("pq-retry")?.addEventListener("click", () => {
      this.render();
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
