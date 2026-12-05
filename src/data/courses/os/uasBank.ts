import type { UasQuestion } from '../../../types/course';

export const osUasBank: UasQuestion[] = [
  // ================= ESSAY RUBRIC (UAS 2025/2026 & 2024/2025) =================
  {
    id: 'os-uas-e1',
    chapterId: 'memory-management',
    sectionId: 'mm-contiguous-fit',
    chapterLabel: 'Bab 01 · Memory Management',
    isPastUas: true,
    pastUasLabel: 'UAS 2025/2026 No. 1',
    type: 'essay-rubric',
    difficulty: 'UAS Asli',
    prompt:
      'Sebuah sistem operasi menggunakan dynamic storage allocation dengan hole (MB):\n  100, 40, 170, 205, 300, 185\nSistem akan menjalankan 6 proses berurutan (MB):\n  200, 15, 185, 75, 175, 80\n\na) Petakan keenam proses memakai First-Fit, Best-Fit, dan Worst-Fit.\nb) Apakah ada proses yang gagal dialokasikan? Jelaskan alasannya.\nc) Berikan komentar singkat kelebihan/kekurangan tiap algoritma berdasar hasil tersebut.',
    hint: 'Simulasikan pemotongan ukuran hole secara dinamis setelah tiap proses masuk (misal hole H4=205 dikurangi 200 menjadi sisa 5 MB), lalu cek ukuran hole terbesar yang tersisa saat P5 (175 MB) tiba di Worst-Fit.',
    explanation:
      'Pada model dynamic partitioning, Worst-Fit menghabiskan seluruh hole raksasa (300, 205, 185) untuk proses awal, sehingga ketika P5 (175 MB) datang, hole terbesar tersisa hanya H3 (170 MB) dan proses gagal walau total memori bebas masih 525 MB (external fragmentation).',
    referenceSolution: `Hole awal: H1=100, H2=40, H3=170, H4=205, H5=300, H6=185
Proses   : P1=200, P2=15, P3=185, P4=75, P5=175, P6=80

(a) i. FIRST-FIT (hole pertama yang cukup):
  P1(200) -> H4(205) [sisa 5]
  P2(15)  -> H1(100) [sisa 85]
  P3(185) -> H5(300) [sisa 115]
  P4(75)  -> H1(85)  [sisa 10]
  P5(175) -> H6(185) [sisa 10]
  P6(80)  -> H3(170) [sisa 90]
  => Semua 6 proses masuk! Sisa hole: [10, 40, 90, 5, 115, 10]

(a) ii. BEST-FIT (hole terkecil yang cukup):
  P1(200) -> H4(205) [sisa 5]
  P2(15)  -> H2(40)  [sisa 25]
  P3(185) -> H6(185) [sisa 0]
  P4(75)  -> H1(100) [sisa 25]
  P5(175) -> H5(300) [sisa 125]
  P6(80)  -> H5(125) [sisa 45]
  => Semua 6 proses masuk! Sisa hole: [25, 25, 170, 5, 45, 0]

(a) iii. WORST-FIT (hole terbesar saat itu):
  P1(200) -> H5(300) [sisa 100]
  P2(15)  -> H4(205) [sisa 190]
  P3(185) -> H4(190) [sisa 5]
  P4(75)  -> H6(185) [sisa 110]
  P5(175) -> GAGAL! (hole bebas terbesar saat ini H3 = 170 MB < 175 MB)
  P6(80)  -> H3(170) [sisa 90]

(b) Ya: P5 (175 MB) gagal pada Worst-Fit karena hole besar terpecah duluan
    (external fragmentation: total sisa 525 MB cukup, tapi maks kontigu 170 MB).
(c) First-Fit cepat dan seimbang; Best-Fit sangat hemat ruang hole besar (H3=170 utuh)
    tapi menyisakan celah kecil; Worst-Fit berkinerja terburuk karena mengikis hole besar.`,
    rubric: [
      { id: 'r1', label: 'Pemetaan First-Fit & Best-Fit tepat seluruh 6 proses', points: 35 },
      { id: 'r2', label: 'Pemetaan Worst-Fit tepat dan mengidentifikasi P5 (175 MB) gagal', points: 35 },
      { id: 'r3', label: 'Menjelaskan external fragmentation & tradeoff ketiga algoritma', points: 30 }
    ]
  },
  {
    id: 'os-uas-e2',
    chapterId: 'mass-storage',
    sectionId: 'ms-disk-scheduling',
    chapterLabel: 'Bab 03 · Mass Storage',
    isPastUas: true,
    pastUasLabel: 'UAS 2025/2026 No. 2',
    type: 'essay-rubric',
    difficulty: 'UAS Asli',
    prompt:
      'Sebuah hard disk memiliki rentang silinder 0–99 dengan posisi head awal pada silinder 40. Antrian permintaan akses disk adalah:\n  10, 15, 20, 55, 75, 90\n\na) Tentukan urutan pelayanan menggunakan SSTF.\nb) Tentukan urutan pelayanan menggunakan SCAN.\nc) Tentukan urutan pelayanan menggunakan C-SCAN.\nd) Sebutkan kelebihan & kekurangan tiap algoritma.\ne) Secara real-time, mana yang lebih baik antara SCAN dan SSTF?',
    hint: 'Karena soal tidak menyebutkan arah awal, nyatakan asumsi arah secara eksplisit (misal bergerak naik menuju silinder 99), lalu hitung lintasan SCAN dan C-SCAN dengan konsisten.',
    explanation:
      'Menyatakan asumsi arah gerak di awal adalah kunci pada soal Disk Scheduling. Untuk real-time, SCAN lebih unggul dibanding SSTF karena tidak menyebabkan starvation sehingga batas waktu tunggu (worst-case latency) lebih terprediksi.',
    referenceSolution: `Asumsi: Arah gerakan awal head MENUJU SILINDER TINGGI (naik ke 99).
Posisi awal = 40 | Rentang = 0..99 | Queue = {10, 15, 20, 55, 75, 90}

(a) SSTF (pilih jarak terdekat dari posisi head saat ini):
    40 -> 55 -> 75 -> 90 -> 20 -> 15 -> 10
    Total seek = 15 + 20 + 15 + 70 + 5 + 5 = 130 silinder.

(b) SCAN (Elevator, menyapu sampai ujung 99 lalu berbalik ke bawah):
    40 -> 55 -> 75 -> 90 -> 99 -> 20 -> 15 -> 10
    Total seek = (99 - 40) + (99 - 10) = 59 + 89 = 148 silinder.
    (Jika asumsi arah turun ke 0: 40->20->15->10->0->55->75->90 = 130 silinder)

(c) C-SCAN (Circular, sampai ujung 99 -> langsung balik ke 0 -> naik lagi):
    40 -> 55 -> 75 -> 90 -> 99 -> 0 -> 10 -> 15 -> 20
    Total seek = 59 + 99 + 20 = 178 silinder (atau 79 tanpa menghitung lompatan balik 99->0).

(d) Tradeoff:
    - SSTF: rata-rata seek kecil, tapi berisiko starvation di request ujung.
    - SCAN: bebas starvation, tapi area ujung menunggu paling lama saat request padat di tengah.
    - C-SCAN: waktu tunggu paling seragam di semua silinder, namun ada biaya kembali ke ujung awal.

(e) Real-time: SCAN lebih baik daripada SSTF karena menjamin seluruh request dilayani
    dalam 1 sapuan bolak-balik (bounded latency, bebas starvation).`,
    rubric: [
      { id: 'r1', label: 'Urutan SSTF tepat (40 -> 55 -> 75 -> 90 -> 20 -> 15 -> 10)', points: 25 },
      { id: 'r2', label: 'Urutan SCAN & C-SCAN konsisten menyentuh batas silinder (99 / 0)', points: 35 },
      { id: 'r3', label: 'Tradeoff tiap algoritma dijelaskan lengkap', points: 20 },
      { id: 'r4', label: 'Memilih SCAN untuk real-time disertai alasan bounded wait / anti-starvation', points: 20 }
    ]
  },
  {
    id: 'os-uas-e3',
    chapterId: 'file-system-interface',
    sectionId: 'fsi-protection-unix',
    chapterLabel: 'Bab 05 · FS Interface',
    isPastUas: true,
    pastUasLabel: 'UAS 2025/2026 No. 3',
    type: 'essay-rubric',
    difficulty: 'UAS Asli',
    prompt:
      'Diketahui grup: Ga={u1, u3}, Gb={u2, u4}, Gc={u1, u2, u3}.\nKonfigurasi file:\n  fileA | Owner: u1 | Group: Ga | Permission: rw- r-- ---\n  fileB | Owner: u2 | Group: Gc | Permission: -wx r-x r--\n  fileC | Owner: u3 | Group: Gb | Permission: rwx r-x ---\n\na) File apa saja yang dapat ditulis u1, dan siapa saja pengguna yang bisa membaca fileB?\nb) Jika group fileB diubah dari Gc menjadi Gb, siapa yang mengalami perubahan hak akses?\nc) Bagaimana menghilangkan seluruh izin execute pada fileC dengan mekanisme UNIX permission?',
    hint: 'Terapkan aturan First-Match UNIX: cek Owner dulu! Jika cocok Owner, berhenti di bit Owner meskipun user juga tercantum di Group atau bit Others memberi izin baca.',
    explanation:
      'Poin paling menentukan di soal ini adalah status u2 sebagai Owner fileB: bit Owner u2 hanya `-wx` (tidak ada `r`), sehingga evaluasi langsung berhenti dan menolak akses baca bagi u2 meskipun u2 tergabung di Gc (`r-x`) dan Others bernilai `r--`.',
    referenceSolution: `Evaluasi UNIX selalu FIRST-MATCH berurutan: Owner (u) -> Group (g) -> Others (o).

(a) • File yang bisa DITULIS u1:
      - fileA: u1 == Owner -> 'rw-' (ada 'w') => BISA!
      - fileB: u1 ∈ Gc    -> 'r-x' (tak ada 'w') => Tidak
      - fileC: u1 bukan u3 & u1 ∉ Gb -> '---'    => Tidak
      Jadi hanya: fileA.
    • Pengguna yang bisa MEMBACA fileB (-wx r-x r--):
      - u1: bukan u2, u1 ∈ Gc -> Group 'r-x' => BISA
      - u2: u2 == Owner! Berhenti di bit Owner '-wx' => TIDAK BISA baca!
      - u3: bukan u2, u3 ∈ Gc -> Group 'r-x' => BISA
      - u4: bukan u2, u4 ∉ Gc -> Others 'r--' => BISA
      Jadi pembaca fileB: u1, u3, u4.

(b) Ubah group fileB: Gc -> Gb (Gb = {u2, u4}):
    - u1: dulu masuk Group Gc ('r-x'), kini jatuh ke Others ('r--') => KEHILANGAN izin execute (x).
    - u3: dulu masuk Group Gc ('r-x'), kini jatuh ke Others ('r--') => KEHILANGAN izin execute (x).
    - u4: dulu Others ('r--'), kini masuk Group Gb ('r-x') => BERTAMBAH izin execute (x).
    - u2: tetap cocok langkah pertama sebagai Owner ('-wx') => tidak berubah.

(c) Hilangkan seluruh izin execute pada fileC (rwx r-x --- -> rw- r-- ---):
    Jalankan oleh pemilik (u3) atau root:
      chmod a-x fileC   (atau chmod ugo-x fileC)
    Atau mode oktal absolut dari 750 menjadi:
      chmod 640 fileC`,
    rubric: [
      { id: 'r1', label: 'Menjawab u1 hanya menulis fileA; pembaca fileB = u1, u3, u4 (u2 gagal)', points: 40 },
      { id: 'r2', label: 'Mengidentifikasi perubahan izin x pada u1, u3 (hilang) dan u4 (bertambah)', points: 35 },
      { id: 'r3', label: 'Perintah UNIX tepat (chmod a-x fileC atau chmod 640 fileC)', points: 25 }
    ]
  },
  {
    id: 'os-uas-e4',
    chapterId: 'protection',
    sectionId: 'prot-revocation',
    chapterLabel: 'Bab 07 · Protection',
    isPastUas: true,
    pastUasLabel: 'UAS 2025/2026 No. 4',
    type: 'essay-rubric',
    difficulty: 'UAS Asli',
    prompt:
      'a) Jelaskan perbedaan antara Access Control List (ACL) dan Capability List (CL).\nb) Proses P1 punya akses read(F1) dan write(F2), lalu membuat anak P2 yang mewarisi hak tersebut. Sebutkan 2 metode revocation untuk menghapus hak P2 atas F1.\nc) Sebutkan 2 mekanisme agar proses jahat tidak bisa mengubah Capability List miliknya sendiri.\nd) Sebutkan syarat-syarat utama agar suatu sistem operasi dapat dikatakan secure.',
    hint: 'ACL = irisan kolom per objek; CL = irisan baris per domain. Untuk mencegah tampering CL, pikirkan kernel space vs tagged memory/kriptografi.',
    explanation:
      'Keempat sub-soal ini memetakan langsung inti Bab 07 Protection dan Bab 08 Security tentang pemisahan mechanism & policy, selective revocation pada tiket akses, proteksi kernel/hardware terhadap capability, dan pilar CIA+Authenticity.',
    referenceSolution: `(a) ACL vs Capability List:
    • ACL (irisan kolom Access Matrix): disimpan pada setiap OBJEK; mencatat daftar
      domain/user dan hak aksesnya. Cek mudah, pencabutan (revocation) cepat.
    • Capability List (irisan baris Access Matrix): disimpan oleh setiap DOMAIN/PROSES
      berisi daftar pasangan <Objek, Hak> layaknya tiket akses. Eksekusi cepat tanpa
      scan daftar objek, tetapi revocation selektif lebih kompleks.

(b) 2 Metode Revocation terhadap P2 pada F1 (tanpa mencabut hak P1):
    1) Indirection: Capability menunjuk ke entri di global table perantara; hapus
       pointer entri milik P2 pada global table sehingga akses P2 ke F1 putus.
    2) Keys (Lock-Key) / Back-pointers: Pasang key unik di capability P2 atau lacak
       back-pointer pada F1 untuk menarik capability P2 saja (atau ubah lock F1 &
       terbitkan ulang key hanya ke P1).

(c) 2 Mekanisme mencegah proses mengubah Capability List miliknya:
    1) Simpan Capability List di ruang memori terlindungi Kernel Space (proses hanya
       memegang handle/index seperti file descriptor dan memodifikasi via system call).
    2) Gunakan Tagged Architecture pada perangkat keras (tiap word ber-tag membedakan
       capability yang tak dapat ditulis instruksi user biasa) atau tanda tangan kriptografis.

(d) Syarat utama OS dikatakan secure (Bab Protection & Security):
    • Menjamin Authentication (identitas user/proses terverifikasi valid).
    • Menegakkan Authorization & Principle of Least Privilege.
    • Menjamin Confidentiality (kerahasiaan), Integrity (keutuhan data), & Availability (ketersediaan).
    • Menyediakan mekanisme pertahanan aktif berlapis (defense in depth), enkripsi, audit,
      serta memisahkan mechanism dari policy secara konsisten.`,
    rubric: [
      { id: 'r1', label: 'Menjelaskan beda ACL (kolom/objek) vs Capability List (baris/domain)', points: 25 },
      { id: 'r2', label: 'Menyebut 2 metode revocation tepat (Indirection / Keys / Back-pointers / Reacquisition)', points: 25 },
      { id: 'r3', label: 'Menyebut 2 cara proteksi Capability List (Kernel space / Tagged hardware / Crypto)', points: 25 },
      { id: 'r4', label: 'Syarat OS secure mencakup Authentication, Authorization/Least Privilege & CIA', points: 25 }
    ]
  },
  {
    id: 'os-uas-e5',
    chapterId: 'file-system-implementation',
    sectionId: 'fs-impl-allocation',
    chapterLabel: 'Bab 06 · FS Implementation',
    isPastUas: true,
    pastUasLabel: 'UAS 2024/2025 No. 1',
    type: 'essay-rubric',
    difficulty: 'UAS Asli',
    prompt:
      'Jelaskan tiga metode alokasi blok pada sistem file (Contiguous, Linked, dan Indexed Allocation). Sebutkan kelebihan dan kekurangan dari masing-masing metode!',
    hint: 'Uraikan struktur metadata direktori/index-nya, dukungan terhadap random access vs sequential access, masalah external fragmentation, dan kemudahan file bertumbuh.',
    explanation:
      'Ini adalah soal uraian inti UAS 2024/2025. Penilaian menekankan pemahaman tradeoff antara contiguous (cepat tapi fragmentasi), linked (dinamis tapi random access lambat kecuali FAT), dan indexed (butuh index block ekstra).',
    referenceSolution: `1. Contiguous Allocation:
   • Konsep: Tiap file menempati blok disk yang berurutan (direktori cukup simpan start & length).
   • Kelebihan: Sequential & random access sangat cepat (1× disk read), metadata ringkas.
   • Kekurangan: Rentan external fragmentation dan ukuran file sulit membesar tanpa realokasi.

2. Linked Allocation (termasuk varian FAT):
   • Konsep: Blok file tersebar di mana saja, tiap blok berisi pointer ke blok berikutnya
     (atau dikumpulkan ke File-Allocation Table / FAT).
   • Kelebihan: Bebas external fragmentation, file bisa tumbuh dinamis selama ada blok bebas.
   • Kekurangan: Random access lambat (O(n) disk I/O pada linked murni), ada overhead
     ruang pointer, rentan korup jika 1 pointer putus.

3. Indexed Allocation (termasuk skema Combined UNIX Inode):
   • Konsep: Seluruh pointer blok data sebuah file dikumpulkan ke dalam satu index block.
   • Kelebihan: Mendukung random access cepat tanpa external fragmentation, file bebas tumbuh.
   • Kekurangan: Memerlukan ruang tambahan minimal 1 index block bahkan untuk file super kecil;
     file raksasa membutuhkan multi-level index (single/double/triple indirect).`,
    rubric: [
      { id: 'r1', label: 'Contiguous Allocation dijelaskan beserta kelebihan & external fragmentation', points: 34 },
      { id: 'r2', label: 'Linked Allocation (+ FAT) dijelaskan beserta kelebihan & kelemahan random access', points: 33 },
      { id: 'r3', label: 'Indexed Allocation dijelaskan beserta kelebihan & overhead index block', points: 33 }
    ]
  },

  // ================= TRACE-INPUT HITUNGAN (6 SOAL TERVERIFIKASI) =================
  {
    id: 'os-trace-1',
    chapterId: 'memory-management',
    sectionId: 'mm-paging-tlb',
    chapterLabel: 'Bab 01 · Memory Management',
    type: 'trace-input',
    difficulty: 'Menengah',
    prompt:
      'Sebuah sistem paging menggunakan TLB dengan waktu lookup TLB diabaikan (0 ns), waktu akses RAM = 100 ns, dan TLB hit ratio = 80%. Berapakah Effective Access Time (EAT) sistem tersebut (dalam ns)?',
    hint: 'Gunakan rumus EAT = α × (t_mem) + (1 - α) × (2 × t_mem). Saat miss, akses RAM terjadi 2 kali (Page Table + Data).',
    explanation:
      'EAT = 0,80 × 100 ns + 0,20 × 200 ns = 80 + 40 = 120 ns (perlambatan 20% dibanding akses langsung RAM).',
    acceptedAnswers: ['120', '120 ns', '120ns'],
    inputPlaceholder: 'mis. 120',
    inputFormatHint: 'angka bulat dalam satuan ns'
  },
  {
    id: 'os-trace-2',
    chapterId: 'virtual-memory',
    sectionId: 'vm-page-replacement',
    chapterLabel: 'Bab 02 · Virtual Memory',
    isPastUas: true,
    pastUasLabel: 'UAS 2020/2021',
    type: 'trace-input',
    difficulty: 'Menengah',
    prompt:
      'Sebuah sistem menggunakan demand paging dengan 3 frame awal kosong dan algoritma LRU. Diberikan reference string:\n  7, 2, 3, 1, 2, 5, 3, 1\nBerapakah total page fault yang terjadi?',
    hint: 'Telusuri satu per satu: 7(PF1), 2(PF2), 3(PF3), 1 mengganti 7(PF4), 2 sudah ada(HIT!), 5 mengganti 3(PF5)... lanjutkan untuk 3 dan 1.',
    explanation:
      'Urutan frame: 7(PF)->[7], 2(PF)->[7,2], 3(PF)->[7,2,3], 1(PF, ganti 7)->[1,2,3], 2(HIT), 5(PF, ganti 3)->[1,2,5], 3(PF, ganti 1)->[3,2,5], 1(PF, ganti 2)->[3,1,5]. Hanya 1 HIT (akses ke-5 halaman 2), jadi total Page Fault = 7.',
    acceptedAnswers: ['7', '7 page fault', '7 fault'],
    inputPlaceholder: 'mis. 7',
    inputFormatHint: 'angka bulat jumlah page fault'
  },
  {
    id: 'os-trace-3',
    chapterId: 'mass-storage',
    sectionId: 'ms-disk-scheduling',
    chapterLabel: 'Bab 03 · Mass Storage',
    isPastUas: true,
    pastUasLabel: 'UAS 2025/2026 No. 2a',
    type: 'trace-input',
    difficulty: 'UAS Asli',
    prompt:
      'Disk dengan silinder 0–99 memiliki head awal di silinder 40 dan antrian request: 10, 15, 20, 55, 75, 90.\nHitung total pergerakan head (dalam silinder) jika dilayani dengan algoritma SSTF!',
    hint: 'Dari 40, cek jarak terdekat: |55-40|=15 vs |20-40|=20. Jadi 40 pergi ke 55 -> 75 -> 90 -> 20 -> 15 -> 10.',
    explanation:
      'Urutan SSTF: 40 -> 55 (+15) -> 75 (+20) -> 90 (+15) -> 20 (+70) -> 15 (+5) -> 10 (+5). Total = 15 + 20 + 15 + 70 + 5 + 5 = 130 silinder.',
    acceptedAnswers: ['130', '130 silinder', '130 cylinders'],
    inputPlaceholder: 'mis. 130',
    inputFormatHint: 'angka bulat total pergerakan silinder'
  },
  {
    id: 'os-trace-4',
    chapterId: 'file-system-interface',
    sectionId: 'fsi-protection-unix',
    chapterLabel: 'Bab 05 · FS Interface',
    isPastUas: true,
    pastUasLabel: 'UAS 2025/2026 No. 3c',
    type: 'trace-input',
    difficulty: 'UAS Asli',
    prompt:
      'Pada soal UAS 2025/2026, fileC awalnya memiliki izin rwx r-x ---. Setelah menjalankan perintah untuk menghapus seluruh izin execute (chmod a-x fileC), berapakah nilai oktal 3 digit izin fileC sekarang?',
    hint: 'r=4, w=2, x=1. Hapus x dari rwx (jadi rw-), r-x (jadi r--), dan --- (tetap ---).',
    explanation:
      'Awalnya rwx (4+2+1=7), r-x (4+1=5), --- (0) = 750. Setelah seluruh bit execute dihapus menjadi rw- (4+2=6), r-- (4), --- (0) = 640.',
    acceptedAnswers: ['640'],
    inputPlaceholder: 'mis. 640',
    inputFormatHint: '3 digit oktal mode chmod'
  },
  {
    id: 'os-trace-5',
    chapterId: 'file-system-implementation',
    sectionId: 'fs-impl-allocation',
    chapterLabel: 'Bab 06 · FS Implementation',
    isPastUas: true,
    pastUasLabel: 'UAS 2013/2014',
    type: 'trace-input',
    difficulty: 'Menengah',
    prompt:
      'Sebuah file system UNIX menggunakan inode dengan ukuran blok 8 KB (8.192 bytes) dan ukuran setiap alamat pointer blok sebesar 4 bytes. Berapa banyak alamat pointer N yang dapat ditampung di dalam satu indirect block?',
    hint: 'Bagi kapasitas satu blok data (8.192 bytes) dengan ukuran satu alamat pointer (4 bytes).',
    explanation:
      'N = 8.192 bytes / 4 bytes = 2.048 pointer alamat blok per indirect block. (Jika dihitung total max file 12 direct + 1 single + 1 double + 1 triple indirect, hasilnya mencapai ~64,03 TB!).',
    acceptedAnswers: ['2048', '2.048'],
    inputPlaceholder: 'mis. 2048',
    inputFormatHint: 'angka bulat jumlah pointer'
  },
  {
    id: 'os-trace-6',
    chapterId: 'security',
    sectionId: 'sec-crypto-auth',
    chapterLabel: 'Bab 08 · Security',
    type: 'trace-input',
    difficulty: 'Menengah',
    prompt:
      'Diketahui sistem RSA kecil (sesuai contoh slide PDF & K2) menggunakan bilangan prima p = 7 dan q = 13 (sehingga N = 91) serta kunci publik e = 5. Jika pengirim ingin mengenkripsi pesan plaintext m = 3 menjadi ciphertext c = m^e mod N, berapakah nilai c?',
    hint: 'Hitung 3^5 terlebih dahulu (= 243), lalu cari sisa baginya terhadap N = 91.',
    explanation:
      '3^5 = 243. Karena 91 × 2 = 182, maka 243 mod 91 = 243 - 182 = 61. Jadi ciphertext c = 61.',
    acceptedAnswers: ['61'],
    inputPlaceholder: 'mis. 61',
    inputFormatHint: 'bilangan bulat 0..90'
  },

  // ================= MULTIPLE CHOICE (11 SOAL KURASI K2 MILLIONAIRE & ARSIP UAS) =================
  {
    id: 'os-mc-1',
    chapterId: 'memory-management',
    sectionId: 'mm-paging-tlb',
    chapterLabel: 'Bab 01 · Memory Management',
    type: 'multiple-choice',
    difficulty: 'Dasar',
    prompt: 'Jenis fragmentasi memori apakah yang sepenuhnya dihilangkan oleh mekanisme Paging?',
    hint: 'Frame di memori fisik dapat dipakai di mana saja tanpa perlu bersebelahan (kontigu).',
    explanation:
      'Paging membolehkan alokasi fisik non-kontigu sehingga external fragmentation hilang total, meski page terakhir masih menyisakan rata-rata 1/2 page sebagai internal fragmentation.',
    options: [
      'Fragmentasi internal saja',
      'Fragmentasi eksternal',
      'Keduanya (internal dan eksternal)',
      'Tidak menghilangkan keduanya'
    ],
    correctOptionIndex: 1
  },
  {
    id: 'os-mc-2',
    chapterId: 'memory-management',
    sectionId: 'mm-paging-tlb',
    chapterLabel: 'Bab 01 · Memory Management',
    isPastUas: true,
    pastUasLabel: 'UAS 2020/2021',
    type: 'multiple-choice',
    difficulty: 'Menengah',
    prompt: 'Manakah pernyataan yang paling tepat mengenai Translation Look-aside Buffer (TLB)?',
    hint: 'TLB berupa hardware cache asosiatif cepat yang menyimpan terjemahan page -> frame terbaru.',
    explanation:
      'TLB mempercepat translasi alamat dengan memangkas akses berulang ke page table di main memory bila entri page tersebut baru-baru ini diakses (TLB hit).',
    options: [
      'TLB disimpan pada memori utama (RAM) setelah heap proses',
      'TLB menampung seluruh isi frame data proses yang sedang aktif',
      'TLB mempercepat akses dengan mengurangi pembacaan ke page table di RAM saat terjadi hit',
      'TLB menggantikan seluruh kebutuhan terhadap page table di kernel'
    ],
    correctOptionIndex: 2
  },
  {
    id: 'os-mc-3',
    chapterId: 'virtual-memory',
    sectionId: 'vm-demand-paging',
    chapterLabel: 'Bab 02 · Virtual Memory',
    type: 'multiple-choice',
    difficulty: 'Dasar',
    prompt:
      'Pada optimasi Copy-on-Write (COW) saat pembuatan proses baru melalui fork(), kapan sebuah page bersama benar-benar disalin ke frame baru?',
    hint: 'Salinan ditunda sampai ada perubahan data agar exec() langsung setelah fork() tidak menyalin sia-sia.',
    explanation:
      'Induk dan anak berbagi page fisik berstatus read-only. Begitu salah satu proses mencoba menulis (write) ke page tersebut, OS menangkap trap lalu membuat salinan khusus yang boleh ditulis.',
    options: [
      'Segera ketika fork() dipanggil oleh proses induk',
      'Saat salah satu proses mencoba memodifikasi (write) page bersama tersebut',
      'Saat terjadi context switch dari induk ke anak',
      'Hanya ketika algoritma FIFO memilih page tersebut sebagai victim'
    ],
    correctOptionIndex: 1
  },
  {
    id: 'os-mc-4',
    chapterId: 'virtual-memory',
    sectionId: 'vm-page-replacement',
    chapterLabel: 'Bab 02 · Virtual Memory',
    type: 'multiple-choice',
    difficulty: 'Menengah',
    prompt:
      'Algoritma page replacement manakah yang terbukti dapat mengalami Anomali Belady (menambah frame justru memperbanyak page fault)?',
    hint: 'Algoritma bertipe stack algorithm (Optimal dan LRU) dijamin bebas anomali ini.',
    explanation:
      'FIFO tidak termasuk stack algorithm sehingga pada pola referensi tertentu seperti 1,2,3,4,1,2,5,1,2,3,4,5, jumlah page fault naik dari 9 (3 frame) menjadi 10 (4 frame).',
    options: [
      'First-In-First-Out (FIFO)',
      'Optimal Page Replacement (OPT)',
      'Least Recently Used (LRU)',
      'Working-Set Global Replacement'
    ],
    correctOptionIndex: 0
  },
  {
    id: 'os-mc-5',
    chapterId: 'mass-storage',
    sectionId: 'ms-hdd-nvm',
    chapterLabel: 'Bab 03 · Mass Storage',
    type: 'multiple-choice',
    difficulty: 'Dasar',
    prompt:
      'Komponen waktu akses manakah yang TIDAK dimiliki SSD/NVM dibandingkan Hard Disk Drive (HDD)?',
    hint: 'SSD/NVM berbasis semikonduktor NAND flash tanpa piringan berputar maupun lengan mekanik.',
    explanation:
      'Karena tidak ada head mekanik maupun platter magnetik berputar, SSD tidak memiliki seek time maupun rotational latency sehingga IOPS-nya ribuan kali lebih tinggi dibanding HDD.',
    options: [
      'Error-Correction Code (ECC) overhead',
      'Controller interface latency',
      'Seek time dan rotational latency',
      'Write amplification dan garbage collection'
    ],
    correctOptionIndex: 2
  },
  {
    id: 'os-mc-6',
    chapterId: 'io-systems',
    sectionId: 'io-hardware-mechanisms',
    chapterLabel: 'Bab 04 · I/O Systems',
    type: 'multiple-choice',
    difficulty: 'Menengah',
    prompt:
      'Mengapa Direct Memory Access (DMA) jauh lebih efisien untuk transfer blok disk berukuran besar dibanding Interrupt-Driven I/O per byte?',
    hint: 'DMA menjadi bus master sementara untuk menyalin data langsung antara device controller dan RAM.',
    explanation:
      'Pada DMA, CPU hanya menginisialisasi command block di awal lalu menerima SATU kali interrupt setelah seluruh blok data dipindahkan DMA controller langsung ke RAM melalui cycle stealing.',
    options: [
      'DMA meniadakan kebutuhan RAM dengan menulis langsung ke register CPU',
      'DMA menggantikan fungsi device driver sepenuhnya di user space',
      'DMA melakukan busy-wait 3 siklus di luar CPU tanpa memakai bus sistem',
      'DMA mentransfer seluruh blok langsung ke RAM dan hanya membangkitkan 1 interrupt di akhir transfer'
    ],
    correctOptionIndex: 3
  },
  {
    id: 'os-mc-7',
    chapterId: 'io-systems',
    sectionId: 'io-interface-subsystem',
    chapterLabel: 'Bab 04 · I/O Systems',
    type: 'multiple-choice',
    difficulty: 'Dasar',
    prompt:
      'Dalam subsistem I/O kernel, apa perbedaan mendasar antara Caching dan Spooling?',
    hint: 'Salah satunya hanya menyimpan salinan data cepat yang masternya ada di storage; lainnya menangani antrian perangkat eksklusif.',
    explanation:
      'Cache selalu berisi salinan cepat dari data yang sudah tersimpan di storage lambat, sedangkan spool menampung seluruh pekerjaan/output untuk perangkat yang tidak bisa dipakai bersama secara paralel (misal printer).',
    options: [
      'Caching khusus untuk printer, sedangkan Spooling khusus untuk socket jaringan',
      'Caching menyimpan salinan cepat data yang ada di storage, sedangkan Spooling mengantrekan output perangkat eksklusif',
      'Caching bersifat persistent di pita magnetik, sedangkan Spooling berjalan di register CPU',
      'Spooling menghapus data setelah 1 ms, sedangkan Caching mematikan interrupt'
    ],
    correctOptionIndex: 1
  },
  {
    id: 'os-mc-8',
    chapterId: 'file-system-interface',
    sectionId: 'fsi-directory-mounting',
    chapterLabel: 'Bab 05 · FS Interface',
    type: 'multiple-choice',
    difficulty: 'Menengah',
    prompt:
      'Sebuah file `/home/cat.txt` ditautkan ke `/work/hard.txt` via Hard Link dan ke `/tmp/sym.txt` via Symbolic Link. Apa yang terjadi jika pengguna menjalankan `rm /home/cat.txt`?',
    hint: 'Hard link menambah link_count pada inode; symbolic link hanya menyimpan string alamat path.',
    explanation:
      'Ketika `/home/cat.txt` dihapus, link_count pada inode berkurang dari 2 menjadi 1, sehingga data tetap dapat diakses lewat `/work/hard.txt`. Sebaliknya, `/tmp/sym.txt` menjadi broken/dangling link.',
    options: [
      'Blok data file langsung dihapus dari disk sehingga kedua tautan rusak',
      'Keduanya otomatis menunjuk ke inode baru bernomor 0',
      '/work/hard.txt tetap dapat membuka data asli secara utuh, sedangkan /tmp/sym.txt menjadi dangling link',
      '/tmp/sym.txt otomatis menaikkan link_count menggantikan /home/cat.txt'
    ],
    correctOptionIndex: 2
  },
  {
    id: 'os-mc-9',
    chapterId: 'file-system-implementation',
    sectionId: 'fs-impl-freespace-recovery',
    chapterLabel: 'Bab 06 · FS Implementation',
    type: 'multiple-choice',
    difficulty: 'Menengah',
    prompt: 'Masalah apa yang dipecahkan oleh Unified Buffer Cache dibanding pemisahan Page Cache dan Buffer Cache?',
    hint: 'Pikirkan apa yang terjadi jika satu file dibaca sekali lewat read() dan sekali lagi via memory-mapped I/O (mmap).',
    explanation:
      'Tanpa unified buffer cache, file yang diakses melalui system call file biasa dan memory-mapped I/O disimpan dua kali di RAM (double caching), memboroskan memori dan menyulitkan sinkronisasi.',
    options: [
      'Menghapus kebutuhan Free-Space Bitmap pada partisi root',
      'Mencegah duplikasi salinan blok file (double caching) antara mmap page cache dan file I/O biasa',
      'Menghilangkan keperluan superblock saat melakukan mounting volume',
      'Mengubah alokasi linked disk secara otomatis menjadi contiguous allocation'
    ],
    correctOptionIndex: 1
  },
  {
    id: 'os-mc-10',
    chapterId: 'protection',
    sectionId: 'prot-principles-domains',
    chapterLabel: 'Bab 07 · Protection',
    type: 'multiple-choice',
    difficulty: 'Menengah',
    prompt:
      'Saat user biasa (UID = 1000) mengeksekusi program `/usr/bin/passwd` milik root yang memiliki bit `setuid` aktif, bagaimana OS mengevaluasi hak akses proses tersebut?',
    hint: 'Lihat kembali peran Real UID vs Effective UID (euid) pada slide Protection.',
    explanation:
      'UNIX melakukan privilege separation memakai Real UID dan Effective UID (`euid`). Saat file bertanda `setuid` dieksekusi, `euid` sementara menjadi owner file (root/0), dan OS mengecek izin berdasarkan `euid`.',
    options: [
      'OS mengevaluasi berdasarkan Real UID = 1000 sehingga akses ditolak',
      'Bit setuid hanya berlaku di Windows Registry, bukan pada UNIX',
      'Effective UID (euid) sementara diset menjadi pemilik file (root) sehingga sistem mengizinkan modifikasi /etc/shadow',
      'User otomatis menjadi pemilik permanen file /etc/shadow setelah eksekusi selesai'
    ],
    correctOptionIndex: 2
  },
  {
    id: 'os-mc-11',
    chapterId: 'security',
    sectionId: 'sec-threats-cia',
    chapterLabel: 'Bab 08 · Security',
    isPastUas: true,
    pastUasLabel: 'UAS Modul 4',
    type: 'multiple-choice',
    difficulty: 'Dasar',
    prompt:
      'Dalam klasifikasi pelanggaran keamanan pada slide Security dan arsip soal IF2130, serangan bertipe Interruption (seperti memutus jalur komunikasi atau DoS) mengancam aspek apa?',
    hint: 'Bandingkan: Interception -> Confidentiality, Modification -> Integrity, Fabrication -> Authenticity.',
    explanation:
      'Interruption menghambat atau membuat aset/layanan sistem menjadi tidak dapat digunakan oleh pengguna yang sah, sehingga secara langsung menyerang aspek Availability (Ketersediaan).',
    options: [
      'Confidentiality (Kerahasiaan)',
      'Availability (Ketersediaan)',
      'Integrity (Integritas)',
      'Non-repudiation (Anti-penyangkal)'
    ],
    correctOptionIndex: 1
  }
];
