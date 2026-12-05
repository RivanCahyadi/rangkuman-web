import type { Chapter } from '../../../types/course';

export const osChaptersPart2: Chapter[] = [
  {
    id: 'file-system-interface',
    number: '05',
    shortTitle: 'File System Interface',
    title: 'File System Interface: File Concept, Direktori, Mounting & Proteksi UNIX',
    sourceSlides: ['File-System-Interface.pdf', 'K2 Deck: File-System Interface', 'CONTOH SOAL UAS 25/26'],
    uasBadge: 'UAS 25/26 No. 3',
    intinyaGini: [
      'File adalah ruang alamat logis berurutan yang dikenali lewat atribut (nama, tipe, lokasi, ukuran, proteksi) dan dikelola dengan operasi open/read/write/seek melalui system-wide dan per-process open-file table.',
      'Struktur direktori berkembang dari Single-Level dan Two-Level hingga Tree-Structured dan Acyclic-Graph (berbagi file via hard link dan symbolic link dengan pengawasan reference count agar bebas dangling pointer).',
      'Evaluasi izin UNIX (rwx untuk Owner/Group/Others) bersifat FIRST-MATCH: jika user adalah Owner, pengecekan berhenti di bit Owner tanpa pernah turun ke Group maupun Others — jebakan klasik UAS 2025/2026!'
    ],
    simulatorId: 'os-fs-interface',
    simulatorTitle: 'Simulator UNIX Permission (UAS 25/26) & Hard/Sym Link',
    simulatorCaption:
      'Uji evaluasi first-match Owner/Group/Others dengan preset UAS 2025/2026 (fileA, fileB, fileC), chgrp, chmod a-x, serta efek unlink hard link vs symlink.',
    sections: [
      {
        id: 'fsi-concept-access',
        title: 'Konsep File, Open-File Table & Metode Akses',
        analogy:
          'Bayangkan berkas di perpustakaan besar: sebelum terus-menerus mencari ke rak gudang setiap kali membaca satu paragraf (boros biaya), petugas mencatat nomor rak di buku pinjaman meja depan (open-file table) sehingga pembaca tinggal menyebutkan nomor pinjam singkat (file descriptor).',
        paragraphs: [
          'Dari sudut pandang pengguna, **file** adalah unit penyimpanan logis terkecil berisi deretan byte yang diberi nama, tipe, lokasi, ukuran, proteksi, dan waktu modifikasi. Informasi file disimpan dalam struktur **directory** di disk. Enam operasi dasar meliputi create, write, read, reposition (*seek*), delete, dan truncate.',
          'Agar tidak terus-menerus mencari direktori tiap operasi `read()`/`write()`, OS menyediakan `open()` dan memelihara dua tabel di memori: **per-process open-file table** (menyimpan posisi baca saat ini, hak akses proses, serta pointer) dan **system-wide open-file table** (menyimpan **open-file count** serta salinan atribut lokasi disk). File baru boleh dihapus dari memori saat semua proses menutupnya (**open count = 0**). Beberapa OS juga mendukung **shared/exclusive file locking** (mandatory pada Windows, advisory pada UNIX).',
          'Akses isi file terdiri atas **Sequential Access** (baca berurutan dengan penunjuk posisi maju otomatis; sangat umum di tape maupun stream), **Direct (Relative) Access** (lompat langsung ke blok ke-`n` secara acak — sequential access dapat disimulasikan di atas direct access!), dan metode terindeks seperti **ISAM**.'
        ]
      },
      {
        id: 'fsi-directory-mounting',
        title: 'Struktur Direktori, Hard vs Symbolic Link & Mounting',
        paragraphs: [
          'Evolusi organisasi direktori dimulai dari **Single-Level Directory** (semua file satu folder global — rawan bentrok nama) dan **Two-Level Directory** (satu direktori khusus per user — menyelesaikan bentrok nama, namun masih kaku untuk berbagi berkas), menuju **Tree-Structured Directories** yang memungkinkan subdirektori bersarang memakai **absolute path** dan **relative path**.',
          'Untuk berbagi berkas atau folder tanpa menduplikasi data fisik, **Acyclic-Graph Directories** memakai mekanisme **link**. Pada **Hard Link**, entri direktori baru menunjuk langsung ke **inode** yang sama dan menaikkan `link_count`; file baru benar-benar dihapus bila semua tautan di-unlink hingga `link_count = 0`. Pada **Symbolic Link (Symlink)**, entri hanya menyimpan teks *pathname* target; bila file asli dihapus, symlink menjadi *dangling pointer*. Adapun **General Graph Directory** mengizinkan siklus sehingga butuh deteksi siklus atau garbage collection agar penelusuran tidak looping tak berujung.',
          'Layaknya file harus dibuka sebelum dipakai, sebuah partisi/device baru juga harus melewati proses **mounting** ke suatu **mount point** (direktori kosong pada hierarki sistem file yang sudah aktif) agar dapat diakses seragam di bawah satu pohon direktori.'
        ],
        tables: [
          {
            title: 'Perbandingan Hard Link vs Symbolic Link (Soft Link)',
            headers: ['Aspek', 'Hard Link', 'Symbolic Link (Symlink)'],
            rows: [
              ['Target yang ditunjuk', 'Langsung ke nomor Inode (sama)', 'Menyimpan string path menuju file/folder asal'],
              ['Efek jika file asli dihapus (`rm`)', 'Data TETAP ADA selama link_count > 0', 'Symlink patah (Dangling / ENOENT)'],
              ['Lintas Partisi / File System?', 'Tidak bisa (inode lokal per partisi)', 'Bisa lintas partisi bahkan ke remote NFS'],
              ['Untuk direktori?', 'Dilarang pada mayoritas UNIX (cegah cycle)', 'Diizinkan secara aman']
            ]
          }
        ]
      },
      {
        id: 'fsi-protection-unix',
        title: 'Proteksi File UNIX & Evaluasi First-Match (UAS 2025/2026)',
        paragraphs: [
          'Sistem file multi-user mengendalikan enam operasi dasar: **Read, Write, Execute, Append, Delete, dan List**. UNIX mengompres daftar akses menjadi 9 bit (3 kelas: **Owner/User `u`**, **Group `g`**, **Others `o`**, masing-masing terdiri atas **`r` (4), `w` (2), `x` (1)**). Pada direktori, bit `r` mengizinkan listing nama isi (`ls`), `w` mengizinkan tambah/hapus file di dalamnya, dan `x` mengizinkan masuk atau melintasinya (`cd`).',
          'Aturan emas yang sering menjebak mahasiswa di ujian: evaluasi izin UNIX bersifat **First-Match (Berhenti pada kecocokan pertama)**. Pertama OS mengecek apakah `user == Owner`; jika YA, OS HANYA membaca 3 bit Owner lalu **BERHENTI** (sekalipun user itu juga anggota Group atau bit Others memberi izin lebih longgar!). Jika bukan Owner, baru cek apakah `user ∈ Group`; jika bukan keduanya, baru memakai bit **Others**.'
        ],
        notations: [
          {
            id: 'fsi-uas-perm-case',
            title: 'Bedah Kasus Asli UAS 2025/2026 No. 3 (UNIX Permission)',
            variant: 'uas-pattern',
            badge: 'UAS 2025/2026',
            code: `Grup: Ga = {u1, u3} | Gb = {u2, u4} | Gc = {u1, u2, u3}
fileA: Owner u1, Group Ga, Permission: rw- r-- --- (640)
fileB: Owner u2, Group Gc, Permission: -wx r-x r-- (354)
fileC: Owner u3, Group Gb, Permission: rwx r-x --- (750)

3a) File apa yg bisa DITULIS u1?
    -> fileA (u1=Owner -> rw- ada 'w') SAJA! (fileB: u1∈Gc -> r-x; fileC: others -> ---)
    Siapa yg bisa MEMBACA fileB?
    -> u1 (Gc: r-x), u3 (Gc: r-x), u4 (Others: r--).
    -> JEBAKAN: u2 GAGAL baca fileB! Walau u2 ∈ Gc (r-x), u2 == Owner -> berhenti di '-wx'!

3b) Group fileB diubah Gc -> Gb:
    -> u1 & u3 pindah ke Others (r--): kehilangan izin execute (x)!
    -> u4 pindah dari Others (r--) ke Group Gb (r-x): bertambah izin execute (x)!
    -> u2 tetap dievaluasi sebagai Owner (-wx): tidak berubah.

3c) Hilangkan seluruh izin execute pada fileC (rwx r-x --- -> rw- r-- ---):
    $ chmod a-x fileC    { atau $ chmod ugo-x fileC / oktal: $ chmod 640 fileC }`
          }
        ],
        examTraps: [
          {
            title: 'Jebakan "Owner Bisa Jatuh ke Group/Others"',
            detail:
              'Salah besar! Dalam sistem UNIX/Linux, seorang Owner (`u2`) yang bit pemiliknya hanya `-wx` TIDAK AKAN PERNAH diberikan izin baca dari Group `r-x` maupun Others `r--`. Pengecekan selalu berhenti pada kelas pertama yang cocok (`Owner -> Group -> Others`).'
          }
        ]
      }
    ]
  },
  {
    id: 'file-system-implementation',
    number: '06',
    shortTitle: 'File System Implementation',
    title: 'File System Implementation: VFS, Alokasi Blok, Free-Space & Recovery',
    sourceSlides: ['FileSystemImplementation.pdf', 'CONTOH SOAL UAS 24/25 & 13/14'],
    uasBadge: 'UAS 24/25 & 13/14',
    intinyaGini: [
      'Implementasi file system berlapis mulai dari logical file system (mengelola metadata/FCB/inode) hingga device driver; lapisan VFS memungkinkan banyak tipe file system (ext4, NTFS, NFS) diakses lewat system call yang sama.',
      'Tiga skema alokasi blok di disk—Contiguous, Linked (+ variasi FAT di RAM), dan Indexed (+ Combined UNIX Inode)—masing-masing menukar kecepatan random access, bebas external fragmentation, dan kemampuan file membesar.',
      'Kinerja dan ketahanan dijaga lewat Free-Space Bitmap/Linked List, Unified Buffer Cache agar terhindar dari double caching, serta Journaling (Log-Structured) untuk recovery cepat setelah crash.'
    ],
    simulatorId: 'os-fs-implementation',
    simulatorTitle: 'Simulator Alokasi Blok, Free-Space Bitmap & UNIX Inode',
    simulatorCaption:
      'Uji external fragmentation Contiguous, loncatan random-access Linked/FAT/Indexed, serta hitung kapasitas maksimum file UNIX Multi-Level Inode.',
    sections: [
      {
        id: 'fs-impl-layers',
        title: 'Struktur Berlapis, FCB, In-Memory Structures & VFS',
        analogy:
          'Virtual File System (VFS) bekerja seperti stopkontak adaptor universal di bandara: apa pun bentuk colokan internal perangkatnya (ext4 lokal, FAT32 USB, atau NFS dari server seberang jaringan), aplikasi user tetap cukup memanggil colokan yang seragam (`open()`, `read()`, `write()`).',
        paragraphs: [
          'Pada penyimpanan sekunder, volume menyimpan **boot control block** (informasi boot OS, misal *boot block* di UFS atau *partition boot sector* di NTFS), **volume control block** (detail jumlah/ukuran blok bebas, disebut **superblock** pada UFS atau *Master File Table* pada NTFS), struktur direktori, serta **File Control Block (FCB)** per berkas (di UNIX disebut **inode**).',
          'Di dalam kernel, **Virtual File System (VFS)** berdiri sebagai antarmuka berorientasi objek yang memisahkan system call POSIX generik dari implementasi konkret tiap file system lokal maupun jaringan (seperti **NFS** yang bekerja *stateless* di v3 via RPC dan XDR). Untuk mempercepat pencarian entri direktori, kernel memadukan daftar linier dengan **hash table** serta cache pencarian nama direktori.'
        ]
      },
      {
        id: 'fs-impl-allocation',
        title: 'Tiga Metode Alokasi Blok Disk & Skema Combined UNIX Inode',
        paragraphs: [
          '**Contiguous Allocation** menempatkan seluruh blok file berurutan di disk sehingga direktori cukup menyimpan `(start_block, length)`. Akses sekuensial dan random access (`start + k`) super cepat dengan `1×` disk I/O, tetapi sangat rentan **external fragmentation** dan file sulit tumbuh tanpa realokasi atau memakai **extents** (gabungan beberapa potongan kontigu).',
          '**Linked Allocation** menautkan blok-blok file yang boleh tersebar di mana saja via pointer di tiap blok data—menghilangkan external fragmentation dan file bebas bertumbuh. Kelemahannya: tidak mendukung random access yang cepat (butuh `k+1` baca disk untuk blok ke-`k`), ada ruang pointer di blok data, dan satu pointer rusak dapat memutus seluruh sisa berkas. Variasi **FAT (File-Allocation Table)** menarik seluruh pointer tersebut ke dalam satu tabel di awal volume (yang sering di-cache di RAM), membuat random access jauh lebih praktis.',
          '**Indexed Allocation** mengumpulkan seluruh pointer blok data sebuah file ke dalam satu **index block** khusus sehingga mendukung random access cepat tanpa external fragmentation, meski menyisakan overhead minimal 1 index block meski file kecil. Untuk mendukung berkas kecil sekaligus berkas terabyte secara efisien, UNIX memakai skema **Combined Inode**: `12` pointer **direct** + `1` **single indirect** + `1` **double indirect** + `1` **triple indirect**.'
        ],
        tables: [
          {
            title: 'Perbandingan 3 Metode Alokasi Blok Disk (Kisi-Kisi UAS 2024/2025 No. 1)',
            headers: ['Metode', 'Kelebihan Utama', 'Kekurangan Utama', 'Biaya Random Access Blok ke-k'],
            rows: [
              ['Contiguous', 'Random & sequential access sangat cepat; metadata super ringkas', 'External fragmentation; ukuran file sulit bertambah', '1× baca disk (langsung start + k)'],
              ['Linked (+ FAT)', 'Bebas external fragmentation; ukuran file dinamis; variasi FAT cepat jika tabel di RAM', 'Linked asli buruk di random access; overhead pointer & rentan putus pointer', 'Linked: k+1× baca disk (FAT: 1× setelah lookup RAM)'],
              ['Indexed (+ Multi-level)', 'Mendukung random access tanpa external fragmentation; fleksibel dari file kecil hingga raksasa', 'Overhead ruang untuk index block (wasted pada file 1 blok)', '2× (1 level) hingga 4× baca disk (triple indirect)']
            ]
          }
        ],
        notations: [
          {
            id: 'fs-impl-inode-math',
            title: 'Perhitungan Ukuran Maksimum File Combined UNIX Inode (UAS 2013/2014)',
            variant: 'uas-pattern',
            badge: 'Rumus Inode',
            code: `Diketahui (UAS 2013/2014):
  12 direct, 1 single indirect, 1 double indirect, 1 triple indirect
  Ukuran blok B = 8 KB = 8.192 bytes | Ukuran alamat pointer P = 4 bytes

Langkah 1 — Hitung banyak alamat pointer per blok (N):
  N = B / P = 8.192 / 4 = 2.048 alamat pointer

Langkah 2 — Jumlah blok data tiap level:
  • Direct          = 12 blok                          (= 96 KB)
  • Single Indirect = 2.048 blok                       (= 16 MB)
  • Double Indirect = 2.048^2 = 4.194.304 blok         (= 32 GB)
  • Triple Indirect = 2.048^3 = 8.589.934.592 blok     (= 64 TB)

Total Maksimum File = (12 + N + N^2 + N^3) × B ≈ 64,03 TB!`
          }
        ]
      },
      {
        id: 'fs-impl-freespace-recovery',
        title: 'Free-Space Management, Unified Buffer Cache & Journaling',
        paragraphs: [
          'Untuk melacak blok bebas, metode **Bit Vector (Bitmap)** memakai 1 bit per blok (`0 = free`, `1 = occupied`), sehingga sangat mudah mencari blok kontigu sekaligus efisien (`32 KB` untuk disk 1 GB berblok 4 KB). Alternatifnya adalah **Linked Free List** (bersama variasi **Grouping** dan **Counting**) yang tidak butuh tabel tambahan di awal disk namun lambat mencari blok berurutan. Saat memperbarui bitmap, OS wajib menulis bitmap ke disk SEBELUM/konsisten dengan blok memori agar saat mati listrik tidak ada blok terpakai yang tetap tercatat bebas (`0` di disk).',
          'Agar tidak memboroskan RAM akibat menumpuk salinan file yang sama dua kali pada *page cache* (untuk `mmap()`) dan *buffer cache* (untuk `read()`/`write()` biasa), OS modern memakai **Unified Buffer Cache**. Sementara untuk melindungi konsistensi metadata dari crash mendadak tanpa pemindaian `fsck` berjam-jam, dipakai **Log-Structured / Journaling File System**: setiap perubahan metadata dicatat ke log transaksi dulu; jika crash terjadi, sistem tinggal me-replay transaksi yang sudah committed pada journal.'
        ]
      }
    ]
  },
  {
    id: 'protection',
    number: '07',
    shortTitle: 'Protection',
    title: 'Protection: Least Privilege, Domains, Access Matrix, ACL, Capability & Revocation',
    sourceSlides: ['Protection.pdf', 'K2 Deck: Protection', 'CONTOH SOAL UAS 25/26 & 24/25'],
    uasBadge: 'UAS 25/26 No. 4',
    intinyaGini: [
      'Protection adalah mekanisme pengendalian akses proses terhadap objek sesuai policy (memisahkan mechanism dari policy) berlandaskan Principle of Least Privilege dan privilege separation (real vs effective UID via setuid).',
      'Model abstrak Access Matrix memetakan baris Domain terhadap kolom Object (termasuk hak khusus owner, copy `*`, control, dan transfer); implementasi praktisnya memotong matriks menjadi Access Control List (per kolom/objek) atau Capability List (per baris/domain).',
      'Pencabutan hak akses (Revocation) pada ACL bersifat langsung dan mudah, sedangkan pada Capability List membutuhkan skema khusus (Reacquisition, Back-pointers, Indirection via global table, atau Keys/Lock-Key) serta perlindungan agar proses tak dapat memalsukan capability-nya.'
    ],
    simulatorId: 'os-protection',
    simulatorTitle: 'Simulator Access Matrix, ACL/Capability, Revocation & Rings',
    simulatorCaption:
      'Uji pemotongan ACL vs Capability List, pencabutan hak P2 pada F1 (UAS 2025/2026), copy (*), UNIX setuid, dan Multics Rings.',
    sections: [
      {
        id: 'prot-principles-domains',
        title: 'Principle of Least Privilege & Protection Domains',
        analogy:
          'Pegawai kasir hanya diberi kunci laci uang tunai, bukan kunci brankas pusat maupun ruang server. Jika kunci kasir dicuri atau disalahgunakan, kerusakan terkurung hanya pada laci kasir tersebut—itulah Principle of Least Privilege.',
        paragraphs: [
          '**Protection** memastikan setiap objek (hardware seperti CPU/memori maupun software seperti file/process/semaphore) hanya dapat diakses oleh subjek yang berwenang dengan operasi yang sah. Prinsip panduannya adalah **Principle of Least Privilege**: setiap program, user, dan komponen sistem hanya diberi hak akses seminimal mungkin yang cukup untuk menuntaskan tugasnya, membatasi dampak bila terjadi pelanggaran atau bug.',
          'Subjek berjalan di dalam sebuah **Protection Domain**, yakni himpunan pasangan `<object-name, rights-set>`. Pada **UNIX**, domain diikat pada **user-id**, dilengkapi mekanisme **privilege separation** memakai `uid` (Real UID) dan `euid` (Effective UID). Saat berkas ber-bit **`setuid`** (seperti `/usr/bin/passwd`) dijalankan, `euid` sementara berubah menjadi pemilik berkas (root) lalu direset setelah eksekusi selesai. Pada sistem **Multics**, domain disusun secara hierarkis dalam bentuk cincin konsentris (**Protection Rings**): jika `j < i`, maka `D_i ⊆ D_j` (ring lebih dalam memiliki semua hak ring lebih luar + hak ekstra).'
        ]
      },
      {
        id: 'prot-access-matrix-acl-cl',
        title: 'Access Matrix: ACL vs Capability List & Keamanan Capability',
        paragraphs: [
          'Model umum proteksi digambarkan lewat **Access Matrix**: baris mewakili **Domain**, kolom mewakili **Object**, dan sel `Access(i, j)` berisi daftar hak yang dipegang `D_i` atas `O_j`. Empat hak khusus membuat matriks bersifat dinamis: **`owner`** (berhak menambah/menghapus hak apa pun di kolom objek tersebut), **copy (`*`)** (hak menyalin suatu operasi ke domain lain pada kolom yang sama), **`control`** (pada kolom objek berupa Domain, memberi hak memodifikasi baris domain target), serta **`transfer`** (berpindah dari `D_i` ke `D_j`).',
          'Menyimpan Access Matrix penuh sebagai tabel utuh tidak praktis karena sangat jarang (*sparse matrix*). Maka lahirlah dua implementasi utama (memisahkan *mechanism* milik OS dari *policy* milik pemilik data): **Access Control List (ACL)** mengiris matriks **per kolom** (setiap objek menyimpan daftar domain beserta haknya, seperti tabel izin POSIX/Linux), sedangkan **Capability List (CL)** mengiris matriks **per baris** (setiap domain/proses membawa daftar "tiket/kunci" atau *capability* berisi objek dan operasi yang diizinkannya).',
          'Karena capability bertindak sebagai tiket akses, OS wajib mencegah proses jahat memalsukan atau mengedit Capability List miliknya sendiri (Pola **UAS 2025/2026 No. 4c**): (1) **Memori terproteksi kernel** (Capability List disimpan di ruang kernel/tabel proses dan hanya dimanipulasi lewat system call OS, sehingga user space cuma memegang indeks integer seperti *file descriptor*), (2) **Tagged architecture** pada hardware (tiap word memori diberi tag bit khusus yang membedakan data biasa dari capability dan tak bisa ditimpa instruksi user biasa), atau (3) **Proteksi kriptografis / MAC** pada sistem terdistribusi.'
        ],
        tables: [
          {
            title: 'Perbandingan ACL vs Capability List (Kisi-Kisi UAS 2025/2026 No. 4a)',
            headers: ['Dimensi', 'Access Control List (ACL)', 'Capability List (CL)'],
            rows: [
              ['Orientasi Pemotongan Matrix', 'Irisan KOLOM (disimpan bersama setiap Object)', 'Irisan BARIS (dipegang oleh setiap Domain / Process)'],
              ['Analogi Dunia Nyata', 'Daftar tamu di pintu ruangan (dicek tiap masuk)', 'Tiket VIP / kunci fisik yang dibawa langsung oleh pengunjung'],
              ['Mekanisme Cek Akses', 'OS mengecek identitas domain terhadap daftar pada objek', 'Proses cukup menunjukkan capability valid saat memanggil operasi'],
              ['Kebutuhan Revocation', 'Sangat mudah & langsung (tinggal hapus entri pada ACL objek)', 'Sulit; tiket bisa tersebar sehingga butuh metode khusus']
            ]
          }
        ]
      },
      {
        id: 'prot-revocation',
        title: 'Revocation of Access Rights (UAS 2025/2026 No. 4b)',
        paragraphs: [
          'Ketika izin suatu domain harus dicabut di tengah eksekusi—misalnya proses `P1` mewariskan izin baca `F1` kepada proses anak `P2`, lalu hak `P2` perlu ditarik tanpa mengganggu `P1`—sistem berhadapan dengan masalah **Revocation**.',
          'Pada **ACL**, revocation bersifat **sederhana dan langsung (immediate)**: hapus saja baris izin `P2` di ACL milik `F1`. Pada **Capability List**, tiket tersebar di berbagai domain sehingga dibutuhkan satu dari empat teknik: **Reacquisition** (capability dihapus berkala dan proses harus meminta ulang), **Back-pointers** (objek menyimpan daftar penunjuk balik ke seluruh domain pemegang tiketnya untuk ditarik selektif), **Indirection** (capability menunjuk ke entri perantara pada global table bukan langsung ke objek, sehingga tinggal memutus satu entri milik `P2` di global table), atau **Keys / Lock-Key** (capability membawa nilai *key* unik dan objek menyimpan daftar *lock* sah; mencabut `P2` cukup mengganti lock atau menghapus kecocokan key `P2` dari daftar lock objek).'
        ],
        notations: [
          {
            id: 'prot-uas-revocation',
            title: 'Checklist Jawaban UAS 2025/2026 No. 4 (ACL, Revocation & Anti-Tamper CL)',
            variant: 'uas-pattern',
            badge: 'UAS 2025/2026',
            code: `Kasus 4b: P1 punya read(F1), write(F2); P2 mewarisi dari P1 -> cabut read(F1) milik P2 saja!
  • Jika pakai ACL: hapus entri P2 pada ACL F1 (selective & immediate).
  • Jika pakai Capability List (pilih 2 metode):
    1) Indirection: Arahkan capability P2 lewat entri khusus pada global object table; putus pointer entri tsb tanpa menyentuh entri milik P1.
    2) Keys / Back-pointers: Pasang key unik per capability atau simpan back-pointer dari F1 ke setiap pemegang tiket untuk dicabut selektif.

Kasus 4c: 2 cara mencegah proses jahat memodifikasi Capability List miliknya:
  1) Simpan Capability List sepenuhnya di Kernel Space (tabel khusus OS); proses hanya memegang handle/descriptor tak bermakna tanpa validasi kernel.
  2) Gunakan Tagged Hardware Memory (tag bit hardware menandai blok capability read-only terhadap instruksi user) / tanda tangan kriptografis.`
          }
        ]
      }
    ]
  },
  {
    id: 'security',
    number: '08',
    shortTitle: 'Security',
    title: 'Security: Ancaman Program & Jaringan, Kriptografi, Autentikasi & Pertahanan',
    sourceSlides: ['Security.pdf', 'K2 Deck: Security', 'CONTOH SOAL UAS 20/21 & 11/12'],
    uasBadge: 'UAS 20/21 & 25/26 4d',
    intinyaGini: [
      'Keamanan sistem melindungi empat pilar utama (Confidentiality, Integrity, Availability, dan Authenticity) terhadap empat kategori ancaman: Interception, Interruption, Modification, dan Fabrication — ditopang lapisan fisik, manusia, OS, dan jaringan.',
      'Ancaman program (Buffer Overflow/Stack Smashing, Trojan, Logic Bomb, Virus) dan ancaman jaringan (Worm, Port Scanning, DoS, Sniffing, Spoofing, MITM) menuntut pertahanan berlapis (Defense in Depth) yang mencakup proteksi memori (ASLR/NX), autentikasi salted password, dan firewall.',
      'Kriptografi menyediakan blok penyusun keamanan: Symmetric (AES cepat, tantangan distribusi kunci) vs Asymmetric/RSA (Public/Private key untuk enkripsi maupun Digital Signature), ditopang Hash satu arah, MAC, Digital Certificate (CA), dan TLS.'
    ],
    simulatorId: 'os-security',
    simulatorTitle: 'Simulator Buffer Overflow, RSA/Signature, Salted Hash & Firewall',
    simulatorCaption:
      'Uji penimpaan stack return-address pada strcpy(buf[8]), hitung RSA enkripsi vs digital signature (N=91), uji salt password, dan filter paket DMZ.',
    sections: [
      {
        id: 'sec-threats-cia',
        title: 'Masalah Keamanan, CIA Triad & Ancaman Program/Jaringan',
        analogy:
          'Keamanan ibarat menjaga brankas bank dengan pertahanan berlapis: tembok beton fisik (Physical), verifikasi pegawai jujur (Human), pintu kunci otomatis internal (OS), dan pos jaga gerbang jalan masuk (Network). Bila satu lapis jebol, lapis berikutnya masih menahan.',
        paragraphs: [
          'Menurut slide & soal **UAS Modul 4 (IF2130)**, ancaman keamanan diklasifikasikan berdasarkan target pelanggarannya: **Interception** mengancam **Confidentiality** (penyadapan agar rahasia terbaca pihak tak berhak), **Interruption** mengancam **Availability** (perusakan/pemutusan layanan seperti DoS), **Modification** mengancam **Integrity** (pengubahan data secara ilegal, misal menimpa file), dan **Fabrication** mengancam **Authenticity** (menyisipkan objek/pesan palsu ke sistem). Pembajakan software (*theft of service*) juga merusak kontrol akses.',
          'Ancaman level program meliputi **Trojan Horse** (program tampak normal namun menyembunyikan aksi jahat), **Trap Door / Backdoor**, **Logic Bomb**, dan **Buffer Overflow (Stack Smashing)**. Pada program C yang memanggil `strcpy()` tanpa cek batas ke buffer stack `buf[8]`, payload berlebih menimpa *Saved Frame Pointer* dan **Return Address** di stack sehingga saat fungsi kembali (`ret`), CPU melompat mengeksekusi kode injeksi penyerang! Mitigasinya memakai bounds checking, compiler canary, **ASLR**, dan **non-executable stack (NX/DEP)**.',
          'Beda mendasar **Virus** vs **Worm** (sering muncul di UAS): **Virus** adalah fragmen kode yang menempel/menginfeksi program atau boot sector lain dan butuh host/tindakan user untuk menyebar, sedangkan **Worm** adalah program mandiri yang aktif menggandakan diri dan menyebar otomatis lewat celah jaringan (seperti Morris Worm via buffer overflow & `rsh`). Ancaman jaringan lainnya meliputi **Port Scanning**, **DoS / DDoS**, **Sniffing** (memantau paket jaringan), **Spoofing** (memalsukan alamat pengirim), dan **Man-in-the-Middle (MITM)**.'
        ],
        tables: [
          {
            title: 'Pemetaan Kategori Ancaman vs Pilar Keamanan (Pola Soal PG Modul 4)',
            headers: ['Ancaman / Serangan', 'Pilar Keamanan yang Terlanggar', 'Contoh Teknis di Slide'],
            rows: [
              ['Interception', 'Confidentiality (Kerahasiaan)', 'Packet sniffing, membaca file tanpa izin'],
              ['Interruption', 'Availability (Ketersediaan)', 'DoS/DDoS, memutus kabel/memenuhi antrian'],
              ['Modification', 'Integrity (Integritas)', 'Buffer overflow menimpa data, mengubah nilai aset'],
              ['Fabrication', 'Authenticity / Integritas pesan', 'Spoofing paket, menyisipkan catatan palsu']
            ]
          }
        ]
      },
      {
        id: 'sec-crypto-auth',
        title: 'Kriptografi (Simetris, Asimetris RSA, Hash, Digital Signature & TLS)',
        paragraphs: [
          '**Symmetric Encryption** (misal **AES**) memakai SATU kunci rahasia bersama `k` untuk enkripsi sekaligus dekripsi. Keunggulannya super cepat di hardware (AES-NI memproses gigabyte per detik), namun memiliki masalah besar pada **key distribution**: bagaimana mengirim kunci `k` lewat saluran yang tak aman?',
          '**Asymmetric (Public-Key) Encryption** (misal **RSA**) memberi tiap pihak sepasang kunci matematis terkait: **public key (`e, N`)** yang boleh disebar bebas, dan **private key (`d, N`)** yang dirahasiakan pemiliknya. Untuk **kerahasiaan**, pengirim mengenkripsi memakai **public key penerima**, sehingga hanya pemilik **private key** yang bisa membacanya. Namun RSA jauh lebih berat secara komputasi daripada AES, sehingga protokol seperti **TLS** memakai pertukaran kunci asimetris hanya di awal untuk menyepakati *session key* simetris.',
          '**Authentication** memverifikasi pengirim asli sekaligus membuktikan pesan tidak dimodifikasi: (1) **Hash Function** satu arah (`H(m)`) menghasilkan digest tetap (rentan diubah bila tanpa kunci); (2) **MAC** menggabungkan kunci simetris bersama pesan; (3) **Digital Signature** menandatangani digest hash menggunakan **private key pengirim** agar siapa pun dapat memverifikasinya dengan **public key pengirim**—memberi sifat *non-repudiation*. Untuk melawan **MITM Attack** pada distribusi public key, **Digital Certificate** berisi public key yang ditandatangani secara digital oleh **Certificate Authority (CA)** tepercaya.'
        ],
        notations: [
          {
            id: 'sec-rsa-worked',
            title: 'Contoh Lengkap Algoritma RSA dari Slide PDF & K2 Deck',
            badge: 'RSA Matematis',
            code: `Pilih dua prima: p = 7, q = 13
  N = p × q = 7 × 13 = 91
  φ(N) = (p - 1)(q - 1) = 6 × 12 = 72

Pilih kunci publik k_e yang relatif prima thd 72: misal k_e = 5
Cari k_d sehingga (k_e × k_d) mod 72 = 1  =>  k_d = 29  (5 × 29 = 145 = 2×72 + 1)

• Mode Enkripsi Kerahasiaan (pesan m = 69):
    Ciphertext c = 69^5 mod 91 = 62   (pakai Public Key penerima)
    Dekripsi   m = 62^29 mod 91 = 69  (pakai Private Key penerima)

• Mode Digital Signature (hash pesan h = 69):
    Signature  s = 69^29 mod 91       (ditandatangani Private Key pengirim)
    Verifikasi h' = s^5 mod 91 == 69  (diverifikasi siapa saja pakai Public Key)`
          }
        ]
      },
      {
        id: 'sec-user-auth-defense',
        title: 'Autentikasi Password (Salt), Firewall & Syarat Sistem Aman',
        paragraphs: [
          'Kredensial paling umum adalah password. OS tidak menyimpan password dalam plaintext, melainkan menyimpan hasil hash (di UNIX pada `/etc/shadow` yang hanya bisa dibaca `root`). Untuk menggagalkan serangan **dictionary attack** dan **rainbow table** (sekaligus menyamarkan jika dua user memilih password sama), OS membubuhkan string acak **salt** yang unik untuk setiap user sebelum di-hash.',
          'Pertahanan berlapis (**Defense in Depth**) diperkuat oleh **Firewall** yang memisahkan jaringan internal tepercaya (*Internal LAN*), zona setengah tepercaya (**DMZ** untuk web/mail server publik), dan internet luar; ditambah pembaruan patch rutin, audit logging, enkripsi disk, serta pemenuhan syarat sistem aman (Pola **UAS 2025/2026 No. 4d** & **2024/2025 No. 4**): autentikasi subjek valid, otorisasi terkendali berdasar *least privilege*, penjaminan kerahasiaan/integritas/ketersediaan (CIA), mekanisme enkripsi & pertahanan aktif, serta pemisahan *mechanism* dan *policy* yang dapat diaudit.'
        ],
        examTraps: [
          {
            title: 'Jangan Terbalik: Kunci pada Enkripsi vs Digital Signature RSA',
            detail:
              'Ingat pasangan fungsinya: (1) Untuk RAHASIA pesan → enkripsi pakai PUBLIC KEY penerima, dekripsi pakai PRIVATE KEY penerima. (2) Untuk TANDA TANGAN DIGITAL (authenticity + non-repudiation) → tanda tangani pakai PRIVATE KEY pengirim, verifikasi pakai PUBLIC KEY pengirim.'
          }
        ]
      }
    ]
  }
];
