
/* =========================================
   THOLABUL ILMI V2
   MODUL KELOLA KELOMPOK
   MEMBERSHIP ACTIONS
   SUPABASE CRUD
========================================= */

Object.assign(window.Kelompok, {

  // ===================================
  // TAMBAH SANTRI KE KELOMPOK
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

    // Ambil data kelompok tujuan.
    const selectedGroup = this.groups.find(
      group => group.id === this.selectedGroupId
    );

    if (!selectedGroup) {
      window.App.showNotice("Data kelompok tidak ditemukan. Muat ulang halaman.");
      return;
    }

    // Pastikan kelompok memiliki Program Belajar.
    if (!selectedGroup.stream_id) {
      window.App.showNotice("Kelompok ini belum memiliki Program Belajar.");
      return;
    }

    // Cek keanggotaan pada kelompok terpilih saja.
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
          stream_id: selectedGroup.stream_id,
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
  // KELUARKAN SANTRI DARI KELOMPOK
  // ===================================

  async removeStudent(historyId) {
    if (this.saving) return;

    if (window.App?.currentUser?.role !== "admin") {
      window.App.showNotice("Akses hanya untuk Admin.");
      return;
    }

    const membership = this.memberships.find(
      item => item.id === historyId
    );

    if (!membership) {
      window.App.showNotice("Data keanggotaan tidak ditemukan. Muat ulang halaman.");
      return;
    }

    const student = this.students.find(
      item => item.id === membership.student_id
    );

    const studentName = student
      ? student.full_name
      : "Santri";

    const group = this.groups.find(
      item => item.id === membership.group_id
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
  // PENUGASAN GURU KE KELOMPOK
  // ===================================

  async assignTeacher() {
    if (window.App?.currentUser?.role !== "admin") {
      window.App.showNotice("Akses hanya untuk Admin.");
      return;
    }
    const select = document.getElementById("ti-group-teacher");
    const teacherId = select?.value;
    if (!teacherId || !this.selectedGroupId) {
      window.App.showNotice("Pilih Guru terlebih dahulu.");
      return;
    }
    if (this.assignments.some(a => a.group_id === this.selectedGroupId && a.teacher_id === teacherId)) {
      window.App.showNotice("Guru sudah ditugaskan pada kelompok ini.");
      return;
    }
    try {
      const { error } = await window.db.from("teacher_group_assignments").insert({
        group_id: this.selectedGroupId,
        teacher_id: teacherId,
        assigned_at: new Date().toISOString()
      });
      if (error) throw error;
      window.App.showNotice("Guru berhasil ditugaskan ke kelompok.");
      await this.render();
    } catch (error) {
      console.error("Penugasan Guru:", error);
      window.App.showNotice("Gagal menugaskan Guru: " + (error.message || "Kesalahan database."));
    }
  },

  async removeTeacher(assignmentId) {
    if (window.App?.currentUser?.role !== "admin") {
      window.App.showNotice("Akses hanya untuk Admin.");
      return;
    }
    const confirmed = await window.TIUI.confirm("Akhiri penugasan Guru pada kelompok ini?");
    if (!confirmed) return;
    try {
      const { error } = await window.db.from("teacher_group_assignments")
        .update({ ended_at: new Date().toISOString() })
        .eq("id", assignmentId).is("ended_at", null);
      if (error) throw error;
      window.App.showNotice("Penugasan Guru berhasil diakhiri.");
      await this.render();
    } catch (error) {
      console.error("Akhiri penugasan Guru:", error);
      window.App.showNotice("Gagal mengakhiri penugasan: " + (error.message || "Kesalahan database."));
    }
  }

});
