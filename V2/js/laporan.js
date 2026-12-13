
/* =========================================
   THOLABUL ILMI V2
   MODUL LAPORAN
   - Rekap absensi
   - Riwayat penilaian Iqro / Tilawati
   - Riwayat penilaian Al-Qur'an
   - Filter santri dan tanggal
========================================= */

window.Laporan = {

  students: [],
  attendance: [],
  readingSessions: [],
  quranSessions: [],
  loading: false,

  today() {
    const d = new Date();
    const offset = d.getTimezoneOffset();
    return new Date(d.getTime() - offset * 60000)
      .toISOString()
      .slice(0, 10);
  },

  dateAgo(days) {
    const d = new Date();
    d.setDate(d.getDate() - days);
    const offset = d.getTimezoneOffset();

    return new Date(d.getTime() - offset * 60000)
      .toISOString()
      .slice(0, 10);
  },

  escape(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]);
  },

  formatDate(value) {
    if (!value) return "-";

    return new Date(value + "T00:00:00")
      .toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric"
      });
  },

  stars(value) {
    const total = Math.max(
      0,
      Math.min(5, Number(value) || 0)
    );

    return "★".repeat(total) + "☆".repeat(5 - total);
  },

  isAllowed() {
    const role = window.App?.currentUser?.role;

    return ["admin", "guru", "wali"].includes(role);
  },

  async render() {
    const container = document.getElementById("app-content");
    if (!container) return;

    if (!this.isAllowed()) {
      window.App.showPlaceholder(
        "Laporan",
        "shield-alert",
        "Akun ini tidak memiliki akses ke laporan."
      );
      return;
    }

    if (!window.db) {
      window.App.showPlaceholder(
        "Laporan",
        "file-chart-column",
        "Koneksi database belum tersedia."
      );
      return;
    }

    container.innerHTML = `
      <section class="ti-page-card">

        <div style="margin-bottom:20px;">
          <h2 style="margin:0;font-size:22px;">
            Laporan Perkembangan Santri
          </h2>

          <p style="color:#8491a7;font-size:12px;">
            Rekap kehadiran dan riwayat penilaian.
          </p>
        </div>

        <div style="display:grid;gap:12px;">

          <div>
            <label>Santri</label>
            <select id="laporan-student"
              style="width:100%;padding:12px;border:1px solid #e3e8f0;border-radius:10px;">
              <option value="">Semua Santri</option>
            </select>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
            <div>
              <label>Dari Tanggal</label>
              <input type="date" id="laporan-start"
                value="${this.dateAgo(30)}"
                style="width:100%;padding:11px;border:1px solid #e3e8f0;border-radius:10px;">
            </div>

            <div>
              <label>Sampai Tanggal</label>
              <input type="date" id="laporan-end"
                value="${this.today()}"
                style="width:100%;padding:11px;border:1px solid #e3e8f0;border-radius:10px;">
            </div>
          </div>

          <button id="laporan-load"
            type="button"
            style="width:100%;padding:13px;border:0;border-radius:10px;background:#246bfd;color:white;font-weight:700;">
            Tampilkan Laporan
          </button>

        </div>

        <div id="laporan-result" style="margin-top:24px;">
          <p style="color:#8491a7;text-align:center;">
            Memuat data santri...
          </p>
        </div>

      </section>
    `;

    this.bindEvents();
    await this.loadStudents();
  },

  bindEvents() {
    document.getElementById("laporan-load")
      ?.addEventListener("click", () => this.loadReport());
  },

  async loadStudents() {
    const select = document.getElementById("laporan-student");

    try {
      const { data, error } = await window.db
        .from("students")
        .select("id, student_number, full_name, status")
        .order("full_name");

      if (error) throw error;

      this.students = data || [];

      if (select) {
        select.innerHTML = `
          <option value="">Semua Santri</option>

          ${this.students.map(student => `
            <option value="${this.escape(student.id)}">
              ${this.escape(student.full_name)}
              ${student.student_number
                ? " · " + this.escape(student.student_number)
                : ""}
            </option>
          `).join("")}
        `;
      }

      await this.loadReport();

    } catch (error) {
      console.error("Laporan - data santri:", error);

      this.showError(
        "Gagal memuat daftar santri: " + error.message
      );
    }
  },

  async loadReport() {
    if (this.loading) return;

    const start = document.getElementById("laporan-start")?.value;
    const end = document.getElementById("laporan-end")?.value;
    const studentId = document.getElementById("laporan-student")?.value;

    if (!start || !end || start > end) {
      window.App.showNotice(
        "Periksa kembali rentang tanggal laporan."
      );
      return;
    }

    this.loading = true;

    const result = document.getElementById("laporan-result");

    if (result) {
      result.innerHTML = `
        <p style="text-align:center;color:#8491a7;">
          Memuat laporan...
        </p>
      `;
    }

    try {
      const studentIds = studentId
        ? [studentId]
        : this.students.map(student => student.id);

      if (!studentIds.length) {
        this.attendance = [];
        this.readingSessions = [];
        this.quranSessions = [];
        this.renderResult();
        return;
      }

      const [attendanceResult, readingResult, quranResult] =
        await Promise.all([

          window.db
            .from("attendance_records")
            .select("*")
            .in("student_id", studentIds)
            .gte("attendance_date", start)
            .lte("attendance_date", end)
            .order("attendance_date", { ascending: false }),

          window.db
            .from("reading_progress_sessions")
            .select("*")
            .in("student_id", studentIds)
            .gte("session_date", start)
            .lte("session_date", end)
            .order("session_date", { ascending: false }),

          window.db
            .from("quran_reading_sessions")
            .select("*")
            .in("student_id", studentIds)
            .gte("session_date", start)
            .lte("session_date", end)
            .order("session_date", { ascending: false })

        ]);

      if (attendanceResult.error) throw attendanceResult.error;
      if (readingResult.error) throw readingResult.error;
      if (quranResult.error) throw quranResult.error;

      this.attendance = attendanceResult.data || [];
      this.readingSessions = readingResult.data || [];
      this.quranSessions = quranResult.data || [];

      this.renderResult();

    } catch (error) {
      console.error("Laporan:", error);

      this.showError(
        "Gagal mengambil data laporan: " + error.message
      );

    } finally {
      this.loading = false;
    }
  },

  renderResult() {
    const container = document.getElementById("laporan-result");
    if (!container) return;

    const selectedId =
      document.getElementById("laporan-student")?.value;

    const students = selectedId
      ? this.students.filter(s => s.id === selectedId)
      : this.students;

    if (!students.length) {
      container.innerHTML = `
        <p style="text-align:center;color:#8491a7;">
          Tidak ada data santri yang dapat ditampilkan.
        </p>
      `;
      return;
    }

    container.innerHTML = `
      <div style="margin-bottom:18px;">
        <strong>Periode Laporan</strong>
        <p style="margin:5px 0;color:#8491a7;font-size:12px;">
          ${this.formatDate(
            document.getElementById("laporan-start")?.value
          )}
          sampai
          ${this.formatDate(
            document.getElementById("laporan-end")?.value
          )}
        </p>
      </div>

      ${students.map(student =>
        this.renderStudentReport(student)
      ).join("")}
    `;
  },

  renderStudentReport(student) {
    const attendance = this.attendance.filter(
      row => row.student_id === student.id
    );

    const reading = this.readingSessions.filter(
      row => row.student_id === student.id
    );

    const quran = this.quranSessions.filter(
      row => row.student_id === student.id
    );

    const counts = {
      Hadir: 0,
      Izin: 0,
      Sakit: 0,
      Alpa: 0,
      Libur: 0
    };

    attendance.forEach(row => {
      if (counts[row.status] !== undefined) {
        counts[row.status]++;
      }
    });

    return `
      <article style="
        border:1px solid #e8edf5;
        border-radius:14px;
        padding:15px;
        margin-bottom:18px;
      ">

        <div style="margin-bottom:16px;">
          <strong style="font-size:16px;">
            ${this.escape(student.full_name)}
          </strong>

          <p style="margin:4px 0;color:#8491a7;font-size:11px;">
            ${this.escape(student.student_number || "-")}
          </p>
        </div>

        <div style="border-top:1px solid #edf0f4;padding-top:14px;">

          <strong>Rekap Absensi</strong>

          <div style="
            display:grid;
            grid-template-columns:repeat(3,1fr);
            gap:8px;
            margin-top:12px;
          ">
            ${Object.entries(counts).map(([label, value]) => `
              <div style="
                background:#f6f8fc;
                border-radius:9px;
                padding:10px;
              ">
                <strong style="display:block;font-size:17px;">
                  ${value}
                </strong>
                <small style="color:#8491a7;">
                  ${label}
                </small>
              </div>
            `).join("")}
          </div>

          <p style="font-size:11px;color:#8491a7;margin-top:10px;">
            Total catatan absensi: ${attendance.length}
          </p>

        </div>

        <div style="border-top:1px solid #edf0f4;padding-top:14px;margin-top:14px;">

          <strong>Penilaian Iqro / Tilawati</strong>

          ${reading.length ? `
            <div style="margin-top:10px;">
              ${reading.map(row => `
                <div style="
                  padding:10px 0;
                  border-bottom:1px solid #f0f2f6;
                  font-size:12px;
                ">
                  <div style="display:flex;justify-content:space-between;gap:8px;">
                    <strong>${this.formatDate(row.session_date)}</strong>
                    <span style="color:#e6a400;white-space:nowrap;">
                      ${this.stars(row.stars)}
                    </span>
                  </div>

                  <p style="margin:5px 0;color:#8491a7;">
                    Halaman ${this.escape(row.page_number ?? "-")}
                  </p>

                  ${row.general_notes ? `
                    <p style="margin:5px 0;">
                      ${this.escape(row.general_notes)}
                    </p>
                  ` : ""}
                </div>
              `).join("")}
            </div>
          ` : `
            <p style="color:#8491a7;font-size:12px;">
              Belum ada penilaian pada periode ini.
            </p>
          `}

        </div>

        <div style="border-top:1px solid #edf0f4;padding-top:14px;margin-top:14px;">

          <strong>Penilaian Al-Qur'an</strong>

          ${quran.length ? `
            <div style="margin-top:10px;">
              ${quran.map(row => `
                <div style="
                  padding:10px 0;
                  border-bottom:1px solid #f0f2f6;
                  font-size:12px;
                ">
                  <strong>${this.formatDate(row.session_date)}</strong>

                  <p style="margin:5px 0;color:#8491a7;">
                    Surah ${this.escape(row.surah_number)}
                    · Ayat ${this.escape(row.start_ayah)}
                    – ${this.escape(row.end_ayah)}
                  </p>

                  <div style="display:grid;gap:5px;">
                    <span>Bacaan: <span style="color:#e6a400;">${this.stars(row.reading_stars)}</span></span>
                    <span>Tajwid: <span style="color:#e6a400;">${this.stars(row.tajwid_stars)}</span></span>
                    <span>Makhroj: <span style="color:#e6a400;">${this.stars(row.makhraj_stars)}</span></span>
                  </div>

                  ${row.reading_notes ? `
                    <p style="margin:7px 0 0;">
                      ${this.escape(row.reading_notes)}
                    </p>
                  ` : ""}
                </div>
              `).join("")}
            </div>
          ` : `
            <p style="color:#8491a7;font-size:12px;">
              Belum ada penilaian pada periode ini.
            </p>
          `}

        </div>

      </article>
    `;
  },

  showError(message) {
    const container = document.getElementById("laporan-result");

    if (container) {
      container.innerHTML = `
        <div style="
          padding:14px;
          border-radius:10px;
          background:#fff4f4;
          color:#b42318;
          font-size:12px;
        ">
          ${this.escape(message)}
        </div>
      `;
    }
  }

};
