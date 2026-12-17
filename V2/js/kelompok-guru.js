
/* =========================================
   THOLABUL ILMI V2
   EKSTENSI PENUGASAN GURU KE KELOMPOK
   Tidak mengganti modul Kelompok yang sudah ada.
========================================= */
(function () {
  "use strict";

  const K = window.Kelompok;
  if (!K) {
    console.error("Kelompok Guru: modul Kelompok belum dimuat.");
    return;
  }

  K.teacherProfiles = [];
  K.teacherAssignments = [];
  K.teacherAssignmentError = null;
  K.teacherAssignmentLoading = false;

  K.ensureTeacherAssignmentStyles = function () {
    if (document.getElementById("ti-group-teacher-styles")) return;
    const style = document.createElement("style");
    style.id = "ti-group-teacher-styles";
    style.textContent = `
      .ti-group-teacher-box{margin:18px 0 4px;padding:16px;border:1px solid #e7edf6;border-radius:14px;background:#f8faff}
      .ti-group-teacher-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px}
      .ti-group-teacher-head strong{color:#24344d;font-size:12px;font-weight:800}
      .ti-group-teacher-count{padding:5px 8px;border-radius:20px;background:#e9f0ff;color:#2463d8;font-size:10px;font-weight:800}
      .ti-group-teacher-form{display:grid;grid-template-columns:minmax(0,1fr);gap:8px;margin-bottom:12px}
      .ti-group-teacher-select{width:100%;min-height:43px;box-sizing:border-box;padding:9px 11px;border:1px solid #dce4f0;border-radius:10px;background:#fff;color:#263650;font:inherit;font-size:12px}
      .ti-group-teacher-add{min-height:42px;padding:0 14px;border:0;border-radius:10px;background:#246bfd;color:#fff;font:inherit;font-size:11px;font-weight:800;cursor:pointer}
      .ti-group-teacher-add:disabled,.ti-group-teacher-end:disabled{opacity:.55;cursor:wait}
      .ti-group-teacher-list{display:grid;gap:8px}
      .ti-group-teacher-item{display:flex;align-items:center;gap:10px;padding:10px;border:1px solid #edf1f7;border-radius:11px;background:#fff}
      .ti-group-teacher-avatar{width:36px;height:36px;flex:0 0 36px;display:grid;place-items:center;border-radius:11px;background:#edf3ff;color:#2463d8;font-size:11px;font-weight:800}
      .ti-group-teacher-info{min-width:0;flex:1}
      .ti-group-teacher-info strong{display:block;overflow-wrap:anywhere;color:#263650;font-size:11px}
      .ti-group-teacher-info span{display:block;margin-top:3px;color:#8995a8;font-size:10px}
      .ti-group-teacher-end{min-height:32px;padding:0 9px;border:1px solid #f2d9d9;border-radius:8px;background:#fff7f7;color:#c04444;font:inherit;font-size:10px;font-weight:700;cursor:pointer;white-space:nowrap}
      .ti-group-teacher-empty,.ti-group-teacher-note{color:#8995a8;font-size:10px;line-height:1.6}
      .ti-group-teacher-empty{padding:12px;border:1px dashed #dce4f0;border-radius:10px;text-align:center;background:#fff}
      .ti-group-teacher-note{margin:8px 0 0}
      @media(min-width:520px){.ti-group-teacher-form{grid-template-columns:minmax(0,1fr) auto}}
    `;
    document.head.appendChild(style);
  };

  K.loadTeacherAssignmentData = async function () {
    this.teacherAssignmentLoading = true;
    this.teacherAssignmentError = null;

    const [teacherResult, assignmentResult] = await Promise.all([
      window.db.from("profiles")
        .select("id,full_name,username,role,account_status")
        .eq("role", "guru")
        .order("full_name"),

      window.db.from("teacher_group_assignments")
        .select("id,group_id,teacher_id,assigned_at,ended_at")
        .is("ended_at", null)
    ]);

    if (teacherResult.error) throw teacherResult.error;
    if (assignmentResult.error) throw assignmentResult.error;

    this.teacherProfiles = teacherResult.data || [];
    this.teacherAssignments = assignmentResult.data || [];
    this.teacherAssignmentLoading = false;
  };

  K.renderTeacherAssignmentPanel = function () {
    const section = document.querySelector("#app-content .ti-group-section");
    const anchor = section?.querySelector(".ti-group-member-heading");
    if (!section || !anchor) return;

    this.ensureTeacherAssignmentStyles();

    const group = this.groups.find(item => item.id === this.selectedGroupId);
    if (!group) return;

    const assignments = this.teacherAssignments.filter(
      item => item.group_id === this.selectedGroupId
    );

    const available = this.teacherProfiles.filter(profile =>
      profile.account_status === "active" &&
      !assignments.some(item => item.teacher_id === profile.id)
    );

    const options = available.map(profile => `
      <option value="${this.escape(profile.id)}">${this.escape(profile.full_name || profile.username || "Guru")}</option>
    `).join("");

    const rows = assignments.map(assignment => {
      const profile = this.teacherProfiles.find(item => item.id === assignment.teacher_id);
      const name = profile?.full_name || profile?.username || "Profil Guru tidak ditemukan";
      const status = profile?.account_status === "active"
        ? "Penugasan aktif"
        : "Akun Guru tidak aktif";
      const username = profile?.username ? "@" + profile.username + " · " : "";

      return `
        <div class="ti-group-teacher-item">
          <div class="ti-group-teacher-avatar">${this.escape(this.initials(name))}</div>
          <div class="ti-group-teacher-info">
            <strong>${this.escape(name)}</strong>
            <span>${this.escape(username + status)}</span>
          </div>
          <button type="button" class="ti-group-teacher-end"
            ${this.saving ? "disabled" : ""}
            onclick="Kelompok.endTeacherAssignment('${this.escape(assignment.id)}')">
            Akhiri
          </button>
        </div>`;
    }).join("");

    const form = group.is_active ? `
      <div class="ti-group-teacher-form">
        <select id="ti-group-teacher-select" class="ti-group-teacher-select">
          <option value="">Pilih Guru untuk ditugaskan...</option>
          ${options}
        </select>
        <button type="button" id="ti-group-teacher-add-button" class="ti-group-teacher-add"
          ${available.length === 0 || this.saving ? "disabled" : ""}
          onclick="Kelompok.addTeacherToGroup()">
          + Tugaskan Guru
        </button>
      </div>
      ${available.length === 0 ? `
        <p class="ti-group-teacher-note">Tidak ada Guru aktif lain yang tersedia untuk ditugaskan ke kelompok ini.</p>
      ` : ""}
    ` : `
      <p class="ti-group-teacher-note">Kelompok sedang nonaktif. Aktifkan kelompok terlebih dahulu sebelum menambahkan penugasan Guru.</p>
    `;

    anchor.insertAdjacentHTML("beforebegin", `
      <div class="ti-group-teacher-box">
        <div class="ti-group-teacher-head">
          <strong>Guru Penanggung Jawab</strong>
          <span class="ti-group-teacher-count">${assignments.length} Guru</span>
        </div>

        ${this.teacherAssignmentError ? `
          <div class="ti-group-teacher-empty">
            Gagal memuat penugasan Guru: ${this.escape(this.teacherAssignmentError)}
          </div>
        ` : ""}

        ${form}

        <div class="ti-group-teacher-list">
          ${rows || `
            <div class="ti-group-teacher-empty">
              Belum ada Guru yang ditugaskan ke kelompok ini.
            </div>
          `}
        </div>

        <p class="ti-group-teacher-note">
          Satu kelompok dapat memiliki beberapa Guru. Mengakhiri penugasan tidak menghapus riwayat dan tidak memengaruhi Guru lain.
        </p>
      </div>
    `);

    if (window.App?.refreshIcons) window.App.refreshIcons();
  };

  K.addTeacherToGroup = async function () {
    if (this.saving) return;

    if (window.App?.currentUser?.role !== "admin") {
      window.App.showNotice("Akses hanya untuk Admin.");
      return;
    }

    const group = this.groups.find(item => item.id === this.selectedGroupId);
    const teacherId = document.getElementById("ti-group-teacher-select")?.value;

    if (!group) return window.App.showNotice("Pilih kelompok terlebih dahulu.");
    if (!group.is_active) return window.App.showNotice("Kelompok sedang nonaktif. Aktifkan terlebih dahulu.");
    if (!teacherId) return window.App.showNotice("Pilih Guru yang akan ditugaskan.");

    const teacher = this.teacherProfiles.find(item =>
      item.id === teacherId &&
      item.role === "guru" &&
      item.account_status === "active"
    );

    if (!teacher) {
      return window.App.showNotice("Akun Guru tidak ditemukan atau tidak aktif. Muat ulang halaman.");
    }

    if (this.teacherAssignments.some(item =>
      item.group_id === group.id && item.teacher_id === teacherId
    )) {
      return window.App.showNotice("Guru tersebut sudah ditugaskan ke kelompok ini.");
    }

    this.saving = true;

    const button = document.getElementById("ti-group-teacher-add-button");
    if (button) {
      button.disabled = true;
      button.textContent = "Menyimpan...";
    }

    try {
      if (!window.crypto?.randomUUID) {
        throw new Error("Browser belum mendukung pembuatan ID aman. Perbarui browser terlebih dahulu.");
      }

      const { error } = await window.db
        .from("teacher_group_assignments")
        .insert({
          id: window.crypto.randomUUID(),
          group_id: group.id,
          teacher_id: teacherId,
          assigned_at: new Date().toISOString()
        });

      if (error) throw error;

      window.App.showNotice(
        (teacher.full_name || "Guru") + " berhasil ditugaskan ke " + group.group_name + "."
      );

      await this.loadTeacherAssignmentData();

    } catch (error) {
      console.error("Menugaskan Guru:", error);
      window.App.showNotice(
        "Gagal menugaskan Guru.\n\n" + (error.message || "Terjadi kesalahan.")
      );
    } finally {
      this.saving = false;
      this.renderContent();
    }
  };

  K.endTeacherAssignment = async function (assignmentId) {
    if (this.saving) return;

    if (window.App?.currentUser?.role !== "admin") {
      window.App.showNotice("Akses hanya untuk Admin.");
      return;
    }

    const assignment = this.teacherAssignments.find(item =>
      item.id === assignmentId && item.group_id === this.selectedGroupId
    );

    if (!assignment) {
      return window.App.showNotice("Penugasan Guru tidak ditemukan. Muat ulang halaman.");
    }

    const profile = this.teacherProfiles.find(item => item.id === assignment.teacher_id);
    const name = profile?.full_name || "Guru ini";
    const group = this.groups.find(item => item.id === assignment.group_id);

    const confirmed = await window.TIUI.confirm(
      "Akhiri penugasan " + name + " dari " + (group?.group_name || "kelompok ini") +
      "?\n\nRiwayat tetap disimpan. Guru lain tidak akan terpengaruh.",
      { danger: true, confirmText: "Ya, akhiri penugasan" }
    );

    if (!confirmed) return;

    this.saving = true;

    try {
      const { data, error } = await window.db
        .from("teacher_group_assignments")
        .update({ ended_at: new Date().toISOString() })
        .eq("id", assignmentId)
        .is("ended_at", null)
        .select("id");

      if (error) throw error;

      if (!data || data.length === 0) {
        throw new Error("Penugasan tidak berubah. Periksa izin UPDATE dan kebijakan RLS.");
      }

      window.App.showNotice("Penugasan " + name + " berhasil diakhiri.");
      await this.loadTeacherAssignmentData();

    } catch (error) {
      console.error("Mengakhiri penugasan Guru:", error);
      window.App.showNotice(
        "Gagal mengakhiri penugasan Guru.\n\n" + (error.message || "Terjadi kesalahan.")
      );
    } finally {
      this.saving = false;
      this.renderContent();
    }
  };

  // Pertahankan renderer dan fitur Kelola Kelompok yang sudah ada.
  const originalRenderContent = K.renderContent;

  K.renderContent = function () {
    originalRenderContent.call(this);
    this.renderTeacherAssignmentPanel();
  };

  // Ambil daftar Guru dan penugasan setiap kali halaman dibuka.
  const originalRender = K.render;

  K.render = async function () {
    await originalRender.call(this);

    if (window.App?.currentUser?.role !== "admin") return;
    if (!document.querySelector("#app-content .ti-group-page")) return;

    try {
      await this.loadTeacherAssignmentData();
    } catch (error) {
      console.error("Memuat penugasan Guru:", error);
      this.teacherAssignmentError = error.message || "Gagal memuat data penugasan.";
      this.teacherAssignmentLoading = false;
      this.teacherProfiles = [];
      this.teacherAssignments = [];
    }

    this.renderContent();
  };
})();
