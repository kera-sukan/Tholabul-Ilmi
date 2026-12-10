/* =========================================
   THOLABUL ILMI V2
   MODUL DATA SANTRI
   PREMIUM PROFILE V2
   COMPACT + GROUP TIMELINE
   SCHOOL + MULTI CURRICULUM STREAM
   SUPABASE CRUD
========================================= */

window.DataSantri = {
  students: [],
  streams: [],
  studentStreams: [],
  groups: [],
  groupHistory: [],

  searchKeyword: "",
  statusFilter: "semua",
  saving: false,
  editingId: null,
  returnView: "list",

  /* =====================================
     HELPER
  ===================================== */

  escape(value) {
    return window.App?.escapeHTML
      ? window.App.escapeHTML(value ?? "")
      : String(value ?? "").replace(/[&<>"']/g, char => ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;"
        }[char]));
  },

  getStudent(id) {
    return this.students.find(item => item.id === id);
  },

  getInitials(name) {
    return window.App?.getInitials
      ? window.App.getInitials(name || "Santri")
      : String(name || "S").trim().split(/\s+/).slice(0, 2)
          .map(part => part[0] || "").join("").toUpperCase();
  },

  formatDate(value, withTime = false) {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      ...(withTime ? {
        hour: "2-digit",
        minute: "2-digit"
      } : {})
    });
  },

  statusLabel(status) {
    return ({
      aktif: "Aktif",
      nonaktif: "Nonaktif",
      lulus: "Lulus"
    })[status] || "Belum ditentukan";
  },

  genderLabel(gender) {
    return ({
      laki_laki: "Laki-laki",
      perempuan: "Perempuan"
    })[gender] || "Belum diisi";
  },

  getActiveStreams(studentId) {
    const ids = this.studentStreams
      .filter(row =>
        row.student_id === studentId &&
        !row.ended_at
      )
      .map(row => Number(row.stream_id));

    return this.streams.filter(stream =>
      ids.includes(Number(stream.id))
    );
  },

  getActiveGroupRows(studentId) {
    return this.groupHistory
      .filter(row =>
        row.student_id === studentId &&
        !row.ended_at
      )
      .sort((a, b) =>
        Number(a.stream_id) - Number(b.stream_id)
      );
  },

  getGroup(groupId) {
    return this.groups.find(group => group.id === groupId);
  },

  getStream(streamId) {
    return this.streams.find(stream =>
      Number(stream.id) === Number(streamId)
    );
  },

  getGroupForStream(studentId, streamId) {
    return this.getActiveGroupRows(studentId)
      .find(row =>
        Number(row.stream_id) === Number(streamId)
      ) || null;
  },

  getStreamName(streamId) {
    return this.getStream(streamId)?.name || "Program";
  },

  refreshIcons() {
    if (window.lucide) {
      window.lucide.createIcons();
    }
  },

  /* =====================================
     STYLE
  ===================================== */

  ensureStyles() {
    if (document.getElementById("data-santri-styles")) return;

    const style = document.createElement("style");
    style.id = "data-santri-styles";

    style.textContent = `
      .ds-page{
        width:100%;
        max-width:1040px;
        margin:0 auto;
        padding:22px 20px 120px;
        color:#172033;
        box-sizing:border-box
      }

      .ds-page *{
        box-sizing:border-box
      }

      .ds-heading,
      .ds-editor-heading{
        display:flex;
        align-items:center;
        justify-content:space-between;
        gap:14px;
        margin-bottom:20px
      }

      .ds-eyebrow{
        display:block;
        margin-bottom:5px;
        color:#8290a3;
        font-size:9px;
        font-weight:800;
        letter-spacing:1.4px
      }

      .ds-heading h1,
      .ds-editor-heading h1{
        margin:0;
        font-size:24px;
        font-weight:850;
        letter-spacing:-.6px
      }

      .ds-heading p,
      .ds-editor-heading p{
        margin:5px 0 0;
        color:#8995a7;
        font-size:12px
      }

      .ds-primary{
        display:inline-flex;
        align-items:center;
        justify-content:center;
        gap:7px;
        min-height:42px;
        padding:0 15px;
        border:0;
        border-radius:12px;
        background:#285bd2;
        color:#fff;
        font-size:12px;
        font-weight:800;
        cursor:pointer;
        white-space:nowrap
      }

      .ds-summary{
        display:flex;
        align-items:center;
        gap:12px;
        padding:15px 17px;
        margin-bottom:15px;
        border:1px solid #e9eef7;
        border-radius:17px;
        background:#fff
      }

      .ds-summary-icon,
      .ds-section-icon,
      .ds-mini-icon{
        display:grid;
        place-items:center;
        flex-shrink:0;
        background:#edf3ff;
        color:#3266d5
      }

      .ds-summary-icon{
        width:43px;
        height:43px;
        border-radius:13px
      }

      .ds-summary span{
        display:block;
        color:#8995a7;
        font-size:11px
      }

      .ds-summary strong{
        display:block;
        margin-top:2px;
        font-size:23px;
        font-weight:850
      }

      .ds-toolbar{
        display:flex;
        gap:9px;
        margin-bottom:12px
      }

      .ds-search{
        display:flex;
        align-items:center;
        gap:9px;
        flex:1;
        min-width:0;
        height:44px;
        padding:0 13px;
        border:1px solid #e5eaf2;
        border-radius:12px;
        background:#fff;
        color:#98a4b5
      }

      .ds-search input{
        width:100%;
        min-width:0;
        border:0;
        outline:0;
        background:transparent;
        color:#263449;
        font:inherit;
        font-size:12px
      }

      .ds-refresh{
        width:44px;
        height:44px;
        border:1px solid #e5eaf2;
        border-radius:12px;
        background:#fff;
        color:#536176
      }

      .ds-filters{
        display:flex;
        gap:7px;
        overflow-x:auto;
        margin-bottom:14px
      }

      .ds-filter{
        flex-shrink:0;
        padding:7px 13px;
        border:1px solid #e5eaf2;
        border-radius:30px;
        background:#fff;
        color:#748197;
        font-size:10px;
        font-weight:800
      }

      .ds-filter.active{
        border-color:#cbd9fa;
        background:#edf3ff;
        color:#285bd2
      }

      .ds-list{
        display:grid;
        gap:9px
      }

      .ds-student-card{
        display:flex;
        align-items:center;
        gap:12px;
        padding:13px;
        border:1px solid #e9eef5;
        border-radius:15px;
        background:#fff;
        cursor:pointer
      }

      .ds-avatar{
        display:grid;
        place-items:center;
        width:44px;
        height:44px;
        flex-shrink:0;
        border-radius:14px;
        background:linear-gradient(145deg,#e4edff,#cbdcff);
        color:#2859b8;
        font-size:14px;
        font-weight:850
      }

      .ds-student-info{
        flex:1;
        min-width:0
      }

      .ds-student-info strong{
        display:block;
        overflow:hidden;
        color:#263449;
        font-size:12px;
        font-weight:850;
        text-overflow:ellipsis;
        white-space:nowrap
      }

      .ds-student-info small{
        display:block;
        margin-top:4px;
        color:#98a3b2;
        font-size:10px
      }

      .ds-status{
        display:inline-flex;
        padding:5px 9px;
        border-radius:30px;
        font-size:9px;
        font-weight:850;
        white-space:nowrap
      }

      .ds-status.aktif{
        background:#e6f8ef;
        color:#168653
      }

      .ds-status.nonaktif{
        background:#f0f2f5;
        color:#718096
      }

      .ds-status.lulus{
        background:#eaf0ff;
        color:#315db4
      }

      .ds-empty{
        padding:28px 15px;
        border:1px dashed #dce4ef;
        border-radius:15px;
        background:#fff;
        color:#8995a7;
        text-align:center;
        font-size:12px;
        line-height:1.6
      }

      .ds-back{
        display:inline-flex;
        align-items:center;
        gap:7px;
        margin:0 0 16px;
        padding:7px 0;
        border:0;
        background:transparent;
        color:#718096;
        font-size:11px;
        font-weight:800;
        cursor:pointer
      }

      /* =====================================
         OLD PROFILE STYLES
         Dipertahankan agar tidak merusak
         bagian lain yang masih menggunakannya
      ===================================== */

      .ds-hero{
        display:flex;
        align-items:center;
        gap:15px;
        padding:20px;
        margin-bottom:13px;
        border:1px solid #e8eef8;
        border-radius:21px;
        background:linear-gradient(115deg,#fff 0%,#f0f5ff 100%)
      }

      .ds-hero-avatar{
        display:grid;
        place-items:center;
        width:68px;
        height:68px;
        flex-shrink:0;
        border:4px solid #fff;
        border-radius:21px;
        background:linear-gradient(145deg,#dce8ff,#c4d7ff);
        color:#2859b8;
        font-size:21px;
        font-weight:850;
        box-shadow:0 4px 13px #244b9215
      }

      .ds-hero-main{
        flex:1;
        min-width:0
      }

      .ds-hero-main h1{
        margin:0 0 4px;
        color:#17233e;
        font-size:19px;
        font-weight:850;
        letter-spacing:-.4px;
        overflow-wrap:anywhere
      }

      .ds-hero-number{
        color:#8995a7;
        font-size:11px
      }

      .ds-hero-status{
        margin-top:9px
      }

      .ds-edit{
        display:inline-flex;
        align-items:center;
        justify-content:center;
        gap:6px;
        min-height:38px;
        padding:0 12px;
        border:1px solid #dce6fa;
        border-radius:11px;
        background:#fff;
        color:#2859b8;
        font-size:10px;
        font-weight:850;
        white-space:nowrap
      }

      .ds-section{
        padding:17px;
        margin-bottom:12px;
        border:1px solid #eaf0f6;
        border-radius:18px;
        background:#fff;
        box-shadow:0 4px 14px #1b315008
      }

      .ds-section-head{
        display:flex;
        align-items:center;
        gap:10px;
        margin-bottom:14px
      }

      .ds-section-icon{
        width:34px;
        height:34px;
        border-radius:11px
      }

      .ds-section-head h3{
        margin:0;
        color:#29364a;
        font-size:13px;
        font-weight:850
      }

      .ds-section-head p{
        margin:3px 0 0;
        color:#9aa5b3;
        font-size:10px
      }

      .ds-info-grid{
        display:grid;
        grid-template-columns:repeat(3,minmax(0,1fr));
        gap:13px 15px
      }

      .ds-info-item span{
        display:block;
        margin-bottom:4px;
        color:#98a3b2;
        font-size:9px;
        font-weight:750
      }

      .ds-info-item strong{
        display:block;
        color:#334155;
        font-size:11px;
        font-weight:800;
        overflow-wrap:anywhere
      }

      .ds-program-grid{
        display:grid;
        grid-template-columns:repeat(2,minmax(0,1fr));
        gap:8px
      }

      .ds-program{
        display:flex;
        align-items:center;
        gap:9px;
        padding:10px;
        border-radius:13px;
        background:#f0f5ff
      }

      .ds-program.mengaji{
        background:#eaf9f3
      }

      .ds-program-icon{
        display:grid;
        place-items:center;
        width:32px;
        height:32px;
        border-radius:50%;
        background:#fff;
        color:#3266d5
      }

      .ds-program.mengaji .ds-program-icon{
        color:#12a47a
      }

      .ds-program strong{
        display:block;
        color:#334155;
        font-size:11px
      }

      .ds-program small{
        display:block;
        margin-top:2px;
        color:#8190a5;
        font-size:9px
      }

      .ds-group-row,
      .ds-history-row{
        display:flex;
        align-items:center;
        gap:10px;
        padding:10px 0;
        border-top:1px solid #f0f3f7
      }

      .ds-group-row:first-of-type,
      .ds-history-row:first-of-type{
        border-top:0;
        padding-top:0
      }

      .ds-mini-icon{
        width:34px;
        height:34px;
        border-radius:11px
      }

      .ds-row-main{
        flex:1;
        min-width:0
      }

      .ds-row-main strong{
        display:block;
        color:#334155;
        font-size:11px;
        font-weight:800
      }

      .ds-row-main small{
        display:block;
        margin-top:3px;
        color:#94a0b1;
        font-size:9px;
        line-height:1.5
      }

      .ds-chevron{
        color:#9aa6b6
      }

      .ds-notes{
        padding:12px 13px;
        border-radius:12px;
        background:#f7f9fc;
        color:#657287;
        font-size:11px;
        line-height:1.65;
        white-space:pre-wrap;
        overflow-wrap:anywhere
      }

      .ds-history-empty{
        padding:11px 12px;
        border-radius:12px;
        background:#f7f9fc;
        color:#8995a7;
        font-size:10px;
        line-height:1.6
      }

      .ds-info-banner{
        display:flex;
        align-items:center;
        gap:11px;
        padding:13px 15px;
        border-radius:16px;
        background:#eaf1ff;
        color:#315db4;
        font-size:10px;
        line-height:1.55
      }

      /* =====================================
         PREMIUM PROFILE V2
      ===================================== */

      .ds-profile-head{
        display:flex;
        align-items:center;
        justify-content:space-between;
        gap:10px;
        margin-bottom:12px
      }

      .ds-profile-head .ds-back{
        margin:0
      }

      .ds-profile-hero{
        position:relative;
        display:flex;
        align-items:center;
        gap:14px;
        padding:17px;
        margin-bottom:11px;
        overflow:hidden;
        border:1px solid #e7edf7;
        border-radius:19px;
        background:linear-gradient(120deg,#fff 0%,#f1f5ff 100%)
      }

      .ds-profile-hero:after{
        content:"";
        position:absolute;
        width:130px;
        height:130px;
        right:-45px;
        top:-65px;
        border-radius:50%;
        background:#dce8ff55;
        pointer-events:none
      }

      .ds-profile-avatar{
        position:relative;
        z-index:1;
        display:grid;
        place-items:center;
        width:58px;
        height:58px;
        flex-shrink:0;
        border:3px solid #fff;
        border-radius:18px;
        background:linear-gradient(145deg,#dce8ff,#bcd0fa);
        color:#2859b8;
        font-size:19px;
        font-weight:900;
        box-shadow:0 4px 12px #244b9215
      }

      .ds-profile-identity{
        position:relative;
        z-index:1;
        flex:1;
        min-width:0
      }

      .ds-profile-identity h1{
        margin:0 0 5px;
        color:#1d2b45;
        font-size:16px;
        font-weight:900;
        letter-spacing:-.4px;
        line-height:1.35;
        overflow-wrap:anywhere
      }

      .ds-profile-number{
        color:#8995a7;
        font-size:10px
      }

      .ds-profile-meta{
        display:flex;
        align-items:center;
        flex-wrap:wrap;
        gap:7px;
        margin-top:8px
      }

      .ds-profile-edit{
        position:relative;
        z-index:1;
        display:grid;
        place-items:center;
        width:36px;
        height:36px;
        flex-shrink:0;
        border:1px solid #dce6fa;
        border-radius:12px;
        background:#fff;
        color:#2859b8;
        cursor:pointer
      }

      .ds-profile-overview{
        display:grid;
        grid-template-columns:repeat(3,minmax(0,1fr));
        gap:8px;
        margin-bottom:11px
      }

      .ds-overview-item{
        min-width:0;
        padding:11px 10px;
        border:1px solid #eaf0f6;
        border-radius:13px;
        background:#fff
      }

      .ds-overview-item span{
        display:block;
        margin-bottom:5px;
        color:#98a3b2;
        font-size:9px;
        font-weight:750
      }

      .ds-overview-item strong{
        display:block;
        color:#334155;
        font-size:11px;
        font-weight:850;
        overflow-wrap:anywhere
      }

      .ds-profile-card{
        padding:14px;
        margin-bottom:10px;
        border:1px solid #eaf0f6;
        border-radius:15px;
        background:#fff
      }

      .ds-profile-card-head{
        display:flex;
        align-items:center;
        gap:9px;
        margin-bottom:12px
      }

      .ds-profile-card-icon{
        display:grid;
        place-items:center;
        width:31px;
        height:31px;
        flex-shrink:0;
        border-radius:10px;
        background:#edf3ff;
        color:#3266d5
      }

      .ds-profile-card-title{
        flex:1;
        min-width:0
      }

      .ds-profile-card-title strong{
        display:block;
        color:#29364a;
        font-size:12px;
        font-weight:900
      }

      .ds-profile-card-title small{
        display:block;
        margin-top:3px;
        color:#9aa5b3;
        font-size:9px
      }

      .ds-profile-info-grid{
        display:grid;
        grid-template-columns:repeat(2,minmax(0,1fr));
        gap:13px 12px
      }

      .ds-profile-info span{
        display:block;
        margin-bottom:4px;
        color:#9aa5b3;
        font-size:9px;
        font-weight:750
      }

      .ds-profile-info strong{
        display:block;
        color:#334155;
        font-size:11px;
        font-weight:800;
        line-height:1.5;
        overflow-wrap:anywhere
      }

      .ds-profile-programs{
        display:flex;
        flex-wrap:wrap;
        gap:7px
      }

      .ds-profile-program{
        display:flex;
        align-items:center;
        gap:7px;
        padding:8px 11px;
        border:1px solid #e5edff;
        border-radius:11px;
        background:#f3f6ff;
        color:#315db4;
        font-size:10px;
        font-weight:850
      }

      .ds-profile-program.mengaji{
        border-color:#d8f1e6;
        background:#effaf5;
        color:#16845f
      }

      .ds-profile-group{
        display:flex;
        align-items:center;
        gap:10px;
        padding:10px 0;
        border-top:1px solid #f0f3f7
      }

      .ds-profile-group:first-of-type{
        padding-top:0;
        border-top:0
      }

      .ds-profile-group-icon{
        display:grid;
        place-items:center;
        width:34px;
        height:34px;
        flex-shrink:0;
        border-radius:11px;
        background:#f0f5ff;
        color:#3266d5
      }

      .ds-profile-group-main{
        flex:1;
        min-width:0
      }

      .ds-profile-group-main strong{
        display:block;
        color:#334155;
        font-size:11px;
        font-weight:850
      }

      .ds-profile-group-main small{
        display:block;
        margin-top:3px;
        color:#96a1b0;
        font-size:9px
      }

      .ds-profile-history{
        position:relative;
        margin-left:5px;
        padding-left:19px;
        border-left:1px solid #e5eaf2
      }

      .ds-profile-history-item{
        position:relative;
        padding:0 0 14px
      }

      .ds-profile-history-item:last-child{
        padding-bottom:0
      }

      .ds-profile-history-item:before{
        content:"";
        position:absolute;
        left:-24px;
        top:3px;
        width:9px;
        height:9px;
        border:2px solid #fff;
        border-radius:50%;
        background:#8da8e8;
        box-shadow:0 0 0 1px #dce5f6
      }

      .ds-profile-history-item.current:before{
        background:#20a477;
        box-shadow:0 0 0 1px #c7ebdc
      }

      .ds-profile-history-item strong{
        display:block;
        color:#334155;
        font-size:10px;
        font-weight:850
      }

      .ds-profile-history-item small{
        display:block;
        margin-top:4px;
        color:#96a1b0;
        font-size:9px;
        line-height:1.5
      }

      .ds-profile-notes{
        padding:11px 12px;
        border-radius:11px;
        background:#f7f9fc;
        color:#657287;
        font-size:10px;
        line-height:1.7;
        white-space:pre-wrap;
        overflow-wrap:anywhere
      }

      .ds-profile-empty{
        padding:11px 12px;
        border-radius:11px;
        background:#f7f9fc;
        color:#929eae;
        font-size:10px;
        line-height:1.6
      }

      .ds-profile-footer{
        display:flex;
        align-items:flex-start;
        gap:9px;
        padding:12px;
        border-radius:13px;
        background:#edf3ff;
        color:#5472ae;
        font-size:9px;
        line-height:1.6
      }

      /* =====================================
         EDITOR
      ===================================== */

      .ds-editor-card{
        padding:19px;
        margin-bottom:13px;
        border:1px solid #e9eef5;
        border-radius:17px;
        background:#fff
      }

      .ds-editor-section-title{
        display:flex;
        align-items:center;
        gap:10px;
        padding-bottom:13px;
        margin-bottom:15px;
        border-bottom:1px solid #eff2f6
      }

      .ds-editor-section-title h3{
        margin:0;
        color:#29364a;
        font-size:13px;
        font-weight:850
      }

      .ds-editor-section-title p{
        margin:3px 0 0;
        color:#98a3b2;
        font-size:10px
      }

      .ds-form-grid{
        display:grid;
        grid-template-columns:repeat(2,minmax(0,1fr));
        gap:0 14px
      }

      .ds-field{
        min-width:0;
        margin-bottom:14px
      }

      .ds-field:last-child{
        margin-bottom:0
      }

      .ds-field.full{
        grid-column:1/-1
      }

      .ds-field label{
        display:block;
        margin-bottom:7px;
        color:#536176;
        font-size:10px;
        font-weight:850
      }

      .ds-field input,
      .ds-field select,
      .ds-field textarea{
        display:block;
        width:100%;
        min-height:42px;
        padding:10px 12px;
        border:1px solid #e2e8f0;
        border-radius:10px;
        outline:0;
        background:#fff;
        color:#334155;
        font:inherit;
        font-size:11px
      }

      .ds-field textarea{
        min-height:85px;
        resize:vertical;
        line-height:1.6
      }

      .ds-field input:focus,
      .ds-field select:focus,
      .ds-field textarea:focus{
        border-color:#8aa8ed;
        box-shadow:0 0 0 3px #285bd214
      }

      .ds-hint{
        display:block;
        margin-top:7px;
        color:#96a1b0;
        font-size:9px;
        line-height:1.5
      }

      .ds-group-selects{
        display:grid;
        grid-template-columns:repeat(2,minmax(0,1fr));
        gap:10px
      }

      .ds-group-select{
        padding:12px;
        border:1px solid #e8edf5;
        border-radius:13px;
        background:#fbfcfe
      }

      .ds-group-select label{
        display:block;
        margin-bottom:7px;
        color:#536176;
        font-size:10px;
        font-weight:850
      }

      .ds-editor-actions{
        display:flex;
        justify-content:flex-end;
        gap:9px;
        padding:8px 0 3px
      }

      .ds-cancel,
      .ds-save{
        min-height:42px;
        padding:0 17px;
        border-radius:11px;
        font-size:11px;
        font-weight:850;
        cursor:pointer
      }

      .ds-cancel{
        border:1px solid #e2e8f0;
        background:#fff;
        color:#718096
      }

      .ds-save{
        border:0;
        background:#285bd2;
        color:#fff
      }

      .ds-save:disabled{
        opacity:.6
      }

      /* =====================================
         RESPONSIVE
      ===================================== */

      @media(max-width:650px){
        .ds-page{
          padding:18px 14px 112px
        }

        .ds-heading h1{
          font-size:22px
        }

        .ds-heading p{
          font-size:10px
        }

        .ds-heading{
          align-items:flex-start;
          flex-wrap:wrap
        }

        .ds-primary{
          min-height:39px;
          padding:0 12px;
          font-size:10px
        }

        .ds-hero{
          gap:11px;
          padding:15px
        }

        .ds-hero-avatar{
          width:57px;
          height:57px;
          border-radius:18px;
          font-size:18px
        }

        .ds-hero-main h1{
          font-size:16px
        }

        .ds-edit{
          min-height:35px;
          padding:0 9px;
          font-size:9px
        }

        .ds-section{
          padding:14px
        }

        .ds-info-grid{
          grid-template-columns:repeat(2,minmax(0,1fr));
          gap:13px 10px
        }

        .ds-program-grid{
          grid-template-columns:1fr 1fr
        }

        .ds-editor-card{
          padding:15px
        }

        .ds-form-grid{
          grid-template-columns:1fr
        }

        .ds-field.full{
          grid-column:auto
        }

        .ds-group-selects{
          grid-template-columns:1fr
        }

        .ds-editor-actions{
          display:grid;
          grid-template-columns:1fr 1.4fr
        }

        .ds-cancel,
        .ds-save{
          width:100%;
          padding:0 8px
        }

        .ds-profile-hero{
          gap:11px;
          padding:14px
        }

        .ds-profile-avatar{
          width:52px;
          height:52px;
          border-radius:16px;
          font-size:17px
        }

        .ds-profile-identity h1{
          font-size:14px
        }

        .ds-profile-card{
          padding:13px
        }
      }

      @media(max-width:370px){
        .ds-hero{
          flex-wrap:wrap
        }

        .ds-edit{
          width:100%
        }

        .ds-program-grid{
          grid-template-columns:1fr
        }

        .ds-profile-overview{
          gap:6px
        }

        .ds-overview-item{
          padding:10px 8px
        }

        .ds-overview-item strong{
          font-size:10px
        }
      }
    `;

    document.head.appendChild(style);
  },

  /* =====================================
     HALAMAN UTAMA
  ===================================== */

  async render() {
    const container = document.getElementById("app-content");

    if (!container) return;

    this.ensureStyles();

    if (window.App?.currentUser?.role !== "admin") {
      container.innerHTML = `
        <section class="ds-page">
          <div class="ds-empty">
            Anda tidak memiliki akses ke halaman ini.
          </div>
        </section>
      `;
      return;
    }

    container.innerHTML = `
      <section class="ds-page">

        <header class="ds-heading">
          <div>
            <span class="ds-eyebrow">MANAJEMEN DATA</span>
            <h1>Data Santri</h1>
            <p>Kelola identitas dan kelompok belajar santri.</p>
          </div>

          <button type="button" class="ds-primary" id="ds-add">
            <i data-lucide="plus"></i>
            Tambah Santri
          </button>
        </header>

        <div class="ds-summary">
          <div class="ds-summary-icon">
            <i data-lucide="users-round"></i>
          </div>

          <div>
            <span>Total Data Santri</span>
            <strong id="ds-total">0</strong>
          </div>
        </div>

        <div class="ds-toolbar">
          <div class="ds-search">
            <i data-lucide="search"></i>
            <input
              id="ds-search"
              type="search"
              placeholder="Cari nama atau nomor santri..."
              autocomplete="off"
            >
          </div>

          <button
            type="button"
            class="ds-refresh"
            id="ds-refresh"
            title="Muat ulang"
          >
            <i data-lucide="refresh-cw"></i>
          </button>
        </div>

        <div class="ds-filters">
          <button class="ds-filter active" data-filter="semua">Semua</button>
          <button class="ds-filter" data-filter="aktif">Aktif</button>
          <button class="ds-filter" data-filter="nonaktif">Nonaktif</button>
          <button class="ds-filter" data-filter="lulus">Lulus</button>
        </div>

        <div class="ds-list" id="ds-list">
          <div class="ds-empty">Memuat data santri...</div>
        </div>

      </section>
    `;

    document.getElementById("ds-add")
      ?.addEventListener("click", () => this.showForm());

    document.getElementById("ds-refresh")
      ?.addEventListener("click", () => this.load());

    document.getElementById("ds-search")
      ?.addEventListener("input", event => {
        this.searchKeyword = event.target.value.toLowerCase().trim();
        this.renderList();
      });

    document.querySelectorAll("[data-filter]").forEach(button => {
      button.addEventListener("click", () => {
        this.statusFilter = button.dataset.filter;

        document.querySelectorAll("[data-filter]").forEach(item =>
          item.classList.toggle(
            "active",
            item.dataset.filter === this.statusFilter
          )
        );

        this.renderList();
      });
    });

    this.refreshIcons();

    await this.load();
  },

  /* =====================================
     LOAD DATA
  ===================================== */

  async load() {
    const list = document.getElementById("ds-list");

    if (!window.db) {
      if (list) {
        list.innerHTML = `
          <div class="ds-empty">
            Koneksi database belum tersedia.
          </div>
        `;
      }
      return false;
    }

    if (list) {
      list.innerHTML = `
        <div class="ds-empty">Memuat data santri...</div>
      `;
    }

    try {
      const [
        studentResult,
        streamResult,
        assignmentResult,
        groupResult,
        historyResult
      ] = await Promise.all([
        window.db.from("students")
          .select("id,student_number,full_name,birth_date,gender,status,notes,registration_year,school_name,school_class,created_at")
          .order("created_at", { ascending: false }),

        window.db.from("curriculum_streams")
          .select("id,name,description")
          .order("id"),

        window.db.from("student_curriculum_streams")
          .select("id,student_id,stream_id,assigned_at,ended_at"),

        window.db.from("learning_groups")
          .select("id,group_name,description,is_active,stream_id")
          .order("group_name"),

        window.db.from("student_group_history")
          .select("id,student_id,group_id,stream_id,started_at,ended_at,notes")
          .order("started_at", { ascending: false })
      ]);

      for (const result of [
        studentResult,
        streamResult,
        assignmentResult,
        groupResult,
        historyResult
      ]) {
        if (result.error) throw result.error;
      }

      this.students = studentResult.data || [];
      this.streams = streamResult.data || [];
      this.studentStreams = assignmentResult.data || [];
      this.groups = groupResult.data || [];
      this.groupHistory = historyResult.data || [];

      const total = document.getElementById("ds-total");

      if (total) {
        total.textContent = this.students.length;
      }

      this.renderList();

      return true;

    } catch (error) {
      console.error("Gagal memuat Data Santri:", error);

      if (list) {
        list.innerHTML = `
          <div class="ds-empty">
            Gagal mengambil data santri.<br>
            ${this.escape(error.message)}
          </div>
        `;
      }

      return false;
    }
  },

  /* =====================================
     LIST
  ===================================== */

  renderList() {
    const list = document.getElementById("ds-list");

    if (!list) return;

    const filtered = this.students.filter(student => {
      const name = (student.full_name || "").toLowerCase();
      const number = (student.student_number || "").toLowerCase();

      return (
        (name.includes(this.searchKeyword) ||
          number.includes(this.searchKeyword)) &&
        (
          this.statusFilter === "semua" ||
          student.status === this.statusFilter
        )
      );
    });

    if (!filtered.length) {
      list.innerHTML = `
        <div class="ds-empty">
          ${
            this.searchKeyword || this.statusFilter !== "semua"
              ? "Data santri yang dicari tidak ditemukan."
              : "Belum ada data santri. Silakan tambahkan santri pertama."
          }
        </div>
      `;
      return;
    }

    list.innerHTML = filtered.map(student => `
      <article
        class="ds-student-card"
        data-open-student="${this.escape(student.id)}"
        tabindex="0"
        role="button"
      >
        <div class="ds-avatar">
          ${this.escape(this.getInitials(student.full_name))}
        </div>

        <div class="ds-student-info">
          <strong>${this.escape(student.full_name)}</strong>
          <small>
            ${this.escape(student.student_number || "Nomor belum tersedia")}
          </small>
        </div>

        <span class="ds-status ${this.escape(student.status || "aktif")}">
          ${this.escape(this.statusLabel(student.status || "aktif"))}
        </span>

        <i class="ds-chevron" data-lucide="chevron-right"></i>
      </article>
    `).join("");

    list.querySelectorAll("[data-open-student]").forEach(card => {
      card.addEventListener("click", () =>
        this.showDetail(card.dataset.openStudent)
      );

      card.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          this.showDetail(card.dataset.openStudent);
        }
      });
    });

    this.refreshIcons();
  },

  /* =====================================
     DETAIL SANTRI
     PREMIUM PROFILE V2
  ===================================== */

  showDetail(id) {
    const student = this.getStudent(id);
    const container = document.getElementById("app-content");

    if (!student || !container) return;

    this.ensureStyles();

    const activeStreams = this.getActiveStreams(id);
    const activeGroups = this.getActiveGroupRows(id);

    const history = this.groupHistory
      .filter(row => row.student_id === id)
      .sort((a, b) =>
        new Date(b.started_at) - new Date(a.started_at)
      );

    /* KELOMPOK AKTIF */

    const activeGroupRows = activeGroups.length
      ? activeGroups.map(row => {
          const group = this.getGroup(row.group_id);

          return `
            <div class="ds-profile-group">
              <div class="ds-profile-group-icon">
                <i data-lucide="users-round"></i>
              </div>

              <div class="ds-profile-group-main">
                <strong>
                  ${this.escape(
                    group?.group_name || "Kelompok tidak ditemukan"
                  )}
                </strong>

                <small>
                  ${this.escape(this.getStreamName(row.stream_id))}
                  · Bergabung ${this.escape(this.formatDate(row.started_at))}
                </small>
              </div>

              <span class="ds-status aktif">Aktif</span>
            </div>
          `;
        }).join("")
      : `
        <div class="ds-profile-empty">
          Santri belum terdaftar dalam kelompok belajar.
        </div>
      `;

    /* RIWAYAT KELOMPOK */

    const historyRows = history.length
      ? history.map(row => {
          const group = this.getGroup(row.group_id);
          const isActive = !row.ended_at;

          return `
            <div class="ds-profile-history-item ${isActive ? "current" : ""}">
              <strong>
                ${this.escape(
                  group?.group_name || "Kelompok tidak ditemukan"
                )}
              </strong>

              <small>
                ${this.escape(this.getStreamName(row.stream_id))}
                · ${this.escape(this.formatDate(row.started_at))}
                ${row.ended_at
                  ? " – " + this.escape(this.formatDate(row.ended_at))
                  : " – Masih aktif"}
              </small>
            </div>
          `;
        }).join("")
      : `
        <div class="ds-profile-empty">
          Belum ada riwayat perpindahan kelompok.
        </div>
      `;

    /* PROGRAM BELAJAR */

    const programRows = activeStreams.length
      ? activeStreams.map(stream => `
          <div class="ds-profile-program ${Number(stream.id) === 1 ? "mengaji" : ""}">
            <i data-lucide="${Number(stream.id) === 1 ? "book-open" : "book"}"></i>
            ${this.escape(stream.name)}
          </div>
        `).join("")
      : `
        <div class="ds-profile-empty" style="width:100%">
          Belum ada program belajar aktif.
        </div>
      `;

    /* INFORMASI */

    const birthDate = student.birth_date
      ? this.formatDate(student.birth_date)
      : "Belum diisi";

    const gender = this.genderLabel(student.gender);

    const registrationYear = student.registration_year || "—";

    const schoolName = student.school_name || "Belum diisi";
    const schoolClass = student.school_class || "Belum diisi";

    const studentStatus = student.status || "aktif";

    container.innerHTML = `
      <section class="ds-page">

        <!-- HEADER -->
        <div class="ds-profile-head">
          <button class="ds-back" id="ds-back">
            <i data-lucide="arrow-left"></i>
            Kembali
          </button>
        </div>

        <!-- IDENTITAS SANTRI -->
        <div class="ds-profile-hero">

          <div class="ds-profile-avatar">
            ${this.escape(this.getInitials(student.full_name))}
          </div>

          <div class="ds-profile-identity">
            <h1>${this.escape(student.full_name)}</h1>

            <div class="ds-profile-number">
              ${this.escape(
                student.student_number || "Nomor induk belum tersedia"
              )}
            </div>

            <div class="ds-profile-meta">
              <span class="ds-status ${this.escape(studentStatus)}">
                ${this.escape(this.statusLabel(studentStatus))}
              </span>
            </div>
          </div>

          <button
            class="ds-profile-edit"
            id="ds-edit"
            title="Edit profil"
          >
            <i data-lucide="pencil"></i>
          </button>

        </div>

        <!-- RINGKASAN -->
        <div class="ds-profile-overview">

          <div class="ds-overview-item">
            <span>PROGRAM AKTIF</span>
            <strong>${activeStreams.length} Program</strong>
          </div>

          <div class="ds-overview-item">
            <span>KELOMPOK AKTIF</span>
            <strong>${activeGroups.length} Kelompok</strong>
          </div>

          <div class="ds-overview-item">
            <span>TAHUN DAFTAR</span>
            <strong>${this.escape(registrationYear)}</strong>
          </div>

        </div>

        <!-- INFORMASI PRIBADI -->
        <section class="ds-profile-card">

          <div class="ds-profile-card-head">
            <div class="ds-profile-card-icon">
              <i data-lucide="user-round"></i>
            </div>

            <div class="ds-profile-card-title">
              <strong>Informasi Pribadi</strong>
              <small>Identitas dasar santri</small>
            </div>
          </div>

          <div class="ds-profile-info-grid">

            <div class="ds-profile-info">
              <span>Nama Lengkap</span>
              <strong>${this.escape(student.full_name)}</strong>
            </div>

            <div class="ds-profile-info">
              <span>Jenis Kelamin</span>
              <strong>${this.escape(gender)}</strong>
            </div>

            <div class="ds-profile-info">
              <span>Tanggal Lahir</span>
              <strong>${this.escape(birthDate)}</strong>
            </div>

            <div class="ds-profile-info">
              <span>Nomor Induk</span>
              <strong>${this.escape(student.student_number || "—")}</strong>
            </div>

          </div>

        </section>

        <!-- PENDIDIKAN DAN PROGRAM -->
        <section class="ds-profile-card">

          <div class="ds-profile-card-head">
            <div class="ds-profile-card-icon">
              <i data-lucide="graduation-cap"></i>
            </div>

            <div class="ds-profile-card-title">
              <strong>Pendidikan & Program</strong>
              <small>Informasi sekolah dan program belajar</small>
            </div>
          </div>

          <div class="ds-profile-info-grid" style="margin-bottom:14px">

            <div class="ds-profile-info">
              <span>Nama Sekolah</span>
              <strong>${this.escape(schoolName)}</strong>
            </div>

            <div class="ds-profile-info">
              <span>Kelas Sekolah</span>
              <strong>${this.escape(schoolClass)}</strong>
            </div>

          </div>

          <div class="ds-profile-programs">
            ${programRows}
          </div>

        </section>

        <!-- KELOMPOK AKTIF -->
        <section class="ds-profile-card">

          <div class="ds-profile-card-head">
            <div class="ds-profile-card-icon">
              <i data-lucide="users-round"></i>
            </div>

            <div class="ds-profile-card-title">
              <strong>Kelompok Belajar</strong>
              <small>Kelompok yang sedang diikuti</small>
            </div>
          </div>

          ${activeGroupRows}

        </section>

        <!-- RIWAYAT KELOMPOK -->
        <section class="ds-profile-card">

          <div class="ds-profile-card-head">
            <div class="ds-profile-card-icon">
              <i data-lucide="history"></i>
            </div>

            <div class="ds-profile-card-title">
              <strong>Riwayat Kelompok</strong>
              <small>Catatan perpindahan kelompok belajar</small>
            </div>
          </div>

          <div class="ds-profile-history">
            ${historyRows}
          </div>

        </section>

        <!-- CATATAN -->
        <section class="ds-profile-card">

          <div class="ds-profile-card-head">
            <div class="ds-profile-card-icon">
              <i data-lucide="notebook-pen"></i>
            </div>

            <div class="ds-profile-card-title">
              <strong>Catatan Santri</strong>
              <small>Informasi tambahan</small>
            </div>
          </div>

          <div class="ds-profile-notes">
            ${student.notes
              ? this.escape(student.notes)
              : "Belum ada catatan tambahan."}
          </div>

        </section>

        <!-- INFORMASI TAMBAHAN -->
        <div class="ds-profile-footer">
          <i data-lucide="book-open-check"></i>

          <span>
            Riwayat perkembangan materi dan penilaian akan tersedia
            setelah modul pembelajaran diaktifkan.
          </span>
        </div>

      </section>
    `;

    document.getElementById("ds-back")
      ?.addEventListener("click", () => this.render());

    document.getElementById("ds-edit")
      ?.addEventListener("click", () => this.showForm(id));

    this.refreshIcons();
  },

  /* =====================================
     FORM TAMBAH / EDIT
  ===================================== */

  showForm(id = null) {
    const student = id ? this.getStudent(id) : null;

    if (id && !student) {
      return alert("Data santri tidak ditemukan.");
    }

    this.editingId = id;
    this.returnView = id ? "detail" : "list";

    const container = document.getElementById("app-content");

    if (!container) return;

    this.ensureStyles();

    const groupSelects = this.streams.map(stream => {
      const current = student
        ? this.getGroupForStream(student.id, stream.id)
        : null;

      const currentGroupId = current?.group_id || "";

      const available = this.groups.filter(group =>
        Number(group.stream_id) === Number(stream.id) &&
        (group.is_active || group.id === currentGroupId)
      );

      return `
        <div class="ds-group-select">

          <label for="ds-group-${this.escape(stream.id)}">
            ${this.escape(stream.name)}
          </label>

          <select
            id="ds-group-${this.escape(stream.id)}"
            name="group_${this.escape(stream.id)}"
          >
            <option value="">Belum memilih kelompok</option>

            ${available.map(group => `
              <option
                value="${this.escape(group.id)}"
                ${group.id === currentGroupId ? "selected" : ""}
              >
                ${this.escape(group.group_name)}${group.is_active ? "" : " (Nonaktif)"}
              </option>
            `).join("")}

          </select>

        </div>
      `;
    }).join("");

    container.innerHTML = `
      <section class="ds-page">

        <button class="ds-back" id="ds-form-back">
          <i data-lucide="arrow-left"></i>
          ${student ? "Kembali ke Profil" : "Kembali ke Data Santri"}
        </button>

        <header class="ds-editor-heading">
          <div>
            <span class="ds-eyebrow">MANAJEMEN SANTRI</span>
            <h1>${student ? "Edit Profil" : "Tambah Santri"}</h1>
            <p>Lengkapi informasi santri dan kelompok belajarnya.</p>
          </div>
        </header>

        <form id="ds-form">

          <section class="ds-editor-card">

            <div class="ds-editor-section-title">
              <div class="ds-section-icon">
                <i data-lucide="user-round"></i>
              </div>

              <div>
                <h3>Informasi Pribadi</h3>
                <p>Identitas dasar santri</p>
              </div>
            </div>

            <div class="ds-form-grid">

              <div class="ds-field full">
                <label>Nama Lengkap *</label>

                <input
                  name="full_name"
                  required
                  maxlength="150"
                  placeholder="Nama lengkap santri"
                  value="${this.escape(student?.full_name || "")}"
                >
              </div>

              <div class="ds-field">
                <label>Tanggal Lahir</label>

                <input
                  name="birth_date"
                  type="date"
                  value="${this.escape(student?.birth_date || "")}"
                >
              </div>

              <div class="ds-field">
                <label>Jenis Kelamin</label>

                <select name="gender">
                  <option value="">Pilih jenis kelamin</option>

                  <option
                    value="laki_laki"
                    ${student?.gender === "laki_laki" ? "selected" : ""}
                  >
                    Laki-laki
                  </option>

                  <option
                    value="perempuan"
                    ${student?.gender === "perempuan" ? "selected" : ""}
                  >
                    Perempuan
                  </option>
                </select>
              </div>

            </div>

          </section>

          <section class="ds-editor-card">

            <div class="ds-editor-section-title">
              <div class="ds-section-icon">
                <i data-lucide="school"></i>
              </div>

              <div>
                <h3>Pendidikan</h3>
                <p>Informasi sekolah saat ini</p>
              </div>
            </div>

            <div class="ds-form-grid">

              <div class="ds-field">
                <label>Nama Sekolah</label>

                <input
                  name="school_name"
                  maxlength="150"
                  placeholder="Contoh: SD Negeri 1"
                  value="${this.escape(student?.school_name || "")}"
                >
              </div>

              <div class="ds-field">
                <label>Kelas Sekolah</label>

                <input
                  name="school_class"
                  maxlength="50"
                  placeholder="Contoh: Kelas 3"
                  value="${this.escape(student?.school_class || "")}"
                >
              </div>

            </div>

          </section>

          <section class="ds-editor-card">

            <div class="ds-editor-section-title">
              <div class="ds-section-icon">
                <i data-lucide="users-round"></i>
              </div>

              <div>
                <h3>Kelompok Belajar</h3>
                <p>Pilih maksimal satu kelompok untuk setiap program.</p>
              </div>
            </div>

            <div class="ds-group-selects">
              ${groupSelects || `
                <div class="ds-history-empty">
                  Belum ada program belajar.
                </div>
              `}
            </div>

            <small class="ds-hint">
              Program Belajar akan mengikuti kelompok yang dipilih.
              Jika santri pindah kelompok dalam program yang sama,
              riwayat kelompok diperbarui tanpa memutus program.
            </small>

          </section>

          <section class="ds-editor-card">

            <div class="ds-editor-section-title">
              <div class="ds-section-icon">
                <i data-lucide="clipboard-list"></i>
              </div>

              <div>
                <h3>Status Santri</h3>
                <p>Pengaturan keaktifan</p>
              </div>
            </div>

            <div class="ds-field">
              <label>Status</label>

              <select name="status">
                <option
                  value="aktif"
                  ${!student || student.status === "aktif" ? "selected" : ""}
                >
                  Aktif
                </option>

                <option
                  value="nonaktif"
                  ${student?.status === "nonaktif" ? "selected" : ""}
                >
                  Nonaktif
                </option>

                <option
                  value="lulus"
                  ${student?.status === "lulus" ? "selected" : ""}
                >
                  Lulus
                </option>
              </select>
            </div>

          </section>

          <section class="ds-editor-card">

            <div class="ds-editor-section-title">
              <div class="ds-section-icon">
                <i data-lucide="notebook-pen"></i>
              </div>

              <div>
                <h3>Catatan</h3>
                <p>Informasi tambahan (opsional)</p>
              </div>
            </div>

            <div class="ds-field">
              <textarea
                name="notes"
                placeholder="Tambahkan catatan..."
              >${this.escape(student?.notes || "")}</textarea>
            </div>

          </section>

          <div class="ds-editor-actions">

            <button
              type="button"
              class="ds-cancel"
              id="ds-cancel"
            >
              Batal
            </button>

            <button
              type="submit"
              class="ds-save"
              id="ds-save"
            >
              ${student ? "Simpan Perubahan" : "Simpan Santri"}
            </button>

          </div>

        </form>

      </section>
    `;

    const goBack = () => {
      if (this.returnView === "detail" && this.editingId) {
        this.showDetail(this.editingId);
      } else {
        this.render();
      }
    };

    document.getElementById("ds-form-back")
      ?.addEventListener("click", goBack);

    document.getElementById("ds-cancel")
      ?.addEventListener("click", goBack);

    document.getElementById("ds-form")
      ?.addEventListener("submit", event => {
        event.preventDefault();
        this.save(event.currentTarget);
      });

    this.refreshIcons();
  },

  /* =====================================
     SIMPAN PROFIL + RIWAYAT KELOMPOK
  ===================================== */

  async save(form) {
    if (this.saving) return;

    const formData = new FormData(form);

    const fullName = String(
      formData.get("full_name") || ""
    ).trim();

    if (!fullName) {
      return alert("Nama lengkap wajib diisi.");
    }

    const payload = {
      full_name: fullName,
      birth_date: formData.get("birth_date") || null,
      gender: formData.get("gender") || null,
      status: formData.get("status") || "aktif",
      school_name: String(
        formData.get("school_name") || ""
      ).trim() || null,
      school_class: String(
        formData.get("school_class") || ""
      ).trim() || null,
      notes: String(
        formData.get("notes") || ""
      ).trim() || null
    };

    const selectedByStream = new Map();

    for (const stream of this.streams) {
      const selected = String(
        formData.get(`group_${stream.id}`) || ""
      );

      if (selected) {
        const group = this.getGroup(selected);

        if (
          !group ||
          Number(group.stream_id) !== Number(stream.id)
        ) {
          return alert(
            `Kelompok yang dipilih untuk ${stream.name} tidak valid.`
          );
        }

        selectedByStream.set(Number(stream.id), selected);
      }
    }

    const editedId = this.editingId;
    const isEditing = Boolean(editedId);
    const button = document.getElementById("ds-save");

    this.saving = true;

    if (button) {
      button.disabled = true;
      button.textContent = "Menyimpan...";
    }

    try {
      if (!window.db) {
        throw new Error("Koneksi database tidak tersedia.");
      }

      let studentId = editedId;

      // 1. Simpan identitas santri.
      if (isEditing) {
        const result = await window.db
          .from("students")
          .update(payload)
          .eq("id", editedId);

        if (result.error) throw result.error;

      } else {
        const result = await window.db
          .from("students")
          .insert(payload)
          .select("id")
          .single();

        if (result.error) throw result.error;

        studentId = result.data.id;
      }

      // 2. Ambil data kelompok dan program aktif terbaru.
      const [groupResult, programResult] = await Promise.all([
        window.db
          .from("student_group_history")
          .select("id,student_id,group_id,stream_id,started_at,ended_at")
          .eq("student_id", studentId)
          .is("ended_at", null),

        window.db
          .from("student_curriculum_streams")
          .select("id,student_id,stream_id,assigned_at,ended_at")
          .eq("student_id", studentId)
          .is("ended_at", null)
      ]);

      if (groupResult.error) throw groupResult.error;
      if (programResult.error) throw programResult.error;

      const currentGroups = groupResult.data || [];
      const currentPrograms = programResult.data || [];

      const now = new Date().toISOString();

      // 3. Tutup keanggotaan lama sebelum memasukkan kelompok baru.
      for (const stream of this.streams) {
        const streamId = Number(stream.id);

        const oldRow = currentGroups.find(
          row => Number(row.stream_id) === streamId
        );

        const newGroupId =
          selectedByStream.get(streamId) || null;

        if (
          oldRow &&
          oldRow.group_id !== newGroupId
        ) {
          const result = await window.db
            .from("student_group_history")
            .update({ ended_at: now })
            .eq("id", oldRow.id);

          if (result.error) throw result.error;
        }

        if (
          newGroupId &&
          (!oldRow || oldRow.group_id !== newGroupId)
        ) {
          const result = await window.db
            .from("student_group_history")
            .insert({
              student_id: studentId,
              group_id: newGroupId,
              stream_id: streamId,
              started_at: now
            });

          if (result.error) throw result.error;
        }
      }

      // 4. Program aktif mengikuti kelompok pada stream tersebut.
      const activeProgramIds = new Set(
        currentPrograms.map(row => Number(row.stream_id))
      );

      const selectedStreamIds = new Set(
        [...selectedByStream.keys()]
      );

      for (const assignment of currentPrograms) {
        const streamId = Number(assignment.stream_id);

        if (!selectedStreamIds.has(streamId)) {
          const result = await window.db
            .from("student_curriculum_streams")
            .update({ ended_at: now })
            .eq("id", assignment.id);

          if (result.error) throw result.error;
        }
      }

      const newProgramRows = [...selectedStreamIds]
        .filter(streamId => !activeProgramIds.has(streamId))
        .map(streamId => ({
          student_id: studentId,
          stream_id: streamId
        }));

      if (newProgramRows.length) {
        const result = await window.db
          .from("student_curriculum_streams")
          .insert(newProgramRows);

        if (result.error) throw result.error;
      }

      // 5. Muat ulang data dan tampilkan profil.
      const loaded = await this.load();

      if (!loaded) {
        throw new Error(
          "Data tersimpan, tetapi gagal memuat ulang. Silakan buka kembali Data Santri."
        );
      }

      this.editingId = null;

      if (isEditing) {
        this.showDetail(studentId);
        alert("Profil santri berhasil diperbarui.");
      } else {
        this.render();
        alert("Santri baru berhasil ditambahkan.");
      }

    } catch (error) {
      console.error("Gagal menyimpan Data Santri:", error);

      alert(
        "Ada bagian data yang gagal disimpan:\n\n" +
        (error.message || "Kesalahan database.") +
        "\n\nPeriksa kembali data santri. Jika profil utama sudah tersimpan, muat ulang sebelum mencoba lagi."
      );

    } finally {
      this.saving = false;

      if (button) {
        button.disabled = false;
      }
    }
  }
};
