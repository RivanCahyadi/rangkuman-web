import type { Chapter } from '../../../types/course';

export const chaptersPart1: Chapter[] = [
  {
    id: 'notasi-algoritma',
    number: '00',
    shortTitle: 'Panduan Notasi',
    title: 'Rangkuman Notasi Algoritma IF2110',
    sourceSlides: ['Semua Slide Minggu 9–15', 'CONTOH SOAL UAS 2025/2026'],
    uasBadge: 'Wajib Kuasai — UAS 100% Notasi Algoritma',
    intinyaGini: [
      'UAS IF2110 tidak memakai C++ ataupun C: semua jawaban ditulis murni dalam Notasi Algoritmik ITB (Header, Spesifikasi, KAMUS LOKAL, ALGORITMA).',
      'Bedakan panah kiri (←) untuk penugasan nilai ke variabel dengan panah kanan (→) untuk tipe kembalian dan perintah mengembalikan nilai di fungsi.',
      'Di soal UAS sering muncul dua gaya penamaan selektor (misalnya P↑.info vs Info(P) atau makeCons vs konso) — ikuti persis definisi yang tertulis di lembar soal.'
    ],
    simulatorId: 'notation-anatomy',
    simulatorTitle: 'Inspektor Anatomi Notasi Algoritma',
    simulatorCaption: 'Klik setiap bagian blok algoritma untuk melihat aturan main, makna simbol, dan padanan notasi Slide Baru vs UAS.',
    sections: [
      {
        id: 'notasi-struktur-blok',
        title: 'Anatomi Blok Program, Fungsi, dan Prosedur',
        analogy: 'Ibaratnya resep masakan yang rapi: bagian atas menjelaskan judul dan hasil yang dijanjikan (Spesifikasi), daftar bahan ada di KAMUS, dan langkah memasaknya dipisah jelas di ALGORITMA.',
        paragraphs: [
          'Setiap subprogram dalam notasi algoritmik ITB selalu terdiri dari empat bagian terstruktur: **Header** (nama, daftar parameter, tipe), **Spesifikasi** (komentar kurung kurawal berisi kontrak fungsi atau I.S./F.S. prosedur), **KAMUS LOKAL** (deklarasi variabel/konstanta/subprogram pembantu), dan **ALGORITMA** (urutan aksi).',
          'Perbedaan paling mendasar antara **function** (fungsi yang menghasilkan satu nilai balik) dan **procedure** (prosedur yang mengubah state lewat parameter output atau input/output) terlihat sejak baris header. Parameter fungsi secara default adalah input dan tidak perlu ditulis kata kunci input, sedangkan setiap parameter prosedur wajib diberi label mode aksesnya: **input** (hanya dibaca), **output** (diisi di dalam prosedur), atau **input/output** (dibaca lalu dimodifikasi).'
        ],
        notations: [
          {
            id: 'notasi-template-fn-proc',
            title: 'Templat Resmi Function vs Procedure',
            subtitle: 'Pola baku untuk seluruh jawaban uraian UAS',
            code: `{ === BENTUK FUNGSI === }
function namaFungsi(param1: Tipe1, param2: Tipe2) → TipeHasil
{ Spesifikasi: jelaskan prekondisi (bila ada) dan nilai yang dikirimkan }
KAMUS LOKAL
  varLokal: Tipe
ALGORITMA
  { ... proses ... }
  → nilaiHasil

{ === BENTUK PROSEDUR === }
procedure namaProsedur(input x: Tipe1, output y: Tipe2, input/output z: Tipe3)
{ I.S. keadaan awal parameter input dan input/output sebelum dipanggil }
{ F.S. keadaan akhir parameter output dan input/output setelah selesai }
KAMUS LOKAL
  varLokal: Tipe
ALGORITMA
  { ... proses mengubah y dan/atau z ... }`
          }
        ],
        examTraps: [
          {
            title: 'Jangan tulis "return" atau "=" untuk penugasan!',
            detail: 'Di Notasi Algoritmik ITB, penugasan selalu memakai panah kiri (x ← 5), perbandingan kesamaan memakai satu tanda sama dengan (if x = 5 then), ketidaksamaan memakai ≠, dan pengembalian nilai fungsi memakai panah kanan (→ hasil).'
          },
          {
            title: 'Lupa menandai input/output pada prosedur pengubah pointer',
            detail: 'Kalau prosedur mengubah isi atau kepala list/pohon (misalnya insertFirst, deleteX, insertBook, delNode), parameter list/tree wajib bertipe input/output, bukan input saja.'
          }
        ]
      },
      {
        id: 'notasi-simbol-kontrol',
        title: 'Daftar Simbol, Tipe Bentukan, & Struktur Kontrol',
        analogy: 'Sama seperti rambu lalu lintas yang punya arti tunggal di seluruh jalan, setiap simbol di notasi algoritmik punya arti spesifik supaya tidak tertukar antara baca alamat, ubah isi, dan cek kondisi.',
        paragraphs: [
          'Untuk tipe bentukan (**record / tuple**), notasi ITB menggunakan kurung sudut `< field1: Tipe1, field2: Tipe2 >`. Untuk pointer, deklarasinya memakai `type Address: pointer to Node`, dan operasi **dereference** (mengakses isi memori yang ditunjuk pointer) memakai panah ke atas `↑`, misalnya `p↑.info` atau `p↑.next`. Konstanta pointer kosong selalu ditulis **NIL**.',
          'Selain `if..then..else`, notasi ITB punya struktur analisis kasus **`depend on`** yang jauh lebih bersih untuk percabangan banyak syarat (sangat sering dipakai pada BST dan Pohon Biner Basis-1), serta empat skema pengulangan: `while..do`, `repeat..until`, `iterate..stop`, dan `traversal [a..b]`.'
        ],
        tables: [
          {
            title: 'Kamus Cepat Simbol & Sintaks Notasi Algoritmik ITB',
            headers: ['Simbol / Kata Kunci', 'Makna', 'Contoh Pemakaian'],
            rows: [
              ['←', 'Penugasan (assignment)', 'ctr ← ctr + 1 ; p ← l'],
              ['→', 'Tipe kembalian fungsi / perintah kembalikan nilai', 'function len(l: List) → integer ; → 0'],
              ['= , ≠ , ≤ , ≥', 'Operator perbandingan relasional', 'while (p ≠ NIL) and (i ≤ n) do'],
              ['↑', 'Dereference pointer (akses isi simpul yang ditunjuk)', 'p↑.info ; p↑.next ; q↑.left'],
              ['NIL', 'Alamat kosong (pointer tidak menunjuk simpul mana pun)', 'if (l = NIL) then → true'],
              ['< f1: T1, f2: T2 >', 'Definisi tipe rekaman / tuple', 'type Node: < info: ElType, next: Address >'],
              ['{ ... }', 'Komentar, spesifikasi I.S./F.S., atau asersi state', '{ Basis 0 } ; { p = NIL or found }'],
              ['and, or, not, and then', 'Operator logika (and then = evaluasi bersyarat / short-circuit)', '(p ≠ NIL) and then (p↑.info = x)'],
              ['div, mod', 'Pembagian bulat & sisa bagi integer', 'nL ← n div 2'],
              ['output(...) / input(...)', 'Menampilkan ke layar / membaca masukan', 'output(p↑.info) ; input(x)']
            ]
          }
        ],
        notations: [
          {
            id: 'notasi-kontrol-skema',
            title: 'Struktur Percabangan & Pengulangan Baku',
            code: `{ 1. Percabangan depend on (sering dipakai di BST & Pohon Basis-1) }
depend on (p↑.info.key, x)
  p↑.info.key = x : → true
  p↑.info.key < x : → bSearch(p↑.right, x)
  p↑.info.key > x : → bSearch(p↑.left, x)

{ 2. Pengulangan while (uji di awal, bisa 0 kali jalan) }
while (p ≠ NIL) and (not found) do
  if (p↑.info = x) then
    found ← true
  else
    p ← p↑.next

{ 3. Pengulangan repeat..until (uji di akhir, minimal 1 kali jalan) }
repeat
  proses(p)
  p ← p↑.next
until (p = NIL)

{ 4. Pengulangan iterate..stop (berhenti di tengah, untuk list tak kosong) }
iterate
  proses(p)
stop (p↑.next = NIL)
  p ← p↑.next

{ 5. Pengulangan traversal indeks (sering dipakai di Matriks Graf) }
i traversal [1..g.nNode]
  j traversal [i..g.nNode]
    n ← n + g.m[i,j]`
          }
        ]
      },
      {
        id: 'notasi-lama-vs-baru',
        title: 'Padanan Notasi Slide Baru vs Soal UAS (Bahan Lama)',
        analogy: 'Mirip dialek satu bahasa yang sama: kosakatanya sedikit berbeda antara slide terbaru dan bundel soal UAS, tapi maksud operasinya 100% identik.',
        paragraphs: [
          'Satu hal krusial saat mengerjakan UAS IF2110 (seperti yang terlihat langsung di **CONTOH SOAL UAS 2025/2026**): beberapa soal memakai konvensi bahan lama/diktat seperti `Info(P)`, `Next(P)`, `konso`, `kons●`, `IsEmpty`, `Left(P)`, `Right(P)`, sementara slide kuliah terbaru memakai `p↑.info`, `p↑.next`, `makeCons`, `addLast`, `isEmpty`, `p↑.left`, `p↑.right`.',
          'Aturan emas di ruang ujian: **selalu baca kotak definisi tipe, selektor, dan predikat di bagian atas soal**, lalu gunakan nama persis yang disediakan soal itu tanpa mengarang nama baru.'
        ],
        tables: [
          {
            title: 'Tabel Padanan Notasi Slide Terbaru vs Soal UAS 2025/2026',
            headers: ['Konsep', 'Slide Terbaru (2025/2026)', 'Soal UAS / Bahan Lama (CONTOH SOAL)'],
            rows: [
              ['Akses info & next node', 'p↑.info dan p↑.next', 'Info(P) dan Next(P)'],
              ['Akses anak kiri/kanan pohon', 'p↑.left dan p↑.right', 'Left(P) dan Right(P)'],
              ['Akses field BST', 'p↑.info.key, p↑.info.count', 'Id(P), Count(P) (cek kotak soal!)'],
              ['Tambah elemen di depan (list rekursif)', 'makeCons(e, l)', 'konso(e, l)'],
              ['Tambah elemen di belakang (list rekursif)', 'addLast(l, e) / insertLast(l, e)', 'kons●(l, e)'],
              ['Cek list kosong / satu elemen', 'isEmpty(l) / isOneElement(l)', 'IsEmpty(L) / IsOneElmt(L)'],
              ['Cek pohon kosong / satu elemen', 'isTreeEmpty(p) / isOneElmt(p)', 'IsTreeEmpty(P) / IsTreeOneElmt(P)'],
              ['Alokasi simpul baru', 'newNode(x) / newTreeNode(x)', 'Alokasi(x) / newFilmNode(nama)']
            ],
            footnote: 'Catatan: di beberapa soal UAS (mis. Soal 2 BST), selektor bisa ditulis Id(P) untuk P↑.Info.id atau P↑.Info.Value — ikuti persis nama selektor yang tertera di lembar soal.'
          }
        ]
      }
    ]
  },
  {
    id: 'rekursi-prosedural',
    number: '01',
    shortTitle: 'Rekursi Prosedural',
    title: 'Peralihan ke Prosedural & Rekursi Prosedural',
    sourceSlides: ['09x01_PeralihanProsedural-RekursifProsedural.pdf'],
    intinyaGini: [
      'Pemrograman prosedural menambahkan konsep memori yang nilainya bisa berubah lewat penugasan (←), sehingga urutan eksekusi kini menentukan hasil akhir.',
      'Analisis rekurens (Basis dan Rekurens) tidak berubah dari paradigma fungsional — yang berubah cuma cara hasil dikirimkan dan di mana hasil sementara disimpan.',
      'Satu rekurens bisa ditulis dalam 3 bentuk prosedural: Fungsi, Prosedur dengan variabel lokal (temp per frame), dan Prosedur dengan parameter akumulator (input/output).'
    ],
    simulatorId: 'recursion-stack',
    simulatorTitle: 'Simulator Call Stack Rekursi Prosedural',
    simulatorCaption: 'Bandingkan penumpukan frame memori antara Fungsi, Prosedur alt-1 (temp), dan Prosedur alt-2 (akumulator), termasuk kasus jebakan salah inisialisasi.',
    sections: [
      {
        id: 'prosedural-vs-fungsional',
        title: 'Apa yang Berubah Saat Masuk ke Prosedural?',
        analogy: 'Paradigma fungsional ibarat rumus matematika di papan tulis yang nilainya abadi; paradigma prosedural ibarat loker barang bernomor — isi loker x bisa diganti kapan saja, jadi urutan menaruh dan mengambil barang sangat menentukan isi akhirnya.',
        paragraphs: [
          'Pada pemrograman prosedural, **variabel** (nama untuk sebuah lokasi di memori) tidak terikat selamanya pada satu nilai. Lewat **penugasan** (`←`), nilai di memori diperbarui. Pada ekspresi `x ← x * 3`, `x` di ruas kanan membaca nilai lama, lalu hasilnya menimpa lokasi `x` di ruas kiri.',
          'Karena ada perubahan **state** (keadaan memori pada satu titik waktu), urutan aksi kini krusial. Mulai dari `x = 5`, menjalankan `x ← x + 1` lalu `x ← x * 2` menghasilkan `12`, sedangkan urutan terbaliknya menghasilkan `11`. Meski begitu, fondasi **analisis rekurens** — memecah masalah menjadi **basis** (kondisi berhenti, Basis-0 atau Basis-1) dan **rekurens** (pemanggilan diri sendiri dengan parameter mengecil menuju basis) — tetap sama persis.'
        ],
        tables: [
          {
            title: 'Perbedaan Paradigma Fungsional vs Prosedural',
            headers: ['Aspek', 'Fungsional', 'Prosedural'],
            rows: [
              ['Nama', 'Terikat pada satu nilai tetap', 'Menamai sebuah tempat di memori'],
              ['Nilai', 'Tidak berubah (immutable)', 'Dapat diganti dengan penugasan ←'],
              ['Urutan eksekusi', 'Tidak memengaruhi hasil', 'Memengaruhi hasil akhir'],
              ['Hasil', 'Nilai sebuah ekspresi', 'Nilai fungsi, atau perubahan state lewat parameter'],
              ['Analisis rekurens', 'Basis dan rekurens', 'Basis dan rekurens (tidak berubah)']
            ]
          }
        ]
      },
      {
        id: 'tiga-bentuk-rekursi',
        title: 'Tiga Bentuk Penulisan Rekursi Prosedural & Biaya Frame',
        analogy: 'Menghitung faktorial secara rekursif ibarat menumpuk piring bernomor dari atas ke bawah sampai ketemu meja (basis), lalu mengalikan angkanya satu per satu sambil mengangkat piring kembali ke atas — atau langsung mengalikan di catatan bawaan (akumulator) selama turun.',
        paragraphs: [
          'Setiap kali sebuah fungsi atau prosedur rekursif dipanggil, sistem mengalokasikan satu **frame** (blok memori pada **call stack** yang menyimpan parameter, variabel lokal, dan titik kembali). Saat fase **menumpuk** (*unwinding down*), panggilan berjalan sampai menyentuh basis; pada fase **menyusut** (*unwinding up*), hasil dikembalikan frame demi frame.',
          'Bandingkan `factorialIter(1000)` yang hanya butuh 1 frame (dua variabel `i` dan `result`) dengan `factorial(1000)` rekursif yang menumpuk 1001 frame sebelum perkalian pertama dilakukan. Karena kapasitas stack terbatas, rekursi terlalu dalam memicu **stack overflow**. Jadi rekursi paling tepat ketika definisi struktur atau persoalannya memang rekursif (seperti List Rekursif dan Pohon Biner), bukan untuk loop angka biasa.'
        ],
        notations: [
          {
            id: 'rekursi-3-bentuk',
            title: 'Tiga Bentuk Rekursi Prosedural (Faktorial)',
            subtitle: 'Bentuk 1: Fungsi · Bentuk 2: Prosedur temp · Bentuk 3: Prosedur I/O & Akumulator',
            code: `{ === 1. FUNGSI REKURSIF === }
function factorial(n: integer) → integer
{ Mengirim n! : 0! = 1; n! = n * (n-1)! }
KAMUS LOKAL
  { tidak ada }
ALGORITMA
  if (n = 0) then          { basis }
    → 1
  else                     { rekurens }
    → n * factorial(n - 1)

{ === 2. PROSEDUR ALT-1 (Variabel Lokal temp di tiap frame) === }
procedure factorialP1(input n: integer, output result: integer)
{ I.S. n ≥ 0 }
{ F.S. result = n!; hasil sementara disimpan pada variabel lokal }
KAMUS LOKAL
  temp: integer
ALGORITMA
  if (n = 0) then
    result ← 1
  else
    factorialP1(n - 1, temp)
    result ← n * temp

{ === 3. PROSEDUR ALT-2 (Parameter input/output bersama) === }
procedure factorialP2(input n: integer, input/output tmpResult: integer)
{ I.S. n ≥ 0; tmpResult diinisialisasi dengan 1 oleh pemanggil }
{ F.S. tmpResult = n!; hasil sementara disimpan pada parameter I/O }
ALGORITMA
  if (n = 0) then
    { do nothing }
  else
    factorialP2(n - 1, tmpResult)
    tmpResult ← n * tmpResult

{ === 4. SIMULASI LOOP SECARA REKURSIF (Akumulator) === }
procedure factorialIterP2(input n: integer, input/output accm: integer,
                          output result: integer)
{ I.S. n ≥ 0; accm diinisialisasi dengan 1 }
{ F.S. result = n! }
ALGORITMA
  if (n = 0) then
    result ← accm
  else
    accm ← accm * n
    factorialIterP2(n - 1, accm, result)`
          }
        ],
        tables: [
          {
            title: 'Perbandingan Ketiga Bentuk Rekursi Prosedural',
            headers: ['Aspek', 'Fungsi', 'Prosedur Alt-1 (temp)', 'Prosedur Alt-2 (I/O / Akumulator)'],
            rows: [
              ['Hasil dikirim lewat', 'Nilai fungsi (→)', 'Parameter output', 'Parameter input/output'],
              ['Tempat hasil sementara', 'Ekspresi yang menunggu di stack', 'Variabel lokal temp (n+1 buah)', 'Satu variabel bersama milik pemanggil'],
              ['Yang wajib disiapkan pemanggil', 'Tidak ada', 'Tempat untuk result', 'Inisialisasi awal (tmpResult ← 1 atau accm ← 1)']
            ]
          }
        ],
        examTraps: [
          {
            title: 'Salah inisialisasi akumulator atau lupa menyimpan hasil rekursi',
            detail: 'Pada prosedur akumulator (factorialP2 / factorialIterP2), kalau pemanggil lupa mengisi nilai awal 1 (malah 0), seluruh perkalian akan berakhir 0. Sebaliknya, pada prosedur output (factorialP1), memanggil rekursi tanpa menyimpan ke variabel lokal temp atau lupa mengalikan kembali membuat hasilnya mentok di nilai basis (1).'
          }
        ]
      },
      {
        id: 'rekursi-orde-tinggi',
        title: 'Konsep Fungsi Orde Tinggi dalam Notasi Algoritmik',
        analogy: 'Ibarat mesin sortir buah di pabrik: mekanisme ban berjalannya ditulis sekali saja, sementara kriteria saringannya ("cari yang merah" atau "cari yang berat > 100g") bisa diganti-ganti dengan menukar kartu aturan.',
        paragraphs: [
          'Sebuah subprogram dapat menerima fungsi lain sebagai parameter — misalnya **predikat** `p: Element → Boolean` pada `filter(p, L)` atau pembanding `before(a, b)` pada pengurutan. Dengan cara ini, pola rekurens cukup ditulis satu kali saja tanpa perlu menyalin kode untuk setiap syarat baru.',
          'Dalam konteks prosedural yang membatasi fungsi anonim, fungsi yang dilewatkan sebagai argumen harus ditulis sebagai fungsi bernama terlebih dahulu dan tidak membawa lingkungan luar (**closure**). Di notasi algoritmik, hal ini sering muncul pada skema generik seperti `SKEMAlistSearchX(l, kondisi(p), p, found)`.'
        ],
        notations: [
          {
            id: 'notasi-filter-orde-tinggi',
            title: 'Notasi Fungsi Orde Tinggi: filter',
            code: `filter : (Element → Boolean), List → List
{ filter(p, L) berisi elemen L yang memenuhi p, urutan tetap }

filter(p, L) :
  depend on L
    isEmpty(L) : makeNil
    not (isEmpty(L)) and then (p(head(L))) :
      makeCons(head(L), filter(p, tail(L)))
    not (isEmpty(L)) and then not (p(head(L))) :
      filter(p, tail(L))`
          }
        ]
      }
    ]
  },
  {
    id: 'mesin-abstrak',
    number: '02',
    shortTitle: 'Mesin Karakter & Kata',
    title: 'Mesin Abstrak, Kontrak, Mesin Karakter & Mesin Kata',
    sourceSlides: ['09x02_MesinAbstrakKontrak.pdf', '12x01_MesinKata.pdf'],
    intinyaGini: [
      'Mesin abstrak terdiri dari State (keadaan internal yang boleh dibaca) dan Aksi Primitif (operasi yang boleh dipanggil) — pemakai hanya bergantung pada kontrak, bukan cara implementasinya.',
      'I.S. (Initial State) adalah tanggung jawab pemanggil sebelum memanggil primitif; F.S. (Final State) adalah jaminan pemasok sesudah primitif selesai.',
      'Mesin Kata (startWord, advWord, copyWord, ignoreBlanks) dibangun sepenuhnya di atas kontrak Mesin Karakter (start, adv, cc, MARK) — kasus uji batas diturunkan langsung dari kontraknya.'
    ],
    simulatorId: 'mesin-kata',
    simulatorTitle: 'Simulator Pita Mesin Karakter & Mesin Kata',
    simulatorCaption: 'Ketik pita karakter kustom (diakhiri titik ".") atau pilih kasus batas ujian untuk melacak jendela cc, eop, endWord, dan currentWord tiap langkah.',
    sections: [
      {
        id: 'kontrak-mesin-karakter',
        title: 'Mesin Abstrak, Kontrak I.S./F.S., & Mesin Karakter',
        analogy: 'Ibarat mesin pemutar kaset dengan jendela kecil yang cuma bisa memperlihatkan 1 huruf sekaligus: pemakai cuma tahu tombol Play (start), Maju (adv), huruf yang sedang tampak (cc), dan lampu tanda pita habis (EOP) — tidak peduli apakah di dalamnya memakai pita magnetik, berkas teks, atau array string.',
        paragraphs: [
          '**Mesin abstrak** memodelkan semesta pemrosesan lewat dua komponen: **state** dan **aksi primitif**. Hubungan antara program pemakai dan pembuat mesin diatur oleh **kontrak antarmuka**: **I.S. (Initial State)** adalah syarat yang wajib dijamin pemanggil sebelum memanggil aksi, sementara **F.S. (Final State)** adalah hasil yang dijamin pemasok selama I.S. dipenuhi. Jika pemanggil melanggar I.S. (misalnya memanggil `adv` saat `cc = MARK`), perilaku tidak terdefinisi dan kesalahannya ada pada pemanggil.',
          'Pada **Mesin Karakter**, pita berisi deretan karakter dan selalu diakhiri **MARK** berupa titik (`\'.\'`). Jika pita hanya berisi titik, artinya pita kosong. State mesin ditentukan oleh **`cc`** (*Current Character*) dan lampu **`eop`** (*End of Pita*, bernilai `true` jika `cc = MARK`). Karena program pemakai hanya memakai kontrak `start`, `adv`, `cc`, dan `MARK`, realisasi di baliknya bisa diganti (misalnya dari berkas ke string) tanpa mengubah satu baris pun program pemakai.'
        ],
        notations: [
          {
            id: 'notasi-mesin-karakter',
            title: 'Primitif Mesin Karakter & Skema Pemrosesan dengan MARK',
            code: `procedure start
{ I.S.: sembarang
  F.S.: cc adalah karakter pertama pada pita
        Jika cc ≠ MARK maka eop padam (false)
        Jika cc = MARK maka eop menyala (true) }

procedure adv
{ I.S.: cc ≠ MARK
  F.S.: cc adalah karakter berikutnya dari cc yang lama,
        cc mungkin = MARK
        Jika cc = MARK maka eop menyala (true) }

{ === SKEMA PEMROSESAN DENGAN MARK (Contoh: CountA) === }
Program CountA
KAMUS
  use MESINKAR
  ctr: integer
ALGORITMA
  ctr ← 0                  { Inisialisasi }
  start                    { First Elmt }
  while (cc ≠ MARK) do     { not EOP }
    if (cc = 'A') then     { Proses }
      ctr ← ctr + 1
    adv                    { Next Elmt }
  { cc = MARK }
  output(ctr)              { Terminasi }`
          }
        ],
        examTraps: [
          {
            title: 'Melanggar I.S. adv saat EOP sudah menyala',
            detail: 'Jangan pernah memanggil adv setelah cc = MARK! Pada skema membaca pasangan karakter (seperti latihan Hitung-LE), selalu periksa cc ≠ MARK sebelum memanggil adv lagi di dalam loop.'
          }
        ]
      },
      {
        id: 'mesin-kata-primitif',
        title: 'Mesin Kata: Mesin di Atas Mesin & Kasus Uji Batas',
        analogy: 'Mesin Kata ibarat pembaca cepat yang memakai Mesin Karakter sebagai matanya: tiap melihat spasi ia lewati (ignoreBlanks), tiap melihat huruf ia salin sampai ketemu spasi atau titik (copyWord), lalu menyerahkan kata utuh ke program pemakai.',
        paragraphs: [
          '**Mesin Kata** memproses deretan karakter non-blank (**kata**) yang ditampung dalam tipe `Word: < buffer: array [0..NMAX-1] of character, length: integer >` (indeks mulai dari 0, kata kosong memiliki `length = 0`). State yang diekspos ke pemakai hanya dua: **`endWord`** (boolean penanda akhir akuisisi) dan **`currentWord`** (kata yang baru diakuisisi).',
          'Aturan penting pada `copyWord`: kapasitas `buffer` maksimum `NMAX` (50 karakter). Jika ada kata di pita yang panjangnya melebihi `NMAX`, `currentWord` hanya menyimpan `NMAX` karakter pertama, **tetapi sisa karakter kata tetap harus dilewati lewat `adv`** sampai `cc = BLANK` atau `cc = MARK` agar kata berikutnya tidak korup!'
        ],
        notations: [
          {
            id: 'notasi-mesin-kata-lengkap',
            title: 'Kamus Umum & Realisasi 4 Primitif Mesin Kata',
            code: `KAMUS UMUM
  use MESINKAR
  constant MARK: character = '.'
  constant BLANK: character = ' '
  constant NMAX: integer = 50
  type Word: < buffer: array [0..NMAX-1] of character,
               length: integer >
  endWord: boolean
  currentWord: Word

procedure ignoreBlanks
{ I.S.: cc sembarang | F.S.: cc ≠ BLANK atau cc = MARK }
ALGORITMA
  while (cc = BLANK) do
    adv

procedure startWord
{ I.S.: cc sembarang
  F.S.: endWord = true dan cc = MARK; atau endWord = false,
        currentWord = kata pertama, cc karakter sesudah akhir kata }
ALGORITMA
  start
  ignoreBlanks
  if (cc = MARK) then
    endWord ← true
  else
    endWord ← false
    copyWord

procedure advWord
{ I.S.: cc = BLANK atau cc = MARK
  F.S.: endWord = true dan cc = MARK; atau currentWord = kata berikutnya }
ALGORITMA
  ignoreBlanks
  if (cc = MARK) then
    endWord ← true
  else
    copyWord

procedure copyWord
{ I.S.: cc karakter pertama kata
  F.S.: currentWord berisi maks NMAX karakter; sisa kata dilewati;
        cc = BLANK atau cc = MARK }
KAMUS LOKAL
  i: integer
ALGORITMA
  i ← 0
  repeat
    if (i < NMAX) then
      currentWord.buffer[i] ← cc
      i ← i + 1
    adv
  until (cc = MARK) or (cc = BLANK)
  currentWord.length ← i`
          },
          {
            id: 'notasi-iswordequal',
            title: 'Fungsi Pembanding isWordEqual & Skema Pemakai',
            code: `function isWordEqual(w1, w2: Word) → boolean
{ Menghasilkan true jika w1 = w2 }
KAMUS LOKAL
  i: integer
ALGORITMA
  if (w1.length ≠ w2.length) then
    → false
  else if (w1.length = 0) then { dua kata kosong }
    → true
  else { w1.length = w2.length > 0 }
    i ← 0
    while (i < w1.length - 1) and
          (w1.buffer[i] = w2.buffer[i]) do
      i ← i + 1
    → w1.buffer[i] = w2.buffer[i]

{ === SKEMA PEMAKAI MESIN KATA (Rata-rata Panjang Kata) === }
  totalLength ← 0 ; nbWord ← 0
  startWord
  while not endWord do
    totalLength ← totalLength + currentWord.length
    nbWord ← nbWord + 1
    advWord
  if (nbWord ≠ 0) then
    output(totalLength / nbWord)
  else
    output("Pita tidak mengandung kata")`
          }
        ],
        tables: [
          {
            title: 'Kasus Batas Wajib Diuji pada Mesin Kata (Diturunkan dari Kontrak)',
            headers: ['Pita Masukan', 'Alasan Dipilih (Kasus Batas)', 'Hasil yang Diharapkan'],
            rows: [
              ['.', 'Pita kosong', 'endWord = true, 0 kata'],
              ['____.', 'Hanya berisi blank', 'endWord = true, 0 kata'],
              ['A.', 'Satu kata, satu karakter', '1 kata: "A" (length = 1)'],
              ['__ITB___ADA_DI__.', 'Blank di awal, tengah, dan akhir', '3 kata: ITB, ADA, DI'],
              ['(kata NMAX+1 huruf).', 'Melewati kapasitas buffer', 'length = NMAX, sisa huruf terlewati rapi']
            ]
          }
        ],
        examTraps: [
          {
            title: 'Blank sesudah kata terakhir & status cc',
            detail: 'Setelah startWord atau advWord mengakuisisi kata terakhir pada "__IF__A.", cc sudah berada tepat di MARK (\'.\'), TETAPI endWord masih false! Program baru berhenti pada pemanggilan advWord berikutnya saat ignoreBlanks melihat cc = MARK lalu menyetel endWord ← true. Jangan cek cc = MARK di program pemakai — selalu pakai while not endWord do!'
          }
        ]
      }
    ]
  },
  {
    id: 'adt-list-berkait',
    number: '03',
    shortTitle: 'ADT List Berkait',
    title: 'ADT List & Implementasi Struktur Berkait',
    sourceSlides: ['10x01_ADTList_RealisasiBerkait.pdf'],
    intinyaGini: [
      'ADT List mendefinisikan model urutan elemen l = ⟨l[0], ..., l[n-1]⟩ dan operasinya tanpa menyebut array ataupun pointer — yang berbeda antarrealisasi hanya biaya, bukan kontrak.',
      'Pada list linier berkait, setiap Node menyimpan <info, next>, list diacu oleh alamat elemen pertama (l), list kosong ditandai l = NIL, dan elemen terakhir punya last↑.next = NIL.',
      'Urutan penyambungan pointer saat insertAfter/insertFirst dan pencatatan prec saat deleteLast/deleteP sangat kritis supaya rantai node tidak putus atau bocor memori.'
    ],
    simulatorId: 'linked-list',
    simulatorTitle: 'Simulator Mutasi Pointer List Berkait',
    simulatorCaption: 'Jalankan insertFirst, insertLast, deleteFirst, deleteLast, dan search dengan alamat memori nyata serta pelacakan pointer l, p, prec, dan last.',
    sections: [
      {
        id: 'model-adt-vs-node',
        title: 'Model ADT List vs Representasi Fisik Berkait',
        analogy: 'Array ibarat deretan loker yang letaknya harus bersebelahan persis di satu lorong; struktur berkait ibarat permainan berburu harta karun di mana setiap kotak menyimpan isi sekaligus kertas alamat menuju kotak berikutnya.',
        paragraphs: [
          'Secara abstrak, **ADT List** adalah model barisan `l = ⟨l[0], l[1], ..., l[n-1]⟩` dengan operasi dasar `CreateList`, `length`, `isEmpty`, `get`, `set`, `insertAt`, `deleteAt` serta operasi turunan `insertFirst`, `insertLast`, `deleteFirst`, `deleteLast`. Klien yang mematuhi kontrak tidak boleh menyentuh `nEff` (realisasi tabel kontigu) atau `p↑.next` (realisasi berkait), sebab hal itu menimbulkan **representation exposure** (ketergantungan klien pada detail internal).',
          'Pada **list linier berkait**, memori dialokasikan dinamis per simpul lewat `newNode(val)` dan dikembalikan lewat `dealokasi(p)`. **Invarian** struktur berkait: menelusuri `next` mulai dari `l` selalu berakhir pada `NIL` (tidak ada siklus). Keunggulannya adalah penyisipan/penghapusan di awal cukup `O(1)` tanpa menggeser elemen, tetapi akses elemen ke-i harus menelusuri satu per satu dari depan.'
        ],
        notations: [
          {
            id: 'notasi-list-deklarasi',
            title: 'Deklarasi Tipe, Manajemen Memori, & Skema Traversal/Search',
            code: `{ === DEKLARASI TIPE === }
type ElType: integer
type Address: pointer to Node
type Node: < info: ElType, next: Address >
type List: Address { list kosong: l = NIL }

{ === SKEMA TRAVERSAL 1 (Dasar, boleh kosong) === }
  inisialisasi
  p ← l
  while (p ≠ NIL) do
    proses(p)
    p ← p↑.next
  terminasi

{ === SKEMA TRAVERSAL 2 (Penanganan khusus list kosong) === }
  if (l = NIL) then
    output("List kosong")
  else
    inisialisasi ; p ← l
    repeat
      proses(p)
      p ← p↑.next
    until (p = NIL)
    terminasi

{ === SKEMA TRAVERSAL 3 (Dijamin tidak kosong: iterate..stop) === }
  inisialisasi ; p ← l
  iterate
    proses(p)
  stop (p↑.next = NIL)
    p ← p↑.next
  terminasi

{ === SKEMA SEARCH 1 (Dengan Boolean) === }
  p ← l ; found ← false
  while (p ≠ NIL) and (not found) do
    if (x = p↑.info) then
      found ← true
    else
      p ← p↑.next
  { p = NIL or found }

{ === SKEMA SEARCH 2 (Tanpa Boolean) === }
  p ← l
  if (p = NIL) then
    found ← false
  else
    while (p↑.next ≠ NIL) and (p↑.info ≠ x) do
      p ← p↑.next
    found ← (p↑.info = x)
    if (not found) then
      p ← NIL`
          }
        ]
      },
      {
        id: 'primitif-list-berkait',
        title: 'Primitif Insert, Delete, Length, dan Concat',
        analogy: 'Menyisipkan gerbong baru di tengah rangkaian kereta (insertAfter) wajib menyambungkan gerbong baru ke gerbong belakang dulu (p↑.next ← prec↑.next), baru memutus sambungan lama (prec↑.next ← p). Kalau kebalik, semua gerbong belakang bakal lepas dan hilang!',
        paragraphs: [
          'Operasi penyisipan terdiri dari `insertFirst` (cukup 2 penugasan pointer), `insertAfter(p, prec)` (antarmuka tambahan berbasis `Address`), dan `insertLast` (jika kosong panggil `insertFirst`, selainnya cari `last` dengan `last↑.next = NIL` lalu `insertAfter(p, last)`).',
          'Operasi penghapusan terdiri dari `deleteFirst`, `deleteAfter(prec, p)`, `deleteP(l, p)` (cek dulu apakah `p = l`, jika bukan cari predesesor `prec` hingga `prec↑.next = p`), dan `deleteLast` (melacak pasangan `prec` dan `p` sampai `p↑.next = NIL`; jika `prec = NIL` berarti list cuma 1 elemen sehingga `l ← NIL`).',
          'Khusus **konkatenasi** (`concat(l1, l2)`): menyambungkan langsung `last(l1)↑.next ← l2` memang cepat, tetapi merusak independensi `l1` dan `l2`. Versi aman di slide membuat list baru `l3` lalu menyalin seluruh elemen `l1` dan `l2` menggunakan `insertLast` (meski biaya naifnya `O(n²)` karena `insertLast` menelusuri dari awal tiap kali — bisa dioptimasi ke `O(n)` dengan mencatat pointer `last` dari `l3`).'
        ],
        notations: [
          {
            id: 'notasi-list-primitif',
            title: 'Primitif Utama List Linier Berkait',
            code: `procedure insertFirst(input/output l: List, input val: ElType)
KAMUS LOKAL
  p: Address
ALGORITMA
  p ← newNode(val)
  if (p ≠ NIL) then
    p↑.next ← l
    l ← p

procedure insertAfter(input p: Address, input prec: Address)
ALGORITMA
  p↑.next ← prec↑.next
  prec↑.next ← p

procedure deleteFirst(input/output l: List, output val: ElType)
KAMUS LOKAL
  p: Address
ALGORITMA
  p ← l
  l ← p↑.next
  val ← p↑.info
  dealokasi(p)

procedure deleteAfter(input prec: Address, output p: Address)
ALGORITMA
  p ← prec↑.next
  prec↑.next ← p↑.next
  p↑.next ← NIL

procedure deleteLast(input/output l: List, output val: ElType)
KAMUS LOKAL
  p, prec: Address
ALGORITMA
  p ← l ; prec ← NIL
  while (p↑.next ≠ NIL) do
    prec ← p ; p ← p↑.next
  if (prec = NIL) then { list 1 elemen }
    l ← NIL
  else
    prec↑.next ← NIL
  val ← p↑.info
  dealokasi(p)`
          }
        ],
        examTraps: [
          {
            title: 'Salah urutan pointer di insertAfter atau lupa cek 1 elemen di deleteLast',
            detail: 'Pada deleteLast, kalau list hanya punya 1 elemen, loop while (p↑.next ≠ NIL) tidak jalan sama sekali sehingga prec tetap NIL. Jika langsung menulis prec↑.next ← NIL tanpa if (prec = NIL), program langsung crash (akses NIL)!'
          },
          {
            title: 'Lupa dealokasi(p) atau membaca p↑.info sesudah dealokasi(p)',
            detail: 'Selalu simpan nilai val ← p↑.info dan geser l ← p↑.next SEBELUM memanggil dealokasi(p). Pada deleteAfter dan deleteP, perhatikan spesifikasi apakah dealokasi dilakukan di dalam prosedur atau oleh pemanggil.'
          }
        ]
      }
    ]
  },
  {
    id: 'list-rekursif',
    number: '04',
    shortTitle: 'List Rekursif',
    title: 'List Berkait Rekursif & Disiplin Memori',
    sourceSlides: ['11x01_ListRekursif.pdf', '11x02_ListRekursifBag2.pdf', 'CONTOH SOAL UAS #1'],
    uasBadge: 'Keluar di UAS 2025/2026 — Soal #1',
    intinyaGini: [
      'Representasi implisit (type List: Address) membuat tail(l) = l↑.next otomatis bertipe List juga, sehingga definisi rekursif list langsung bisa dijalankan tanpa wrapper.',
      'Konstruktor makeCons/konso berbagi simpul dengan list lama; addLast/copy/concat membuat simpul baru — salah memilih basis concat (l2 bukan copy(l2)) memicu aliasing dan dangling pointer.',
      'Pola UAS 2025/2026 menguji rekursi 1-list (findX), pemecahan ke 2 list output (splitUnique), dan rekursi serentak 2-list (mergeZigzag) memakai konso/kons●.'
    ],
    simulatorId: 'recursive-list',
    simulatorTitle: 'Simulator List Rekursif & Disiplin Memori',
    simulatorCaption: 'Telusuri deleteX (termasuk demo bug Dangling Pointer!), mergeZigzag (Soal UAS #1c), dan perbedaan concat copy vs sharing.',
    sections: [
      {
        id: 'implisit-vs-eksplisit',
        title: 'Representasi Implisit vs Eksplisit & Primitif Rekursif',
        analogy: 'Representasi implisit ibarat boneka matryoshka: begitu lapisan terluar (head) dibuka, isi di dalamnya (tail = l↑.next) sudah langsung berbentuk boneka utuh bertipe sama (List). Representasi eksplisit ibarat boneka yang dimasukkan ke dalam kotak kayu (record first) — isi di dalamnya cuma alamat, bukan kotak kayu lagi.',
        paragraphs: [
          'Pada **representasi implisit** (`type List: Address`), `l↑.next` bertipe `List` sehingga fungsi rekursif seperti `displayList(l↑.next)` atau `length(l↑.next)` sah secara tipe. Sebaliknya, pada **representasi eksplisit** (`type List: < first: Address >` — yang berguna mis. untuk Queue dengan `head` & `tail`), `l.first↑.next` bertipe `Address`, bukan `List`, sehingga tidak bisa langsung dipass ke fungsi bertipe `List`.',
          'Primitif dasar list rekursif mengikuti Diktat Fungsional: **selektor** `head(l)` (`l↑.info`) dan `tail(l)` (`l↑.next`), **predikat** `isEmpty(l)` (`l = NIL`) dan `isOneElement(l)` (`l ≠ NIL and then l↑.next = NIL`), serta **konstruktor tunggal** `makeCons(e, l)` (di soal UAS bernama **`konso(e, l)`**). Untuk menambah di akhir, ada versi fungsi `addLast(l, e)` (membuat `n+1` simpul baru, list asal utuh), versi prosedur `insertLast(l, e)` (mengubah `l` di tempat, 1 simpul baru), dan versi bahan lama `kons●(l, e)`.'
        ],
        notations: [
          {
            id: 'notasi-listrek-primitif',
            title: 'Primitif Rekursif Utama (makeCons, addLast, copy, concat, deleteX)',
            code: `function makeCons(e: ElType, l: List) → List { di UAS: konso }
KAMUS LOKAL
  p: Address
ALGORITMA
  p ← newNode(e)
  p↑.next ← l
  → p

function addLast(l: List, e: ElType) → List { fungsi murni, n+1 simpul }
ALGORITMA
  if isEmpty(l) then → makeCons(e, NIL)
  else → makeCons(head(l), addLast(tail(l), e))

procedure insertLast(input/output l: List, input e: ElType) { 1 simpul }
ALGORITMA
  if isEmpty(l) then l ← newNode(e)
  else insertLast(l↑.next, e)

function copy(l: List) → List
ALGORITMA
  if isEmpty(l) then → NIL
  else → makeCons(head(l), copy(tail(l)))

function concat(l1, l2: List) → List
ALGORITMA
  if isEmpty(l1) then
    → copy(l2)  { WAJIB copy(l2) agar l3 tidak berbagi simpul dengan l2! }
  else
    → makeCons(head(l1), concat(tail(l1), l2))

procedure deleteX(input/output l: List, input x: ElType)
{ F.S. semua elemen l yang bernilai x dihapus & didealokasi }
KAMUS LOKAL
  p: Address
ALGORITMA
  if isEmpty(l) then { Basis 0: do nothing }
  else
    deleteX(l↑.next, x)
    if (l↑.info = x) then
      p ← l
      l ← l↑.next
      dealokasi(p)`
          }
        ]
      },
      {
        id: 'disiplin-memori-listrek',
        title: 'Disiplin Memori: Aliasing, Leak, Double Free & Dangling Pointer',
        analogy: 'Penugasan q ← p itu seperti mencetak kunci duplikat untuk satu kamar hotel yang sama, bukan membangun kamar baru. Kalau kamar itu sudah check-out (dealokasi(p)), kunci q masih ada di tangan tapi kamarnya bukan milik kita lagi (dangling pointer).',
        paragraphs: [
          'Setiap `newNode` wajib berpasangan dengan tepat satu `dealokasi`. Pada `concat(l1, l2)`, apabila basisnya langsung mengembalikan `l2` (bukan `copy(l2)`), list hasil `l3` akan **berbagi simpul (aliasing)** dengan `l2`. Akibatnya, `insertLast(l2, 10)` ikut mengubah isi `l3`, dan mendealokasi `l2` membuat ujung `l3` menjadi **penunjuk menggantung (dangling pointer)**.',
          'Jika memang ingin memindahkan kepemilikan tanpa menyalin simpul, kontrak harus eksplisit membedakan `concatCopy` (menyalin `l2`, `length(l2)` simpul baru) vs `concatMove` (memindahkan `l2` ke belakang `l1`, `0` simpul baru, dan mengosongkan `l2 ← NIL`).'
        ],
        tables: [
          {
            title: '4 Kesalahan Memori Klasik yang Sering Diujikan',
            headers: ['Jenis Kesalahan', 'Contoh Salah', 'Akibat'],
            rows: [
              ['Penunjuk menggantung (Dangling Pointer)', 'dealokasi(p) lalu akses p↑.info atau p↑.next', 'Membaca memori yang sudah dikembalikan ke sistem'],
              ['Kebocoran memori (Memory Leak)', 'l ← l↑.next tanpa dealokasi node lama', 'Node lepas dan tidak bisa dikembalikan lagi'],
              ['Dealokasi ganda (Double Free)', 'q ← p lalu dealokasi(p) dan dealokasi(q)', 'Node yang sama dikembalikan dua kali (korupsi memori)'],
              ['Akses NIL', 'Akses p↑.next saat p = NIL', 'Program berhenti paksa (crash)']
            ]
          }
        ],
        examTraps: [
          {
            title: 'Urutan 3 baris penghapusan di deleteX tidak boleh tertukar!',
            detail: 'Urutan wajib: (1) p ← l, (2) l ← l↑.next, (3) dealokasi(p). Kalau dealokasi(l) dijalankan sebelum l ← l↑.next, berarti mengakses l↑.next dari memori yang sudah dibebaskan (dangling pointer)!'
          }
        ]
      },
      {
        id: 'bedah-uas-listrek',
        title: 'Bedah Pola UAS 2025/2026 Soal #1: findX, splitUnique, mergeZigzag',
        analogy: 'Memecah elemen unik vs duplikat di splitUnique seperti menyortir kartu dari belakang tumpukan: cek apakah kartu sekarang muncul lagi di sisa tumpukan atau sudah tercatat di kotak duplikat L2.',
        paragraphs: [
          'Pada **CONTOH SOAL UAS 2025/2026 Nomor 1**, disediakan primitif `IsEmpty`, `IsOneElmt`, `head`, `tail`, `konso`, dan `kons●` dengan 3 sub-soal:',
          '(a) **`findX(l, x)`**: basis `IsEmpty(l) → false`; rekurens cek `head(l) = x → true` else `findX(tail(l), x)`.',
          '(b) **`splitUnique(L, L1, L2)`**: contoh `L = {1,2,2,3,4,4} → L1 = {1,3}; L2 = {2,4}` (perhatikan elemen tidak unik cukup muncul **sekali** di `L2`!). Trik bersihnya: rekursi dulu ke `tail(L)` atau cek `findX(tail(L), head(L))` sekaligus cek apakah `head(L)` sudah ada di `L2` (atau pakai fungsi bantu `countElmt(L, x)` / cek `findX` di `L1` dan `L2`).',
          '(c) **`mergeZigzag(L1, L2)`**: contoh `L1 = {1,2,3,4,5}`, `L2 = {6,7,8}` → `{1,6,2,7,3,8,4,5}`. Kuncinya ada pada 3 kasus basis/rekurens: jika `L1` kosong kirimkan `L2` (atau salinannya); jika `L2` kosong kirimkan `L1`; jika keduanya tidak kosong, ambil `head(L1)` lalu tukar giliran: `konso(head(L1), mergeZigzag(L2, tail(L1)))`! Menukar posisi argumen `L2` dan `tail(L1)` membuat zigzag jalan otomatis hanya dalam 1 baris rekurens.'
        ],
        notations: [
          {
            id: 'uas-soal1-realisasi',
            title: 'Pola Jawaban Notasi Algoritma — UAS 2025/2026 Soal #1',
            variant: 'uas-pattern',
            code: `{ 1a. Realisasi findX }
function findX(l: List, x: ElType) → boolean
KAMUS LOKAL
ALGORITMA
  if IsEmpty(l) then
    → false
  else
    if head(l) = x then
      → true
    else
      → findX(tail(l), x)

{ 1b. Realisasi splitUnique (menggunakan helper rekursif & findX) }
procedure splitUnique(input L: List, output L1, L2: List)
{ L = {1,2,2,3,4,4} -> L1 = {1,3}; L2 = {2,4} }
KAMUS LOKAL
  t1, t2: List
  e: ElType
ALGORITMA
  if IsEmpty(L) then
    L1 ← NIL ; L2 ← NIL
  else
    e ← head(L)
    splitUnique(tail(L), t1, t2)
    if findX(t2, e) then
      { e sudah tercatat sebagai duplikat di t2, jangan dobel }
      L1 ← t1 ; L2 ← t2
    else if findX(t1, e) then
      { e tadinya unik di t1, sekarang ketemu lagi -> pindahkan ke L2 }
      { hapus e dari t1 dan masukkan e ke t2 }
      L1 ← deleteElmt(t1, e)
      L2 ← konso(e, t2)
    else
      { e belum pernah muncul di sisa list -> sementara unik }
      L1 ← konso(e, t1)
      L2 ← t2

{ 1c. Realisasi mergeZigzag (trik tukar argumen!) }
function mergeZigzag(L1: List, L2: List) → List
KAMUS LOKAL
ALGORITMA
  if IsEmpty(L1) then
    → L2
  else if IsEmpty(L2) then
    → L1
  else
    → konso(head(L1), mergeZigzag(L2, tail(L1)))`
          }
        ]
      }
    ]
  }
];
