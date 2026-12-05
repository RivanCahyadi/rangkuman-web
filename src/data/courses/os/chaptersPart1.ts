import type { Chapter } from '../../../types/course';

export const osChaptersPart1: Chapter[] = [
  {
    id: 'memory-management',
    number: '01',
    shortTitle: 'Memory Management',
    title: 'Memory Management: Address Binding, Contiguous Allocation & Paging',
    sourceSlides: ['MemoryManagement.pdf', 'K2 Deck: Memory Management'],
    uasBadge: 'UAS 25/26 & 20/21',
    intinyaGini: [
      'CPU mengeksekusi instruksi hanya dari main memory dan register, sehingga MMU menerjemahkan alamat logis menjadi alamat fisik saat runtime agar proses tetap terisolasi (base & limit).',
      'Contiguous allocation memicu external fragmentation karena ruang kosong terpecah menjadi banyak hole kecil; strategi First-Fit, Best-Fit, dan Worst-Fit menentukan hole mana yang dipakai.',
      'Paging memecah memori fisik menjadi frame dan memori logis menjadi page berukuran sama, melenyapkan external fragmentation dan mempercepat translasi alamat lewat TLB.'
    ],
    simulatorId: 'os-memory',
    simulatorTitle: 'Simulator Dynamic Allocation, Paging & TLB/EAT',
    simulatorCaption:
      'Uji First/Best/Worst-Fit dengan preset UAS 2025/2026 atau hitung translasi Paging + TLB Effective Access Time secara real-time.',
    sections: [
      {
        id: 'mm-binding-protection',
        title: 'Proteksi Memori, Address Binding & MMU',
        analogy:
          'Bayangkan satu gedung apartemen yang dihuni banyak penyewa. Setiap penyewa hanya melihat nomor kamar relatif 1 sampai 10 di kontraknya (alamat logis), sedangkan satpam gedung (MMU) menambahkan nomor lantai dasar (relocation/base register) dan mengecek apakah penyewa mencoba masuk ke luar batas lantainya (limit register).',
        paragraphs: [
          'Agar banyak proses dapat tinggal bersamaan di RAM secara aman, perangkat keras wajib menjamin setiap proses hanya menyentuh ruang alamat miliknya sendiri. Mekanisme dasarnya memakai sepasang register **base** (alamat fisik terkecil yang diizinkan) dan **limit** (ukuran rentang alamat). Setiap akses pada user mode harus memenuhi syarat `base <= alamat < base + limit`; jika melanggar, CPU melempar trap kesalahan pengalamatan ke sistem operasi.',
          'Instruksi dan data melewati tiga kemungkinan tahap pengikatan alamat (**address binding**): **compile time** (lokasi absolut sudah diketahui, kode harus di-recompile jika alamat pindah), **load time** (kode relocatable diterjemahkan saat loader memasukkannya ke memori), dan **execution time** (pengikatan ditunda hingga runtime oleh **Memory-Management Unit (MMU)** apabila proses dapat berpindah segmen saat berjalan).',
          'Pemisahan **logical address space** (alamat yang dihasilkan CPU) dari **physical address space** (alamat aktual yang dilihat modul RAM) memungkinkan teknik **dynamic loading** (rutin baru dimuat ke RAM saat dipanggil) serta **dynamic linking** (shared library seperti `.dll`/`.so` baru ditautkan pada runtime via stub kecil sehingga hemat memori).'
        ],
        notations: [
          {
            id: 'mm-mmu-reloc',
            title: 'Rumus Proteksi & Translasi Relocation Register',
            badge: 'Arsitektur MMU',
            code: `Syarat akses legal (User Mode):
  base <= physical_address < (base + limit)

Translasi execution-time oleh MMU:
  physical_address = logical_address + relocation_register

Contoh slide:
  base = 300040, limit = 120900
  Rentang legal: 300040 .. 420939  (420940 -> trap ke OS!)`
          }
        ],
        examTraps: [
          {
            title: 'Jebakan Perbedaan Register Mode & Akses CPU Langsung',
            detail:
              'Hanya CPU register dan main memory (RAM) yang dapat diakses langsung oleh instruksi CPU (disk tidak bisa). Selain itu, register base dan limit hanya boleh dimodifikasi dalam kernel/privileged mode — bila user process bisa mengubahnya, proteksi memori langsung runtuh.'
          }
        ]
      },
      {
        id: 'mm-contiguous-fit',
        title: 'Contiguous Memory Allocation & Dynamic Storage Problem',
        analogy:
          'Seperti mencari tempat parkir di deretan ruko dengan ruang kosong berbagai lebar. Memilih tempat pertama yang muat sangat cepat (First-Fit), mencari celah paling pas sering menyisakan celah kecil tak terpakai (Best-Fit), sedangkan memakai lahan terluas berniat menyisakan lahan cukup besar namun malah menghancurkan peluang mobil besar berikutnya (Worst-Fit).',
        paragraphs: [
          'Pada **contiguous allocation**, tiap proses menempati satu blok memori berurutan. Sistem memelihara daftar **hole** (blok memori bebas yang tersedia). Ketika permintaan berukuran `n` datang, OS menghadapi **dynamic storage-allocation problem** dengan tiga strategi utama: **First-Fit** (pilih hole pertama yang cukup besar), **Best-Fit** (cari seluruh daftar untuk hole terkecil yang cukup besar), dan **Worst-Fit** (pilih hole paling besar dengan harapan sisanya masih berguna).',
          'Secara empiris pada simulasi, First-Fit dan Best-Fit mengungguli Worst-Fit dari sisi kecepatan dan efisiensi utilisasi. Worst-Fit sering membelah hole raksasa hingga tak ada lagi celah besar tersisa untuk proses berat yang datang belakangan—persis seperti pola soal **UAS 2025/2026**.',
          'Alokasi berurutan menimbulkan **external fragmentation**: total seluruh hole bebas sebenarnya cukup besar untuk memuat proses, tetapi terpecah-pecah dan tidak bersambungan. Solusinya adalah **compaction** (menggeser proses untuk menyatukan seluruh ruang bebas saat address binding bersifat execution-time) atau beralih ke skema non-kontigu seperti paging.'
        ],
        tables: [
          {
            title: 'Perbandingan Strategi Dynamic Allocation (Studi Kasus UAS 2025/2026)',
            headers: ['Algoritma', 'Aturan Pemilihan Hole', 'Risiko Fragmentasi', 'Hasil pada Antrian UAS 25/26'],
            rows: [
              [
                'First-Fit',
                'Ambil hole pertama dari awal daftar dengan ukuran ≥ kebutuhan',
                'Hole kecil cenderung menumpuk di bagian depan daftar',
                'Semua 6 proses dialokasikan (hole sisa: 10, 40, 90, 5, 115, 10)'
              ],
              [
                'Best-Fit',
                'Scan semua hole, ambil yang menghasilkan sisa terkecil (≥ 0)',
                'Menghasilkan banyak celah mikro yang sulit dipakai ulang',
                'Semua 6 proses dialokasikan (hole sisa: 25, 25, 170, 5, 45, 0)'
              ],
              [
                'Worst-Fit',
                'Scan semua hole, ambil hole bebas terbesar saat itu',
                'Menghabiskan hole besar lebih awal sehingga permintaan besar gagal',
                'P5 (175 MB) GAGAL masuk! Hole maks tersisa hanya 170 MB'
              ]
            ],
            footnote: 'Data UAS 25/26: Hole [100, 40, 170, 205, 300, 185] MB; Proses [200, 15, 185, 75, 175, 80] MB.'
          }
        ],
        examTraps: [
          {
            title: 'Bedakan Internal vs External Fragmentation',
            detail:
              'External fragmentation terjadi DI LUAR alokasi (ruang bebas total cukup, tapi terpencar tidak berurutan — khas Contiguous Allocation). Internal fragmentation terjadi DI DALAM blok yang sudah dialokasikan (misal page terakhir hanya terpakai sebagian, sisa ruang dalam frame terbuang — khas Paging).'
          }
        ]
      },
      {
        id: 'mm-paging-tlb',
        title: 'Paging, TLB, Effective Access Time & Struktur Page Table',
        paragraphs: [
          '**Paging** mengizinkan ruang alamat fisik sebuah proses tersebar tidak berurutan. Memori fisik dipecah menjadi blok berukuran tetap bernama **frame**, sedangkan memori logis dipecah menjadi blok berukuran sama persis bernama **page** (pangkat 2, umumnya `4 KB` hingga `4 MB`). CPU membagi setiap alamat logis sepanjang `m` bit menjadi **page number (`p`)** berlebar `m - n` bit dan **page offset (`d`)** berlebar `n` bit (dengan ukuran page `2^n`).',
          'Nomor page `p` menjadi indeks ke **page table** (yang ditunjuk register **PTBR**) untuk memperoleh nomor frame `f`, lalu alamat fisik dibentuk dengan menggabungkan `f` dan offset `d`. Meskipun **external fragmentation = 0**, paging tetap menyisakan rata-rata setengah page sebagai **internal fragmentation** di page terakhir proses. Selain itu, page table juga membawa **valid-invalid bit** untuk proteksi serta mendukung **shared pages** asalkan kodenya bersifat **reentrant** (tidak memodifikasi dirinya sendiri selama berjalan).',
          'Karena page table disimpan di main memory, setiap akses data tanpa bantuan cache akan membutuhkan **dua kali akses memori** (sekali membaca page table, sekali membaca byte data). Perangkat keras **Translation Look-aside Buffer (TLB)** berupa associative memory super cepat (biasanya `64–1.024` entri) menyimpan pasangan `(p -> f)` terbaru secara paralel. Pada skema 64-bit, page table satu tingkat terlalu raksasa sehingga dipakai **Hierarchical Paging** (2–3 level), **Hashed Page Tables**, atau **Inverted Page Tables** (satu tabel global berukuran sebesar jumlah frame fisik).'
        ],
        notations: [
          {
            id: 'mm-eat-formula',
            title: 'Rumus Translasi Paging & Effective Access Time (TLB)',
            variant: 'uas-pattern',
            badge: 'Rumus Wajib',
            code: `Ukuran Page = 2^n byte  =>  d = logical_address mod 2^n
                             p = floor(logical_address / 2^n)
Physical Address = (frame_number * Page_Size) + d

Contoh internal fragmentation (Slide PDF):
  Page size = 2.048 B, Process = 72.766 B
  => 35 pages penuh + 1.086 B pada page ke-36
  => Internal fragmentation = 2.048 - 1.086 = 962 bytes

Effective Access Time (EAT) dengan TLB:
  EAT = α × (t_TLB + t_mem) + (1 - α) × (t_TLB + 2 × t_mem)
  dengan α = TLB hit ratio, t_TLB = waktu lookup TLB, t_mem = akses RAM

Jika t_TLB diabaikan (mis. 0 ns) dan α = 80%, t_mem = 100 ns:
  EAT = 0,80 × (100) + 0,20 × (200) = 120 ns  (lambat 20%)`
          }
        ],
        examTraps: [
          {
            title: 'TLB Flush saat Context Switch vs ASID',
            detail:
              'Apabila TLB tidak menyimpan Address-Space Identifier (ASID), OS wajib mengosongkan (flush) seluruh entri TLB setiap context switch agar proses baru tidak salah memakai pemetaan page proses lama. Dengan ASID, entri banyak proses dapat berdampingan di TLB.'
          }
        ]
      }
    ]
  },
  {
    id: 'virtual-memory',
    number: '02',
    shortTitle: 'Virtual Memory',
    title: 'Virtual Memory: Demand Paging, Copy-on-Write, Page Replacement & Thrashing',
    sourceSlides: ['VirtualMemory.pdf', 'K2 Deck: Virtual Memory'],
    uasBadge: 'UAS 20/21 & 13/14',
    intinyaGini: [
      'Virtual memory memisahkan ruang alamat logis dari kapasitas RAM fisik melalui demand paging: page baru dimuat ke frame saat pertama kali direferensikan (trap page fault ketika valid-invalid bit bernilai i).',
      'Kinerja demand paging sangat sensitif terhadap page fault rate p karena waktu layanan page fault berskala milidetik (jutaan nanodetik); algoritma OPT, LRU, FIFO, dan Second-Chance (Clock) berlomba menekan angka fault.',
      'Jika total working set seluruh proses aktif melebihi frame fisik yang tersedia, sistem jatuh ke thrashing (CPU sibuk paging terus-menerus) yang dicegah lewat Working-Set Model atau kontrol Page-Fault Frequency (PFF).'
    ],
    simulatorId: 'os-virtual-memory',
    simulatorTitle: 'Simulator Page Replacement & EAT Demand Paging',
    simulatorCaption:
      'Bandingkan FIFO, Optimal, LRU, dan Second-Chance (Clock) step-by-step lengkap dengan detektor Anomali Belady & kalkulator EAT.',
    sections: [
      {
        id: 'vm-demand-paging',
        title: 'Demand Paging, Penanganan Page Fault & Copy-on-Write',
        analogy:
          'Membeli buku teks setebal seribu halaman, tetapi hanya membuka dan membawa fotokopi bab yang sedang dibahas minggu ini (demand paging). Jika catatan yang dicari belum ada di meja (valid bit = i), mahasiswa harus berjalan ke lemari penyimpanan (backing store), membawanya ke meja, lalu melanjutkan belajar.',
        paragraphs: [
          '**Virtual memory** memungkinkan ukuran memori logis proses jauh melampaui RAM fisik karena program tidak membutuhkan seluruh kode dan data berada di memori pada waktu yang sama (berkat *locality of reference*: blok yang jarang dipakai seperti penangan error hampir tidak pernah dijalankan). Implementasi paling umum adalah **demand paging**: halaman dimuat dari disk hanya ketika diminta (**lazy swapper / pager**).',
          'Pada page table, bit **`v` (valid)** menandakan page legal dan sudah berada di RAM, sedangkan bit **`i` (invalid)** berarti page tidak sah ATAU sah tetapi masih tersimpan di backing store. Saat akses mengenai bit `i`, hardware memicu **page fault** trap ke OS melalui enam tahap baku: (1) cek tabel internal PCB apakah akses legal; jika tidak, hentikan proses; (2) cari frame kosong di free-frame list; (3) jadwalkan operasi disk membaca page ke frame; (4) ubah tabel internal & set bit `v`; (5) restart instruksi yang terinterupsi.',
          'Optimasi penciptaan proses dilakukan via **Copy-on-Write (COW)** pada system call `fork()`: proses induk dan anak awalnya berbagi page fisik yang sama dengan penandaan read-only. Salinan page baru di RAM baru benar-benar dialokasikan saat salah satu proses mencoba memodifikasi (**write**) page bersama tersebut—sangat menghemat memori dan waktu saat `fork()` langsung diikuti `exec()`.'
        ],
        notations: [
          {
            id: 'vm-eat-formula',
            title: 'Rumus Effective Access Time (Demand Paging)',
            variant: 'uas-pattern',
            badge: 'Hati-Hati Satuan!',
            code: `EAT = (1 - p) × ma + p × page_fault_time

di mana:
  p               = probabilitas page fault (0 <= p <= 1)
  ma              = memory access time (satuan nanodetik, ns)
  page_fault_time = waktu servis page fault (umumnya milidetik, ms!)

Contoh Slide / K2 Millionaire:
  ma = 200 ns, page_fault_time = 8 ms = 8.000.000 ns
  Jika p = 0,001 (1 fault per 1.000 akses):
    EAT = (0,999 × 200) + (0,001 × 8.000.000)
        = 199,8 + 8.000 ≈ 8.200 ns = 8,2 µs (41× lebih lambat!)
  Agar degradasi kinerja < 10% (EAT < 220 ns):
    p < 0,0000025  (kurang dari 1 page fault per ~400.000 akses)`
          }
        ],
        examTraps: [
          {
            title: 'Jebakan Konversi Milidetik (ms) ke Nanodetik (ns)',
            detail:
              'Soal ujian hampir selalu memberi akses RAM dalam nanodetik (misal 200 ns) dan page fault time dalam milidetik (misal 8 ms). Jangan pernah memasukkan angka 8 langsung ke rumus — konversikan dulu 8 ms = 8.000.000 ns (1 ms = 10^6 ns)!'
          }
        ]
      },
      {
        id: 'vm-page-replacement',
        title: 'Algoritma Page Replacement & Anomali Belady',
        paragraphs: [
          'Ketika page fault terjadi dan tidak ada lagi frame bebas di memori, OS menjalankan **page replacement**: memilih satu **victim frame**, menulisnya kembali ke backing store hanya jika **modify (dirty) bit = 1** (agar menghemat 50% transfer I/O page bersih), lalu memuat page baru dan menyetel ulang kedua entri page table.',
          'Empat algoritma page replacement inti di silabus IF2130 antara lain: **FIFO** (ganti page yang paling awal masuk antrean), **Optimal / OPT** (ganti page yang paling lama tidak akan dipakai di masa depan — mustahil diimplementasikan online, dipakai sebagai tolok ukur bawah), **LRU** (ganti page yang paling lama tidak dipakai terakhir kali — aproksimasi masa lalu dari OPT), serta **Second-Chance (Clock)** yang memakai **reference bit (`R`)** dan pointer melingkar untuk memberi kesempatan kedua pada page yang baru diakses (`R=1` direset menjadi `0` sambil pointer maju).',
          'Kelemahan fundamental FIFO adalah **Belady’s Anomaly**: pada string referensi tertentu (misal `1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5`), menambah jumlah frame fisik dari 3 menjadi 4 justru MENAIKKAN jumlah page fault dari 9 menjadi 10. Sebaliknya, algoritma golongan **stack algorithm** seperti Optimal dan LRU dijamin bebas Anomali Belady.'
        ],
        tables: [
          {
            title: 'Ringkasan Algoritma Page Replacement',
            headers: ['Algoritma', 'Kriteria Victim', 'Overhead Hardware', 'Anomali Belady?'],
            rows: [
              ['FIFO', 'Page tertua di memori (antrean)', 'Sangat rendah (hanya queue)', 'YA (bisa terjadi)'],
              ['Optimal (OPT)', 'Page terjauh diakses di masa depan', 'Teoretis (butuh tahu masa depan)', 'Tidak (Stack Algorithm)'],
              ['LRU', 'Page paling lama tidak diakses terakhir', 'Tinggi (counter / stack tiap akses)', 'Tidak (Stack Algorithm)'],
              ['Second-Chance (Clock)', 'Pointer melingkar cari R = 0; R = 1 diberi peluang kedua (reset 0)', 'Rendah (1 bit R + jarum clock)', 'Ya (berbasis FIFO)'],
              ['Enhanced Second-Chance', 'Pasangan (R, M): prioritas buang (0,0) lalu (0,1), hindari tulis ulang kotor', '2 bit per page (R & dirty M)', '—']
            ]
          }
        ]
      },
      {
        id: 'vm-allocation-thrashing',
        title: 'Alokasi Frame, Global vs Local & Thrashing',
        paragraphs: [
          'Distribusi frame antar proses dapat memakai **equal allocation**, **proportional allocation** (sebanding ukuran proses), atau alokasi berbasis prioritas. Dalam penggantian frame, **global replacement** memperbolehkan proses mengambil frame milik proses lain (throughput sistem lebih tinggi, dipakai mayoritas OS seperti Linux), sedangkan **local replacement** mengurung proses pada jatah frame miliknya sendiri.',
          'Jika derajat multiprogramming dinaikkan terlalu tinggi hingga total kebutuhan halaman aktif melebihi jumlah frame fisik, proses terus memicu page fault dan mengambil frame milik proses lain. Fenomena ini disebut **thrashing**: sistem menghabiskan lebih banyak waktu untuk swap page in/out ketimbang mengeksekusi instruksi sehingga utilisasi CPU mendadak runtuh mendekati nol.',
          'Pencegahan thrashing bertumpu pada **Working-Set Model** (memantau jendela `Δ` referensi halaman terakhir sebagai working set `WSS_i`; jika `Σ WSS_i > m` frame tersedia, suspend salah satu proses) atau kendali **Page-Fault Frequency (PFF)** (menambah frame bila laju page fault melewati batas atas, dan mencabut frame bila di bawah batas bawah).'
        ]
      }
    ]
  },
  {
    id: 'mass-storage',
    number: '03',
    shortTitle: 'Mass Storage System',
    title: 'Mass Storage System: HDD/NVM, Disk Scheduling & RAID',
    sourceSlides: ['Mass-Storage.pdf', 'CONTOH SOAL UAS 25/26 & 13/14', 'K2 Millionaire (MS)'],
    uasBadge: 'UAS 25/26 & 20/21',
    intinyaGini: [
      'Kinerja HDD didominasi seek time (gerak lengan ke silinder) dan rotational latency (putar platter setengah putaran rata-rata), sedangkan NVM/SSD tidak memiliki komponen mekanis bergerak sehingga IOPS-nya jauh lebih tinggi.',
      'Algoritma Disk Scheduling mengurutkan antrian request LBA untuk meminimalkan pergerakan head: FCFS adil tapi jauh, SSTF meminimalkan jarak lokal namun rawan starvation, sedangkan SCAN/C-SCAN dan LOOK/C-LOOK menjamin fairness tanpa mengabaikan request ujung.',
      'RAID memadukan striping dan redundansi (mirroring maupun distributed parity) untuk meningkatkan throughput atau reliabilitas terhadap kegagalan disk, meski tetap butuh checksum/backup untuk korupsi data senyap.'
    ],
    simulatorId: 'os-mass-storage',
    simulatorTitle: 'Simulator Disk Scheduling (SVG Trace) & RAID Explorer',
    simulatorCaption:
      'Visualisasi pergerakan head FCFS/SSTF/SCAN/C-SCAN/LOOK/C-LOOK dengan preset UAS 2025/2026 & uji simulasi kegagalan disk di tab RAID.',
    sections: [
      {
        id: 'ms-hdd-nvm',
        title: 'Struktur Fisik HDD vs NVM/SSD & Metrik Kinerja',
        analogy:
          'HDD bekerja mirip pemutar piringan hitam: jarum harus digeser ke alur (track) yang tepat lalu menunggu musik berputar tepat di bawah jarum. SSD/NVM bekerja seperti rak loker elektronik yang dapat membuka laci manapun secara seketika tanpa motor maupun lengan mekanik.',
        paragraphs: [
          'Pada **Hard Disk Drive (HDD)**, piringan magnetik (**platter**) berputar konstan (misal `5.400`, `7.200`, hingga `15.000 RPM`). Permukaan platter dibagi menjadi lingkaran konsentris bernama **track**, yang terbagi lagi menjadi **sector** (umumnya `512 B` atau `4 KB`), dan kumpulan track berjari-jari sama lintas platter membentuk sebuah **cylinder**. Waktu akses acak (**positioning time**) adalah penjumlahan **seek time** (menggerakkan lengan ke silinder) dan **rotational latency** (rata-rata setengah waktu 1 putaran piringan).',
          '**Nonvolatile Memory (NVM/SSD)** berbasis NAND flash meniadakan bagian bergerak sehingga **seek time ≈ 0** dan **rotational latency = 0**, menghasilkan puluhan hingga ratusan ribu **IOPS** lewat antarmuka **NVMe** langsung di bus PCIe. Tantangan khas SSD adalah sel flash tidak bisa langsung ditimpa tanpa dihapus per blok besar terlebih dulu (**erase-before-write**), sehingga memicu **write amplification**, membutuhkan **garbage collection**, dan **wear leveling** agar sel awet merata.',
          'Sistem operasi memandang storage sebagai array 1 dimensi berisi **logical block** (LBA) mulai dari sektor terluar ke terdalam. Untuk melindungi dari bit flip atau kegagalan media, storage menggunakan **parity bit**, **checksum / CRC** (deteksi error multi-bit), hingga **ECC** (mampu mengoreksi *soft error* secara langsung).'
        ],
        notations: [
          {
            id: 'ms-capacity-latency',
            title: 'Rumus Rotational Latency, Kapasitas & Transfer Rate HDD',
            badge: 'Hitungan Storage',
            code: `Putaran per detik = RPM / 60
Waktu 1 putaran penuh = 60 / RPM (detik)
Rata-rata Rotational Latency = 0,5 × (60 / RPM) detik

Kapasitas HDD = Silinder × Track/Silinder × Sektor/Track × Ukuran Sektor
Transfer Rate (teoretis) = Putaran/detik × Sektor/Track × Ukuran Sektor

Contoh UAS 2013/2014:
  7.200 RPM => 120 putaran/detik => avg latency = 1 / 240 s ≈ 4,17 ms
  160 sektor/track × 512 B => 81.920 B/track
  Transfer rate = 120 × 81.920 B/s = 9.830.400 B/s = 9.600 KB/s`
          }
        ]
      },
      {
        id: 'ms-disk-scheduling',
        title: 'Algoritma Disk Scheduling (FCFS, SSTF, SCAN, C-SCAN, LOOK, C-LOOK)',
        paragraphs: [
          'Ketika banyak proses mengirim permintaan I/O ke disk yang sedang sibuk, OS atau controller menyusun ulang antrian agar total perpindahan head minimal karena seek distance berbanding lurus dengan seek time.',
          '**FCFS** melayani persis sesuai urutan datang—sederhana dan bebas starvation, namun sering membuat head berayun liar melintasi seluruh disk. **SSTF (Shortest Seek Time First)** selalu memilih silinder terdekat dari posisi head saat ini; sangat efektif memotong jarak tempuh, tetapi rentan **starvation** bagi request di ujung jauh jika request baru terus masuk di area tengah.',
          '**SCAN (Elevator Algorithm)** menyapu ke satu arah hingga menyentuh ujung silinder (`0` atau `max`) sambil melayani seluruh permintaan searah, lalu berbalik arah. **C-SCAN (Circular SCAN)** membuat waktu tunggu lebih seragam dengan langsung kembali ke ujung awal tanpa melayani siapa pun di perjalanan balik (memperlakukan silinder sebagai daftar melingkar). **LOOK** dan **C-LOOK** merupakan versi praktis yang berbalik langsung pada request terjauh tanpa perlu menabrak silinder kosong di ujung `0` atau `max`.'
        ],
        tables: [
          {
            title: 'Hasil Benchmark Soal UAS 2025/2026 (Silinder 0–99, Head = 40, Queue: 10, 15, 20, 55, 75, 90)',
            headers: ['Algoritma', 'Urutan Layanan', 'Total Pergerakan Head', 'Karakteristik Utama'],
            rows: [
              ['SSTF', '40 → 55 → 75 → 90 → 20 → 15 → 10', '130 silinder', 'Lokal optimal, berisiko starvation di beban berat'],
              ['SCAN (Naik → 99)', '40 → 55 → 75 → 90 → 99 → 20 → 15 → 10', '148 silinder', 'Bebas starvation; jika awal turun ke 0 totalnya 130'],
              ['C-SCAN (Naik → 99 → 0)', '40 → 55 → 75 → 90 → 99 → 0 → 10 → 15 → 20', '178 silinder (atau 79 tanpa lompatan balik)', 'Wait time paling seragam karena selalu satu arah']
            ],
            footnote: 'Catatan UAS 25/26 No. 2e: Untuk kebutuhan real-time, SCAN unggul atas SSTF karena bebas starvation dan memberi batas waktu tunggu (worst-case latency) yang jauh lebih terprediksi.'
          }
        ],
        examTraps: [
          {
            title: 'Arah Awal & Lompatan Balik C-SCAN di Ujian',
            detail:
              'Jika soal UAS tidak menyebutkan arah gerak head sebelumnya (naik ke max atau turun ke 0), nyatakan asumsi arahmu secara eksplisit sebelum menghitung! Untuk C-SCAN, pastikan menyebut jarak lompatan balik (misal 99 → 0) apakah ikut dihitung (konvensi diagram buku Silberschatz) atau diabaikan.'
          }
        ]
      },
      {
        id: 'ms-raid-management',
        title: 'Storage Management, Attachment & Level RAID',
        paragraphs: [
          'Sebelum menyimpan file, disk melewati **low-level/physical formatting** (membagi sektor + header/ECC) dan **logical formatting** (membuat struktur file system dan mengelompokkan blok menjadi **cluster**). Sebagian disk atau file khusus dapat dialokasikan sebagai **swap space**—di mana partisi mentah (*raw partition*) lebih cepat daripada file di dalam file system karena menghindari overhead metadata direktori. Media storage terhubung melalui **Host-attached** (SATA/NVMe/USB/Fibre Channel), **NAS** (berbagi berkas lewat jaringan via NFS/CIFS), **SAN** (storage array berkecepatan tinggi di jaringan dedicated dengan LUN masking), atau **Cloud/Object Storage** berbasis API.',
          '**RAID (Redundant Array of Independent Disks)** menyusun banyak disk sebagai satu unit logis untuk mendongkrak **reliability** lewat redundansi maupun **throughput** lewat **striping**. Jika disk mengalami rusak fisik, keberadaan **hot spare** otomatis menimpa disk rusak dan memperkecil **Mean Time to Repair (MTTR)**.'
        ],
        tables: [
          {
            title: 'Perbandingan Level RAID Sesuai Slide Silberschatz',
            headers: ['Level', 'Skema', 'Toleransi Kegagalan Disk', 'Kapasitas Efektif (N Disk)'],
            rows: [
              ['RAID 0', 'Block striping murni', '0 disk (1 disk mati = seluruh array hilang)', '100% (N)'],
              ['RAID 1', 'Mirroring / shadowing penuh', '1 disk per pasangan mirror', '50% (N / 2)'],
              ['RAID 4', 'Block-interleaved + 1 dedicated parity disk', '1 disk (parity disk jadi bottleneck write)', '(N - 1) / N'],
              ['RAID 5', 'Block-interleaved distributed parity (P tersebar)', '1 disk secara merata tanpa bottleneck 1 disk', '(N - 1) / N'],
              ['RAID 6', 'Dual redundancy (parity P + Q)', 'Hingga 2 disk gagal bersamaan', '(N - 2) / N'],
              ['RAID 1+0 vs 0+1', '1+0 = stripe of mirrors; 0+1 = mirror of stripes', '1+0 lebih tangguh terhadap gagal disk kedua di pasang berbeda', '50% (N / 2)']
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'io-systems',
    number: '04',
    shortTitle: 'I/O Systems',
    title: 'I/O Systems: Hardware, Polling vs Interrupt vs DMA & Kernel Subsystem',
    sourceSlides: ['IOSystems.pdf', 'CONTOH SOAL UAS 24/25'],
    uasBadge: 'UAS 2024/2025',
    intinyaGini: [
      'CPU berkomunikasi dengan perangkat I/O melalui port/memory-mapped registers di device controller menggunakan tiga mekanisme bertingkat efisiensi: Polling (busy-wait), Interrupt-driven I/O, dan Direct Memory Access (DMA).',
      'DMA membebaskan CPU dari tugas memindahkan byte satu per satu: OS cukup menyiapkan command block, lalu DMA mengambil alih bus (cycle stealing), memindahkan seluruh blok langsung ke RAM, dan membangkitkan hanya SATU interrupt di akhir.',
      'Di sisi perangkat lunak, kernel I/O subsystem membakukan interface perangkat (block, character, socket) melalui device driver, sekaligus mengoptimalkan I/O lewat buffering, caching, spooling, dan blocking/nonblocking/async I/O.'
    ],
    simulatorId: 'os-io-systems',
    simulatorTitle: 'Simulator Mekanisme Polling, Interrupt & 6-Step DMA',
    simulatorCaption:
      'Ikuti alur Flowchart Interrupt I/O (UAS 2024/2025) dan 6 langkah DMA Transfer serta bandingkan siklus CPU yang tersita.',
    sections: [
      {
        id: 'io-hardware-mechanisms',
        title: 'Polling, Interrupt-Driven I/O & 6-Step DMA',
        analogy:
          'Polling seperti menelepon kurir setiap lima detik menanyakan apakah paket sudah sampai (CPU macet total). Interrupt ibarat kurir menekan bel rumah sekali paket tiba di teras sehingga penghuni bebas mengerjakan hal lain sembari menunggu. DMA ibarat mempekerjakan asisten gudang untuk langsung memindahkan 100 kardus ke ruang tamu dan hanya melapor satu kali setelah seluruh kardus beres.',
        paragraphs: [
          'Setiap perangkat keras memiliki **device controller** dengan register status, control, data-in, dan data-out yang diakses CPU lewat instruksi I/O langsung atau **memory-mapped I/O**. Pada metode **Polling**, CPU berputar dalam loop busy-wait membaca `busy bit` status register. Metode ini hanya masuk akal bila perangkat super cepat; untuk perangkat lambat, jutaan siklus CPU terbuang percuma.',
          'Pada **Interrupt-Driven I/O**, setelah mengirim perintah ke controller, CPU beralih mengerjakan proses lain. Selesai membaca/menulis, controller membangkitkan sinyal pada **interrupt-request line (IRQ)** yang selalu diperiksa CPU setiap akhir instruksi. CPU segera menyimpan konteks saat ini, mencari alamat handler pada **interrupt vector table**, mengeksekusi Interrupt Service Routine (ISR), lalu memulihkan konteks proses asal. Mekanisme interrupt/trap juga dipakai untuk **system call** (memaksa I/O selalu lewat OS demi **I/O protection**) serta exception seperti page fault.',
          'Untuk transfer berkapasitas besar (seperti membaca blok disk), interrupt tiap byte tetap terlalu mahal. Solusinya adalah **Direct Memory Access (DMA)**: CPU menuliskan **DMA command block** (alamat sumber/tujuan, mode baca/tulis, jumlah byte) ke DMA controller, lalu controller menjadi *bus master* sementara (**cycle stealing**) guna menyalin data langsung antara perangkat dan RAM. CPU baru menerima **satu kali interrupt** ketika `Count = 0`.'
        ],
        notations: [
          {
            id: 'io-interrupt-flowchart',
            title: 'Alur Flowchart Mekanisme Interrupt I/O (Pola UAS 2024/2025)',
            variant: 'uas-pattern',
            badge: 'Flowchart UAS',
            code: `[CPU / Device Driver]
   └─> Tulis command baca/tulis ke register Device Controller
   └─> CPU melanjutkan eksekusi proses user lain (tidak busy-wait)
         │
         ▼  (Paralel: Device Controller menjalankan operasi I/O)
[Device Controller]
   └─> Operasi I/O selesai -> Aktifkan sinyal Interrupt-Request Line (IRQ)
         │
         ▼  (CPU cek IRQ line tiap selesai 1 instruksi)
[CPU Hardware & Kernel]
   └─> Simpan registers & PC saat ini (Context Save)
   └─> Lookup Interrupt Vector Table -> Lompat ke Interrupt Handler (ISR)
   └─> ISR salin/proses status I/O & beri sinyal ACK ke controller
   └─> Return from Interrupt (IRET): pulihkan context proses semula`
          }
        ],
        examTraps: [
          {
            title: 'Apakah DMA Menghilangkan Peran CPU Sepenuhnya?',
            detail:
              'Tidak 100%! CPU tetap menginisialisasi DMA command block di awal dan menangani 1× interrupt penyelesaian di akhir, plus mengalami sedikit penundaan bus sesaat (cycle stealing) ketika berebut akses RAM dengan DMA. Keuntungannya tetap sangat besar karena pergerakan seluruh byte tidak melewati register CPU.'
          }
        ]
      },
      {
        id: 'io-interface-subsystem',
        title: 'Klasifikasi Perangkat, Blocking/Async I/O & Kernel Subsystem',
        paragraphs: [
          'Lapisan **device driver** menyembunyikan kekhasan perangkat keras sehingga kernel melihat tiga kategori antarmuka seragam: **Block devices** (disk dengan operasi read/write/seek per blok dan mendukung DMA), **Character devices** (keyboard/mouse/serial dengan stream `get()`/`put()` per karakter), dan **Network devices** (antarmuka **socket**). Untuk kontrol perangkat spesifik seperti mengubah pengaturan hardware atau timer, UNIX menyediakan jalur khusus `ioctl()`.',
          'Dari sisi sinkronisasi pemanggil, **Blocking I/O** membekukan proses hingga data siap; **Nonblocking I/O** langsung kembali secepat mungkin membawa seberapa pun data yang tersedia saat itu; dan **Asynchronous I/O** langsung mengembalikan kendali saat operasi baru dimulai di latar belakang lalu memberi sinyal ke proses setelah transfer tuntas seluruhnya.',
          'Subsistem I/O kernel menyertakan empat layanan kunci: **Scheduling** (menata ulang urutan antrian per perangkat agar cepat dan adil), **Buffering** (menyimpan data sementara di RAM guna mengatasi perbedaan kecepatan, perbedaan ukuran blok, dan menjaga **copy semantics** ketika user buffer dimodifikasi sesudah `write()` dipanggil), **Caching** (menyimpan salinan data cepat di memori), serta **Spooling** (menampung antrian output pada perangkat eksklusif satu tugas seperti printer agar proses lain tetap bisa lanjut bekerja dan terhindar dari deadlock reservasi perangkat).'
        ],
        tables: [
          {
            title: 'Perbandingan Buffering, Caching & Spooling',
            headers: ['Konsep', 'Fungsi Utama', 'Apakah Hanya Salinan?', 'Contoh Nyata'],
            rows: [
              ['Buffering', 'Penyangga sementara saat transfer antar perangkat beda kecepatan/ukuran', 'Bisa menjadi satu-satunya salinan sementara selama transfer', 'Double buffer jaringan / copy semantics write()'],
              ['Caching', 'Memori cepat menyimpan ulang data yang sudah ada di storage lambat', 'YA — selalu hanya salinan; master ada di storage', 'Page cache / disk block cache'],
              ['Spooling', 'Antrian kerja terpisah untuk perangkat yang tidak bisa dipakai bersama secara serentak', 'Menyimpan file output antrean utuh sebelum dicetak/dikirim', 'Print spooler untuk beberapa dokumen bersamaan']
            ]
          }
        ]
      }
    ]
  }
];
