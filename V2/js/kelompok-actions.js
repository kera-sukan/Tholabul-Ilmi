
/* =========================================
   THOLABUL ILMI V2
   MODUL KELOLA KELOMPOK
   MEMBERSHIP + GROUP ACTIONS
   SUPABASE CRUD
========================================= */

Object.assign(window.Kelompok, {

  // ===================================
  // AKTIFKAN / NONAKTIFKAN KELOMPOK
  // ===================================

  async toggleGroupStatus() {
    if (this.saving) return;

    if (window.App?.currentUser?.role !== "admin") {
      window.App.showNotice("Akses hanya untuk Admin.");
      return;
    }

    const group = this.groups.find(
      item => item.id === this.selectedGroupId
    );

    if (!group) {
      window.App.showNotice("Data kelompok tidak ditemukan.");
      return;
    }

    const nextStatus = !group.is_active;

    const message = nextStatus
      ? "Aktifkan kembali kelompok " + group.group_name + "?"
      : "Nonaktifkan kelompok " + group.group_name + "?\n\n" +
        "Kelompok tidak dapat menerima anggota baru selama nonaktif.\n" +
        "Riwayat anggota dan jadwal lama tetap disimpan.";

    const confirmed = await window.TIUI.confirm(
      message,
      {
        danger: !nextStatus,
        confirmText: nextStatus
          ? "Ya, aktifkan"
          : "Ya, nonaktifkan"
      }
    );

    if (!confirmed) return;

    this.saving = true;

    try {

      const { data, error } = await window.db
        .from("learning_groups")
        .update({
          is_active: nextStatus
        })
        .eq("id", group.id)
        .select("id,is_active");

      if (error) throw error;

      if (!data || data.length === 0) {
        throw new Error(
          "Status kelompok tidak berubah. Periksa izin UPDATE dan kebijakan RLS."
        );
      }

      window.App.showNotice(
        nextStatus
          ? "Kelompok berhasil diaktifkan kembali."
          : "Kelompok berhasil dinonaktifkan."
      );

      await this.render();

    } catch (error) {

      console.error("Mengubah status kelompok:", error);

      window.App.showNotice(
        "Gagal mengubah status kelompok.\n\n" +
        (error.message || "Terjadi kesalahan.")
      );

    } finally {

      this.saving = false;

    }
  },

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

    const selectedGroup = this.groups.find(
      group => group.id === this.selectedGroupId
    );

    if (!selectedGroup) {
      window.App.showNotice(
        "Data kelompok tidak ditemukan. Muat ulang halaman."
      );
      return;
    }

    // Kelompok nonaktif tidak menerima anggota baru.
    if (!selectedGroup.is_active) {
      window.App.showNotice(
        "Kelompok sedang nonaktif. Aktifkan kelompok terlebih dahulu."
      );
      return;
    }

    if (!selectedGroup.stream_id) {
      window.App.showNotice(
        "Kelompok ini belum memiliki Program Belajar."
      );
      return;
    }

    const alreadyMember = this.memberships.some(
      membership =>
        membership.group_id === this.selectedGroupId &&
        membership.student_id === studentId
    );

    if (alreadyMember) {
      window.App.showNotice(
        "Santri sudah menjadi anggota kelompok ini."
      );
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

      window.App.showNotice(
        "Santri berhasil ditambahkan ke kelompok."
      );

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
      window.App.showNotice(
        "Data keanggotaan tidak ditemukan. Muat ulang halaman."
      );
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
      {
        danger: true,
        confirmText: "Ya, keluarkan"
      }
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

      window.App.showNotice(
        "Santri berhasil dikeluarkan dari kelompok."
      );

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
  }

});
