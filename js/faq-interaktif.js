window.TholabulFAQ = {
  isOpenList: false,
  openItems: new Set(),
  faqs: [
    { q: "Bagaimana cara masuk (Login) ke Tholabul Ilmi?", a: "Masuk menggunakan ID / Username dan PIN (4-6 karakter). Peran Admin, Guru, atau Wali Murid diarahkan otomatis sesuai akun." },
    { q: "Bagaimana alur pendaftaran Wali Murid baru?", a: "Calon wali mengisi data diri, nama murid, ID murid otomatis, kelas/sekolah, pilihan pelajaran, dan nomor HP, lalu menunggu persetujuan Admin." },
    { q: "Apa yang dilakukan jika lupa ID atau PIN?", a: "Hubungi Pengajar atau Admin untuk memeriksa akun atau melakukan reset PIN (4-6 karakter)." },
    { q: "Bagaimana pemisahan Mengaji dan Les Membaca bekerja?", a: "Daftar murid dan pilihan pelajaran dipisahkan antara Mengaji (Iqro / Al-Qur'an) dan Les Membaca, lengkap dengan pengaman perubahan absensi yang belum disimpan." },
    { q: "Bagaimana sinkronisasi online dan pemasangan di HP bekerja?", a: "Data tersinkron otomatis ke Supabase (tabel tholabul_ilmi_state, baris shared_live_db) dengan cache lokal. Di browser HP, pilih Tambahkan ke layar utama / Instal aplikasi." }
  ],
  toggleAll() {
    this.isOpenList = !this.isOpenList;
    this.renderMount();
  },
  toggleOne(idx) {
    if (this.openItems.has(idx)) this.openItems.delete(idx);
    else this.openItems.add(idx);
    this.renderMount();
  },
  renderButtonHtml() {
    const listHtml = this.isOpenList
      ? `<div class="mt-3 space-y-2 text-left">${this.faqs.map((item, i) => {
          const opened = this.openItems.has(i);
          return `<div class="rounded-xl border border-slate-200 bg-slate-50/80 p-3">
            <button type="button" onclick="window.TholabulFAQ.toggleOne(${i})" class="w-full flex items-center justify-between gap-2 text-left text-xs font-extrabold text-slate-800">
              <span>${item.q}</span>
              <span class="text-blue-600 font-bold">${opened ? "-" : "+"}</span>
            </button>
            ${opened ? `<p class="mt-2 pt-2 border-t border-slate-200/70 text-[11px] leading-relaxed text-slate-600">${item.a}</p>` : ""}
          </div>`;
        }).join("")}</div>`
      : "";
    return `<div id="profil-faq-bottom" class="mt-4 pt-3 border-t border-slate-100">
      <button type="button" onclick="window.TholabulFAQ.toggleAll()" class="w-full py-2.5 px-3.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-extrabold flex items-center justify-between transition">
        <span>FAQ (Pertanyaan Umum)</span>
        <span>${this.isOpenList ? "Tutup" : "Buka"}</span>
      </button>
      ${listHtml}
    </div>`;
  },
  renderMount() {
    const host = document.getElementById("profil-faq-bottom");
    if (host) {
      host.outerHTML = this.renderButtonHtml();
    } else if (window.AppController && typeof window.AppController.render === "function") {
      window.AppController.render(false);
    } else if (window.App && typeof window.App.render === "function") {
      window.App.render();
    }
  }
};
