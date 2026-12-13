
/* =========================================
   THOLABUL ILMI V2
   MODUL PENILAIAN IQRO & TILAWATI

   Penilaian:
   - Kelancaran
   - Makhraj
   - Tajwid

   Catatan:
   - Satu kolom Catatan Umum
   - 100 variasi kalimat otomatis
   - Catatan dapat diedit Guru

   Aturan:
   - Kelancaran 1-2: ulang halaman
   - Kelancaran 3-4: lanjut halaman
   - Makhraj dan Tajwid tidak menentukan
     kenaikan halaman.

   Database:
   - get_reading_assessment_students()
   - reading_progress_sessions
   - student_reading_positions

   Hak akses:
   - Admin
   - Guru
========================================= */

window.Penilaian = {

  materialId: null,
  materialName: "",
  students: [],
  selectedStudentId: null,
  loading: false,
  saving: false,
  historyLoading: false,

  draftRatings: {
    fluency: 0,
    makhraj: 0,
    tajwid: 0
  },

  /* =====================================
     BANK CATATAN OTOMATIS
     
     12 kategori nilai:
     3 aspek x 4 tingkat bintang.

     8 kalimat setiap kategori = 96.
     4 kalimat penutup = 100.
  ===================================== */

  noteBank: {

    fluency: {
      1: [
        "Kelancaran membaca masih memerlukan bimbingan intensif.",
        "Santri masih kesulitan membaca dengan lancar.",
        "Bacaan masih sering terhenti dan perlu banyak latihan.",
        "Kelancaran membaca perlu ditingkatkan secara bertahap.",
        "Santri membutuhkan pendampingan dalam membaca setiap bagian.",
        "Bacaan belum lancar dan masih perlu pengulangan.",
        "Perlu latihan rutin agar bacaan semakin lancar.",
        "Santri perlu lebih banyak latihan membaca dengan bimbingan."
      ],

      2: [
        "Kelancaran membaca mulai berkembang.",
        "Bacaan sudah mulai lancar meskipun masih terdapat beberapa hambatan.",
        "Santri mulai mampu membaca dengan lebih baik.",
        "Kelancaran membaca masih perlu ditingkatkan.",
        "Bacaan terkadang masih terhenti pada bagian tertentu.",
        "Perlu latihan tambahan untuk meningkatkan kelancaran.",
        "Kemampuan membaca menunjukkan perkembangan.",
        "Santri perlu membiasakan latihan membaca secara rutin."
      ],

      3: [
        "Kelancaran membaca sudah baik.",
        "Santri mampu membaca dengan cukup lancar.",
        "Bacaan sudah berjalan dengan baik dan teratur.",
        "Kelancaran membaca menunjukkan hasil yang positif.",
        "Santri sudah mampu membaca dengan sedikit hambatan.",
        "Bacaan semakin lancar dan perlu dipertahankan.",
        "Kemampuan membaca sudah berkembang dengan baik.",
        "Kelancaran membaca cukup baik dan terus ditingkatkan."
      ],

      4: [
        "Kelancaran membaca sangat baik.",
        "Santri mampu membaca dengan lancar dan konsisten.",
        "Bacaan sudah lancar dengan sangat baik.",
        "Santri menunjukkan kelancaran membaca yang optimal.",
        "Kemampuan membaca sangat baik dan stabil.",
        "Bacaan lancar serta menunjukkan perkembangan yang memuaskan.",
        "Santri mampu membaca dengan percaya diri dan lancar.",
        "Kelancaran membaca sudah sangat baik dan perlu dipertahankan."
      ]
    },

    makhraj: {
      1: [
        "Pelafalan makhraj huruf masih perlu banyak bimbingan.",
        "Beberapa huruf belum dilafalkan sesuai makhrajnya.",
        "Pengucapan huruf masih memerlukan latihan intensif.",
        "Santri perlu mengenali kembali tempat keluarnya huruf.",
        "Ketepatan pelafalan huruf masih perlu diperbaiki.",
        "Perlu pendampingan untuk membedakan pelafalan huruf.",
        "Makhraj huruf belum tepat dan perlu latihan bertahap.",
        "Pengucapan huruf masih perlu banyak diperhatikan."
      ],

      2: [
        "Pelafalan makhraj mulai menunjukkan perkembangan.",
        "Sebagian huruf sudah dilafalkan dengan cukup tepat.",
        "Ketepatan makhraj masih perlu ditingkatkan.",
        "Masih terdapat beberapa huruf yang perlu diperbaiki.",
        "Santri mulai mampu membedakan pelafalan beberapa huruf.",
        "Perlu latihan tambahan untuk memperjelas makhraj.",
        "Pelafalan huruf semakin baik meskipun belum konsisten.",
        "Makhraj sudah berkembang dan perlu terus dilatih."
      ],

      3: [
        "Pelafalan makhraj sudah baik.",
        "Sebagian besar huruf dilafalkan dengan tepat.",
        "Ketepatan makhraj sudah cukup baik.",
        "Santri mampu melafalkan huruf dengan baik.",
        "Masih ada sedikit bagian yang perlu disempurnakan.",
        "Pelafalan huruf sudah baik dan perlu dipertahankan.",
        "Makhraj menunjukkan perkembangan yang positif.",
        "Pengucapan huruf sudah cukup tepat."
      ],

      4: [
        "Pelafalan makhraj sangat baik.",
        "Santri mampu melafalkan huruf dengan tepat dan konsisten.",
        "Ketepatan makhraj sudah sangat baik.",
        "Pengucapan huruf menunjukkan hasil yang sangat memuaskan.",
        "Santri mampu membedakan makhraj huruf dengan baik.",
        "Pelafalan huruf sudah tepat dan terjaga.",
        "Makhraj huruf dikuasai dengan sangat baik.",
        "Ketepatan pengucapan huruf sangat baik dan konsisten."
      ]
    },

    tajwid: {
      1: [
        "Penerapan tajwid masih memerlukan banyak bimbingan.",
        "Santri masih perlu mengenali hukum bacaan dasar.",
        "Penerapan hukum tajwid belum tepat.",
        "Perlu pendampingan untuk memahami hukum bacaan.",
        "Ketepatan penerapan tajwid masih perlu diperbaiki.",
        "Santri perlu berlatih mengenali hukum tajwid.",
        "Hukum bacaan masih sering belum diterapkan dengan tepat.",
        "Pemahaman tajwid perlu ditingkatkan secara bertahap."
      ],

      2: [
        "Penerapan tajwid mulai berkembang.",
        "Santri mulai mengenali beberapa hukum bacaan.",
        "Penerapan tajwid masih perlu latihan.",
        "Sebagian hukum bacaan sudah diterapkan dengan baik.",
        "Masih terdapat beberapa penerapan tajwid yang perlu diperbaiki.",
        "Perlu latihan tambahan untuk meningkatkan ketepatan tajwid.",
        "Pemahaman hukum bacaan mulai menunjukkan perkembangan.",
        "Penerapan tajwid perlu lebih diperhatikan."
      ],

      3: [
        "Penerapan tajwid sudah baik.",
        "Sebagian besar hukum bacaan diterapkan dengan tepat.",
        "Santri sudah mampu menerapkan tajwid dengan cukup baik.",
        "Ketepatan tajwid menunjukkan perkembangan positif.",
        "Masih ada sedikit bagian yang perlu disempurnakan.",
        "Penerapan hukum bacaan sudah cukup tepat.",
        "Tajwid sudah baik dan perlu dipertahankan.",
        "Santri semakin baik dalam menerapkan hukum bacaan."
      ],

      4: [
        "Penerapan tajwid sangat baik.",
        "Santri mampu menerapkan hukum bacaan dengan tepat.",
        "Ketepatan tajwid sudah sangat baik dan konsisten.",
        "Hukum bacaan diterapkan dengan sangat baik.",
        "Santri menunjukkan pemahaman tajwid yang sangat baik.",
        "Penerapan tajwid sudah tepat dan terjaga.",
        "Kemampuan menerapkan hukum bacaan sangat memuaskan.",
        "Tajwid dikuasai dengan baik dan konsisten."
      ]
    },

    closing: [
      "Terus pertahankan semangat belajar.",
      "Tetap berlatih secara rutin agar kemampuan semakin meningkat.",
      "Semoga perkembangan belajar semakin baik.",
      "Pertahankan hasil yang sudah dicapai dan terus semangat."
    ]
  },

  /* =====================================
     HELPER
  ===================================== */

  getUser() {
    return window.App?.currentUser ||
      window.Auth?.currentUser ||
      null;
  },

  isAuthorized() {
    const user = this.getUser();

    return !!user &&
      ["admin", "guru"].includes(user.role);
  },

  getContainer() {
    return document.getElementById("app-content");
  },

  escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  },

  showNotice(message, options = {}) {
    if (window.App?.showNotice) {
      window.App.showNotice(message, options);
    } else {
      alert(message);
    }
  },

  today() {
    const date = new Date();

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  },

  formatDate(value) {
    if (!value) return "-";

    const parts = String(value).split("-");

    if (parts.length !== 3) return value;

    return `${parts[2]}-${parts[1]}-${parts[0]}`;
  },

  refreshIcons() {
    if (window.lucide) {
      window.lucide.createIcons();
    }
  },

  resetDraftRatings() {
    this.draftRatings = {
      fluency: 0,
      makhraj: 0,
      tajwid: 0
    };
  },

  /* =====================================
     GENERATE CATATAN OTOMATIS

     Catatan terdiri dari:
     1. Kalimat Kelancaran
     2. Kalimat Makhraj
     3. Kalimat Tajwid
     4. Kalimat penutup
  ===================================== */

  getAutomaticNote() {
    const ratings = this.draftRatings;

    if (
      ![1, 2, 3, 4].includes(Number(ratings.fluency)) ||
      ![1, 2, 3, 4].includes(Number(ratings.makhraj)) ||
      ![1, 2, 3, 4].includes(Number(ratings.tajwid))
    ) {
      return "";
    }

    const student = this.getSelectedStudent();

    const seed = [
      student?.student_id || "",
      ratings.fluency,
      ratings.makhraj,
      ratings.tajwid
    ].join("-");

    const hash = [...seed].reduce(
      (total, char) => total + char.charCodeAt(0),
      0
    );

    const pick = (list, offset = 0) => {
      return list[(hash + offset) % list.length];
    };

    const fluency = pick(
      this.noteBank.fluency[ratings.fluency],
      0
    );

    const makhraj = pick(
      this.noteBank.makhraj[ratings.makhraj],
      2
    );

    const tajwid = pick(
      this.noteBank.tajwid[ratings.tajwid],
      4
    );

    const closing = pick(
      this.noteBank.closing,
      1
    );

    return `${fluency} ${makhraj} ${tajwid} ${closing}`;
  },

  updateAutomaticNote() {
    const textarea = document.getElementById(
      "assessment-notes"
    );

    if (!textarea) return;

    textarea.value = this.getAutomaticNote();
  },

  /* =====================================
     MAIN RENDER
  ===================================== */

  async render(materialId) {
    if (!this.isAuthorized()) {
      window.App?.showPlaceholder(
        "Penilaian",
        "shield-alert",
        "Fitur penilaian hanya dapat diakses oleh Admin dan Guru."
      );
      return;
    }

    if (!window.db) {
      window.App?.showPlaceholder(
        "Penilaian",
        "database",
        "Koneksi Supabase belum tersedia."
      );
      return;
    }

    if (![1, 2].includes(Number(materialId))) {
      window.App?.showPlaceholder(
        "Penilaian",
        "book-open",
        "Materi penilaian tidak valid."
      );
      return;
    }

    this.materialId = Number(materialId);

    this.materialName =
      this.materialId === 1 ? "Iqro" : "Tilawati";

    this.selectedStudentId = null;
    this.students = [];
    this.loading = true;
    this.saving = false;

    this.resetDraftRatings();
    this.renderLoading();

    await this.loadStudents();
  },

  /* =====================================
     LOADING VIEW
  ===================================== */

  renderLoading() {
    const container = this.getContainer();

    if (!container) return;

    container.innerHTML = `
      <div class="ti-assessment-page">

        <button
          type="button"
          class="ti-profile-back"
          onclick="App.openMenu('menu')">

          <i data-lucide="arrow-left"></i>
          Kembali ke Menu

        </button>

        <div style="padding:35px 10px;text-align:center;">

          <i data-lucide="loader-circle"
             style="width:28px;height:28px;">
          </i>

          <p style="color:#8491a7;font-size:13px;">
            Memuat data santri...
          </p>

        </div>

      </div>
    `;

    this.refreshIcons();
  },

  /* =====================================
     LOAD STUDENTS
  ===================================== */

  async loadStudents() {
    try {
      const { data, error } = await window.db.rpc(
        "get_reading_assessment_students",
        {
          p_material_id: this.materialId
        }
      );

      if (error) throw error;

      this.students = Array.isArray(data) ? data : [];

      this.renderPage();

    } catch (error) {
      console.error(
        "Gagal memuat daftar santri:",
        error
      );

      const container = this.getContainer();

      if (!container) return;

      container.innerHTML = `
        <div class="ti-assessment-page">

          <button
            type="button"
            class="ti-profile-back"
            onclick="App.openMenu('menu')">

            <i data-lucide="arrow-left"></i>
            Kembali ke Menu

          </button>

          <h2>Penilaian ${this.escapeHTML(this.materialName)}</h2>

          <div style="
            padding:18px;
            margin-top:20px;
            border-radius:13px;
            background:#fff3f3;
            color:#b84040;
            font-size:12px;
            line-height:1.7;
          ">
            Gagal memuat daftar santri.

            <br><br>

            ${this.escapeHTML(error.message || "Terjadi kesalahan.")}
          </div>

          <button
            type="button"
            onclick="Penilaian.loadStudents()"
            style="
              margin-top:15px;
              padding:12px 18px;
              border:0;
              border-radius:10px;
              background:#246bfd;
              color:white;
              font-weight:700;
              cursor:pointer;
            ">
            Coba Lagi
          </button>

        </div>
      `;

      this.refreshIcons();

    } finally {
      this.loading = false;
    }
  },

  /* =====================================
     MAIN PAGE
  ===================================== */

  renderPage() {
    const container = this.getContainer();

    if (!container) return;

    const activeCount = this.students.filter(
      student =>
        student.position_status === "aktif" &&
        student.position_id
    ).length;

    container.innerHTML = `
      <div class="ti-assessment-page"
           style="padding-top:8px;">

        <button
          type="button"
          class="ti-profile-back"
          onclick="App.openMenu('menu')">

          <i data-lucide="arrow-left"></i>
          Kembali ke Menu

        </button>

        <div style="margin-top:20px;">

          <h2 style="
            margin:0;
            font-size:23px;
            font-weight:800;
            color:#1c2b43;
          ">
            Penilaian ${this.escapeHTML(this.materialName)}
          </h2>

          <p style="
            margin-top:6px;
            color:#8793a5;
            font-size:12px;
          ">
            Catat perkembangan belajar dan hasil bacaan santri.
          </p>

        </div>

        <div style="
          display:grid;
          grid-template-columns:1fr 1fr;
          gap:10px;
          margin:20px 0;
        ">

          <div style="
            padding:15px;
            border:1px solid #e8edf5;
            border-radius:13px;
            background:white;
          ">
            <div style="color:#8491a7;font-size:11px;">
              Total Santri
            </div>

            <strong style="
              display:block;
              margin-top:5px;
              font-size:22px;
              color:#263650;
            ">
              ${this.students.length}
            </strong>
          </div>

          <div style="
            padding:15px;
            border:1px solid #e8edf5;
            border-radius:13px;
            background:white;
          ">
            <div style="color:#8491a7;font-size:11px;">
              Siap Dinilai
            </div>

            <strong style="
              display:block;
              margin-top:5px;
              font-size:22px;
              color:#246bfd;
            ">
              ${activeCount}
            </strong>
          </div>

        </div>

        <div style="margin-bottom:18px;">

          <label for="assessment-student"
            style="
              display:block;
              margin-bottom:9px;
              color:#53627a;
              font-size:12px;
              font-weight:700;
            ">
            Pilih Santri
          </label>

          <select
            id="assessment-student"
            style="
              width:100%;
              min-height:48px;
              box-sizing:border-box;
              padding:12px;
              border:1px solid #dfe5ed;
              border-radius:11px;
              background:white;
              color:#263650;
              font-family:inherit;
              font-size:13px;
            ">

            <option value="">
              Pilih nama santri
            </option>

            ${this.students.map(student => `
              <option value="${this.escapeHTML(student.student_id)}">
                ${this.escapeHTML(student.full_name)}
                ${student.student_number
                  ? " — " + this.escapeHTML(student.student_number)
                  : ""}
              </option>
            `).join("")}

          </select>

        </div>

        <div id="assessment-workspace"></div>

      </div>
    `;

    const select = document.getElementById(
      "assessment-student"
    );

    if (select) {
      select.addEventListener("change", event => {
        this.selectedStudentId = event.target.value || null;

        this.resetDraftRatings();
        this.renderStudentWorkspace();
      });

      if (this.selectedStudentId) {
        const selectedExists = this.students.some(
          student =>
            String(student.student_id) ===
            String(this.selectedStudentId)
        );

        if (selectedExists) {
          select.value = String(this.selectedStudentId);
          this.renderStudentWorkspace();
        } else {
          this.selectedStudentId = null;
        }
      }
    }

    this.refreshIcons();
  },

  /* =====================================
     GET SELECTED STUDENT
  ===================================== */

  getSelectedStudent() {
    return this.students.find(
      student =>
        String(student.student_id) ===
        String(this.selectedStudentId)
    ) || null;
  },

  /* =====================================
     STAR CONTROL
  ===================================== */

  renderStarButtons(aspect, label) {
    const selected = Number(
      this.draftRatings[aspect] || 0
    );

    return `
      <div
        class="assessment-rating-row"
        data-rating-row="${aspect}"
        style="
          display:flex;
          align-items:center;
          justify-content:space-between;
          gap:12px;
          min-height:42px;
        ">

        <strong style="
          color:#53627a;
          font-size:12px;
          font-weight:700;
        ">
          ${label}
        </strong>

        <div style="
          display:flex;
          align-items:center;
          gap:5px;
          flex-shrink:0;
        ">

          ${[1, 2, 3, 4].map(value => `
            <button
              type="button"
              class="assessment-star-button"
              data-rating-aspect="${aspect}"
              data-rating-value="${value}"
              aria-label="${label} ${value} bintang"
              aria-pressed="${selected === value}"
              style="
                width:35px;
                height:40px;
                display:flex;
                align-items:center;
                justify-content:center;
                padding:0;
                border:0;
                background:transparent;
                font-size:27px;
                line-height:1;
                color:${value <= selected ? "#F5A623" : "#D5DCE6"};
                cursor:pointer;
                -webkit-tap-highlight-color:transparent;
              ">
              ★
            </button>
          `).join("")}

        </div>
      </div>
    `;
  },

  updateStarRow(aspect) {
    const row = document.querySelector(
      `[data-rating-row="${aspect}"]`
    );

    if (!row) return;

    const labels = {
      fluency: "Kelancaran",
      makhraj: "Makhraj",
      tajwid: "Tajwid"
    };

    const wrapper = document.createElement("div");

    wrapper.innerHTML = this.renderStarButtons(
      aspect,
      labels[aspect]
    );

    const newRow = wrapper.firstElementChild;

    if (newRow) {
      row.replaceWith(newRow);
    }
  },

  /* =====================================
     STUDENT WORKSPACE
  ===================================== */

  renderStudentWorkspace() {
    const workspace = document.getElementById(
      "assessment-workspace"
    );

    if (!workspace) return;

    const student = this.getSelectedStudent();

    if (!student) {
      workspace.innerHTML = `
        <div style="
          padding:25px 15px;
          border:1px dashed #dfe5ed;
          border-radius:13px;
          text-align:center;
          color:#8995a8;
          font-size:12px;
        ">
          Pilih santri untuk melihat posisi belajar
          dan melakukan penilaian.
        </div>
      `;

      return;
    }

    const hasPosition = !!student.position_id;

    const isActive =
      student.position_status === "aktif";

    const isWaiting =
      student.position_status === "menunggu_evaluasi";

    let statusText = "Belum Ada Posisi";
    let statusColor = "#a16a18";
    let statusBackground = "#fff7e8";

    if (isActive && hasPosition) {
      statusText = "Aktif";
      statusColor = "#23845b";
      statusBackground = "#eaf8f1";
    } else if (isWaiting) {
      statusText = "Menunggu Evaluasi";
      statusColor = "#a16a18";
      statusBackground = "#fff7e8";
    }

    workspace.innerHTML = `
      <section style="
        padding:17px;
        border:1px solid #e8edf5;
        border-radius:15px;
        background:white;
      ">

        <div style="
          display:flex;
          justify-content:space-between;
          align-items:flex-start;
          gap:10px;
        ">

          <div style="min-width:0;">

            <h3 style="
              margin:0;
              color:#263650;
              font-size:15px;
              font-weight:800;
              overflow-wrap:anywhere;
            ">
              ${this.escapeHTML(student.full_name)}
            </h3>

            <p style="
              margin:5px 0 0;
              color:#8491a7;
              font-size:11px;
            ">
              ${this.escapeHTML(student.student_number || "-")}
            </p>

          </div>

          <span style="
            flex-shrink:0;
            padding:6px 9px;
            border-radius:7px;
            background:${statusBackground};
            color:${statusColor};
            font-size:10px;
            font-weight:700;
          ">
            ${statusText}
          </span>

        </div>

        <div style="
          display:grid;
          grid-template-columns:1fr 1fr;
          gap:10px;
          margin-top:18px;
        ">

          <div style="
            padding:12px;
            border-radius:10px;
            background:#f6f8fc;
          ">
            <div style="color:#8995a8;font-size:10px;">
              Jilid / Tingkat
            </div>

            <strong style="
              display:block;
              margin-top:5px;
              color:#263650;
              font-size:13px;
            ">
              ${this.escapeHTML(student.level_name || "-")}
            </strong>
          </div>

          <div style="
            padding:12px;
            border-radius:10px;
            background:#f6f8fc;
          ">
            <div style="color:#8995a8;font-size:10px;">
              Halaman
            </div>

            <strong style="
              display:block;
              margin-top:5px;
              color:#263650;
              font-size:13px;
            ">
              ${student.current_page
                ? `${student.current_page} / ${student.total_pages || "-"}`
                : "-"}
            </strong>
          </div>

        </div>

        ${this.renderAssessmentForm(student)}

      </section>

      <section style="margin-top:22px;">

        <h3 style="
          margin:0 0 12px;
          font-size:15px;
          color:#263650;
        ">
          Riwayat Penilaian
        </h3>

        <div id="assessment-history">
          <p style="
            color:#8995a8;
            font-size:12px;
          ">
            Memuat riwayat...
          </p>
        </div>

      </section>
    `;

    this.bindAssessmentForm(student);
    this.loadHistory(student.student_id);
    this.refreshIcons();
  },

  /* =====================================
     ASSESSMENT FORM
  ===================================== */

  renderAssessmentForm(student) {
    const canAssess =
      !!student.position_id &&
      student.position_status === "aktif" &&
      !!student.level_id &&
      !!student.current_page;

    if (!canAssess) {
      let message =
        "Posisi belajar santri belum ditetapkan. Admin perlu menetapkan jilid dan halaman awal terlebih dahulu.";

      if (student.position_status === "menunggu_evaluasi") {
        message =
          "Santri sudah menyelesaikan halaman terakhir. Menunggu evaluasi Guru sebelum melanjutkan ke jilid berikutnya.";
      }

      return `
        <div style="
          margin-top:17px;
          padding:13px;
          border-radius:10px;
          background:#fff7e8;
          color:#93651c;
          font-size:11px;
          line-height:1.7;
        ">
          <strong>Belum dapat dinilai</strong>
          <br>
          ${this.escapeHTML(message)}
        </div>
      `;
    }

    return `
      <form
        id="reading-assessment-form"
        style="
          display:flex;
          flex-direction:column;
          gap:15px;
          margin-top:20px;
          padding-top:18px;
          border-top:1px solid #edf0f4;
        ">

        <div>

          <h4 style="
            margin:0 0 10px;
            color:#263650;
            font-size:13px;
          ">
            Hasil Penilaian
          </h4>

          <div id="assessment-rating-controls" style="
            display:flex;
            flex-direction:column;
            gap:5px;
          ">

            ${this.renderStarButtons("fluency", "Kelancaran")}
            ${this.renderStarButtons("makhraj", "Makhraj")}
            ${this.renderStarButtons("tajwid", "Tajwid")}

          </div>

        </div>

        <div>

          <label for="assessment-date"
            style="
              display:block;
              margin-bottom:8px;
              color:#53627a;
              font-size:11px;
              font-weight:700;
            ">
            Tanggal Penilaian
          </label>

          <input
            id="assessment-date"
            type="date"
            value="${this.today()}"
            max="${this.today()}"
            required
            style="
              width:100%;
              min-height:45px;
              box-sizing:border-box;
              padding:11px;
              border:1px solid #dfe5ed;
              border-radius:10px;
              background:white;
              font-family:inherit;
              font-size:13px;
            ">

        </div>

        <div>

          <label for="assessment-notes"
            style="
              display:block;
              margin-bottom:8px;
              color:#53627a;
              font-size:11px;
              font-weight:700;
            ">
            Catatan Umum
          </label>

          <textarea
            id="assessment-notes"
            rows="4"
            maxlength="2000"
            placeholder="Catatan otomatis akan muncul setelah semua nilai bintang dipilih. Guru dapat mengeditnya."
            style="
              width:100%;
              box-sizing:border-box;
              padding:11px;
              border:1px solid #dfe5ed;
              border-radius:10px;
              font-family:inherit;
              font-size:12px;
              resize:vertical;
            "></textarea>

        </div>

        <button
          id="assessment-save-button"
          type="submit"
          style="
            width:100%;
            min-height:48px;
            display:flex;
            align-items:center;
            justify-content:center;
            gap:8px;
            padding:12px;
            border:0;
            border-radius:11px;
            background:#246bfd;
            color:white;
            font-family:inherit;
            font-size:12px;
            font-weight:750;
            cursor:pointer;
          ">

          <i data-lucide="save"></i>
          Simpan Penilaian

        </button>

      </form>
    `;
  },

  /* =====================================
     BIND FORM
  ===================================== */

  bindAssessmentForm(student) {
    const form = document.getElementById(
      "reading-assessment-form"
    );

    if (!form) return;

    // Klik bintang langsung mengubah nilai.
    form.addEventListener("click", event => {
      const button = event.target.closest(
        "[data-rating-aspect][data-rating-value]"
      );

      if (!button || this.saving) return;

      const aspect = button.dataset.ratingAspect;
      const value = Number(button.dataset.ratingValue);

      if (
        !["fluency", "makhraj", "tajwid"].includes(aspect) ||
        ![1, 2, 3, 4].includes(value)
      ) {
        return;
      }

      this.draftRatings[aspect] = value;

      this.updateStarRow(aspect);
      this.updateAutomaticNote();
    });

    form.addEventListener("submit", event => {
      event.preventDefault();
      this.saveAssessment(student);
    });
  },

  /* =====================================
     SAVE ASSESSMENT
  ===================================== */

  async saveAssessment(student) {
    if (this.saving) return;

    if (!this.isAuthorized()) {
      this.showNotice(
        "Akun tidak memiliki akses penilaian.",
        {
          title: "Akses Ditolak",
          type: "error"
        }
      );

      return;
    }

    const user = this.getUser();

    if (!user?.id || !window.db) {
      this.showNotice(
        "Identitas akun atau koneksi Supabase tidak tersedia.",
        {
          title: "Koneksi Tidak Tersedia",
          type: "error"
        }
      );

      return;
    }

    if (
      !student?.position_id ||
      student.position_status !== "aktif" ||
      !student.level_id ||
      !student.current_page
    ) {
      this.showNotice(
        "Posisi belajar santri tidak valid atau belum aktif.",
        {
          title: "Tidak Dapat Dinilai",
          type: "warning"
        }
      );

      return;
    }

    const fluencyStars = Number(
      this.draftRatings.fluency
    );

    const makhrajStars = Number(
      this.draftRatings.makhraj
    );

    const tajwidStars = Number(
      this.draftRatings.tajwid
    );

    const sessionDate =
      document.getElementById("assessment-date")?.value;

    const generalNotes =
      document.getElementById("assessment-notes")?.value.trim() || null;

    if (
      ![1, 2, 3, 4].includes(fluencyStars) ||
      ![1, 2, 3, 4].includes(makhrajStars) ||
      ![1, 2, 3, 4].includes(tajwidStars)
    ) {
      this.showNotice(
        "Silakan tentukan bintang untuk Kelancaran, Makhraj, dan Tajwid.",
        {
          title: "Penilaian Belum Lengkap",
          type: "warning"
        }
      );

      return;
    }

    if (!sessionDate) {
      this.showNotice(
        "Tanggal penilaian harus diisi.",
        {
          title: "Tanggal Belum Diisi",
          type: "warning"
        }
      );

      return;
    }

    if (sessionDate > this.today()) {
      this.showNotice(
        "Tanggal penilaian tidak boleh melewati hari ini.",
        {
          title: "Tanggal Tidak Valid",
          type: "warning"
        }
      );

      return;
    }

    const button = document.getElementById(
      "assessment-save-button"
    );

    this.saving = true;

    if (button) {
      button.disabled = true;

      button.innerHTML = `
        <i data-lucide="loader-circle"></i>
        Menyimpan...
      `;

      button.style.opacity = "0.7";
    }

    try {
      const payload = {
        student_id: student.student_id,

        // Identitas akun yang benar-benar login.
        teacher_id: user.id,

        material_id: this.materialId,
        level_id: student.level_id,
        page_number: student.current_page,

        // Kolom lama mengikuti Kelancaran.
        stars: fluencyStars,

        // Tiga aspek penilaian.
        fluency_stars: fluencyStars,
        makhraj_stars: makhrajStars,
        tajwid_stars: tajwidStars,

        // Hanya satu kolom catatan.
        general_notes: generalNotes,

        session_date: sessionDate
      };

      const { error } = await window.db
        .from("reading_progress_sessions")
        .insert(payload);

      if (error) throw error;

      this.showNotice(
        fluencyStars >= 3
          ? "Penilaian berhasil disimpan. Kelancaran memenuhi syarat untuk maju halaman."
          : "Penilaian berhasil disimpan. Santri perlu mengulang halaman.",
        {
          title: "Penilaian Berhasil",
          type: "success"
        }
      );

      // Pertahankan santri yang sedang dibuka.
      this.selectedStudentId = student.student_id;

      // Kosongkan nilai sementara setelah tersimpan.
      this.resetDraftRatings();

      // Muat posisi terbaru dari database.
      await this.loadStudents();

    } catch (error) {
      console.error(
        "Gagal menyimpan penilaian:",
        error
      );

      this.showNotice(
        error.message ||
        "Penilaian gagal disimpan. Periksa posisi belajar, kelompok, dan penugasan Guru.",
        {
          title: "Gagal Menyimpan",
          type: "error"
        }
      );

    } finally {
      this.saving = false;

      const currentButton = document.getElementById(
        "assessment-save-button"
      );

      if (currentButton) {
        currentButton.disabled = false;

        currentButton.innerHTML = `
          <i data-lucide="save"></i>
          Simpan Penilaian
        `;

        currentButton.style.opacity = "1";

        this.refreshIcons();
      }
    }
  },

  /* =====================================
     LOAD HISTORY
  ===================================== */

  async loadHistory(studentId) {
    const container = document.getElementById(
      "assessment-history"
    );

    if (!container) return;

    container.innerHTML = `
      <p style="color:#8995a8;font-size:12px;">
        Memuat riwayat...
      </p>
    `;

    try {
      const { data, error } = await window.db
        .from("reading_progress_sessions")
        .select(`
          id,
          page_number,
          stars,
          fluency_stars,
          makhraj_stars,
          tajwid_stars,
          general_notes,
          session_date,
          created_at
        `)
        .eq("student_id", studentId)
        .eq("material_id", this.materialId)
        .order("session_date", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(20);

      if (error) throw error;

      // Pastikan santri yang dipilih belum berubah.
      if (
        String(this.selectedStudentId) !==
        String(studentId)
      ) {
        return;
      }

      this.renderHistory(data || []);

    } catch (error) {
      console.error(
        "Gagal memuat riwayat penilaian:",
        error
      );

      const currentContainer = document.getElementById(
        "assessment-history"
      );

      if (currentContainer) {
        currentContainer.innerHTML = `
          <p style="
            padding:12px;
            border-radius:10px;
            background:#fff3f3;
            color:#b84040;
            font-size:11px;
            line-height:1.6;
          ">
            Riwayat penilaian belum dapat dimuat.
            <br>
            ${this.escapeHTML(error.message || "")}
          </p>
        `;
      }
    }
  },

  /* =====================================
     HISTORY STAR DISPLAY
  ===================================== */

  renderHistoryStars(value) {
    const stars = Number(value || 0);

    if (stars < 1 || stars > 4) {
      return `
        <span style="color:#8995a8;font-size:12px;">-</span>
      `;
    }

    return `
      <span style="
        color:#F5A623;
        font-size:15px;
        letter-spacing:1px;
        white-space:nowrap;
      ">
        ${"★".repeat(stars)}
        <span style="color:#D5DCE6;">
          ${"★".repeat(4 - stars)}
        </span>
      </span>
    `;
  },

  /* =====================================
     RENDER HISTORY
  ===================================== */

  renderHistory(history) {
    const container = document.getElementById(
      "assessment-history"
    );

    if (!container) return;

    if (!history.length) {
      container.innerHTML = `
        <div style="
          padding:20px;
          border:1px dashed #dfe5ed;
          border-radius:12px;
          text-align:center;
          color:#8995a8;
          font-size:11px;
        ">
          Belum ada riwayat penilaian untuk santri ini.
        </div>
      `;

      return;
    }

    container.innerHTML = `
      <div style="
        display:flex;
        flex-direction:column;
        gap:10px;
      ">

        ${history.map(item => {
          const fluency =
            item.fluency_stars ?? item.stars;

          return `
            <article style="
              padding:14px;
              border:1px solid #e8edf5;
              border-radius:12px;
              background:white;
            ">

              <div style="
                display:flex;
                justify-content:space-between;
                align-items:center;
                gap:10px;
              ">

                <strong style="
                  color:#263650;
                  font-size:12px;
                ">
                  Halaman ${item.page_number}
                </strong>

                <span style="
                  color:#8995a8;
                  font-size:10px;
                ">
                  ${this.formatDate(item.session_date)}
                </span>

              </div>

              <div style="
                display:flex;
                flex-direction:column;
                gap:5px;
                margin-top:12px;
              ">

                <div style="
                  display:flex;
                  align-items:center;
                  justify-content:space-between;
                  gap:10px;
                ">
                  <span style="font-size:11px;color:#53627a;">
                    Kelancaran
                  </span>

                  ${this.renderHistoryStars(fluency)}
                </div>

                <div style="
                  display:flex;
                  align-items:center;
                  justify-content:space-between;
                  gap:10px;
                ">
                  <span style="font-size:11px;color:#53627a;">
                    Makhraj
                  </span>

                  ${this.renderHistoryStars(item.makhraj_stars)}
                </div>

                <div style="
                  display:flex;
                  align-items:center;
                  justify-content:space-between;
                  gap:10px;
                ">
                  <span style="font-size:11px;color:#53627a;">
                    Tajwid
                  </span>

                  ${this.renderHistoryStars(item.tajwid_stars)}
                </div>

              </div>

              ${item.general_notes ? `
                <div style="
                  margin-top:10px;
                  color:#53627a;
                  font-size:11px;
                  line-height:1.6;
                ">
                  <strong>Catatan Umum:</strong>
                  ${this.escapeHTML(item.general_notes)}
                </div>
              ` : ""}

            </article>
          `;
        }).join("")}

      </div>
    `;
  }

};
