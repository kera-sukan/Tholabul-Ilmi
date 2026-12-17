
/* =========================================
   THOLABUL ILMI V2
   PENILAIAN PROGRAM MEMBACA

   Materi:
   8  Berhitung
   9  Menulis
   10 Praktik Membaca
   11 Mengerjakan Soal
   12 Latihan
   13 Bermain
   14 Latihan Motorik

   Satu materi = satu rating bintang (1-4)
   Satu sesi = satu catatan umum
   Tabel: reading_activity_sessions
========================================= */

window.PenilaianMembaca = {

  materials: [
    { id: 8, name: "Berhitung" },
    { id: 9, name: "Menulis" },
    { id: 10, name: "Praktik Membaca" },
    { id: 11, name: "Mengerjakan Soal" },
    { id: 12, name: "Latihan" },
    { id: 13, name: "Bermain" },
    { id: 14, name: "Latihan Motorik" }
  ],

  students: [],
  materialId: 8,
  studentId: "",
  stars: 0,
  sessionDate: "",
  saving: false,

  noteBank: {
    1: [
      "Santri masih membutuhkan pendampingan intensif dalam mengikuti kegiatan.",
      "Santri perlu lebih banyak latihan dengan arahan secara bertahap.",
      "Santri mulai mengenal kegiatan, tetapi masih memerlukan bantuan.",
      "Santri membutuhkan contoh langsung sebelum menyelesaikan kegiatan.",
      "Santri perlu dibimbing untuk memahami instruksi sederhana.",
      "Santri masih perlu meningkatkan fokus selama kegiatan berlangsung.",
      "Santri membutuhkan pengulangan agar lebih memahami materi.",
      "Santri mulai mencoba menyelesaikan tugas dengan bantuan Guru.",
      "Santri perlu latihan rutin untuk membangun pemahaman dasar.",
      "Santri masih memerlukan motivasi dan pendampingan.",
      "Santri perlu dibantu mengenali langkah-langkah kegiatan.",
      "Santri belum konsisten dalam menyelesaikan latihan.",
      "Santri membutuhkan arahan satu per satu saat mengerjakan tugas.",
      "Santri mulai menunjukkan ketertarikan terhadap kegiatan.",
      "Santri perlu meningkatkan ketelitian dengan bimbingan.",
      "Santri masih memerlukan contoh tambahan untuk memahami materi.",
      "Santri perlu latihan singkat secara berulang.",
      "Santri membutuhkan dukungan agar lebih percaya diri.",
      "Santri mulai mengikuti kegiatan meskipun belum mandiri.",
      "Santri perlu dibimbing untuk menyelesaikan tugas sampai tuntas.",
      "Santri masih perlu mengembangkan kemampuan dasar pada materi ini.",
      "Santri membutuhkan waktu dan latihan tambahan.",
      "Santri perlu dibantu mempertahankan perhatian saat belajar.",
      "Santri mulai mengenali materi yang diberikan.",
      "Santri perlu pendampingan lanjutan pada pertemuan berikutnya."
    ],

    2: [
      "Santri mulai memahami materi, tetapi masih membutuhkan sedikit bantuan.",
      "Santri dapat mengikuti kegiatan dengan arahan Guru.",
      "Santri menunjukkan perkembangan awal dalam memahami materi.",
      "Santri mulai menyelesaikan sebagian tugas dengan benar.",
      "Santri sudah mengenali langkah dasar kegiatan.",
      "Santri dapat mengikuti instruksi sederhana dengan cukup baik.",
      "Santri mulai lebih aktif saat kegiatan berlangsung.",
      "Santri masih perlu meningkatkan ketelitian dalam mengerjakan tugas.",
      "Santri dapat menyelesaikan latihan sederhana dengan bantuan.",
      "Santri menunjukkan kemajuan dibandingkan latihan sebelumnya.",
      "Santri mulai berani mencoba menyelesaikan tugas sendiri.",
      "Santri memahami sebagian besar instruksi yang diberikan.",
      "Santri perlu lebih konsisten dalam menyelesaikan kegiatan.",
      "Santri mulai menunjukkan pemahaman terhadap konsep dasar.",
      "Santri dapat mengikuti contoh yang diberikan Guru.",
      "Santri mulai mampu memperbaiki kesalahan setelah diarahkan.",
      "Santri menunjukkan usaha yang baik selama kegiatan.",
      "Santri masih perlu latihan untuk meningkatkan kelancaran.",
      "Santri dapat mengerjakan bagian sederhana secara mandiri.",
      "Santri mulai lebih percaya diri dalam mengikuti kegiatan.",
      "Santri membutuhkan sedikit pengulangan pada bagian tertentu.",
      "Santri mulai memahami hubungan antara contoh dan tugas.",
      "Santri menunjukkan perkembangan dalam mengikuti instruksi.",
      "Santri dapat menyelesaikan kegiatan dengan pendampingan ringan.",
      "Santri perlu melanjutkan latihan agar kemampuan semakin stabil."
    ],

    3: [
      "Santri memahami materi dan mampu menyelesaikan kegiatan dengan baik.",
      "Santri dapat mengikuti instruksi dan mengerjakan tugas dengan cukup mandiri.",
      "Santri menunjukkan perkembangan yang baik dalam kegiatan ini.",
      "Santri mampu menyelesaikan sebagian besar tugas dengan benar.",
      "Santri terlihat semakin percaya diri saat mengikuti kegiatan.",
      "Santri dapat menerapkan contoh yang telah dipelajari.",
      "Santri menunjukkan pemahaman yang baik terhadap materi.",
      "Santri mampu mengikuti kegiatan dengan sedikit arahan.",
      "Santri semakin teliti dalam menyelesaikan latihan.",
      "Santri dapat menyelesaikan tugas sesuai instruksi.",
      "Santri menunjukkan peningkatan kemampuan yang konsisten.",
      "Santri mampu mengerjakan latihan dengan baik.",
      "Santri dapat memahami dan menerapkan langkah kegiatan.",
      "Santri menunjukkan kemandirian yang semakin baik.",
      "Santri aktif dan fokus selama kegiatan berlangsung.",
      "Santri mampu menyelesaikan tugas dengan hasil yang baik.",
      "Santri menunjukkan penguasaan materi yang semakin kuat.",
      "Santri dapat memperbaiki kesalahan secara mandiri.",
      "Santri mengikuti kegiatan dengan lancar dan terarah.",
      "Santri menunjukkan ketelitian yang baik saat mengerjakan tugas.",
      "Santri mampu menyelesaikan latihan tanpa banyak bantuan.",
      "Santri memahami tujuan kegiatan dan dapat mengikutinya.",
      "Santri menunjukkan kemajuan yang menggembirakan.",
      "Santri dapat menerapkan kemampuan pada latihan berikutnya.",
      "Santri telah mencapai perkembangan yang baik pada materi ini."
    ],

    4: [
      "Santri menguasai materi dengan sangat baik dan mandiri.",
      "Santri mampu menyelesaikan seluruh kegiatan dengan tepat.",
      "Santri menunjukkan kemampuan yang sangat baik dan konsisten.",
      "Santri memahami materi dengan cepat dan tepat.",
      "Santri sangat mandiri dalam mengikuti kegiatan.",
      "Santri mampu menerapkan materi tanpa bantuan Guru.",
      "Santri menunjukkan ketelitian dan pemahaman yang sangat baik.",
      "Santri dapat menyelesaikan tugas dengan hasil sangat memuaskan.",
      "Santri aktif, fokus, dan percaya diri selama kegiatan.",
      "Santri menunjukkan penguasaan materi yang sangat kuat.",
      "Santri mampu menyelesaikan tantangan dengan baik.",
      "Santri dapat menjelaskan atau menunjukkan hasil pekerjaannya dengan tepat.",
      "Santri memiliki inisiatif yang baik dalam kegiatan.",
      "Santri mampu menerapkan kemampuan pada situasi yang berbeda.",
      "Santri menunjukkan perkembangan yang sangat menonjol.",
      "Santri dapat menyelesaikan latihan secara cepat dan tepat.",
      "Santri konsisten menunjukkan hasil belajar yang sangat baik.",
      "Santri memahami instruksi dan melaksanakannya secara mandiri.",
      "Santri menunjukkan kreativitas dan ketepatan dalam kegiatan.",
      "Santri mampu membantu dirinya sendiri saat menyelesaikan tugas.",
      "Santri menunjukkan kesiapan untuk mempelajari tantangan berikutnya.",
      "Santri mengerjakan kegiatan dengan sangat teliti.",
      "Santri memperlihatkan penguasaan keterampilan yang sangat baik.",
      "Santri mampu mencapai hasil maksimal pada latihan ini.",
      "Santri menunjukkan pencapaian yang sangat baik pada materi ini."
    ]
  },

  async render() {
    const container = document.getElementById("app-content");
    if (!container) return;

    const role = window.App?.currentUser?.role;

    if (role !== "admin" && role !== "guru") {
      App.showPlaceholder(
        "Penilaian Membaca",
        "shield-alert",
        "Fitur ini hanya dapat diakses oleh Admin dan Guru."
      );
      return;
    }

    if (!window.db) {
      App.showPlaceholder(
        "Penilaian Membaca",
        "alert-circle",
        "Koneksi database belum tersedia."
      );
      return;
    }

    this.sessionDate = this.today();
    this.stars = 0;

    container.innerHTML = `
      <div class="pm-page">
        <div class="pm-heading">
          <button class="pm-back" id="pm-back">
            <i data-lucide="arrow-left"></i>
            Kembali ke Menu
          </button>
          <h2>Penilaian Membaca</h2>
          <p>Penilaian perkembangan kegiatan belajar santri.</p>
        </div>

        <div id="pm-content">
          <div class="pm-loading">Memuat daftar santri...</div>
        </div>
      </div>
    `;

    this.ensureStyles();
    this.refreshIcons();

    document.getElementById("pm-back")?.addEventListener(
      "click",
      () => App.openMenu("menu")
    );

    await this.loadStudents();
  },

  async loadStudents() {
    const target = document.getElementById("pm-content");
    if (!target) return;

    try {
      const { data: memberships, error: membershipError } =
        await window.db
          .from("student_curriculum_streams")
          .select("student_id")
          .eq("stream_id", 2)
          .is("ended_at", null);

      if (membershipError) throw membershipError;

      const studentIds = [
        ...new Set((memberships || []).map(row => row.student_id))
      ];

      if (!studentIds.length) {
        this.students = [];
        target.innerHTML = `
          <div class="pm-empty">
            Belum ada santri dengan keanggotaan aktif
            pada Program Membaca.
          </div>
        `;
        return;
      }

      const { data: students, error: studentError } =
        await window.db
          .from("students")
          .select("id, full_name, student_number")
          .in("id", studentIds)
          .order("full_name", { ascending: true });

      if (studentError) throw studentError;

      this.students = students || [];

      if (!this.students.length) {
        target.innerHTML = `
          <div class="pm-empty">
            Data santri Program Membaca tidak ditemukan.
          </div>
        `;
        return;
      }

      if (!this.students.some(s => s.id === this.studentId)) {
        this.studentId = this.students[0].id;
      }

      await this.renderWorkspace();

    } catch (error) {
      console.error("Penilaian Membaca - daftar santri:", error);

      target.innerHTML = `
        <div class="pm-error">
          <strong>Gagal memuat daftar santri.</strong>
          <p>${this.escapeHTML(error.message || "Terjadi kesalahan database.")}</p>
          <button id="pm-retry">Coba Lagi</button>
        </div>
      `;

      document.getElementById("pm-retry")?.addEventListener(
        "click",
        () => this.loadStudents()
      );
    }
  },

  async renderWorkspace() {
    const target = document.getElementById("pm-content");
    if (!target) return;

    const student = this.students.find(s => s.id === this.studentId);
    const material = this.materials.find(m => m.id === Number(this.materialId));

    if (!student || !material) return;

    target.innerHTML = `
      <section class="pm-panel">

        <div class="pm-field">
          <label for="pm-material">Materi Membaca</label>
          <select id="pm-material">
            ${this.materials.map(item => `
              <option value="${item.id}"
                ${item.id === Number(this.materialId) ? "selected" : ""}>
                ${this.escapeHTML(item.name)}
              </option>
            `).join("")}
          </select>
        </div>

        <div class="pm-field">
          <label for="pm-student">Nama Santri</label>
          <select id="pm-student">
            ${this.students.map(item => `
              <option value="${item.id}"
                ${item.id === this.studentId ? "selected" : ""}>
                ${this.escapeHTML(item.full_name)}
                ${item.student_number
                  ? " — " + this.escapeHTML(item.student_number)
                  : ""}
              </option>
            `).join("")}
          </select>
        </div>

        <div class="pm-divider"></div>

        <div class="pm-assessment-heading">
          <div>
            <span class="pm-eyebrow">PENILAIAN</span>
            <h3>${this.escapeHTML(material.name)}</h3>
          </div>
          <span class="pm-rating-hint">Pilih 1–4 bintang</span>
        </div>

        <div class="pm-stars" id="pm-stars">
          ${[1, 2, 3, 4].map(value => `
            <button type="button"
              class="pm-star ${this.stars >= value ? "active" : ""}"
              data-star="${value}"
              aria-label="${value} bintang">
              ★
            </button>
          `).join("")}
        </div>

        <div class="pm-field pm-date-field">
          <label for="pm-date">Tanggal Penilaian</label>
          <input
            type="date"
            id="pm-date"
            value="${this.escapeHTML(this.sessionDate)}"
            max="${this.today()}">
        </div>

        <div class="pm-field">
          <label for="pm-note-preset">Catatan Otomatis (Opsional)</label>
          <select id="pm-note-preset">
            <option value="">Pilih catatan sesuai nilai bintang</option>
          </select>
        </div>

        <div class="pm-field">
          <label for="pm-notes">Catatan Umum</label>
          <textarea
            id="pm-notes"
            rows="4"
            maxlength="1500"
            placeholder="Tuliskan catatan perkembangan santri..."></textarea>
          <small>Satu catatan umum untuk sesi penilaian ini.</small>
        </div>

        <button type="button" class="pm-save" id="pm-save">
          <i data-lucide="save"></i>
          Simpan Penilaian
        </button>

      </section>

      <section class="pm-history">
        <div class="pm-history-heading">
          <div>
            <span class="pm-eyebrow">RIWAYAT</span>
            <h3>Riwayat Penilaian</h3>
          </div>
          <span class="pm-history-count" id="pm-history-count">...</span>
        </div>
        <div id="pm-history-list">
          <div class="pm-loading">Memuat riwayat...</div>
        </div>
      </section>
    `;

    this.bindWorkspaceEvents();
    this.updateNotePresets();
    await this.loadHistory();
    this.refreshIcons();
  },

  bindWorkspaceEvents() {
    document.getElementById("pm-material")?.addEventListener(
      "change",
      async event => {
        this.materialId = Number(event.target.value);
        this.stars = 0;
        await this.renderWorkspace();
      }
    );

    document.getElementById("pm-student")?.addEventListener(
      "change",
      async event => {
        this.studentId = event.target.value;
        this.stars = 0;
        await this.renderWorkspace();
      }
    );

    document.getElementById("pm-stars")?.addEventListener(
      "click",
      event => {
        const button = event.target.closest("[data-star]");
        if (!button) return;

        this.stars = Number(button.dataset.star);

        document.querySelectorAll(".pm-star").forEach(item => {
          item.classList.toggle(
            "active",
            Number(item.dataset.star) <= this.stars
          );
        });

        this.updateNotePresets();
      }
    );

    document.getElementById("pm-date")?.addEventListener(
      "change",
      event => {
        this.sessionDate = event.target.value;
      }
    );

    document.getElementById("pm-note-preset")?.addEventListener(
      "change",
      event => {
        if (!event.target.value) return;
        document.getElementById("pm-notes").value = event.target.value;
      }
    );

    document.getElementById("pm-save")?.addEventListener(
      "click",
      () => this.save()
    );
  },

  updateNotePresets() {
    const select = document.getElementById("pm-note-preset");
    if (!select) return;

    const notes = this.noteBank[this.stars] || [];

    select.innerHTML = `
      <option value="">Pilih catatan sesuai nilai bintang</option>
      ${notes.map(note => `
        <option value="${this.escapeHTML(note)}">
          ${this.escapeHTML(note)}
        </option>
      `).join("")}
    `;
  },

  async save() {
    if (this.saving) return;

    const notes = document.getElementById("pm-notes")?.value.trim() || "";
    const date = document.getElementById("pm-date")?.value;
    const user = window.App?.currentUser;

    if (!user?.id) {
      this.notice("Identitas akun tidak ditemukan. Silakan login ulang.");
      return;
    }

    if (!this.studentId) {
      this.notice("Pilih santri terlebih dahulu.");
      return;
    }

    if (!this.stars || this.stars < 1 || this.stars > 4) {
      this.notice("Pilih nilai bintang 1 sampai 4.");
      return;
    }

    if (!date || date > this.today()) {
      this.notice("Tanggal penilaian tidak valid.");
      return;
    }

    this.saving = true;

    const button = document.getElementById("pm-save");
    if (button) {
      button.disabled = true;
      button.innerHTML = "Menyimpan...";
    }

    try {
      const { error } = await window.db
        .from("reading_activity_sessions")
        .insert({
          student_id: this.studentId,
          teacher_id: user.id,
          material_id: Number(this.materialId),
          stars: this.stars,
          general_notes: notes || null,
          session_date: date
        });

      if (error) throw error;

      this.notice("Penilaian Membaca berhasil disimpan.");

      this.stars = 0;
      this.sessionDate = this.today();

      const textarea = document.getElementById("pm-notes");
      if (textarea) textarea.value = "";

      const dateInput = document.getElementById("pm-date");
      if (dateInput) dateInput.value = this.sessionDate;

      const preset = document.getElementById("pm-note-preset");
      if (preset) preset.value = "";

      document.querySelectorAll(".pm-star").forEach(item => {
        item.classList.remove("active");
      });

      await this.loadHistory();

    } catch (error) {
      console.error("Simpan Penilaian Membaca:", error);
      this.notice(
        "Gagal menyimpan penilaian: " +
        (error.message || "Terjadi kesalahan.")
      );

    } finally {
      this.saving = false;

      const saveButton = document.getElementById("pm-save");
      if (saveButton) {
        saveButton.disabled = false;
        saveButton.innerHTML = `
          <i data-lucide="save"></i>
          Simpan Penilaian
        `;
      }

      this.refreshIcons();
    }
  },

  async loadHistory() {
    const target = document.getElementById("pm-history-list");
    if (!target) return;

    try {
      const { data, error } = await window.db
        .from("reading_activity_sessions")
        .select("id, stars, general_notes, session_date, created_at")
        .eq("student_id", this.studentId)
        .eq("material_id", Number(this.materialId))
        .order("session_date", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(30);

      if (error) throw error;

      const rows = data || [];
      const count = document.getElementById("pm-history-count");

      if (count) count.textContent = `${rows.length} sesi`;

      if (!rows.length) {
        target.innerHTML = `
          <div class="pm-empty">
            Belum ada riwayat penilaian untuk materi ini.
          </div>
        `;
        return;
      }

      target.innerHTML = rows.map(row => `
        <article class="pm-history-item">
          <div class="pm-history-top">
            <strong>${this.formatDate(row.session_date)}</strong>
            <span class="pm-history-stars">${"★".repeat(row.stars)}${"☆".repeat(4 - row.stars)}</span>
          </div>
          <p>${this.escapeHTML(row.general_notes || "Tidak ada catatan.")}</p>
        </article>
      `).join("");

    } catch (error) {
      console.error("Riwayat Penilaian Membaca:", error);

      target.innerHTML = `
        <div class="pm-error">
          Gagal memuat riwayat: ${this.escapeHTML(error.message || "")}
        </div>
      `;
    }
  },

  ensureStyles() {
    if (document.getElementById("pm-styles")) return;

    const style = document.createElement("style");
    style.id = "pm-styles";

    style.textContent = `
      .pm-page {
        max-width:760px;
        margin:0 auto;
        padding:8px 0 35px;
        color:#1d2939;
      }

      .pm-heading { margin-bottom:20px; }

      .pm-back {
        display:inline-flex;
        align-items:center;
        gap:7px;
        border:0;
        padding:4px 0;
        margin-bottom:17px;
        background:transparent;
        color:#64748b;
        font:700 12px inherit;
        cursor:pointer;
      }

      .pm-heading h2 {
        margin:0;
        font-size:23px;
        font-weight:800;
        letter-spacing:-.5px;
      }

      .pm-heading p {
        margin:6px 0 0;
        color:#8793a5;
        font-size:12px;
      }

      .pm-panel, .pm-history {
        padding:19px;
        margin-bottom:17px;
        border:1px solid #e8edf4;
        border-radius:18px;
        background:#fff;
        box-shadow:0 5px 20px rgba(20,40,80,.035);
      }

      .pm-field {
        display:flex;
        flex-direction:column;
        gap:8px;
        margin-bottom:17px;
      }

      .pm-field label {
        color:#526176;
        font-size:12px;
        font-weight:750;
      }

      .pm-field select, .pm-field input, .pm-field textarea {
        width:100%;
        box-sizing:border-box;
        padding:12px 13px;
        border:1px solid #dfe5ee;
        border-radius:11px;
        outline:none;
        background:#fff;
        color:#25344b;
        font:13px inherit;
      }

      .pm-field select:focus,
      .pm-field input:focus,
      .pm-field textarea:focus {
        border-color:#3978e8;
        box-shadow:0 0 0 3px rgba(57,120,232,.09);
      }

      .pm-field textarea {
        min-height:100px;
        resize:vertical;
        line-height:1.6;
      }

      .pm-field small {
        color:#98a2b2;
        font-size:10px;
      }

      .pm-divider {
        height:1px;
        margin:5px 0 20px;
        background:#edf0f5;
      }

      .pm-assessment-heading, .pm-history-heading {
        display:flex;
        align-items:center;
        justify-content:space-between;
        gap:12px;
        margin-bottom:14px;
      }

      .pm-eyebrow {
        color:#8b98aa;
        font-size:9px;
        font-weight:800;
        letter-spacing:1.2px;
      }

      .pm-assessment-heading h3, .pm-history-heading h3 {
        margin:4px 0 0;
        font-size:16px;
        font-weight:800;
      }

      .pm-rating-hint {
        color:#8b98aa;
        font-size:10px;
      }

      .pm-stars {
        display:flex;
        gap:9px;
        margin:5px 0 22px;
      }

      .pm-star {
        width:49px;
        height:49px;
        border:1px solid #e4e9f0;
        border-radius:14px;
        background:#f8fafc;
        color:#c5ccd6;
        font-size:29px;
        cursor:pointer;
        transition:.15s;
      }

      .pm-star.active {
        border-color:#f5d77a;
        background:#fff8df;
        color:#e5a900;
      }

      .pm-save {
        width:100%;
        min-height:48px;
        display:flex;
        align-items:center;
        justify-content:center;
        gap:9px;
        border:0;
        border-radius:12px;
        background:#246bfd;
        color:#fff;
        font-size:13px;
        font-weight:800;
        cursor:pointer;
      }

      .pm-save:disabled {
        opacity:.6;
        cursor:wait;
      }

      .pm-history-heading { margin-bottom:12px; }

      .pm-history-count {
        color:#7b8798;
        font-size:10px;
      }

      .pm-history-item {
        padding:14px 0;
        border-top:1px solid #edf0f5;
      }

      .pm-history-top {
        display:flex;
        align-items:center;
        justify-content:space-between;
        gap:10px;
      }

      .pm-history-top strong {
        color:#526176;
        font-size:11px;
      }

      .pm-history-stars {
        color:#e2a900;
        font-size:15px;
        letter-spacing:1px;
      }

      .pm-history-item p {
        margin:8px 0 0;
        color:#69778b;
        font-size:12px;
        line-height:1.65;
      }

      .pm-empty, .pm-loading {
        padding:22px 12px;
        color:#8b98aa;
        text-align:center;
        font-size:12px;
        line-height:1.6;
      }

      .pm-error {
        padding:17px;
        border-radius:12px;
        background:#fff4f3;
        color:#b54745;
        font-size:12px;
        line-height:1.6;
      }

      .pm-error button {
        margin-top:10px;
        padding:9px 14px;
        border:0;
        border-radius:9px;
        background:#246bfd;
        color:#fff;
        font-weight:700;
      }

      @media(max-width:480px) {
        .pm-panel, .pm-history { padding:15px; }
        .pm-star { width:45px; height:45px; }
        .pm-rating-hint { font-size:9px; }
      }
    `;

    document.head.appendChild(style);
  },

  today() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  },

  formatDate(value) {
    if (!value) return "-";
    const parts = value.split("-");
    return `${parts[2]}-${parts[1]}-${parts[0]}`;
  },

  escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]);
  },

  notice(message) {
    if (window.TIUI?.alert) {
      window.TIUI.alert(message);
    } else {
      alert(message);
    }
  },

  refreshIcons() {
    if (window.lucide?.createIcons) {
      window.lucide.createIcons();
    }
  }
};
