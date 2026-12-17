/* =========================================
   THOLABUL ILMI V2
   MODUL KELOLA KELOMPOK
   MEMBERSHIP ACTIONS
   SUPABASE CRUD
========================================= */

Object.assign(window.Kelompok, {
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

    const selectedGroup = this.groups.find(group => group.id === this.selectedGroupId);
    if (!selectedGroup) {
      window.App.showNotice("Data kelompok tidak ditemukan. Muat ulang halaman.");
      return;
    }
    if (!selectedGroup.stream_id) {
      window.App.showNotice("Kelompok ini belum memiliki Program Belajar.");
      return;
    }

    // Hanya keanggotaan yang belum berakhir yang mencegah penambahan ulang.
    const alreadyMember = this.memberships.some(membership =>
      membership.group_id === this.selectedGroupId &&
      membership.student_id === studentId &&
      !membership.ended_at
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
      window.App.showNotice("Gagal menambahkan santri.\n\n" + (error.message || "Terjadi kesalahan."));
    } finally {
      this.saving = false;
    }
  },

  async removeStudent(historyId) {
    if (this.saving) return;
    if (window.App?.currentUser?.role !== "admin") {
      window.App.showNotice("Akses hanya untuk Admin.");
      return;
    }

    const membership = this.memberships.find(item => item.id === historyId);
    if (!membership || membership.ended_at) {
      window.App.showNotice("Data anggota aktif tidak ditemukan. Muat ulang halaman.");
      return;
    }

    const student = this.students.find(item => item.id === membership.student_id);
    const studentName = student ? student.full_name : "Santri";
    const group = this.groups.find(item => item.id === membership.group_id);
    const groupName = group ? group.group_name : "kelompok ini";

    const confirmed = await window.TIUI.confirm(
      "Keluarkan " + studentName + " dari " + groupName + "?\n\n" +
      "Santri tetap menjadi anggota kelompok lainnya.\n" +
      "Riwayat keanggotaannya akan tetap disimpan. Mantan anggota ditampilkan selama 1 bulan.",
      { danger: true, confirmText: "Ya, keluarkan" }
    );
    if (!confirmed) return;

    this.saving = true;
    try {
      const { data, error } = await window.db
        .from("student_group_history")
        .update({ ended_at: new Date().toISOString() })
        .eq("id", historyId)
        .is("ended_at", null)
        .select("id");
      if (error) throw error;
      if (!data || data.length === 0) {
        throw new Error("Data tidak berubah. Periksa izin UPDATE dan kebijakan RLS.");
      }
      window.App.showNotice("Santri berhasil dikeluarkan dari kelompok.");
      await this.render();
    } catch (error) {
      console.error("Mengeluarkan anggota:", error);
      window.App.showNotice("Gagal mengeluarkan santri.\n\n" + (error.message || "Terjadi kesalahan."));
    } finally {
      this.saving = false;
    }
  }
});
