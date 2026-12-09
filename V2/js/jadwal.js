
/* =========================================
   THOLABUL ILMI V2
   MODUL JADWAL KEGIATAN
   SUPABASE CRUD
   ADMIN + GURU
========================================= */

window.Jadwal = {

  groups: [],
  students: [],
  schedules: [],
  holidays: [],
  participants: [],
  teachers: [],

  selectedGroupId: "",
  editingId: null,
  saving: false,

  days: [
    "Minggu", "Senin", "Selasa", "Rabu",
    "Kamis", "Jumat", "Sabtu"
  ],

  // ===================================
  // UTILITAS
  // ===================================

  escape(value) {
    return window.App?.escapeHTML
      ? App.escapeHTML(String(value ?? ""))
      : String(value ?? "").replace(/[&<>"']/g, c => ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;"
        })[c]);
  },

  today() {
    const d = new Date();
    const offset = d.getTimezoneOffset();
    return new Date(d.getTime() - offset * 60000)
      .toISOString().slice(0, 10);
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

  formatTime(value) {
    return String(value || "").slice(0, 5);
  },

  isAdmin() {
    return window.App?.currentUser?.role === "admin";
  },

  canAccess() {
    const role = window.App?.currentUser?.role;
    return role === "admin" || role === "teacher";
  },

  // ===================================
  // MEMUAT DATA
  // ===================================

  async render() {
    const container = document.getElementById("app-content");
    if (!container) return;

    if (!this.canAccess()) {
      container.innerHTML = `
        <div class="ti-schedule-empty">
          <strong>Akses Ditolak</strong>
          <span>Jadwal hanya dapat dikelola Admin dan Guru.</span>
        </div>
      `;
      return;
    }

    if (!window.db) {
      container.innerHTML = "<p>Koneksi database tidak tersedia.</p>";
      return;
    }

    container.innerHTML = `
      <div class="ti-schedule-loading">
        Memuat jadwal kegiatan...
      </div>
    `;

    try {
      const [groupResult, scheduleResult, holidayResult,
             participantResult, studentResult] = await Promise.all([

        window.db
          .from("learning_groups")
          .select("id,group_name,is_active")
          .eq("is_active", true)
          .order("group_name"),

        window.db
          .from("learning_schedules")
          .select("*")
          .order("created_at", { ascending: false }),

        window.db
          .from("schedule_holidays")
          .select("*")
          .order("holiday_date", { ascending: true }),

        window.db
          .from("schedule_students")
          .select("*"),

        window.db
          .from("students")
          .select("id,full_name,student_number,status")
          .order("full_name")

      ]);

      if (groupResult.error) throw groupResult.error;
      if (scheduleResult.error) throw scheduleResult.error;
      if (holidayResult.error) throw holidayResult.error;
      if (participantResult.error) throw participantResult.error;
      if (studentResult.error) throw studentResult.error;

      this.groups = groupResult.data || [];
      this.schedules = scheduleResult.data || [];
      this.holidays = holidayResult.data || [];
      this.participants = participantResult.data || [];
      this.students = studentResult.data || [];

      if (
        !this.selectedGroupId ||
        !this.groups.some(g => g.id === this.selectedGroupId)
      ) {
        this.selectedGroupId = this.groups[0]?.id || "";
      }

      this.teachers = [];

      if (this.isAdmin()) {
        const result = await window.db
          .from("profiles")
          .select("id,full_name")
          .eq("role", "teacher")
          .eq("account_status", "active")
          .order("full_name");

        if (result.error) throw result.error;
        this.teachers = result.data || [];
      }

      this.renderContent();

    } catch (error) {
      console.error("Memuat jadwal:", error);

      container.innerHTML = `
        <div class="ti-schedule-error">
          <strong>Gagal memuat jadwal</strong>
          <p>${this.escape(error.message)}</p>
          <button onclick="Jadwal.render()">Coba Lagi</button>
        </div>
      `;
    }
  },

  // ===================================
  // TAMPILAN
  // ===================================

  renderContent() {
    const container = document.getElementById("app-content");
    if (!container) return;

    const schedules = this.schedules.filter(s =>
      !this.selectedGroupId ||
      s.group_id === this.selectedGroupId
    );

    const selectedGroup = this.groups.find(
      g => g.id === this.selectedGroupId
    );

    container.innerHTML = `
      <div class="ti-schedule-page">

        <div class="ti-schedule-heading">
          <div>
            <h2>Jadwal Kegiatan</h2>
            <p>Atur kegiatan belajar setiap kelompok.</p>
          </div>

          <span class="ti-schedule-total">
            ${schedules.length} Jadwal
          </span>
        </div>

        <div class="ti-schedule-filter">
          <label for="schedule-group-filter">
            Pilih Kelompok
          </label>

          <select id="schedule-group-filter"
            onchange="Jadwal.changeGroup(this.value)">

            ${this.groups.map(g => `
              <option value="${this.escape(g.id)}"
                ${g.id === this.selectedGroupId ? "selected" : ""}>
                ${this.escape(g.group_name)}
              </option>
            `).join("")}

          </select>
        </div>

        <button class="ti-schedule-create"
          onclick="Jadwal.openForm()">

          <i data-lucide="plus-circle"></i>
          Buat Jadwal Baru

        </button>

        <div class="ti-schedule-section-title">
          Daftar Jadwal
        </div>

        ${schedules.length ? schedules.map(s =>
          this.scheduleCard(s)
        ).join("") : `
          <div class="ti-schedule-empty">
            <i data-lucide="calendar-days"></i>
            <strong>Belum ada jadwal</strong>
            <span>Buat jadwal kegiatan untuk kelompok ini.</span>
          </div>
        `}

        <div class="ti-schedule-form-area"
          id="ti-schedule-form-area"></div>

      </div>
    `;

    this.ensureStyles();
    this.refreshIcons();
  },

  changeGroup(id) {
    this.selectedGroupId = id;
    this.editingId = null;
    this.renderContent();
  },

  // ===================================
  // KARTU JADWAL
  // ===================================

  scheduleCard(schedule) {
    const group = this.groups.find(
      g => g.id === schedule.group_id
    );

    const holidayList = this.holidays.filter(
      h => h.schedule_id === schedule.id
    );

    const scheduleDay = schedule.schedule_type === "recurring"
      ? this.days[schedule.day_of_week]
      : this.formatDate(schedule.session_date);

    const typeLabel = {
      mengaji: "Mengaji",
      les: "Les",
      tambahan: "Kegiatan Tambahan",
      lainnya: "Lainnya"
    };

    return `
      <article class="ti-schedule-card">

        <div class="ti-schedule-card-top">

          <div>
            <span class="ti-schedule-type">
              ${schedule.schedule_type === "recurring"
                ? "JADWAL RUTIN"
                : "JADWAL TAMBAHAN"}
            </span>

            <h3>${this.escape(schedule.title)}</h3>

            <p>${this.escape(group?.group_name || "Kelompok")}</p>
          </div>

          <span class="ti-schedule-status ${schedule.is_active ? "active" : "inactive"}">
            ${schedule.is_active ? "Aktif" : "Nonaktif"}
          </span>

        </div>

        <div class="ti-schedule-details">

          <div>
            <i data-lucide="book-open"></i>
            ${this.escape(typeLabel[schedule.activity_type] || "Lainnya")}
          </div>

          <div>
            <i data-lucide="calendar"></i>
            ${this.escape(scheduleDay)}
          </div>

          <div>
            <i data-lucide="clock"></i>
            ${this.escape(this.formatTime(schedule.start_time))}
            – ${this.escape(this.formatTime(schedule.end_time))}
          </div>

          <div>
            <i data-lucide="users"></i>
            ${schedule.participant_mode === "group"
              ? "Seluruh anggota kelompok"
              : "Santri pilihan"}
          </div>

          ${schedule.start_date ? `
            <div>
              <i data-lucide="calendar-range"></i>
              ${this.escape(this.formatDate(schedule.start_date))}
              ${schedule.end_date
                ? " – " + this.escape(this.formatDate(schedule.end_date))
                : ""}
            </div>
          ` : ""}

        </div>

        ${schedule.notes ? `
          <div class="ti-schedule-notes">
            ${this.escape(schedule.notes)}
          </div>
        ` : ""}

        <div class="ti-schedule-actions">

          <button onclick="Jadwal.openForm('${schedule.id}')">
            <i data-lucide="pencil"></i> Edit
          </button>

          <button onclick="Jadwal.openHoliday('${schedule.id}')">
            <i data-lucide="calendar-x"></i> Atur Libur
          </button>

          <button onclick="Jadwal.toggleActive('${schedule.id}')">
            <i data-lucide="power"></i>
            ${schedule.is_active ? "Nonaktifkan" : "Aktifkan"}
          </button>

          <button class="danger"
            onclick="Jadwal.deleteSchedule('${schedule.id}')">
            <i data-lucide="trash-2"></i> Hapus
          </button>

        </div>

        ${holidayList.length ? `
          <div class="ti-schedule-holidays">
            <strong>Libur / Pembatalan</strong>

            ${holidayList.map(h => `
              <div class="ti-schedule-holiday-row">
                <span>
                  ${this.escape(this.formatDate(h.holiday_date))}
                  · ${h.holiday_type === "libur" ? "Libur" : "Dibatalkan"}
                  ${h.reason ? " — " + this.escape(h.reason) : ""}
                </span>

                <button onclick="Jadwal.deleteHoliday('${h.id}')"
                  title="Hapus catatan libur">
                  <i data-lucide="x"></i>
                </button>
              </div>
            `).join("")}

          </div>
        ` : ""}

      </article>
    `;
  },

  // ===================================
  // FORM TAMBAH / EDIT
  // ===================================

  openForm(id = null) {
    if (!this.groups.length) {
      alert("Belum ada kelompok aktif.");
      return;
    }

    this.editingId = id;

    const schedule = id
      ? this.schedules.find(s => s.id === id)
      : null;

    if (id && !schedule) {
      alert("Jadwal tidak ditemukan.");
      return;
    }

    const groupId = schedule?.group_id || this.selectedGroupId;
    const participantIds = this.participants
      .filter(p => p.schedule_id === id)
      .map(p => p.student_id);

    const area = document.getElementById("ti-schedule-form-area");
    if (!area) return;

    area.innerHTML = `
      <section class="ti-schedule-form">

        <div class="ti-schedule-form-heading">
          <h3>${schedule ? "Edit Jadwal" : "Buat Jadwal Baru"}</h3>
          <button onclick="Jadwal.closeForm()" aria-label="Tutup">×</button>
        </div>

        <form id="ti-schedule-form">

          <label>Nama Kegiatan</label>
          <input name="title" required maxlength="120"
            placeholder="Contoh: Mengaji Malam"
            value="${this.escape(schedule?.title || "")}">

          <label>Kelompok</label>
          <select name="group_id" required>
            ${this.groups.map(g => `
              <option value="${this.escape(g.id)}"
                ${g.id === groupId ? "selected" : ""}>
                ${this.escape(g.group_name)}
              </option>
            `).join("")}
          </select>

          <label>Jenis Kegiatan</label>
          <select name="activity_type">
            ${[
              ["mengaji", "Mengaji"],
              ["les", "Les"],
              ["tambahan", "Kegiatan Tambahan"],
              ["lainnya", "Lainnya"]
            ].map(([value, label]) => `
              <option value="${value}"
                ${schedule?.activity_type === value ? "selected" : ""}>
                ${label}
              </option>
            `).join("")}
          </select>

          <label>Jenis Jadwal</label>
          <select name="schedule_type" id="schedule-type"
            onchange="Jadwal.changeScheduleType(this.value)">
            <option value="recurring"
              ${!schedule || schedule.schedule_type === "recurring" ? "selected" : ""}>
              Jadwal Rutin
            </option>
            <option value="one_time"
              ${schedule?.schedule_type === "one_time" ? "selected" : ""}>
              Jadwal Tambahan / Satu Kali
            </option>
          </select>

          <div id="schedule-recurring-fields"
            style="${schedule?.schedule_type === "one_time" ? "display:none" : ""}">

            <label>Hari</label>
            <select name="day_of_week">
              ${this.days.map((day, index) => `
                <option value="${index}"
                  ${Number(schedule?.day_of_week ?? new Date().getDay()) === index ? "selected" : ""}>
                  ${day}
                </option>
              `).join("")}
            </select>

            <label>Berlaku Mulai (opsional)</label>
            <input type="date" name="start_date"
              value="${this.escape(schedule?.start_date || "")}">

            <label>Berlaku Sampai (opsional)</label>
            <input type="date" name="end_date"
              value="${this.escape(schedule?.end_date || "")}">

          </div>

          <div id="schedule-onetime-fields"
            style="${schedule?.schedule_type === "one_time" ? "" : "display:none"}">

            <label>Tanggal Kegiatan</label>
            <input type="date" name="session_date"
              value="${this.escape(schedule?.session_date || this.today())}">

          </div>

          <div class="ti-schedule-time-grid">
            <div>
              <label>Jam Mulai</label>
              <input type="time" name="start_time"
                value="${this.escape(this.formatTime(schedule?.start_time) || "16:00")}"
                required>
            </div>

            <div>
              <label>Jam Selesai</label>
              <input type="time" name="end_time"
                value="${this.escape(this.formatTime(schedule?.end_time) || "17:00")}"
                required>
            </div>
          </div>

          <label>Peserta</label>
          <select name="participant_mode" id="schedule-participant-mode"
            onchange="Jadwal.changeParticipantMode(this.value)">
            <option value="group"
              ${!schedule || schedule.participant_mode === "group" ? "selected" : ""}>
              Seluruh anggota kelompok
            </option>
            <option value="selected"
              ${schedule?.participant_mode === "selected" ? "selected" : ""}>
              Pilih santri tertentu
            </option>
          </select>

          <div id="schedule-selected-students"
            style="${schedule?.participant_mode === "selected" ? "" : "display:none"}">

            <label>Pilih Santri</label>

            <select name="student_ids" id="schedule-student-ids"
              multiple size="6">

              ${this.students.map(s => `
                <option value="${this.escape(s.id)}"
                  ${participantIds.includes(s.id) ? "selected" : ""}>
                  ${this.escape(s.full_name)}
                  ${s.student_number ? " — " + this.escape(s.student_number) : ""}
                </option>
              `).join("")}

            </select>

            <small>Pilih beberapa santri dengan mengetuk nama mereka.</small>

          </div>

          ${this.isAdmin() ? `
            <label>Guru Penanggung Jawab (opsional)</label>
            <select name="teacher_id">
              <option value="">Belum ditentukan</option>
              ${this.teachers.map(t => `
                <option value="${this.escape(t.id)}"
                  ${schedule?.teacher_id === t.id ? "selected" : ""}>
                  ${this.escape(t.full_name)}
                </option>
              `).join("")}
            </select>
          ` : ""}

          <label>Catatan (opsional)</label>
          <textarea name="notes" rows="3"
            placeholder="Keterangan kegiatan...">${this.escape(schedule?.notes || "")}</textarea>

          <button type="submit" id="schedule-save-button">
            <i data-lucide="save"></i>
            ${schedule ? "Simpan Perubahan" : "Simpan Jadwal"}
          </button>

          <button type="button" class="ti-schedule-cancel"
            onclick="Jadwal.closeForm()">
            Batal
          </button>

        </form>

      </section>
    `;

    this.refreshIcons();

    document.getElementById("ti-schedule-form")
      ?.addEventListener("submit", event => {
        event.preventDefault();
        this.saveSchedule();
      });

    area.scrollIntoView({ behavior: "smooth", block: "start" });
  },

  changeScheduleType(type) {
    const recurring = document.getElementById("schedule-recurring-fields");
    const oneTime = document.getElementById("schedule-onetime-fields");

    if (recurring) recurring.style.display =
      type === "recurring" ? "" : "none";

    if (oneTime) oneTime.style.display =
      type === "one_time" ? "" : "none";
  },

  changeParticipantMode(mode) {
    const area = document.getElementById("schedule-selected-students");
    if (area) area.style.display = mode === "selected" ? "" : "none";
  },

  closeForm() {
    this.editingId = null;
    const area = document.getElementById("ti-schedule-form-area");
    if (area) area.innerHTML = "";
  },

  // ===================================
  // SIMPAN JADWAL
  // ===================================

  async saveSchedule() {
    if (this.saving) return;

    const form = document.getElementById("ti-schedule-form");
    if (!form) return;

    const data = new FormData(form);

    const title = String(data.get("title") || "").trim();
    const groupId = data.get("group_id");
    const type = data.get("schedule_type");
    const mode = data.get("participant_mode");

    const startTime = data.get("start_time");
    const endTime = data.get("end_time");

    if (!title || !groupId) {
      alert("Nama kegiatan dan kelompok wajib diisi.");
      return;
    }

    if (!startTime || !endTime || endTime <= startTime) {
      alert("Jam selesai harus lebih besar dari jam mulai.");
      return;
    }

    const day = data.get("day_of_week");
    const sessionDate = data.get("session_date");

    if (type === "recurring" && day === null) {
      alert("Pilih hari kegiatan.");
      return;
    }

    if (type === "one_time" && !sessionDate) {
      alert("Tanggal kegiatan wajib diisi.");
      return;
    }

    const startDate = data.get("start_date") || null;
    const endDate = data.get("end_date") || null;

    if (startDate && endDate && endDate < startDate) {
      alert("Tanggal akhir tidak boleh sebelum tanggal mulai.");
      return;
    }

    const studentSelect = document.getElementById("schedule-student-ids");
    const studentIds = mode === "selected"
      ? Array.from(studentSelect?.selectedOptions || [])
          .map(option => option.value)
      : [];

    if (mode === "selected" && !studentIds.length) {
      alert("Pilih minimal satu santri.");
      return;
    }

    const payload = {
      title,
      group_id: groupId,
      activity_type: data.get("activity_type"),
      schedule_type: type,
      participant_mode: mode,
      day_of_week: type === "recurring" ? Number(day) : null,
      session_date: type === "one_time" ? sessionDate : null,
      start_date: type === "recurring" ? startDate : null,
      end_date: type === "recurring" ? endDate : null,
      start_time: startTime,
      end_time: endTime,
      teacher_id: this.isAdmin()
        ? (data.get("teacher_id") || null)
        : window.App.currentUser.id,
      notes: String(data.get("notes") || "").trim() || null
    };

    if (!this.editingId) {
      payload.created_by = window.App.currentUser.id;
    }

    this.saving = true;

    const button = document.getElementById("schedule-save-button");
    if (button) {
      button.disabled = true;
      button.textContent = "Menyimpan...";
    }

    try {
      let scheduleId = this.editingId;

      if (scheduleId) {
        const result = await window.db
          .from("learning_schedules")
          .update(payload)
          .eq("id", scheduleId)
          .select("id")
          .single();

        if (result.error) throw result.error;

      } else {
        const result = await window.db
          .from("learning_schedules")
          .insert(payload)
          .select("id")
          .single();

        if (result.error) throw result.error;
        scheduleId = result.data.id;
      }

      // Simpan daftar peserta khusus.
      const deleteResult = await window.db
        .from("schedule_students")
        .delete()
        .eq("schedule_id", scheduleId);

      if (deleteResult.error) throw deleteResult.error;

      if (mode === "selected") {
        const rows = studentIds.map(studentId => ({
          schedule_id: scheduleId,
          student_id: studentId
        }));

        const insertResult = await window.db
          .from("schedule_students")
          .insert(rows);

        if (insertResult.error) throw insertResult.error;
      }

      this.editingId = null;

      alert("Jadwal berhasil disimpan.");

      await this.render();

    } catch (error) {
      console.error("Simpan jadwal:", error);

      alert(
        "Gagal menyimpan jadwal.\n\n" +
        (error.message || "Terjadi kesalahan.")
      );

      if (button) {
        button.disabled = false;
        button.textContent = "Coba Simpan Lagi";
      }

    } finally {
      this.saving = false;
    }
  },

  // ===================================
  // AKTIF / NONAKTIF
  // ===================================

  async toggleActive(id) {
    const schedule = this.schedules.find(s => s.id === id);
    if (!schedule) return;

    const nextStatus = !schedule.is_active;

    if (!confirm(
      nextStatus
        ? "Aktifkan kembali jadwal ini?"
        : "Nonaktifkan jadwal ini?"
    )) return;

    try {
      const { error } = await window.db
        .from("learning_schedules")
        .update({ is_active: nextStatus })
        .eq("id", id);

      if (error) throw error;

      await this.render();

    } catch (error) {
      alert("Gagal mengubah status jadwal: " + error.message);
    }
  },

  // ===================================
  // HAPUS JADWAL
  // ===================================

  async deleteSchedule(id) {
    if (!confirm(
      "Hapus jadwal ini?\n\n" +
      "Data peserta, libur, dan absensi terkait juga akan terhapus."
    )) return;

    try {
      const { error } = await window.db
        .from("learning_schedules")
        .delete()
        .eq("id", id);

      if (error) throw error;

      alert("Jadwal berhasil dihapus.");
      await this.render();

    } catch (error) {
      alert("Gagal menghapus jadwal: " + error.message);
    }
  },

  // ===================================
  // LIBUR / PEMBATALAN
  // ===================================

  openHoliday(scheduleId) {
    const schedule = this.schedules.find(
      s => s.id === scheduleId
    );

    if (!schedule) return;

    const area = document.getElementById("ti-schedule-form-area");
    if (!area) return;

    area.innerHTML = `
      <section class="ti-schedule-form">

        <div class="ti-schedule-form-heading">
          <h3>Atur Libur / Pembatalan</h3>
          <button onclick="Jadwal.closeForm()">×</button>
        </div>

        <p>
          ${this.escape(schedule.title)}
        </p>

        <form id="ti-holiday-form">

          <label>Tanggal</label>
          <input type="date" name="holiday_date"
            value="${this.today()}" required>

          <label>Jenis</label>
          <select name="holiday_type">
            <option value="libur">Libur</option>
            <option value="dibatalkan">Kegiatan Dibatalkan</option>
          </select>

          <label>Alasan / Keterangan</label>
          <textarea name="reason" rows="3"
            placeholder="Contoh: Guru berhalangan hadir"></textarea>

          <button type="submit">
            <i data-lucide="calendar-x"></i>
            Simpan Libur
          </button>

          <button type="button" class="ti-schedule-cancel"
            onclick="Jadwal.closeForm()">
            Batal
          </button>

        </form>

      </section>
    `;

    this.refreshIcons();

    document.getElementById("ti-holiday-form")
      ?.addEventListener("submit", event => {
        event.preventDefault();
        this.saveHoliday(scheduleId);
      });

    area.scrollIntoView({ behavior: "smooth", block: "start" });
  },

  async saveHoliday(scheduleId) {
    const form = document.getElementById("ti-holiday-form");
    if (!form) return;

    const data = new FormData(form);

    try {
      const { error } = await window.db
        .from("schedule_holidays")
        .insert({
          schedule_id: scheduleId,
          holiday_date: data.get("holiday_date"),
          holiday_type: data.get("holiday_type"),
          reason: String(data.get("reason") || "").trim() || null,
          created_by: window.App.currentUser.id
        });

      if (error) throw error;

      alert("Libur kegiatan berhasil disimpan.");
      await this.render();

    } catch (error) {
      alert("Gagal menyimpan libur: " + error.message);
    }
  },

  async deleteHoliday(id) {
    if (!confirm("Hapus catatan libur ini?")) return;

    try {
      const { error } = await window.db
        .from("schedule_holidays")
        .delete()
        .eq("id", id);

      if (error) throw error;

      await this.render();

    } catch (error) {
      alert("Gagal menghapus catatan: " + error.message);
    }
  },

  // ===================================
  // ICON
  // ===================================

  refreshIcons() {
    if (window.App?.refreshIcons) {
      App.refreshIcons();
    }
  },

  // ===================================
  // CSS
  // ===================================

  ensureStyles() {
    if (document.getElementById("ti-schedule-styles")) return;

    const style = document.createElement("style");
    style.id = "ti-schedule-styles";

    style.textContent = `
      .ti-schedule-page {
        padding:8px 0 35px;
        color:#1c2b43;
      }

      .ti-schedule-heading {
        display:flex;
        align-items:center;
        justify-content:space-between;
        gap:10px;
        margin-bottom:20px;
      }

      .ti-schedule-heading h2 {
        margin:0;
        font-size:23px;
        font-weight:800;
      }

      .ti-schedule-heading p {
        margin:6px 0 0;
        color:#8995a8;
        font-size:12px;
      }

      .ti-schedule-total {
        padding:8px 10px;
        border-radius:9px;
        background:#edf3ff;
        color:#246bfd;
        font-size:10px;
        font-weight:800;
        white-space:nowrap;
      }

      .ti-schedule-filter {
        display:flex;
        flex-direction:column;
        gap:8px;
        margin-bottom:12px;
      }

      .ti-schedule-filter label,
      .ti-schedule-form label {
        display:block;
        margin:14px 0 7px;
        color:#53627a;
        font-size:11px;
        font-weight:750;
      }

      .ti-schedule-filter select,
      .ti-schedule-form input,
      .ti-schedule-form select,
      .ti-schedule-form textarea {
        width:100%;
        min-height:45px;
        box-sizing:border-box;
        padding:11px 12px;
        border:1px solid #dfe5ed;
        border-radius:10px;
        outline:none;
        background:#fff;
        color:#263650;
        font-family:inherit;
        font-size:12px;
      }

      .ti-schedule-form textarea {
        min-height:80px;
        resize:vertical;
      }

      .ti-schedule-form input:focus,
      .ti-schedule-form select:focus,
      .ti-schedule-form textarea:focus {
        border-color:#246bfd;
      }

      .ti-schedule-create {
        width:100%;
        min-height:48px;
        display:flex;
        align-items:center;
        justify-content:center;
        gap:9px;
        margin:12px 0 25px;
        border:0;
        border-radius:12px;
        background:#246bfd;
        color:white;
        font-family:inherit;
        font-size:12px;
        font-weight:800;
        cursor:pointer;
      }

      .ti-schedule-section-title {
        margin-bottom:12px;
        font-size:14px;
        font-weight:800;
      }

      .ti-schedule-card {
        padding:16px;
        margin-bottom:13px;
        border:1px solid #e8edf5;
        border-radius:16px;
        background:white;
      }

      .ti-schedule-card-top {
        display:flex;
        justify-content:space-between;
        align-items:flex-start;
        gap:10px;
      }

      .ti-schedule-type {
        color:#246bfd;
        font-size:9px;
        font-weight:800;
        letter-spacing:.7px;
      }

      .ti-schedule-card h3 {
        margin:7px 0 4px;
        font-size:15px;
        font-weight:800;
      }

      .ti-schedule-card-top p {
        margin:0;
        color:#8995a8;
        font-size:11px;
      }

      .ti-schedule-status {
        padding:6px 8px;
        border-radius:7px;
        font-size:9px;
        font-weight:800;
      }

      .ti-schedule-status.active {
        background:#eaf8ef;
        color:#21834b;
      }

      .ti-schedule-status.inactive {
        background:#f1f2f4;
        color:#7c8796;
      }

      .ti-schedule-details {
        display:flex;
        flex-direction:column;
        gap:10px;
        margin-top:17px;
        padding:13px 0;
        border-top:1px solid #edf0f4;
        border-bottom:1px solid #edf0f4;
      }

      .ti-schedule-details div {
        display:flex;
        align-items:center;
        gap:9px;
        color:#64738a;
        font-size:11px;
      }

      .ti-schedule-details i {
        width:15px;
        height:15px;
        color:#8b9ab0;
      }

      .ti-schedule-notes {
        margin-top:12px;
        padding:10px;
        border-radius:9px;
        background:#f7f9fc;
        color:#738198;
        font-size:10px;
        line-height:1.6;
      }

      .ti-schedule-actions {
        display:grid;
        grid-template-columns:repeat(2,minmax(0,1fr));
        gap:8px;
        margin-top:14px;
      }

      .ti-schedule-actions button {
        min-height:37px;
        display:flex;
        align-items:center;
        justify-content:center;
        gap:6px;
        padding:7px;
        border:1px solid #e8edf5;
        border-radius:9px;
        background:white;
        color:#53627a;
        font-family:inherit;
        font-size:10px;
        font-weight:700;
        cursor:pointer;
      }

      .ti-schedule-actions button.danger {
        color:#d94b52;
      }

      .ti-schedule-actions i {
        width:14px;
        height:14px;
      }

      .ti-schedule-holidays {
        margin-top:15px;
        padding-top:12px;
        border-top:1px solid #edf0f4;
      }

      .ti-schedule-holidays > strong {
        font-size:11px;
      }

      .ti-schedule-holiday-row {
        display:flex;
        justify-content:space-between;
        align-items:center;
        gap:8px;
        padding:9px 0;
        color:#7c8798;
        font-size:10px;
      }

      .ti-schedule-holiday-row button {
        border:0;
        background:transparent;
        color:#d94b52;
      }

      .ti-schedule-form {
        margin-top:20px;
        padding:18px;
        border:1px solid #e4eaf3;
        border-radius:16px;
        background:#fff;
      }

      .ti-schedule-form-heading {
        display:flex;
        justify-content:space-between;
        align-items:center;
        gap:10px;
        margin-bottom:15px;
      }

      .ti-schedule-form-heading h3 {
        margin:0;
        font-size:16px;
      }

      .ti-schedule-form-heading button {
        border:0;
        background:transparent;
        color:#8995a8;
        font-size:24px;
      }

      .ti-schedule-form form > button[type="submit"] {
        width:100%;
        min-height:46px;
        display:flex;
        align-items:center;
        justify-content:center;
        gap:8px;
        margin-top:20px;
        border:0;
        border-radius:10px;
        background:#246bfd;
        color:white;
        font-family:inherit;
        font-size:12px;
        font-weight:800;
      }

      .ti-schedule-form .ti-schedule-cancel {
        width:100%;
        min-height:42px;
        margin-top:8px;
        border:0;
        border-radius:10px;
        background:#f1f4f8;
        color:#64738a;
        font-family:inherit;
        font-size:11px;
        font-weight:700;
      }

      .ti-schedule-form small {
        display:block;
        margin-top:7px;
        color:#8995a8;
        font-size:10px;
        line-height:1.5;
      }

      .ti-schedule-time-grid {
        display:grid;
        grid-template-columns:repeat(2,minmax(0,1fr));
        gap:10px;
      }

      .ti-schedule-time-grid label {
        margin-top:14px;
      }

      .ti-schedule-empty,
      .ti-schedule-loading,
      .ti-schedule-error {
        display:flex;
        flex-direction:column;
        align-items:center;
        gap:10px;
        padding:30px 18px;
        border:1px solid #e8edf5;
        border-radius:15px;
        background:white;
        color:#8995a8;
        text-align:center;
        font-size:11px;
      }

      .ti-schedule-empty strong,
      .ti-schedule-error strong {
        color:#53627a;
        font-size:13px;
      }

      .ti-schedule-empty i {
        width:30px;
        height:30px;
      }

      .ti-schedule-error p {
        overflow-wrap:anywhere;
      }

      @media(max-width:380px) {
        .ti-schedule-actions {
          grid-template-columns:1fr;
        }
      }
    `;

    document.head.appendChild(style);
  }

};
