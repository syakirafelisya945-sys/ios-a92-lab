import { h, injectStyle, clearNode, clamp } from "../ui.js";

const CSS = `
.app-books { height:100%; display:flex; flex-direction:column; background:var(--bg); color:var(--fg); padding:calc(var(--status-h) + 10px) 16px 26px; }
.app-books .books-head h1 { margin:0; font-size:34px; font-weight:800; letter-spacing:-.8px; }
.app-books .books-head p { margin:3px 0 0; font-size:12px; color:var(--sub); }
.app-books .books-shelf { flex:1; overflow-y:auto; margin-top:18px; padding-bottom:10px; }
.app-books .books-grid { display:grid; grid-template-columns:1fr 1fr; gap:20px 16px; }
.app-books .book-item { border:none; background:none; color:inherit; font:inherit; padding:0; text-align:left; cursor:pointer; }
.app-books .book-cover { position:relative; aspect-ratio:2/3; border-radius:9px; padding:14px 12px; display:flex; flex-direction:column; justify-content:space-between; overflow:hidden; box-shadow:0 8px 18px rgba(0,0,0,.22); }
.app-books .book-cover::before { content:""; position:absolute; left:0; top:0; bottom:0; width:7px; background:rgba(0,0,0,.22); }
.app-books .book-cover::after { content:""; position:absolute; right:-26px; bottom:-26px; width:90px; height:90px; border-radius:50%; border:14px solid rgba(255,255,255,.12); }
.app-books .book-cover-title { position:relative; z-index:1; font-size:15px; font-weight:800; line-height:1.2; letter-spacing:-.2px; color:#fff; text-shadow:0 1px 4px rgba(0,0,0,.25); }
.app-books .book-cover-author { position:relative; z-index:1; font-size:9px; font-weight:600; letter-spacing:.5px; text-transform:uppercase; color:rgba(255,255,255,.75); }
.app-books .book-item:active .book-cover { transform:scale(.975); }
.app-books .book-cover { transition:transform .15s ease; }
.app-books .book-meta { margin-top:7px; }
.app-books .book-meta b { display:block; font-size:12px; font-weight:700; line-height:1.3; }
.app-books .book-meta span { display:block; font-size:10px; color:var(--sub); margin-top:1px; }
.app-books .book-progress { height:3px; border-radius:2px; background:var(--card-2); margin-top:5px; overflow:hidden; }
.app-books .book-progress div { height:100%; background:var(--accent); border-radius:2px; }
.app-books .books-reader { flex:1; display:flex; flex-direction:column; min-height:0; }
.app-books .reader-nav { display:flex; align-items:center; justify-content:space-between; gap:10px; padding-bottom:10px; }
.app-books .reader-back { border:none; background:none; color:var(--accent); font:inherit; font-size:16px; cursor:pointer; padding:4px 0; }
.app-books .reader-title { flex:1; min-width:0; text-align:center; font-size:13px; font-weight:700; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.app-books .reader-fonts { display:flex; gap:6px; }
.app-books .font-btn { width:34px; height:30px; border-radius:8px; border:none; background:var(--card); color:var(--fg); font:inherit; font-size:13px; font-weight:700; cursor:pointer; }
.app-books .font-btn:active { background:var(--card-2); }
.app-books .reader-scroll { flex:1; overflow-y:auto; padding:4px 2px 12px; }
.app-books .reader-page { background:var(--card); border-radius:14px; padding:20px 18px; box-shadow:0 1px 2px rgba(0,0,0,.05); animation:books-fade .18s ease; }
.app-books .reader-page p { margin:0 0 1em; line-height:1.68; }
.app-books .reader-page p:last-child { margin-bottom:0; }
.app-books .reader-page p:first-child::first-letter { font-weight:700; }
.app-books .reader-foot { display:flex; align-items:center; justify-content:space-between; gap:10px; padding-top:10px; }
.app-books .page-btn { border:none; border-radius:11px; background:var(--card); color:var(--accent); font:inherit; font-size:14px; font-weight:600; padding:11px 16px; cursor:pointer; }
.app-books .page-btn:disabled { opacity:.35; }
.app-books .page-ind { font-size:12px; color:var(--sub); font-variant-numeric:tabular-nums; }
@keyframes books-fade { from { opacity:0; transform:translateY(4px); } to { opacity:1; transform:none; } }
`;

