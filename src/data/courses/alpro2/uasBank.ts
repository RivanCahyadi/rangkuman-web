import type { UasQuestion } from '../../../types/course';

export const alpro2UasBank: UasQuestion[] = [
  // === 1. MULTIPLE CHOICE (7 soal konseptual & jebakan ujian) ===
  {
    id: 'uas-mc-01',
    chapterId: 'mesin-abstrak',
    sectionId: 'mesin-kata-primitif',
    chapterLabel: 'Bab 02 · Mesin Kata',
    type: 'multiple-choice',
    difficulty: 'Menengah',
    prompt:
      'Sebuah pita masukan berisi "  IF  A." (spasi di awal, dua spasi di tengah, langsung titik setelah A). Tepat sesudah pemanggilan advWord ke-1 (ketika kata "A" baru saja selesai diakuisisi oleh copyWord), bagaimana kondisi state cc dan endWord?',
    hint: 'Ingat kapan copyWord berhenti menggeser cc dan kapan endWord diubah menjadi true.',
    options: [
      'cc = \'A\' dan endWord = false',
      'cc = \'.\' (MARK) dan endWord = false',
      'cc = \'.\' (MARK) dan endWord = true',
      'cc = \' \' (BLANK) dan endWord = true'
    ],
    correctOptionIndex: 1,
    explanation:
      'Saat copyWord menyalin \'A\', ia memanggil adv sekali lagi sehingga cc tepat berhenti di MARK (\'.\') dan keluar dari loop repeat..until. Namun, advWord ke-1 tadi masuk ke cabang else (karena sebelumnya cc = \'A\' ≠ MARK), sehingga endWord masih tetap false! Nilai endWord baru berubah menjadi true pada pemanggilan advWord ke-2 berikutnya.'
  },
  {
    id: 'uas-mc-02',
    chapterId: 'adt-list-berkait',
    sectionId: 'primitif-list-berkait',
    chapterLabel: 'Bab 03 · ADT List Berkait',
    type: 'multiple-choice',
    difficulty: 'Dasar',
    prompt:
      'Pada prosedur deleteLast(input/output l: List, output val: ElType) dengan pointer p dan prec, mengapa wajib ada pengecekan "if (prec = NIL) then l ← NIL" sesudah loop while (p↑.next ≠ NIL)?',
    hint: 'Bayangkan list hanya berisi 1 simpul: berapa kali loop while dijalankan?',
    options: [
      'Untuk menangani kasus list kosong (l = NIL)',
      'Karena jika list hanya berisi 1 elemen, loop tidak berjalan sehingga prec tetap NIL dan l harus dikosongkan',
      'Agar dealokasi(p) tidak dipanggil dua kali pada elemen terakhir',
      'Untuk mencegah memori bocor pada simpul kedua dari belakang'
    ],
    correctOptionIndex: 1,
    explanation:
      'Prekondisi deleteLast menjamin list tidak kosong. Saat list hanya berisi tepat 1 elemen, p↑.next sudah langsung NIL sehingga loop while tidak dieksekusi sama sekali dan prec tetap NIL. Kalau langsung menulis prec↑.next ← NIL, program crash karena dereference pointer NIL.'
  },
  {
    id: 'uas-mc-03',
    chapterId: 'list-rekursif',
    sectionId: 'disiplin-memori-listrek',
    chapterLabel: 'Bab 04 · List Rekursif',
    type: 'multiple-choice',
    difficulty: 'Menengah',
    prompt:
      'Pada fungsi rekursif concat(l1, l2: List) → List, seorang mahasiswa menulis basis: "if isEmpty(l1) then → l2" alih-alih "→ copy(l2)". Apa dampak paling berbahaya dari penulisan tersebut?',
    hint: 'Pikirkan hubungan alamat memori antara ujung list hasil l3 dan list l2.',
    options: [
      'Hasil l3 kehilangan seluruh elemen l2',
      'Fungsi mengalami rekursi tak hingga (stack overflow)',
      'List hasil l3 berbagi simpul (aliasing) dengan l2; jika l2 diubah atau didealokasi, l3 ikut berubah atau mengalami dangling pointer',
      'Jumlah simpul baru yang dialokasi menjadi kuadratis O(n²)'
    ],
    correctOptionIndex: 2,
    explanation:
      'Mengembalikan l2 langsung membuat simpul terakhir hasil salinan l1 menunjuk ke simpul milik l2. Perubahan seperti insertLast(l2, 10) ikut mengubah isi l3, dan jika l2 didealokasi, ujung l3 menunjuk ke memori yang sudah dibebaskan (penunjuk menggantung / dangling pointer).'
  },
  {
    id: 'uas-mc-04',
    chapterId: 'pohon-biner',
    sectionId: 'basis-traversal-memori-pohon',
    chapterLabel: 'Bab 05 · Pohon Biner',
    type: 'multiple-choice',
    difficulty: 'Menengah',
    prompt:
      'Mengapa prosedur deleteTree(input/output p: BinTree) WAJIB dijalankan secara Postorder (deleteTree kiri, deleteTree kanan, baru deallocTreeNode(p)) dan tidak boleh Preorder?',
    hint: 'Apa yang terjadi pada p↑.left dan p↑.right kalau simpul p sudah didealokasi lebih dulu?',
    options: [
      'Karena Postorder memiliki jumlah pemanggilan rekursif lebih sedikit dibanding Preorder',
      'Karena jika deallocTreeNode(p) dilakukan sebelum rekursi anak, akses p↑.left dan p↑.right setelahnya membaca memori yang sudah dibebaskan (dangling pointer)',
      'Karena Preorder hanya bekerja pada Binary Search Tree',
      'Karena Postorder tidak memerlukan parameter input/output'
    ],
    correctOptionIndex: 1,
    explanation:
      'Begitu deallocTreeNode(p) dipanggil, memori simpul p dikembalikan ke sistem dan tidak sah lagi diakses. Kalau dilakukan secara Preorder, baris berikutnya (deleteTree(p↑.left)) mencoba membaca field left dari simpul yang sudah dihapus.'
  },
  {
    id: 'uas-mc-05',
    chapterId: 'binary-search-tree',
    sectionId: 'invarian-operasi-bst',
    chapterLabel: 'Bab 06 · Binary Search Tree',
    type: 'multiple-choice',
    difficulty: 'Menengah',
    prompt:
      'Diberikan sebuah pohon biner dengan akar 8. Anak kirinya adalah 3 (yang punya anak kiri 1 dan anak kanan 9), sedangkan anak kanan dari 8 adalah 10 (yang punya anak kanan 14). Apakah pohon ini sebuah BST yang sah?',
    hint: 'Periksa syarat BST terhadap AKAR 8, bukan cuma terhadap ayah langsung 3.',
    options: [
      'Ya, karena 3 < 8, 1 < 3, 9 > 3, 10 > 8, dan 14 > 10',
      'Tidak, karena simpul 9 berada di subpohon kiri dari 8 padahal 9 > 8',
      'Ya, asalkan traversal Preorder-nya terurut menaik',
      'Tidak, karena pohonnya tidak seimbang tingginya'
    ],
    correctOptionIndex: 1,
    explanation:
      'Jebakan klasik dari slide 13x02! Invarian BST mensyaratkan SELURUH simpul di subpohon kiri lebih kecil daripada akar. Meskipun 9 > 3 (terlihat benar terhadap ayahnya), 9 berada di subpohon kiri dari 8, sehingga melanggar syarat < 8.'
  },
  {
    id: 'uas-mc-06',
    chapterId: 'graf',
    sectionId: 'tiga-representasi-graf',
    chapterLabel: 'Bab 07 · Graf',
    type: 'multiple-choice',
    difficulty: 'Dasar',
    prompt:
      'Sebuah aplikasi navigasi kota menyimpan 20.000 persimpangan yang masing-masing rata-rata hanya terhubung ke 3 ruas jalan, dan operasi tersering adalah menelusuri persimpangan tetangga (neighbors). Representasi graf mana yang paling tepat?',
    hint: 'Cek apakah graf ini rapat (dense) atau jarang (sparse), lalu lihat biaya ruang dan neighbors.',
    options: [
      'Adjacency Matrix, karena adjacent hanya O(1)',
      'Adjacency List, karena ruang hanya O(n + m) dan neighbors hanya O(deg(v)) ≈ 3 langkah',
      'Edge List, karena tidak membutuhkan pointer',
      'Adjacency Matrix, karena neighbors pada matriks lebih cepat daripada Adjacency List'
    ],
    correctOptionIndex: 1,
    explanation:
      'Graf peta jalan adalah graf sangat jarang (m ≈ 30.000 jauh lebih kecil daripada n² = 400 juta sel matriks). Dengan Adjacency List, ruangnya O(n + m) dan menelusuri tetangga cuma butuh O(deg(v)) ≈ 3 langkah, bukan memindai 20.000 sel satu baris matriks.'
  },
  {
    id: 'uas-mc-07',
    chapterId: 'kompleksitas-struktur-data',
    sectionId: 'pemilihan-struktur-data',
    chapterLabel: 'Bab 09 · Kompleksitas',
    type: 'multiple-choice',
    difficulty: 'Menengah',
    prompt:
      'Sebuah list berkait tunggal (singly linked list) sudah dimodifikasi dengan mencatat dua pointer: first dan last. Manakah pernyataan kompleksitas yang BENAR untuk struktur tersebut?',
    hint: 'Untuk menghapus elemen terakhir, pointer next dari elemen mana yang harus diubah menjadi NIL?',
    options: [
      'insertFirst O(1), insertLast O(1), deleteFirst O(1), dan deleteLast O(1)',
      'insertFirst O(1), insertLast O(1), deleteFirst O(1), tetapi deleteLast tetap O(n)',
      'insertLast tetap O(n), tetapi deleteLast menjadi O(1)',
      'Semua operasi di ujung menjadi O(log n)'
    ],
    correctOptionIndex: 1,
    explanation:
      'Dengan pointer last, menyisipkan di belakang (insertLast) langsung O(1). Namun untuk deleteLast pada list berkait tunggal (tanpa pointer prev), kita tetap wajib mencari predesesor dari last agar next-nya bisa diubah jadi NIL — sehingga deleteLast tetap O(n).'
  },

  // === 2. TRACE INPUT (5 soal telusur notasi algoritma) ===
  {
    id: 'uas-tr-01',
    chapterId: 'mesin-abstrak',
    sectionId: 'mesin-kata-primitif',
    chapterLabel: 'Bab 02 · Mesin Kata',
    type: 'trace-input',
    difficulty: 'Dasar',
    prompt:
      'Telusuri potongan program Mesin Kata berikut dengan pita masukan "__IF__A." (garis bawah melambangkan spasi/BLANK). Tuliskan deretan angka yang tercetak di layar dipisahkan satu spasi!',
    notationSnippet: `startWord
while not endWord do
  output(currentWord.length)
  advWord`,
    hint: 'Kata pertama adalah "IF" (panjang 2), lalu advWord mengabaikan spasi dan menyalin "A" (panjang 1).',
    acceptedAnswers: ['2 1', '2,1', '2, 1', '21'],
    inputPlaceholder: 'Contoh: 3 4 2',
    inputFormatHint: 'Ketik angka panjang tiap kata dipisahkan spasi (contoh: 3 4)',
    explanation:
      'startWord melewati dua blank awal lalu menyalin "IF" → output 2. advWord ke-1 melewati dua blank lalu menyalin "A" (cc berhenti di \'.\', endWord masih false) → output 1. advWord ke-2 melihat cc = MARK → endWord ← true, loop berhenti. Keluaran: 2 1.'
  },
  {
    id: 'uas-tr-02',
    chapterId: 'list-rekursif',
    sectionId: 'bedah-uas-listrek',
    chapterLabel: 'Bab 04 · List Rekursif',
    isPastUas: true,
    pastUasLabel: 'Adaptasi UAS 2025/2026 #1c',
    type: 'trace-input',
    difficulty: 'Menengah',
    prompt:
      'Diberikan fungsi mergeZigzag(L1, L2) yang menggabungkan L1 dan L2 secara bergantian (zigzag). Jika L1 = {10, 20, 30, 40} dan L2 = {5, 6}, tuliskan isi list hasil mergeZigzag(L1, L2) secara berurutan!',
    notationSnippet: `function mergeZigzag(L1, L2: List) → List
ALGORITMA
  if IsEmpty(L1) then → L2
  else if IsEmpty(L2) then → L1
  else → konso(head(L1), mergeZigzag(L2, tail(L1)))`,
    hint: 'Ambil 10 dari L1, lalu tukar jadi mergeZigzag({5,6}, {20,30,40}), begitu seterusnya sampai salah satu kosong.',
    acceptedAnswers: [
      '10,5,20,6,30,40',
      '10, 5, 20, 6, 30, 40',
      '{10,5,20,6,30,40}',
      '{10, 5, 20, 6, 30, 40}',
      '10 5 20 6 30 40'
    ],
    inputPlaceholder: 'Contoh: 1,6,2,7,3',
    inputFormatHint: 'Tulis elemen dipisahkan koma tanpa/dengan spasi (contoh: 10,5,20,6,30,40)',
    explanation:
      'Langkah rekursinya: konso(10, mergeZigzag({5,6}, {20,30,40})) → konso(5, mergeZigzag({20,30,40}, {6})) → konso(20, mergeZigzag({6}, {30,40})) → konso(6, mergeZigzag({30,40}, NIL)). Karena L2 sudah NIL, basis langsung mengembalikan {30, 40}. Hasil: 10, 5, 20, 6, 30, 40.'
  },
  {
    id: 'uas-tr-03',
    chapterId: 'pohon-biner',
    sectionId: 'basis-traversal-memori-pohon',
    chapterLabel: 'Bab 05 · Pohon Biner',
    type: 'trace-input',
    difficulty: 'Dasar',
    prompt:
      'Diberikan pohon biner dalam notasi pita (A(B(C()())(D()()))(E(F()())(G()()))). Jika prosedur deleteTree(p) (postorder) dijalankan, tuliskan urutan huruf simpul yang didealokasi dari pertama sampai terakhir!',
    notationSnippet: `procedure deleteTree(input/output p: BinTree)
ALGORITMA
  if not isTreeEmpty(p) then
    deleteTree(p↑.left)
    deleteTree(p↑.right)
    deallocTreeNode(p)
    p ← NIL`,
    hint: 'Postorder memproses Kiri → Kanan → Akar. Subpohon kiri A adalah B(C, D), subpohon kanan A adalah E(F, G).',
    acceptedAnswers: [
      'C-D-B-F-G-E-A',
      'CDBFGEA',
      'C D B F G E A',
      'C,D,B,F,G,E,A',
      'C, D, B, F, G, E, A'
    ],
    inputPlaceholder: 'Contoh: C-D-B-F-G-E-A',
    inputFormatHint: 'Tulis urutan 7 huruf (dipisah strip, spasi, atau koma)',
    explanation:
      'Subpohon kiri B: kiri C, kanan D, lalu akar B → C-D-B. Subpohon kanan E: kiri F, kanan G, lalu akar E → F-G-E. Terakhir akar utama A didealokasi. Urutan lengkap: C-D-B-F-G-E-A.'
  },
  {
    id: 'uas-tr-04',
    chapterId: 'binary-search-tree',
    sectionId: 'bedah-uas-bst',
    chapterLabel: 'Bab 06 · BST',
    isPastUas: true,
    pastUasLabel: 'Adaptasi UAS 2025/2026 #2',
    type: 'trace-input',
    difficulty: 'Menengah',
    prompt:
      'Sebuah BST buku kosong diisi berurutan dengan ID: 50, 30, 70, 20, 40, 60, 80, 35. Setelah itu dilakukan delBTree(p, 50) (ingat aturan slide: pengganti simpul beranak dua adalah simpul terkanan dari subpohon kiri). Berapakah ID akar baru pohon tersebut?',
    notationSnippet: `{ Aturan delNode (slide 13x02):
  Jika isBiner(q), ganti info q dengan simpul terkanan dari subpohon kiri q↑.left }`,
    hint: 'Subpohon kiri dari akar 50 berisi {30, 20, 40, 35}. Mana nilai terbesarnya (paling kanan)?',
    acceptedAnswers: ['40'],
    inputPlaceholder: 'Ketik satu angka ID',
    inputFormatHint: 'Masukkan angka integer saja (contoh: 40)',
    explanation:
      'Subpohon kiri dari 50 berakar di 30, anak kirinya 20, anak kanannya 40 (dengan anak kiri 35). Simpul terkanan di subpohon kiri adalah 40 (karena 40↑.right = NIL). Maka 40 naik menggantikan akar 50, dan anak kirinya (35) naik menggantikan posisi lama 40.'
  },
  {
    id: 'uas-tr-05',
    chapterId: 'graf',
    sectionId: 'tiga-representasi-graf',
    chapterLabel: 'Bab 07 · Graf',
    type: 'trace-input',
    difficulty: 'Menengah',
    prompt:
      'Sebuah graf tak berarah dengan 4 simpul memiliki Adjacency Matrix dengan baris: (1) [0,1,1,0], (2) [1,0,1,0], (3) [1,1,0,1], (4) [0,0,1,1] (perhatikan M[4,4] = 1 artinya ada 1 loop di simpul 4). Berapakah nilai yang dikembalikan fungsi h(g) berikut?',
    notationSnippet: `function h(g: Graph) → integer
KAMUS LOKAL
  i, j, n: integer
ALGORITMA
  n ← 0
  i traversal [1..g.nNode]
    j traversal [i..g.nNode]
      n ← n + g.m[i, j]
  → n`,
    hint: 'Loop hanya menjumlahkan segitiga atas termasuk diagonal utama (j mulai dari i).',
    acceptedAnswers: ['5'],
    inputPlaceholder: 'Ketik angka hasil h(g)',
    inputFormatHint: 'Masukkan angka integer saja',
    explanation:
      'Baris 1 (j=1..4): 0+1+1+0 = 2. Baris 2 (j=2..4): 0+1+0 = 1. Baris 3 (j=3..4): 0+1 = 1. Baris 4 (j=4..4): 1. Total h(g) = 2+1+1+1 = 5 (yaitu jumlah busur graf tak berarah: (1,2), (1,3), (2,3), (3,4), dan loop (4,4)).'
  },

  // === 3. ESSAY RUBRIC — 4 SOAL ASLI UAS 2025/2026 (CONTOH SOAL.pdf) ===
  {
    id: 'uas-essay-01',
    chapterId: 'list-rekursif',
    sectionId: 'bedah-uas-listrek',
    chapterLabel: 'Bab 04 · List Rekursif',
    isPastUas: true,
    pastUasLabel: 'UAS Asli 2025/2026 — Soal #1',
    type: 'essay-rubric',
    difficulty: 'UAS Asli',
    prompt:
      'SOAL UAS 2025/2026 #1 (List Berkait Rekursif): Dengan hanya menggunakan primitif IsEmpty, IsOneElmt, head, tail, konso, dan kons●, realisasikan dalam Notasi Algoritma:\n(a) function findX(l: List, x: ElType) → boolean\n(b) procedure splitUnique(input L: List, output L1, L2: List) — contoh L = {1,2,2,3,4,4} → L1 = {1,3}; L2 = {2,4}\n(c) function mergeZigzag(L1: List, L2: List) → List — contoh L1 = {1,2,3,4,5}; L2 = {6,7,8} → {1,6,2,7,3,8,4,5}',
    notationSnippet: `type ElType: integer
type Address: pointer to Node
type Node: < info: ElType, next: Address >
type List: Address
{ Primitif tersedia: IsEmpty(L), IsOneElmt(L), head(L), tail(L), konso(e, l), kons●(l, e) }`,
    hint: 'Untuk splitUnique, perhatikan elemen duplikat hanya boleh muncul SEKALI di L2! Untuk mergeZigzag, tukar posisi argumen (L2, tail(L1)) saat rekursi.',
    explanation:
      'Kunci nilai penuh pada Soal #1 adalah konsistensi rekursi (tidak memakai loop while jika soal meminta List Rekursif), penanganan kasus list kosong (Basis-0), tidak membuat duplikat di L2 pada splitUnique, dan penukaran argumen elegan di mergeZigzag.',
    referenceSolution: `{ === (a) findX === }
function findX(l: List, x: ElType) → boolean
KAMUS LOKAL
ALGORITMA
  if IsEmpty(l) then
    → false
  else if head(l) = x then
    → true
  else
    → findX(tail(l), x)

{ === Fungsi bantu untuk (b): menghapus semua kemunculan x dari list === }
function removeAllX(l: List, x: ElType) → List
KAMUS LOKAL
ALGORITMA
  if IsEmpty(l) then
    → NIL
  else if head(l) = x then
    → removeAllX(tail(l), x)
  else
    → konso(head(l), removeAllX(tail(l), x))

{ === (b) splitUnique === }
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
    if findX(tail(L), e) then
      { e muncul lagi di tail(L) -> tidak unik, buang semua sisa e agar tidak dobel }
      splitUnique(removeAllX(tail(L), e), t1, t2)
      L1 ← t1
      L2 ← konso(e, t2)
    else
      { e tidak ada di tail(L) -> unik }
      splitUnique(tail(L), t1, t2)
      L1 ← konso(e, t1)
      L2 ← t2

{ === (c) mergeZigzag === }
function mergeZigzag(L1: List, L2: List) → List
KAMUS LOKAL
ALGORITMA
  if IsEmpty(L1) then
    → L2
  else if IsEmpty(L2) then
    → L1
  else
    → konso(head(L1), mergeZigzag(L2, tail(L1)))`,
    rubric: [
      { id: 'r1-1', label: 'findX punya Basis-0 (IsEmpty → false) dan rekurens head/tail benar', points: 25 },
      { id: 'r1-2', label: 'splitUnique memisahkan unik ke L1 dan tidak unik ke L2 tanpa duplikasi di L2', points: 35 },
      { id: 'r1-3', label: 'mergeZigzag menangani L1 kosong, L2 kosong, dan selang-seling hingga sisa elemen ikut masuk', points: 30 },
      { id: 'r1-4', label: 'Sintaks murni Notasi Algoritma ITB (←, →, KAMUS LOKAL, ALGORITMA, tanpa C++)', points: 10 }
    ]
  },
  {
    id: 'uas-essay-02',
    chapterId: 'binary-search-tree',
    sectionId: 'bedah-uas-bst',
    chapterLabel: 'Bab 06 · Binary Search Tree',
    isPastUas: true,
    pastUasLabel: 'UAS Asli 2025/2026 — Soal #2',
    type: 'essay-rubric',
    difficulty: 'UAS Asli',
    prompt:
      'SOAL UAS 2025/2026 #2 (Binary Search Tree): Diberikan BST buku bertipe Infotype: <id: integer, count: integer> dengan selektor Id(P), Count(P), Left(P), Right(P) dan predikat IsTreeEmpty, IsTreeOneElmt, IsUnerLeft, IsUnerRight, IsBiner. Realisasikan dalam Notasi Algoritma:\n(a) procedure insertBook(input/output P: BSTree, input newBook: Infotype)\n(b) function countBookPos(P: BSTree, idMin: integer, idMax: integer) → integer\n(c) function findBookPos(P: BSTree, bookId: integer) → integer (posisi 1-based jika diurutkan inorder, atau 0 jika tidak ada)',
    notationSnippet: `type Infotype: <id: integer, count: integer>
type Node: <info: Infotype, Left: BSTree, Right: BSTree>
type adrNode: pointer to Node
type BSTree: adrNode
{ Selektor: Id(P), Count(P), Left(P), Right(P) }`,
    hint: 'Pada countBookPos, manfaatkan sifat BST untuk memangkas cabang luar rentang. Pada findBookPos, JANGAN lupa cek apakah hasil pencarian di kanan = 0 sebelum menambahkan nbElmt(Left(P)) + 1!',
    explanation:
      'Kesalahan paling sering di Soal #2 terjadi di (c) findBookPos: mahasiswa menulis "→ nbElmt(Left(P)) + 1 + findBookPos(Right(P), bookId)" tanpa mengecek apakah bookId benar-benar ada di kanan — akibatnya jika bookId tidak ada, malah mengembalikan angka positif bukan 0!',
    referenceSolution: `{ === (a) insertBook === }
procedure insertBook(input/output P: BSTree, input newBook: Infotype)
KAMUS LOKAL
ALGORITMA
  if IsTreeEmpty(P) then
    P ← newTreeNode(newBook) { P↑.info ← newBook; Left(P) ← NIL; Right(P) ← NIL }
  else
    depend on (newBook.id, Id(P))
      newBook.id = Id(P) :
        P↑.info.count ← Count(P) + newBook.count
      newBook.id < Id(P) :
        insertBook(P↑.Left, newBook)
      newBook.id > Id(P) :
        insertBook(P↑.Right, newBook)

{ === (b) countBookPos === }
function countBookPos(P: BSTree, idMin: integer, idMax: integer) → integer
{ Menghitung jumlah simpul buku dengan idMin ≤ id ≤ idMax }
KAMUS LOKAL
ALGORITMA
  if IsTreeEmpty(P) then
    → 0
  else if Id(P) < idMin then
    → countBookPos(Right(P), idMin, idMax)
  else if Id(P) > idMax then
    → countBookPos(Left(P), idMin, idMax)
  else { idMin ≤ Id(P) ≤ idMax }
    → 1 + countBookPos(Left(P), idMin, idMax) + countBookPos(Right(P), idMin, idMax)

{ === Fungsi bantu nbElmt untuk (c) === }
function nbElmt(P: BSTree) → integer
KAMUS LOKAL
ALGORITMA
  if IsTreeEmpty(P) then → 0
  else → 1 + nbElmt(Left(P)) + nbElmt(Right(P))

{ === (c) findBookPos === }
function findBookPos(P: BSTree, bookId: integer) → integer
KAMUS LOKAL
  posR: integer
ALGORITMA
  if IsTreeEmpty(P) then
    → 0
  else if bookId = Id(P) then
    → nbElmt(Left(P)) + 1
  else if bookId < Id(P) then
    → findBookPos(Left(P), bookId)
  else { bookId > Id(P) }
    posR ← findBookPos(Right(P), bookId)
    if (posR = 0) then
      → 0
    else
      → nbElmt(Left(P)) + 1 + posR`,
    rubric: [
      { id: 'r2-1', label: 'insertBook menaikkan count bila id sudah ada dan membuat node baru terurut BST bila belum', points: 30 },
      { id: 'r2-2', label: 'countBookPos menangani rentang inklusif [idMin..idMax] dan basis kosong = 0', points: 30 },
      { id: 'r2-3', label: 'findBookPos menghitung posisi inorder dengan benar DAN mengembalikan 0 bila bookId tidak ditemukan di kanan', points: 30 },
      { id: 'r2-4', label: 'Parameter P pada insertBook bertipe input/output serta notasi sesuai kotak soal', points: 10 }
    ]
  },
  {
    id: 'uas-essay-03',
    chapterId: 'graf',
    sectionId: 'bedah-uas-graf-2list',
    chapterLabel: 'Bab 07 · Graf 2-List',
    isPastUas: true,
    pastUasLabel: 'UAS Asli 2025/2026 — Soal #3',
    type: 'essay-rubric',
    difficulty: 'UAS Asli',
    prompt:
      'SOAL UAS 2025/2026 #3 (Graf 2 List Terpisah):\n- Graf terdiri dari 2 list terpisah: list node (<info, next>) dan list edge (<info, next, nodeAsal, nodeTujuan>).\n(a) Buat definisi & spesifikasi ADT Graf lengkap (tipe, konstruktor, alokasi/dealokasi, pencarian node & edge yang mengembalikan Address, penambahan, penghapusan).\n(b) Realisasikan fungsi searchEdge.\n(c) Realisasikan prosedur delNode.',
    hint: 'Pada delNode, wajib hapus & dealokasi SEMUA edge yang punya nodeAsal = pNode ATAU nodeTujuan = pNode lebih dulu sebelum mendealokasi pNode!',
    explanation:
      'Perhatikan syarat di soal (a): kembalian searchNode dan searchEdge adalah Address (NIL jika tak ketemu), bukan boolean. Di soal (c) delNode, hati-hati saat menghapus banyak edge dalam satu loop: precE hanya maju ketika edge saat ini TIDAK dihapus.',
    referenceSolution: `{ === (a) Definisi & Spesifikasi ADT Graf 2-List === }
type AdrNode: pointer to Node
type AdrEdge: pointer to Edge
type Node: < info: ElType, next: AdrNode >
type Edge: < info: ElTypeEdge, next: AdrEdge,
             nodeAsal: AdrNode, nodeTujuan: AdrNode >
type Graph: < firstNode: AdrNode, firstEdge: AdrEdge >

{ Konstruktor }
procedure createGraph(output G: Graph)
{ I.S. sembarang; F.S. G.firstNode = NIL, G.firstEdge = NIL }

{ Manajemen Memori }
function allocNode(x: ElType) → AdrNode
procedure deallocNode(input p: AdrNode)
function allocEdge(w: ElTypeEdge, asal, tujuan: AdrNode) → AdrEdge
procedure deallocEdge(input e: AdrEdge)

{ Pencarian (mengembalikan Address, NIL bila tidak ditemukan) }
function searchNode(G: Graph, x: ElType) → AdrNode
function searchEdge(G: Graph, asal, tujuan: AdrNode) → AdrEdge

{ Penambahan & Penghapusan }
procedure addNode(input/output G: Graph, input x: ElType)
procedure addEdge(input/output G: Graph, input asal, tujuan: ElType, input w: ElTypeEdge)
procedure delEdge(input/output G: Graph, input asal, tujuan: AdrNode)
procedure delNode(input/output G: Graph, input x: ElType)

{ === (b) Realisasi searchEdge === }
function searchEdge(G: Graph, asal, tujuan: AdrNode) → AdrEdge
KAMUS LOKAL
  e: AdrEdge ; found: boolean
ALGORITMA
  e ← G.firstEdge ; found ← false
  while (e ≠ NIL) and (not found) do
    if (e↑.nodeAsal = asal) and (e↑.nodeTujuan = tujuan) then
      found ← true
    else
      e ← e↑.next
  → e

{ === (c) Realisasi delNode === }
procedure delNode(input/output G: Graph, input x: ElType)
KAMUS LOKAL
  pNode, currN, precN: AdrNode
  e, precE, nextE: AdrEdge
ALGORITMA
  pNode ← searchNode(G, x)
  if (pNode ≠ NIL) then
    { 1. Hapus semua edge incident (asal atau tujuan = pNode) }
    e ← G.firstEdge ; precE ← NIL
    while (e ≠ NIL) do
      nextE ← e↑.next
      if (e↑.nodeAsal = pNode) or (e↑.nodeTujuan = pNode) then
        if (precE = NIL) then G.firstEdge ← nextE
        else precE↑.next ← nextE
        deallocEdge(e)
      else
        precE ← e
      e ← nextE
    { 2. Hapus pNode dari list node }
    currN ← G.firstNode ; precN ← NIL
    while (currN ≠ pNode) do
      precN ← currN ; currN ← currN↑.next
    if (precN = NIL) then G.firstNode ← pNode↑.next
    else precN↑.next ← pNode↑.next
    deallocNode(pNode)`,
    rubric: [
      { id: 'r3-1', label: 'ADT Graf lengkap: tipe Node, Edge, Graph, konstruktor, alokasi/dealokasi, search (return Address), add, del', points: 30 },
      { id: 'r3-2', label: 'searchEdge menelusuri G.firstEdge dan mengembalikan AdrEdge (atau NIL)', points: 25 },
      { id: 'r3-3', label: 'delNode menghapus & mendealokasi semua edge dengan nodeAsal = pNode OR nodeTujuan = pNode tanpa salah geser precE', points: 30 },
      { id: 'r3-4', label: 'delNode menghapus & mendealokasi pNode (menangani kasus pNode elemen pertama maupun tengah/akhir)', points: 15 }
    ]
  },
  {
    id: 'uas-essay-04',
    chapterId: 'multilist-toposort',
    sectionId: 'relasi-mn-uas4',
    chapterLabel: 'Bab 08 · Multi-List M-N',
    isPastUas: true,
    pastUasLabel: 'UAS Asli 2025/2026 — Soal #4',
    type: 'essay-rubric',
    difficulty: 'UAS Asli',
    prompt:
      'SOAL UAS 2025/2026 #4 (Studi Kasus Relasi M-N Bioskop): Diberikan ListFilm, ListStudio, dan ListPenayangan (<film, studio, jamTayang, next>) beserta primitif newFilmNode, newStudioNode, newPenayanganNode, searchFilm, dan countFilmInPenayangan. Realisasikan dalam Notasi Algoritma:\n(a) procedure tampilJamTayang(input nama: string, input LPenayangan: ListPenayangan, input LFilm: ListFilm)\n(b) function minPenayanganFilm(LPenayangan: ListPenayangan, LFilm: ListFilm) → AdrFilm\n(c) procedure makeNewStudio(input/output LStudio: ListStudio, input/output LPenayangan: ListPenayangan, input LFilm: ListFilm) — buat studio baru, masukkan ke LStudio, lalu tayangkan film paling jarang tayang pada jam "08:00".',
    notationSnippet: `type Film: < nama: string, next: AdrFilm >
type Studio: < nama: string, next: AdrStudio >
type Penayangan: < film: AdrFilm, studio: AdrStudio, jamTayang: string, next: AdrPenayangan >
{ Primitif tersedia: newFilmNode, newStudioNode, newPenayanganNode, searchFilm, countFilmInPenayangan }`,
    hint: 'Di minPenayanganFilm, telusuri LFilm (BUKAN LPenayangan) memakai countFilmInPenayangan agar film yang 0 kali tayang tetap terpilih!',
    explanation:
      'Soal ini menguji kemampuan memanfaatkan primitif yang sudah disediakan dan kejelian terhadap edge case: film di LFilm yang belum punya jadwal tayang (frekuensi 0), serta pengecekan LFilm kosong pada makeNewStudio.',
    referenceSolution: `{ === (a) tampilJamTayang === }
procedure tampilJamTayang(input nama: string, input LPenayangan: ListPenayangan,
                          input LFilm: ListFilm)
KAMUS LOKAL
  p: AdrPenayangan
ALGORITMA
  p ← LPenayangan
  while (p ≠ NIL) do
    if (p↑.film↑.nama = nama) then
      output(p↑.jamTayang)
    p ← p↑.next

{ === (b) minPenayanganFilm === }
function minPenayanganFilm(LPenayangan: ListPenayangan, LFilm: ListFilm) → AdrFilm
KAMUS LOKAL
  p, minAdr: AdrFilm
  cnt, minCnt: integer
ALGORITMA
  if (LFilm = NIL) then
    → NIL
  else
    p ← LFilm
    minAdr ← p
    minCnt ← countFilmInPenayangan(p↑.nama, LPenayangan)
    p ← p↑.next
    while (p ≠ NIL) do
      cnt ← countFilmInPenayangan(p↑.nama, LPenayangan)
      if (cnt < minCnt) then
        minCnt ← cnt
        minAdr ← p
      p ← p↑.next
    → minAdr

{ === (c) makeNewStudio === }
procedure makeNewStudio(input/output LStudio: ListStudio,
                        input/output LPenayangan: ListPenayangan,
                        input LFilm: ListFilm)
KAMUS LOKAL
  namaStudio: string
  pStudio: AdrStudio
  pFilm: AdrFilm
  pTayang: AdrPenayangan
ALGORITMA
  input(namaStudio)
  pStudio ← newStudioNode(namaStudio)
  pStudio↑.next ← LStudio
  LStudio ← pStudio
  pFilm ← minPenayanganFilm(LPenayangan, LFilm)
  if (pFilm ≠ NIL) then
    pTayang ← newPenayanganNode(pFilm, pStudio, "08:00")
    pTayang↑.next ← LPenayangan
    LPenayangan ← pTayang`,
    rubric: [
      { id: 'r4-1', label: 'tampilJamTayang menelusuri seluruh LPenayangan dan mencetak semua jamTayang yang cocok (tidak berhenti di yang pertama)', points: 25 },
      { id: 'r4-2', label: 'minPenayanganFilm menelusuri LFilm + memakai countFilmInPenayangan sehingga film 0-tayang terdeteksi (dan handle LFilm = NIL)', points: 40 },
      { id: 'r4-3', label: 'makeNewStudio mengalokasikan studio baru ke LStudio lalu membuat & menyisipkan node Penayangan jam "08:00" dengan hasil minPenayanganFilm', points: 35 }
    ]
  }
];