const BOOKS = [
  {
    id: "hujan",
    title: "Hujan di Stasiun Tugu",
    author: "Maya Larasati",
    grad: "linear-gradient(150deg,#1e3a8a,#6d28d9)",
    pages: [
      [
        "Hujan turun sejak sore, membasuh peron Stasiun Tugu sampai mengilap. Aku duduk di bangku kayu dekat pilar tua, memeluk ransel yang sudah menemani perjalanan tiga kota. Kereta ke Surabaya tertunda empat puluh menit, dan pengumuman itu terdengar seperti alasan sempurna untuk tidak pergi.",
        "Di seberang, seorang lelaki membuka payung hitam dan meletakkannya di lantai, seolah menunggu seseorang yang belum tentu datang. Aroma kopi dari warung kecil bercampur bau tanah basah. Aku menarik napas, mencoba mengingat kapan terakhir kali merasa setenang ini.",
      ],
      [
        "Namanya Bimo. Ia duduk dua bangku dariku, lalu bertanya apakah aku keberatan berbagi colokan listrik. Dari obrolan singkat tentang baterai ponsel, kami sampai pada cerita masa kuliah yang ternyata sama-sama kami tinggalkan di kota ini.",
        "Ia bercerita tentang ayahnya yang dulu bekerja di stasiun, tentang jam dinding yang selalu cepat lima menit, dan tentang kebiasaan pulang kampung setiap Lebaran. Aku hanya mendengar, sesekali tertawa, merasa hujan di luar semakin akrab.",
        'Kereta datang pukul tujuh lewat dua puluh. Bimo mengangkat payungnya, lalu berkata, "Kalau kamu masih di kota ini minggu depan, warung kopi di sebelah utara masih buka." Aku mengangguk, tanpa janji, tapi juga tanpa menolak.',
      ],
      [
        "Di dalam kereta, aku menempelkan dahi ke jendela dan melihat lampu stasiun mengecil. Hujan masih turun, membuat dunia di luar tampak seperti lukisan yang belum selesai. Aku membuka buku catatan dan menulis satu kalimat: kadang kita tidak perlu tujuan untuk merasa sedang menuju sesuatu.",
        "Seminggu kemudian, aku kembali ke warung kopi itu. Bimo sudah duduk di sana, dengan dua cangkir dan payung hitam yang sama. Kami tidak membicarakan kereta, atau hujan, atau pertemuan yang kebetulan. Kami hanya bicara tentang hal-hal kecil, dan itu sudah cukup.",
      ],
    ],
  },
  {
    id: "peta",
    title: "Peta yang Hilang",
    author: "Rangga Wibisono",
    grad: "linear-gradient(150deg,#065f46,#0d9488)",
    pages: [
      [
        "Alit menemukan peta itu di antara tumpukan buku bekas milik almarhum kakeknya. Kertasnya menguning, lipatannya rapuh, tetapi garis-garis tinta cokelat masih jelas: sungai berkelok, deretan sawah, dan sebuah desa bernama Sumberanyar yang tidak ada di peta mana pun.",
        "Sebagai juru ukur tanah, Alit tahu bahwa peta tidak pernah benar-benar bohong. Peta hanya menyimpan versi dunia yang dipilih oleh pembuatnya. Malam itu ia memindai gambar tersebut, membandingkannya dengan citra satelit, dan menemukan bahwa di lokasi desa itu kini berdiri sebuah waduk.",
        "Ia memutuskan berangkat pada akhir pekan. Di dalam tasnya: peta tua, kompas, dan buku catatan kecil. Ia tidak memberi tahu siapa pun, karena belum ada yang bisa ia jelaskan.",
      ],
      [
        "Jalan menuju waduk beraspal halus, diapit pohon mahoni yang rindang. Sesampainya di sana, Alit bertemu seorang nelayan bernama Pak Umar yang sedang memperbaiki jaring. Ketika ditunjukkan peta itu, Pak Umar diam lama, lalu menunjuk ke tengah waduk.",
        '"Dulu di sana ada sekolah," katanya. "Sekarang jadi tempat ikan." Ia bercerita tentang desa yang dipindahkan tahun sembilan puluhan, tentang rumah-rumah yang dibongkar dan kuburan yang dipindah. Peta itu bukan salah; ia hanya tertinggal zaman.',
        "Alit mencatat semuanya. Nama-nama orang, tanggal, dan cerita yang tidak pernah masuk ke dokumen resmi. Sore itu ia tidak menemukan harta karun, tetapi menemukan sesuatu yang lebih sulit dijelaskan: sebuah tempat yang masih hidup di ingatan orang.",
      ],
      [
        'Sebelum pulang, Alit memotret peta itu dan mengunggahnya ke arsip digital komunitas. Ia menambahkan catatan: "Sumberanyar, desa yang ditenggelamkan, masih punya nama." Beberapa minggu kemudian, ia menerima surel dari seorang perempuan yang mengaku lahir di desa tersebut.',
        "Perempuan itu meminta salinan peta. Ia ingin menunjukkan kepada cucunya di mana rumah neneknya dulu berdiri. Alit mengirimkan berkas beresolusi tinggi, lalu menyimpan peta aslinya dalam bingkai kayu. Di dinding ruang kerjanya, desa kecil itu kembali punya tempat.",
      ],
    ],
  },
  {
    id: "warung",
    title: "Warung Kopi Pukul Lima",
    author: "Sari Anindita",
    grad: "linear-gradient(150deg,#7c2d12,#f59e0b)",
    pages: [
      [
        "Setiap pagi pukul lima, Bu Lastri menyalakan kompor warungnya. Ia membuka pintu lipat, menyusun kursi plastik, dan menunggu bunyi pertama dari teko aluminium. Warung itu kecil, hanya muat enam orang, tetapi baunya selalu bisa menarik orang dari ujung gang.",
        "Suaminya meninggal lima tahun lalu, meninggalkan utang dan resep kopi tubruk yang tidak pernah ditulis. Bu Lastri melanjutkan keduanya dengan sabar. Ia tidak pernah menaikkan harga, kecuali untuk gula, dan itu pun ia umumkan dengan malu-malu.",
        "Pelanggan pertamanya selalu Pak Har, pensiunan guru yang datang membawa koran bekas. Mereka jarang berbicara panjang. Pak Har membaca, Bu Lastri menyeduh, dan pagi berjalan seperti janji yang ditepati.",
      ],
      [
        "Suatu pagi, seorang kurir muda berhenti di depan warung dan bertanya apakah ia boleh menumpang mengisi daya ponsel. Bu Lastri mempersilakannya, lalu memberi segelas teh hangat tanpa diminta. Anak itu kaget, mengucapkan terima kasih tiga kali, dan pergi dengan senyum yang agak canggung.",
        "Sejak itu, ia sering mampir. Kadang hanya lima menit, kadang sampai warung tutup. Ia bercerita tentang paket yang harus diantar sebelum hujan, tentang ibu di kampung, dan tentang cita-cita membuka bengkel kecil. Bu Lastri mendengarkan seperti ia mendengarkan radio.",
        'Pak Har berkomentar suatu hari, "Warung ini kok jadi tempat curhat." Bu Lastri hanya tertawa. "Kopinya enak," jawabnya. "Orang butuh alasan untuk duduk."',
      ],
      [
        "Ketika gang itu akhirnya masuk daftar perbaikan jalan, Bu Lastri sempat takut warungnya harus pindah. Para pelanggan datang bergantian, membawa usulan, bahkan ada yang menawarkan membantu biaya. Ia menolak dengan halus, tetapi menyimpan semua kebaikan itu di hatinya.",
        "Pada hari terakhir sebelum renovasi, warung ditutup lebih awal. Bu Lastri menyeduh kopi untuk semua orang yang pernah duduk di kursi plastiknya. Tidak ada pidato. Hanya bunyi sendok, tawa kecil, dan hujan yang mulai turun di luar.",
        "Warung itu dibuka lagi sebulan kemudian, dengan cat baru dan pintu yang lebih lebar. Pukul lima, kompor tetap dinyalakan. Pak Har datang lebih awal, membawa koran baru. Bu Lastri menyeduh dua cangkir, lalu duduk. Pagi kembali berjalan seperti biasa.",
      ],
    ],
  },
  {
    id: "lampu",
    title: "Lampu Merah di Jalan Kenari",
    author: "Bima Prasetya",
    grad: "linear-gradient(150deg,#831843,#db2777)",
    pages: [
      [
        "Setiap pagi pukul tujuh, Nina berhenti di lampu merah Jalan Kenari. Ia selalu datang tepat saat lampu berubah kuning, lalu menunggu sembilan puluh detik sambil mendengarkan radio. Di seberang, seorang lelaki dengan jaket abu-abu selalu datang lebih awal, memegang kotak bekal dan secangkir kopi.",
        "Mereka tidak pernah berbicara. Hanya dua orang asing yang bertemu di ruang tunggu yang sama, dipisahkan dua lajur kendaraan. Nina sempat memberi nama untuk lelaki itu: Pak Kopi. Ia tidak tahu pekerjaannya, rumahnya, atau apakah lelaki itu pernah memperhatikannya.",
        'Suatu pagi hujan turun deras. Lampu merah menyala lebih lama dari biasanya, dan Pak Kopi membuka payung, lalu berjalan menyeberang. Ia berdiri di samping Nina, menawarkan separuh payung tanpa banyak bertanya. "Saya lihat Anda tidak bawa payung," katanya.',
      ],
      [
        "Namanya Adi. Ia bekerja di percetakan dua blok dari kantor Nina. Sejak pagi itu, mereka mulai menyapa, lalu berjalan bersama ke arah yang sama. Percakapan mereka pendek: tentang lalu lintas, cuaca, dan kopi yang terlalu manis. Tidak ada yang istimewa, tetapi Nina menunggu pagi berikutnya.",
        "Suatu hari Adi tidak muncul. Nina menunggu sampai lampu berubah hijau tiga kali, lalu pergi dengan perasaan aneh. Keesokan harinya ia melihat percetakan itu tutup, dengan tulisan kecil di pintu: pindah. Ia tidak punya nomor telepon, alamat, atau nama lengkap untuk ditanyakan.",
        'Seminggu kemudian, sebuah kotak bekal muncul di meja resepsionis kantornya. Di dalamnya ada roti, sekotak susu, dan catatan singkat: "Untuk yang selalu datang saat lampu kuning." Tidak ada nama pengirim, hanya alamat percetakan baru di ujung jalan.',
      ],
      [
        "Nina mendatangi alamat itu pada jam makan siang. Percetakan barunya lebih kecil, dengan jendela yang menghadap taman. Adi sedang menata kertas, dan ketika melihat Nina, ia tersenyum seperti orang yang sudah lama menunggu.",
        '"Saya pikir Anda tidak akan datang," katanya. Nina meletakkan kotak bekal di meja. "Saya cuma mau bilang," jawabnya, "lampu merah itu sekarang jadi bagian favorit saya." Mereka tertawa, lalu duduk di bangku taman, berbagi roti yang sudah dingin.',
        "Sejak itu, mereka tidak lagi bertemu hanya saat lampu merah. Namun setiap pagi, Nina tetap berangkat lebih awal, dan Adi tetap membawa dua cangkir kopi. Lampu kuning masih menyala sembilan puluh detik, dan itu sudah lebih dari cukup.",
      ],
    ],
  },
];

export default {
  id: "books",
  name: "Books",
  category: "Entertainment",
  icon: "books",
  appearance: "light",
  statusStyle: "dark",
  mount(ctx) {
    injectStyle("app-books", CSS);

    let currentBook = null;
    let page = 0;
    let fontSize = clamp(
      Math.round(Number(ctx.storage.get("fontSize", 17))) || 17,
      13,
      24,
    );
    let progress = ctx.storage.get("progress", {});
    if (!progress || typeof progress !== "object" || Array.isArray(progress))
      progress = {};

    const root = h("div", { class: "app app-books" });

    const saveProgress = () => ctx.storage.set("progress", progress);

    function openBook(book) {
      currentBook = book;
      const saved = Number(progress[book.id]);
      page = Number.isFinite(saved)
        ? clamp(Math.round(saved), 0, book.pages.length - 1)
        : 0;
      render();
    }

    function goBack() {
      if (currentBook) {
        progress[currentBook.id] = page;
        saveProgress();
      }
      currentBook = null;
      render();
    }

    function shelfView() {
      const grid = BOOKS.map((book) => {
        const total = book.pages.length;
        const read = Object.prototype.hasOwnProperty.call(progress, book.id);
        const saved = clamp(
          Math.round(Number(progress[book.id]) || 0),
          0,
          total - 1,
        );
        const pct = read ? ((saved + 1) / total) * 100 : 0;
        return h(
          "button",
          {
            class: "book-item",
            type: "button",
            "data-testid": `book-${book.id}`,
            onclick: () => openBook(book),
          },
          h(
            "div",
            { class: "book-cover", style: { background: book.grad } },
            h("span", { class: "book-cover-title" }, book.title),
            h("span", { class: "book-cover-author" }, "Akira Press"),
          ),
          h(
            "div",
            { class: "book-meta" },
            h("b", {}, book.title),
            h("span", {}, read ? `Page ${saved + 1} of ${total}` : book.author),
            h(
              "div",
              { class: "book-progress" },
              h("div", { style: { width: `${pct}%` } }),
            ),
          ),
        );
      });

      return h(
        "div",
        { class: "books-shelf" },
        h("div", { class: "books-grid" }, grid),
      );
    }

    function readerView() {
      const book = currentBook;
      const total = book.pages.length;
      const pageEl = h(
        "div",
        { class: "reader-page", style: { fontSize: `${fontSize}px` } },
        book.pages[page].map((para) => h("p", {}, para)),
      );

      const downBtn = h(
        "button",
        {
          class: "font-btn",
          type: "button",
          "aria-label": "Decrease font size",
          "data-testid": "books-font-down",
        },
        "A−",
      );
      const upBtn = h(
        "button",
        {
          class: "font-btn",
          type: "button",
          "aria-label": "Increase font size",
          "data-testid": "books-font-up",
        },
        "A+",
      );
      const prevBtn = h(
        "button",
        { class: "page-btn", type: "button", "data-testid": "books-prev" },
        "‹ Prev",
      );
      const nextBtn = h(
        "button",
        { class: "page-btn", type: "button", "data-testid": "books-next" },
        "Next ›",
      );
      const ind = h(
        "span",
        { class: "page-ind", "data-testid": "books-page" },
        `Page ${page + 1} of ${total}`,
      );

      function applyFont(delta) {
        fontSize = clamp(fontSize + delta, 13, 24);
        ctx.storage.set("fontSize", fontSize);
        pageEl.style.fontSize = `${fontSize}px`;
        downBtn.disabled = fontSize <= 13;
        upBtn.disabled = fontSize >= 24;
      }

      downBtn.addEventListener("click", () => applyFont(-1));
      upBtn.addEventListener("click", () => applyFont(1));
      downBtn.disabled = fontSize <= 13;
      upBtn.disabled = fontSize >= 24;

      prevBtn.disabled = page <= 0;
      nextBtn.disabled = page >= total - 1;
      prevBtn.addEventListener("click", () => {
        if (page <= 0) return;
        page -= 1;
        progress[book.id] = page;
        saveProgress();
        render();
      });
      nextBtn.addEventListener("click", () => {
        if (page >= total - 1) return;
        page += 1;
        progress[book.id] = page;
        saveProgress();
        render();
      });

      return h(
        "div",
        { class: "books-reader" },
        h(
          "div",
          { class: "reader-nav" },
          h(
            "button",
            {
              class: "reader-back",
              type: "button",
              "data-testid": "books-back",
              onclick: goBack,
            },
            "‹ Library",
          ),
          h("span", { class: "reader-title" }, book.title),
          h("div", { class: "reader-fonts" }, downBtn, upBtn),
        ),
        h("div", { class: "reader-scroll" }, pageEl),
        h("div", { class: "reader-foot" }, prevBtn, ind, nextBtn),
      );
    }

    function render() {
      clearNode(root);
      if (currentBook) {
        root.appendChild(readerView());
        return;
      }
      root.appendChild(
        h(
          "div",
          { class: "books-head" },
          h("h1", {}, "Books"),
          h("p", {}, `${BOOKS.length} buku · perpustakaan offline`),
        ),
      );
      root.appendChild(shelfView());
    }

    render();
    return root;
  },
};
