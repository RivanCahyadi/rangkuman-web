import type { Chapter } from '../../../types/course';

export const chaptersPart2: Chapter[] = [
  {
    id: 'pohon-biner',
    number: '05',
    shortTitle: 'Pohon Biner',
    title: 'Pohon Biner (Binary Tree)',
    sourceSlides: ['13x01_PohonBiner.pdf'],
    intinyaGini: [
      'Pohon biner boleh kosong, sedangkan pohon biasa (n-aire) tidak boleh kosong; tiap simpul menyimpan info plus dua pointer bertipe BinTree (left dan right).',
      'Ada dua pola rekursi: Basis-0 memakai isTreeEmpty(p), sedangkan Basis-1 memakai isOneElmt(p) dengan rekurens wajib bercabang tiga (isUnerLeft, isUnerRight, isBiner).',
      'Traversal Preorder (Akar-Kiri-Kanan), Inorder (Kiri-Akar-Kanan), dan Postorder (Kiri-Kanan-Akar) hanya berbeda posisi aksi proses — khusus memusnahkan pohon (deleteTree) WAJIB postorder agar anak didealokasi sebelum ayah.'
    ],
    simulatorId: 'binary-tree',
    simulatorTitle: 'Simulator Traversal, Predikat & Dealokasi Pohon Biner',
    simulatorCaption: 'Jalankan Preorder, Inorder, Postorder, nbLeaf (Basis-1), dan deleteTree (urutan dealokasi) pada pohon seimbang maupun condong (skewed).',
    sections: [
      {
        id: 'definisi-terminologi-pohon',
        title: 'Definisi, Terminologi & Struktur Data Pohon Biner',
        analogy: 'Menu aplikasi di komputer (File → New/Open/Save, View → Zoom → Zoom In/Out) adalah contoh pohon nyata: satu titik awal di atas (akar), bercabang ke bawah tanpa pernah melingkar balik, dan perintah akhir yang tidak bercabang lagi adalah daun.',
        paragraphs: [
          'Berbeda dari list yang tiap simpulnya punya paling banyak satu penerus, **pohon biner** (*binary tree*) menyimpan dua alamat bertipe `BinTree`: subpohon kiri (`p↑.left`) dan subpohon kanan (`p↑.right`). Karena arah kiri dan kanan punya arti berbeda, pohon **condong kiri** (*skewed left*) dan **condong kanan** (*skewed right*) dianggap dua pohon yang berbeda meskipun elemennya sama.',
          'Hafalkan enam istilah kunci yang sering keluar di soal hitungan: **Daun (leaf)** adalah simpul tanpa anak; **Jalan (path)** adalah urutan cabang; **Derajat (degree)** adalah banyaknya anak sebuah simpul; **Kedalaman (depth)** adalah banyaknya cabang dari akar ke simpul itu (akar berkedalaman `0`); **Tinggi (height)** adalah banyaknya **simpul** pada jalan terpanjang dari akar ke daun (pohon kosong bertinggi `0`, pohon 1 simpul bertinggi `1`); dan **Lebar (breadth)** adalah jumlah maksimum simpul pada kedalaman yang sama.'
        ],
        notations: [
          {
            id: 'notasi-bintree-adt',
            title: 'Struktur Data, Konstruktor, Memori & 5 Predikat Pohon Biner',
            code: `{ === DEKLARASI TIPE === }
constant NIL: ... { pohon kosong: p = NIL }
type BinTree: Address
type TreeNode: < info: ElType,
                 left: BinTree,
                 right: BinTree >

{ === MANAJEMEN MEMORI & KONSTRUKTOR === }
function newTreeNode(x: ElType) → Address
{ p↑.info = x, p↑.left = NIL, p↑.right = NIL }

procedure deallocTreeNode(input p: Address)

function newTree(x: ElType, l: BinTree, r: BinTree) → BinTree
KAMUS LOKAL
  p: Address
ALGORITMA
  p ← newTreeNode(x)
  p↑.left ← l ; p↑.right ← r
  → p

{ === 5 PREDIKAT PENTING === }
function isTreeEmpty(p: BinTree) → boolean
  → (p = NIL)

function isOneElmt(p: BinTree) → boolean
  if not(isTreeEmpty(p)) then
    → (p↑.left = NIL) and (p↑.right = NIL)
  else
    → false

{ Prekondisi 3 predikat berikut: p TIDAK KOSONG }
function isUnerLeft(p: BinTree) → boolean
  → (p↑.left ≠ NIL) and (p↑.right = NIL)

function isUnerRight(p: BinTree) → boolean
  → (p↑.left = NIL) and (p↑.right ≠ NIL)

function isBiner(p: BinTree) → boolean
  → (p↑.left ≠ NIL) and (p↑.right ≠ NIL)`
          }
        ],
        examTraps: [
          {
            title: 'Hati-hati definisi Depth vs Height di slide IF2110!',
            detail: 'Di slide IF2110: kedalaman (depth) akar = 0 (dihitung dari jumlah cabang), sedangkan tinggi (height) pohon kosong = 0 dan pohon 1 simpul (akar saja) = 1 (dihitung dari jumlah simpul pada jalur terpanjang)!'
          }
        ]
      },
      {
        id: 'basis-traversal-memori-pohon',
        title: 'Pola Rekursi Basis-0 vs Basis-1, Traversal & deleteTree',
        analogy: 'Menghapus pohon (deleteTree) ibarat meruntuhkan ranting pohon dari ujung daun ke batang: kalau batangnya dipotong dan dibuang duluan (preorder), alamat menuju ranting kiri dan kanan langsung hilang (dangling pointer).',
        paragraphs: [
          'Kapan memakai **Basis-0** (`isTreeEmpty`) dan kapan **Basis-1** (`isOneElmt`)? Fungsi seperti `nbElmt`, `height`, dan tiga jenis traversal cukup memakai Basis-0 karena nilai untuk pohon kosong terdefinisi jelas (`0` atau tidak melakukan apa-apa). Sebaliknya, fungsi seperti `nbLeaf1` atau `delLeftmost` lebih alami memakai **Basis-1** karena operasi baru bermakna saat menyentuh daun (`isOneElmt(p)`). Saat memakai Basis-1, selalu tangani pohon kosong di pembungkus luarnya dan tangani **ketiga cabang** (`isUnerLeft`, `isUnerRight`, `isBiner`) supaya tidak memanggil rekursi atas `NIL`.',
          'Pada **disiplin memori pohon**, selain 4 kesalahan klasik list, ada jebakan khusus pohon: **berbagi subpohon** (`t ← newTree(x, s, s)`). Ini bukan lagi pohon yang sah karena `deleteTree(t)` akan mendealokasi subpohon `s` dua kali (**double free**).'
        ],
        notations: [
          {
            id: 'notasi-bintree-operasi',
            title: 'Traversal, nbElmt, nbLeaf (Basis-1), height, addLeftmost, delLeftmost & deleteTree',
            code: `{ === TRAVERSAL (Preorder: Akar-Kiri-Kanan; Inorder: Kiri-Akar-Kanan; Postorder: Kiri-Kanan-Akar) === }
procedure inOrder(input p: BinTree)
ALGORITMA
  if isTreeEmpty(p) then { Basis-0: do nothing }
  else
    inOrder(p↑.left)
    output(p↑.info)
    inOrder(p↑.right)

{ === JUMLAH ELEMEN & TINGGI (Basis-0) === }
function nbElmt(p: BinTree) → integer
ALGORITMA
  if isTreeEmpty(p) then → 0
  else → 1 + nbElmt(p↑.left) + nbElmt(p↑.right)

function height(p: BinTree) → integer
ALGORITMA
  if isTreeEmpty(p) then → 0
  else → 1 + max(height(p↑.left), height(p↑.right))

{ === JUMLAH DAUN (Basis-1 dengan pembungkus Basis-0) === }
function nbLeaf(p: BinTree) → integer
ALGORITMA
  if isTreeEmpty(p) then → 0
  else → nbLeaf1(p)

function nbLeaf1(p: BinTree) → integer { Prekondisi: p tidak kosong }
ALGORITMA
  if isOneElmt(p) then → 1
  else
    depend on (p)
      isUnerLeft(p)  : → nbLeaf1(p↑.left)
      isUnerRight(p) : → nbLeaf1(p↑.right)
      isBiner(p)     : → nbLeaf1(p↑.left) + nbLeaf1(p↑.right)

{ === HAPUS DAUN TERKIRI (Basis-1) === }
procedure delLeftmost(input/output p: BinTree, output x: ElType)
KAMUS LOKAL
  n: Address
ALGORITMA
  if isOneElmt(p) then
    x ← p↑.info ; n ← p ; p ← NIL ; deallocTreeNode(n)
  else
    depend on (p)
      isUnerRight(p) : delLeftmost(p↑.right, x)
      else           : delLeftmost(p↑.left, x)

{ === MUSNAHKAN POHON (WAJIB POSTORDER!) === }
procedure deleteTree(input/output p: BinTree)
ALGORITMA
  if isTreeEmpty(p) then { do nothing }
  else
    deleteTree(p↑.left)
    deleteTree(p↑.right)
    deallocTreeNode(p)
    p ← NIL`
          }
        ],
        examTraps: [
          {
            title: 'Jangan lupa 3 cabang di rekursi Basis-1!',
            detail: 'Kalau hanya menulis else → nbLeaf1(p↑.left) + nbLeaf1(p↑.right) pada fungsi Basis-1, pohon condong (isUnerLeft/isUnerRight) akan memanggil nbLeaf1(NIL) dan langsung crash karena prekondisi p tidak kosong dilanggar!'
          }
        ]
      }
    ]
  },
  {
    id: 'binary-search-tree',
    number: '06',
    shortTitle: 'Binary Search Tree',
    title: 'Binary Search Tree (BST) & Pohon Khusus',
    sourceSlides: ['13x02_PohonBinerTerurut.pdf', 'CONTOH SOAL UAS #2'],
    uasBadge: 'Keluar di UAS 2025/2026 — Soal #2',
    intinyaGini: [
      'Invarian BST berlaku untuk SELURUH subpohon (bukan cuma anak langsung): semua simpul di subpohon kiri < akar < semua simpul di subpohon kanan; traversal Inorder pada BST otomatis menghasilkan data terurut menaik!',
      'Simpul baru hasil insSearchTree selalu menjadi daun (atau menaikkan count jika key sudah ada); saat delBTree menghapus simpul beranak dua (isBiner), nilainya diganti simpul terkanan dari subpohon kiri (delNode).',
      'Biaya operasi BST adalah O(h) dengan tinggi ⌈log₂(n+1)⌉ ≤ h ≤ n — kalau data masuk sudah terurut menaik, BST berubah jadi pohon condong setinggi n.'
    ],
    simulatorId: 'bst',
    simulatorTitle: 'Simulator BST Interaktif & Soal Buku UAS #2',
    simulatorCaption: 'Uji insSearchTree/insertBook (dengan count duplikat), bSearch, delBTree+delNode, serta countBookPos & findBookPos persis seperti Soal UAS #2.',
    sections: [
      {
        id: 'invarian-operasi-bst',
        title: 'Invarian BST, bSearch, insSearchTree & delBTree/delNode',
        analogy: 'BST ibarat permainan tebak angka 1–100: setiap tebakan (akar) langsung membuang separuh kemungkinan — lebih kecil langsung belok kiri, lebih besar langsung belok kanan, tanpa pernah perlu melihat cabang seberangnya.',
        paragraphs: [
          '**Binary Search Tree (BST)** bukan ADT baru, melainkan **realisasi** (misalnya untuk ADT Set) yang dibangun di atas pohon biner berkait ditambah **invarian terurut** dan algoritma penjaga invarian. Di slide IF2110, setiap simpul menyimpan `ElType: < key, count >` sehingga `key` selalu unik dan kemunculan ganda dicatat dengan menaikkan `count`.',
          'Operasi **`bSearch`** dan **`insSearchTree`** hanya menelusuri satu jalur dari akar sehingga biayanya `O(h)`. Pada penghapusan **`delBTree`**, begitu simpul target ditemukan (`q ← p`), ada 4 kasus: `isOneElmt` (`p ← NIL`), `isUnerLeft` (`p ← q↑.left`), `isUnerRight` (`p ← q↑.right`), dan **`isBiner`** yang memanggil **`delNode(q↑.left, q)`** untuk mencari simpul terkanan di subpohon kiri, menyalin `key` dan `count`-nya ke `q↑`, lalu menaikkan anak kiri simpul terkanan tersebut (`p ← p↑.left`) sebelum didealokasi.'
        ],
        notations: [
          {
            id: 'notasi-bst-utama',
            title: 'Realisasi bSearch, insSearchTree, delBTree & delNode',
            code: `type ElType: < key: KeyType, count: integer >
type TreeNode: < info: ElType, left: BinTree, right: BinTree >
type BinTree: Address

function bSearch(p: BinTree, x: KeyType) → boolean
ALGORITMA
  if isTreeEmpty(p) then → false
  else
    depend on (p↑.info.key, x)
      p↑.info.key = x : → true
      p↑.info.key < x : → bSearch(p↑.right, x)
      p↑.info.key > x : → bSearch(p↑.left, x)

procedure insSearchTree(input x: ElType, input/output p: BinTree)
ALGORITMA
  if isTreeEmpty(p) then
    createTree(x, NIL, NIL, p)
  else
    depend on (x, p↑.info.key)
      x.key = p↑.info.key : p↑.info.count ← p↑.info.count + 1
      x.key < p↑.info.key : insSearchTree(x, p↑.left)
      x.key > p↑.info.key : insSearchTree(x, p↑.right)

procedure delBTree(input/output p: BinTree, input x: ElType)
{ Asumsi: x.key pasti ada di p }
KAMUS LOKAL
  q: Address
ALGORITMA
  depend on (x, p↑.info.key)
    x.key < p↑.info.key : delBTree(p↑.left, x)
    x.key > p↑.info.key : delBTree(p↑.right, x)
    x.key = p↑.info.key :
      q ← p
      depend on q
        isOneElmt(q)   : p ← NIL
        isUnerLeft(q)  : p ← q↑.left
        isUnerRight(q) : p ← q↑.right
        isBiner(q)     : delNode(q↑.left, q)
      deallocTreeNode(q)

procedure delNode(input/output p: BinTree, input/output q: Address)
{ Mencari simpul terkanan subpohon kiri p untuk menggantikan q }
ALGORITMA
  depend on p
    p↑.right ≠ NIL : delNode(p↑.right, q)
    p↑.right = NIL :
      q↑.info.key ← p↑.info.key
      q↑.info.count ← p↑.info.count
      q ← p          { q kini menunjuk simpul terkanan yang akan didealokasi }
      p ← p↑.left    { anak kiri (jika ada) naik menggantikan posisi p }`
          }
        ],
        examTraps: [
          {
            title: 'Jebakan "Bukan BST": cek subpohon, bukan cuma ayah-anak!',
            detail: 'Jika akar = 8, anak kiri = 3, lalu anak kanan dari 3 = 9, setiap anak terlihat benar terhadap ayahnya (3 < 8 dan 9 > 3), TETAPI itu BUKAN BST karena 9 berada di subpohon kiri dari 8 (padahal 9 > 8)!'
          },
          {
            title: 'Urutan baris di delNode: q ← p sebelum p ← p↑.left',
            detail: 'Perhatikan p di delNode adalah parameter input/output! Baris q ← p menyimpan alamat simpul terkanan untuk didealokasi oleh delBTree, lalu p ← p↑.left menyambungkan pointer right milik ayah simpul terkanan langsung ke anak kirinya.'
          }
        ]
      },
      {
        id: 'balanced-dan-pita-pohon',
        title: 'Tinggi BST, Pohon Seimbang & Membangun Pohon dari Pita Karakter',
        analogy: 'Memasukkan angka urut 1, 2, 3, 4, 5 ke BST tanpa penyeimbangan ibarat menumpuk buku miring ke kanan sampai jadi tangga panjang — nyari angka 5 jadi harus melewati semuanya (tinggi n), padahal kalau seimbang cuma perlu 3 langkah.',
        paragraphs: [
          'Untuk `n` simpul, tinggi minimum pohon biner adalah `⌈log₂(n + 1)⌉` (tercapai pada **pohon seimbang**), sedangkan tinggi maksimumnya `n` (pohon condong saat input sudah terurut). Ada dua definisi pohon seimbang: **seimbang tingginya** (selisih tinggi kiri-kanan ≤ 1) dan **seimbang banyaknya simpul** (selisih jumlah simpul kiri-kanan ≤ 1, dibentuk dengan `buildBalancedTree(n)` memakai `nL ← n div 2` dan `nR ← n - nL - 1`). Catatan penting: hasil `buildBalancedTree` belum tentu BST kecuali datanya dibaca dalam urutan preorder yang sesuai!',
          'Slide juga membahas cara merepresentasikan pohon biner sebagai string/pita berkurung `(A(B()())(C()()))`. Ada dua cara membangunnya: **iteratif** (butuh pointer `parent` + mesin couple `c1, cc`) dan **rekursif** (tanpa pointer `parent`, cukup mesin karakter `start/adv` — ketemu `)` berarti basis `NIL`, selainnya buat node lalu bangun subpohon kiri dan kanan).'
        ],
        notations: [
          {
            id: 'notasi-balanced-dan-buildtree',
            title: 'buildBalancedTree & buildTree Rekursif dari Pita Karakter',
            code: `function buildBalancedTree(n: integer) → BinTree
KAMUS LOKAL
  p: Address ; x: ElType ; nL, nR: integer
ALGORITMA
  if (n = 0) then → NIL
  else
    input(x)
    p ← newTreeNode(x)
    nL ← n div 2
    nR ← n - nL - 1
    p↑.left ← buildBalancedTree(nL)
    p↑.right ← buildBalancedTree(nR)
    → p

procedure buildTree(input/output t: BinTree)
{ I.S. cc berisi '(' | F.S. t terbentuk dari pita, cc sesudah ')' penutup }
ALGORITMA
  adv                          { lewati '(' }
  if (cc = ')') then           { Basis: pohon kosong "()" }
    t ← NIL
  else                         { Rekurens: "(akar(kiri)(kanan))" }
    t ← newTreeNode(cc)
    adv                        { maju ke '(' subpohon kiri }
    buildTree(t↑.left)
    buildTree(t↑.right)
  adv                          { lewati ')' penutup }`
          }
        ]
      },
      {
        id: 'bedah-uas-bst',
        title: 'Bedah Pola UAS 2025/2026 Soal #2: insertBook, countBookPos, findBookPos',
        analogy: 'Mencari posisi urutan inorder (findBookPos) di BST mirip mencari nomor antrean di barisan yang sudah urut: kalau id target sama dengan akar, posisinya persis jumlah orang di sebelah kiri + 1. Kalau lebih besar, tambahkan (jumlah kiri + 1) dengan posisi relatifnya di subpohon kanan!',
        paragraphs: [
          'Pada **CONTOH SOAL UAS 2025/2026 Nomor 2**, tipe simpul adalah `Infotype: <id: integer, count: integer>` dengan selektor `Id(P)`, `Count(P)`, `Left(P)`, `Right(P)` serta predikat `IsTreeEmpty`, `IsTreeOneElmt`, `IsUnerLeft`, `IsUnerRight`, `IsBiner`.',
          '(a) **`insertBook(P, newBook)`**: pola identik `insSearchTree` — jika `P` kosong buat node baru, jika `newBook.id = Id(P)` tambah `Count(P)` (bisa `Count(P) + newBook.count` atau `+ 1` sesuai makna `newBook`), jika lebih kecil turun ke `Left(P)`, selainnya ke `Right(P)`.',
          '(b) **`countBookPos(P, idMin, idMax)`**: memanfaatkan sifat BST untuk memangkas cabang! Jika `Id(P) < idMin`, seluruh subpohon kiri pasti `< idMin`, cukup cari di `Right(P)`. Jika `Id(P) > idMax`, cukup cari di `Left(P)`. Jika `idMin ≤ Id(P) ≤ idMax`, hitung `1` (atau `Count(P)` bila menghitung eksemplar; untuk jumlah judul/simpul unik = `1`) + kiri + kanan.',
          '(c) **`findBookPos(P, bookId)`**: pakai fungsi bantu `nbElmt(P)`. Jika `P` kosong → `0`. Jika `bookId < Id(P)` → `findBookPos(Left(P), bookId)`. Jika `bookId = Id(P)` → `nbElmt(Left(P)) + 1`. Jika `bookId > Id(P)`, hitung dulu `posR ← findBookPos(Right(P), bookId)`: **hati-hati jebakan!** Jika `posR = 0` (tidak ketemu di kanan), wajib kembalikan `0`, BUKAN `nbElmt(Left(P)) + 1 + 0`!'
        ],
        notations: [
          {
            id: 'uas-soal2-realisasi',
            title: 'Pola Jawaban Notasi Algoritma — UAS 2025/2026 Soal #2',
            variant: 'uas-pattern',
            code: `{ 2a. insertBook }
procedure insertBook(input/output P: BSTree, input newBook: Infotype)
ALGORITMA
  if IsTreeEmpty(P) then
    P ← newTreeNode(newBook) { Left(P)=NIL, Right(P)=NIL }
  else
    depend on (newBook.id, Id(P))
      newBook.id = Id(P) : P↑.info.count ← Count(P) + newBook.count
      newBook.id < Id(P) : insertBook(P↑.Left, newBook)
      newBook.id > Id(P) : insertBook(P↑.Right, newBook)

{ 2b. countBookPos (memanfaatkan pemangkasan BST) }
function countBookPos(P: BSTree, idMin: integer, idMax: integer) → integer
ALGORITMA
  if IsTreeEmpty(P) then → 0
  else if Id(P) < idMin then
    → countBookPos(Right(P), idMin, idMax)
  else if Id(P) > idMax then
    → countBookPos(Left(P), idMin, idMax)
  else { idMin ≤ Id(P) ≤ idMax }
    → 1 + countBookPos(Left(P), idMin, idMax)
        + countBookPos(Right(P), idMin, idMax)

{ 2c. findBookPos (urutan inorder 1-based, atau 0 jika tidak ada) }
function findBookPos(P: BSTree, bookId: integer) → integer
KAMUS LOKAL
  posR: integer
ALGORITMA
  if IsTreeEmpty(P) then → 0
  else if bookId = Id(P) then
    → nbElmt(Left(P)) + 1
  else if bookId < Id(P) then
    → findBookPos(Left(P), bookId)
  else { bookId > Id(P) }
    posR ← findBookPos(Right(P), bookId)
    if (posR = 0) then → 0   { JEBAKAN! Jangan ditambah nbElmt jika tidak ketemu }
    else → nbElmt(Left(P)) + 1 + posR`
          }
        ]
      }
    ]
  },
  {
    id: 'graf',
    number: '07',
    shortTitle: 'Graf & Representasi',
    title: 'Graf, ADT Graf & Representasinya',
    sourceSlides: ['14x01_Graf.pdf', '14x02_Graf.pdf', 'CONTOH SOAL UAS #3'],
    uasBadge: 'Keluar di UAS 2025/2026 — Soal #3',
    intinyaGini: [
      'Graf G = (V, E) tidak punya akar dan tidak punya jenjang: simpul boleh terhubung bebas lewat busur (berarah/tak berarah, berbobot, atau simple graph).',
      'Satu ADT Graf punya tiga representasi klasik dengan trade-off biaya berbeda: Adjacency Matrix (adjacent O(1), ruang O(n²)), Adjacency List (neighbors O(deg(v)), ruang O(n+m)), dan Edge List (sederhana, ruang O(n+m)).',
      'Di UAS 2025/2026 Soal #3, graf dimodelkan dengan 2 list berkait terpisah (List Node & List Edge) — jebakan utamanya ada pada delNode yang WAJIB menghapus semua edge incident dulu sebelum mendealokasi node.'
    ],
    simulatorId: 'graph-reps',
    simulatorTitle: 'Simulator Multi-Representasi Graf & delNode UAS #3',
    simulatorCaption: 'Tambah/hapus simpul dan busur, lihat sinkronisasi langsung Adjacency Matrix, Adjacency List, dan Representasi 2-List UAS beserta trace delNode.',
    sections: [
      {
        id: 'terminologi-variasi-graf',
        title: 'Definisi, Terminologi, Variasi & Kontrak ADT Graf',
        analogy: 'Peta jaringan jalan kota adalah graf: persimpangan adalah simpul (V), ruas jalan adalah busur (E). Kalau jalannya satu arah itu directed graph, kalau ada jarak kilometernya itu weighted graph.',
        paragraphs: [
          '**Graf** `G = (V, E)` terdiri dari himpunan simpul `V` (boleh kosong) dan himpunan busur `E` (boleh kosong). Dua simpul terhubung busur disebut **bertetangga (adjacent)**; sebuah simpul **berhubungan (incident)** dengan busur yang menempel padanya; **derajat (degree)** adalah banyaknya busur yang incident pada simpul tersebut. Pada graf tak berarah, jumlah derajat seluruh simpul selalu `2 × |E|` (setiap busur menyumbang 2 ke total derajat; loop menyumbang 2 pada simpulnya).',
          'Variasi graf di slide: **Weighted graph** (busur berbobot), **Directed vs Undirected graph** (berarah vs tak berarah), **Simple graph** (tak berarah, tanpa loop, maks 1 busur per pasang simpul), **Regular graph** (semua simpul berderajat sama), **Complete graph** (setiap pasang simpul terhubung), dan **Empty graph** (tanpa busur).',
          'Kontrak **ADT Graf** menyediakan `createGraph`, `isEmpty`, `adjacent(g, v1, v2)`, `incident(g, v, e)`, `neighbors(g, v)`, `addV`, `deleteV`, `addE`, dan `deleteE` tanpa menyebut matriks atau pointer.'
        ]
      },
      {
        id: 'tiga-representasi-graf',
        title: 'Adjacency Matrix, Adjacency List, Edge List & Tabel Biaya',
        analogy: 'Menyimpan peta 1 juta persimpangan pakai Adjacency Matrix ibarat membuat buku tabel 1 juta × 1 juta halaman yang 99,999% isinya angka nol! Untuk graf jarang (sparse), Adjacency List jauh lebih hemat ruang.',
        paragraphs: [
          '1. **Adjacency Matrix**: matriks `n × n` dengan `M[i, j]` menyatakan jumlah busur dari `i` ke `j`. Pada graf tak berarah, matriks selalu **simetris** (`M[i, j] = M[j, i]`). Sangat cepat untuk `adjacent(g, v1, v2)` (`O(1)`), tetapi `neighbors` harus memindai satu baris penuh (`O(n)`) dan butuh ruang `O(n²)`. Cocok untuk **graf rapat (dense)** atau aplikasi yang sangat sering mengecek ketetanggaan.',
          '2. **Adjacency List**: array/list simpul di mana tiap simpul punya list berkait tetangganya. Pada graf tak berarah, busur `(i, j)` dicatat dua kali (`j` di list `i` dan `i` di list `j`). Ruang hanya `O(n + m)` dan `neighbors(g, v)` cuma `O(deg(v))`. Cocok untuk **graf jarang (sparse)** seperti peta jalan atau media sosial.',
          '3. **Edge List**: daftar pasangan `(simpul1, simpul2)` untuk setiap busur. Ruang `O(n + m)`, paling sederhana bila semua busur diproses satu per satu, tetapi `adjacent` dan `neighbors` memakan `O(m)`.'
        ],
        tables: [
          {
            title: 'Perbandingan Biaya Operasi 3 Representasi Graf (n = simpul, m = busur)',
            headers: ['Operasi', 'Adjacency Matrix', 'Adjacency List', 'Edge List'],
            rows: [
              ['adjacent(g, v1, v2)', 'O(1)', 'O(deg(v1))', 'O(m)'],
              ['neighbors(g, v)', 'O(n)', 'O(deg(v))', 'O(m)'],
              ['addE(g, v1, v2)', 'O(1)', 'O(1)', 'O(1)'],
              ['deleteE(g, v1, v2)', 'O(1)', 'O(deg(v1) + deg(v2))', 'O(m)'],
              ['addV(g, v)', 'O(n²)', 'O(1)', 'O(1)'],
              ['deleteV(g, v)', 'O(n²)', 'O(n + m)', 'O(m)'],
              ['Ruang Memori', 'O(n²)', 'O(n + m)', 'O(n + m)']
            ],
            footnote: 'Asumsi: addE tidak memeriksa duplikat; pada Matriks, addV/deleteV berbiaya O(n²) bila ukuran matriks dialokasi ulang.'
          }
        ],
        notations: [
          {
            id: 'notasi-graf-matrix-adj',
            title: 'Struktur Data & Operasi Adjacency Matrix vs Adjacency List',
            code: `{ === ADJACENCY MATRIX === }
constant NMAX: integer = 100
type Graph: < nNode: integer,
              m: matrix [1..NMAX, 1..NMAX] of integer >

function adjacent(g: Graph, v1, v2: integer) → boolean
ALGORITMA
  → (g.m[v1, v2] ≠ 0)

{ Menghitung total busur graf tak berarah (segitiga atas j traversal [i..nNode]) }
function countEdges(g: Graph) → integer
KAMUS LOKAL
  i, j, n: integer
ALGORITMA
  n ← 0
  i traversal [1..g.nNode]
    j traversal [i..g.nNode]
      n ← n + g.m[i, j]
  → n

{ === ADJACENCY LIST === }
type Address: pointer to Node
type Node: < info: integer, next: Address >
type Graph: < nNode: integer, adj: array [1..NMAX] of Address >

function adjacent(g: Graph, v1, v2: integer) → boolean
KAMUS LOKAL
  p: Address ; found: boolean
ALGORITMA
  p ← g.adj[v1] ; found ← false
  while (p ≠ NIL) and (not found) do
    if (p↑.info = v2) then found ← true
    else p ← p↑.next
  → found`
          }
        ]
      },
      {
        id: 'bedah-uas-graf-2list',
        title: 'Bedah Pola UAS 2025/2026 Soal #3: Graf 2 List Terpisah (List Node & List Edge)',
        analogy: 'Ibarat daftar nama kota di buku A (List Node) dan daftar tiket penerbangan di buku B (List Edge) yang masing-masing menunjuk langsung ke alamat kota asal dan kota tujuan di buku A. Kalau satu kota ditutup (delNode), semua tiket dari dan menuju kota itu harus dibatalkan dulu biar tidak ada tiket hantu (dangling pointer)!',
        paragraphs: [
          'Pada **CONTOH SOAL UAS 2025/2026 Nomor 3**, spesifikasi grafnya unik: graf terdiri dari **2 list terpisah**, yaitu **list node** (`<info, next>`) dan **list edge** (`<info, next, nodeAsal, nodeTujuan>`). Kembalian fungsi pencarian (`searchNode`, `searchEdge`) wajib berupa **Address** (`NIL` jika tidak ada), bukan boolean!',
          'Pada sub-soal (b) **`searchEdge(G, asal, tujuan)`**, cukup telusuri `G.firstEdge` sampai menemukan simpul edge `e` dengan `e↑.nodeAsal = asal` dan `e↑.nodeTujuan = tujuan` (atau cek `e↑.nodeAsal↑.info = infoAsal` jika parameter bertipe info).',
          'Pada sub-soal (c) **`delNode(G, x)`**, perhatikan dua langkah berurutan yang tidak boleh terlewat: (1) cari alamat `pNode ← searchNode(G, x)`; jika ditemukan, telusuri **seluruh `G.firstEdge`** dan hapus serta dealokasi **semua edge** yang memiliki `e↑.nodeAsal = pNode` ATAU `e↑.nodeTujuan = pNode` (ingat: simpan `nextE ← e↑.next` sebelum dealokasi!); (2) baru hapus `pNode` dari `G.firstNode` dan panggil `dealokasiNode(pNode)`.'
        ],
        notations: [
          {
            id: 'uas-soal3-graf',
            title: 'ADT Graf 2-List, searchEdge & delNode — UAS 2025/2026 Soal #3',
            variant: 'uas-pattern',
            code: `type AdrNode: pointer to Node
type AdrEdge: pointer to Edge
type Node: < info: ElType, next: AdrNode >
type Edge: < info: ElTypeEdge, next: AdrEdge,
             nodeAsal: AdrNode, nodeTujuan: AdrNode >
type Graph: < firstNode: AdrNode, firstEdge: AdrEdge >

{ 3b. searchEdge: kembalian AdrEdge (NIL jika tidak ditemukan) }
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

{ 3c. delNode: hapus semua edge terkait dulu, baru hapus node! }
procedure delNode(input/output G: Graph, input x: ElType)
KAMUS LOKAL
  pNode, currN, precN: AdrNode
  e, precE, nextE: AdrEdge
ALGORITMA
  pNode ← searchNode(G, x)
  if (pNode ≠ NIL) then
    { Langkah 1: hapus semua edge dengan nodeAsal = pNode atau nodeTujuan = pNode }
    e ← G.firstEdge ; precE ← NIL
    while (e ≠ NIL) do
      nextE ← e↑.next
      if (e↑.nodeAsal = pNode) or (e↑.nodeTujuan = pNode) then
        if (precE = NIL) then G.firstEdge ← nextE
        else precE↑.next ← nextE
        dealokasiEdge(e)
      else
        precE ← e
      e ← nextE

    { Langkah 2: hapus pNode dari G.firstNode }
    currN ← G.firstNode ; precN ← NIL
    while (currN ≠ pNode) do
      precN ← currN ; currN ← currN↑.next
    if (precN = NIL) then G.firstNode ← pNode↑.next
    else precN↑.next ← pNode↑.next
    dealokasiNode(pNode)`
          }
        ],
        examTraps: [
          {
            title: 'Jebakan beruntun saat menghapus banyak edge sekaligus di loop!',
            detail: 'Di loop penghapusan edge pada delNode, precE HANYA boleh maju (precE ← e) pada cabang else (ketika edge tidak dihapus). Kalau edge dihapus, precE tetap di tempatnya sementara e maju ke nextE!'
          }
        ]
      }
    ]
  },
  {
    id: 'multilist-toposort',
    number: '08',
    shortTitle: 'Multi-List & TopoSort',
    title: 'Multi-List, Relasi M-N & Topological Sort',
    sourceSlides: ['IF2110_14_1_MultiList.pdf', 'IF2110_14_2_RelasiM-N.pdf', 'IF2110_14_3_TopologicalSort.pdf', 'CONTOH SOAL UAS #4'],
    uasBadge: 'Keluar di UAS 2025/2026 — Soal #4',
    intinyaGini: [
      'Multi-List 1-N (Pegawai-Anak) punya 2 alternatif: Alternatif 1 menempelkan sub-list anak di tiap pegawai (cepat cari anak per pegawai), Alternatif 2 memisah list anak dengan pointer father (cepat cari orang tua & anak < 18 th).',
      'Relasi M-N (Dosen-MK atau Film-Studio-Penayangan di UAS #4) paling fleksibel memakai Alternatif 3: list relasi terpisah yang menyimpan pointer ke kedua entitas plus atribut relasi (jamTayang).',
      'Topological Sort mengubah urutan parsial pada DAG menjadi urutan linier dengan berulang kali memilih simpul tanpa predesesor (predCount = 0) dan mengurangi predCount para suksesornya.'
    ],
    simulatorId: 'multilist-topo',
    simulatorTitle: 'Simulator Topological Sort (DAG) & Relasi M-N Bioskop UAS #4',
    simulatorCaption: 'Pilih Mode Topological Sort (Leader-Trailer DAG slide IF2110 + deteksi siklus) atau Mode Studi Kasus UAS #4 (Film-Studio-Penayangan).',
    sections: [
      {
        id: 'multilist-1n',
        title: 'Multi-List Relasi 1-N: Alternatif 1 vs Alternatif 2',
        analogy: 'Mengelola data pegawai dan anak ibarat memilih antara (Alt-1) menaruh map daftar anak di dalam laci masing-masing pegawai, atau (Alt-2) menaruh semua kartu anak di satu kotak besar tapi di tiap kartu tertulis alamat laci ayahnya.',
        paragraphs: [
          'Pada kasus 1-N (satu Pegawai punya 0 atau lebih Anak), **Alternatif 1** menambahkan field `firstAnak: AdrAnak` di record `Pegawai`. Ini sangat efisien untuk mencetak daftar pegawai beserta anaknya atau menghitung pegawai beranak > 3 (`O(P + A)`), tetapi lambat saat mencari orang tua dari nama seorang anak karena harus nested loop ke semua pegawai dan anak.',
          'Sebaliknya, **Alternatif 2** memisahkan `ListPeg` dan `ListAnak`, lalu menambahkan pointer balik `father: AdrPeg` di setiap node `Anak`. Mencari orang tua anak (`OrTuAnak`) dan mendaftar anak < 18 tahun (`ListTunjAnak`) jadi cukup satu traversal pada `ListAnak` (`O(A)`), tetapi mencetak daftar pegawai beserta anaknya kini butuh nested loop `O(P × A)`.'
        ],
        tables: [
          {
            title: 'Trade-off Multi-List 1-N (P = jumlah pegawai, A = total anak)',
            headers: ['Fitur Program', 'Alternatif 1 (Sub-list di Pegawai)', 'Alternatif 2 (List Anak + pointer father)'],
            rows: [
              ['Daftar pegawai & anak-anaknya', 'Cepat — O(P + A)', 'Lebih lambat — O(P × A)'],
              ['Daftar anak < 18 tahun (tunjangan)', 'O(P + A)', 'Sangat langsung — O(A), akses Nama(Father(PtrAnak))'],
              ['Pegawai dengan anak > 3', 'Cepat — O(P + A)', 'Lebih lambat — O(P × A)'],
              ['Cari orang tua dari nama anak', 'Nested search — O(P + A)', 'Satu loop di ListAnak — O(A)'],
              ['Daftarkan anak baru (by NIP)', 'Search NIP lalu insertFirst di FirstAnak(PtrPeg)', 'Search NIP lalu insertFirst di FirstAnak + set Father']
            ]
          }
        ]
      },
      {
        id: 'relasi-mn-uas4',
        title: 'Relasi M-N & Bedah Studi Kasus UAS 2025/2026 Soal #4',
        analogy: 'Relasi M-N antara Film dan Studio di bioskop ibarat jadwal tiket (Penayangan): satu film bisa diputar di banyak studio, satu studio memutar banyak film, dan di tiketnya menempel atribut ekstra yaitu jamTayang.',
        paragraphs: [
          'Pada relasi **Many-to-Many (M-N)** seperti Dosen–MataKuliah di slide, ada 3 alternatif representasi: (1) sudut pandang Dosen (`Mengajar`), (2) sudut pandang MataKuliah (`Diajar Oleh`), dan **(3) List Relasi Terpisah** (seperti `MK_DOS` atau **`ListPenayangan`** di **UAS 2025/2026 Soal #4**).',
          'Lihat **CONTOH SOAL UAS 2025/2026 Nomor 4**: ada `ListFilm`, `ListStudio`, dan `ListPenayangan` dengan node `Penayangan: < film: AdrFilm, studio: AdrStudio, jamTayang: string, next: AdrPenayangan >`.',
          'Perhatikan jebakan halus pada `minPenayanganFilm(LPenayangan, LFilm)`! Kenapa fungsi ini menerima **`LFilm`** padahal ada `LPenayangan`? **Karena bisa saja ada film di `LFilm` yang belum ditayangkan sama sekali (frekuensi = 0)!** Jika hanya menelusuri `LPenayangan`, film yang berfrekuensi 0 tidak akan pernah terdeteksi! Maka traversal wajib dilakukan pada **`LFilm`**, dan untuk tiap film hitung frekuensinya memakai `countFilmInPenayangan(pFilm↑.nama, LPenayangan)`.'
        ],
        notations: [
          {
            id: 'uas-soal4-bioskop',
            title: 'Realisasi Studi Kasus Bioskop — UAS 2025/2026 Soal #4',
            variant: 'uas-pattern',
            code: `{ 4a. tampilJamTayang }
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

{ 4b. minPenayanganFilm (WAJIB traversal LFilm agar frekuensi 0 terhitung!) }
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

{ 4c. makeNewStudio: buat studio baru + tayangkan film paling jarang jam 08:00 }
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
  { InsertFirst ke LStudio }
  pStudio↑.next ← LStudio
  LStudio ← pStudio
  { Cari film paling jarang tayang, jadwalkan jam 08:00 }
  pFilm ← minPenayanganFilm(LPenayangan, LFilm)
  if (pFilm ≠ NIL) then
    pTayang ← newPenayanganNode(pFilm, pStudio, "08:00")
    pTayang↑.next ← LPenayangan
    LPenayangan ← pTayang`
          }
        ],
        examTraps: [
          {
            title: 'Jangan lupa cek film dengan 0 penayangan di minPenayanganFilm!',
            detail: 'Traversal di LPenayangan hanya melihat film yang minimal tayang 1 kali. Dengan menelusuri LFilm dan memanggil countFilmInPenayangan, film yang belum tayang (cnt = 0) pasti terpilih sebagai yang paling jarang tayang!'
          }
        ]
      },
      {
        id: 'topological-sort',
        title: 'Topological Sort: Solusi 1 (Multi-List Leader-Trailer) vs Solusi 2 (List Linear)',
        analogy: 'Menyusun rencana studi mata kuliah dengan prasyarat (Alpro 1 < Alpro 2 < Strukdat): pilih mata kuliah yang prasyaratnya sudah nol (belum tergantung apa pun), ambil dulu, lalu coret sebagai prasyarat dari mata kuliah lain sampai semua habis.',
        paragraphs: [
          '**Topological Sort** mengubah keterurutan parsial `X < Y` pada **DAG (Directed Acyclic Graph)** menjadi satu urutan linier total (solusinya bisa lebih dari satu yang sah!). Jika pada satu langkah tidak ada lagi simpul tanpa predesesor padahal graf belum kosong, berarti terdapat **siklus (looping)** sehingga topological sort tidak mungkin selesai.',
          '**Solusi 1 (Multi-List Leader–Trailer)**: memakai list horizontal **Leader** (`<id, predCount, trail, next>`) dan list vertikal **Trailer** (daftar pointer ke simpul suksesor). Setiap membaca pasangan `X < Y`, sisipkan alamat `Y` ke trailer `X` dan naikkan `predCount` milik `Y`. Saat mengurutkan: cari Leader dengan `predCount = 0`, kurangi `predCount` semua suksesor di trail-nya, masukkan `id` ke list hasil, lalu hapus node Leader tersebut.',
          '**Solusi 2 (List Linear `<prec, succ>`)**: memakai First-Last list pasangan `<X, Y>`. Ambil elemen pertama `P = <X, Y>`, cek memakai `searchTopo` pada sisa list apakah `X` muncul sebagai `succ` (punya predesesor). Jika ya, pindahkan `P` ke belakang (`Last`). Jika tidak, masukkan `X` ke hasil (bila belum ada), cek apakah `Y` masih muncul di sisa list (sebagai `prec` atau `succ`) — jika `Y` sudah tidak muncul sama sekali, masukkan `Y` juga ke hasil, lalu hapus `P`.'
        ],
        notations: [
          {
            id: 'notasi-toposort',
            title: 'Struktur Multi-List Leader-Trailer & searchTopo (Solusi 2)',
            code: `{ === SOLUSI 1: MULTILIST LEADER-TRAILER (Graf Berarah) === }
type AdrNode: pointer to Node
type AdrSuccNode: pointer to SuccNode
type Node: < id: ElType,
             nPred: integer,       { jumlah predesesor masuk }
             trail: AdrSuccNode,   { list suksesor }
             next: AdrNode >
type SuccNode: < succ: AdrNode, next: AdrSuccNode >
type Graph: < first: AdrNode >

{ Langkah Inti Topological Sort (Solusi 1):
  Ulangi sampai list Leader kosong:
  1. Cari p di Leader dengan p↑.nPred = 0
  2. Untuk setiap q di p↑.trail: q↑.succ↑.nPred ← q↑.succ↑.nPred - 1
  3. InsertLast p↑.id ke list hasil
  4. Dealokasi trail(p) dan hapus p dari Leader }

{ === SOLUSI 2: LIST LINEAR <prec, succ> === }
type Node: < prec: char, succ: char, next: Address >
type ListTopo: < first: Address, last: Address >

function searchTopo(l: ListTopo, x: char) → <boolean, boolean>
{ boolean pertama: true jika x muncul sebagai prec di sisa list l
  boolean kedua  : true jika x muncul sebagai succ di sisa list l }`
          }
        ]
      }
    ]
  },
  {
    id: 'kompleksitas-struktur-data',
    number: '09',
    shortTitle: 'Kompleksitas & Pemilihan',
    title: 'Kompleksitas Algoritma & Pemilihan Struktur Data',
    sourceSlides: ['10x02_KompleksitasAlgoritma.pdf', 'IF2110_15_1_KompleksitasAlgoritma&PemilihanStrukturData.pdf'],
    intinyaGini: [
      'Notasi Big-O mengukur pertumbuhan langkah pada worst-case secara hardware-independent: ambil suku dominan saat n → ∞, lalu buang konstanta koefisiennya.',
      'Kompleksitas tidak cuma soal waktu (CPU), tetapi juga memori (RAM) dan bisa multi-variabel seperti O(m × n) untuk matriks atau O(m + n) untuk DFS graf.',
      'Tidak ada satu struktur data yang terbaik untuk semuanya: pilih berdasarkan pola operasi paling sering (akses indeks → Array; awal list → Linked List; pencarian cepat tak terurut → Hash Table; pencarian cepat + terurut → Balanced Search Tree).'
    ],
    simulatorId: 'complexity',
    simulatorTitle: 'Eksplorer Kurva Big-O & Matriks Pemilihan Struktur Data',
    simulatorCaption: 'Geser ukuran input n untuk melihat ledakan operasi antar kelas kompleksitas dan bandingkan biaya struktur data untuk tiap skenario kebutuhan.',
    sections: [
      {
        id: 'big-o-dan-kasus',
        title: 'Best/Average/Worst Case & Menurunkan Notasi Big-O',
        analogy: 'Mencari buku di rak yang acak (pencarian sekuensial ukuran N): kalau hoki langsung ketemu di buku pertama itu best-case (1 langkah), rata-rata di tengah (N/2), dan kalau buku ada di ujung paling belakang atau tidak ada sama sekali itu worst-case (N langkah).',
        paragraphs: [
          '**Kompleksitas algoritma** mengestimasi kebutuhan sumber daya (waktu komputasi, memori RAM, atau akses disk/jaringan) sebagai fungsi dari ukuran masukan `n`. Notasi **Big-O** fokus pada batas atas (**worst-case**) dan bebas dari spesifikasi perangkat keras karena konstanta `cᵢ` dibuang.',
          'Cara menurunkan Big-O dari fungsi langkah `f(n)`: **(1) Ambil suku paling dominan** (pangkat atau pertumbuhan terbesar saat `n → ∞`), lalu **(2) Hilangkan koefisien konstantanya**. Contoh: Bubble Sort menjalankan `(n-1) + (n-2) + ... + 1 = ½n² - ½n` perbandingan → suku terbesar `½n²` → Big-O = **`O(n²)`**. Untuk Fibonacci rekursif naif `F(n) = F(n-1) + F(n-2) ≤ 2·F(n-1)`, setelah `n` langkah diperoleh `O(2ⁿ)`.'
        ],
        tables: [
          {
            title: 'Kelas Kompleksitas Utama & Estimasi Waktu Eksekusi (Slide IF2110)',
            headers: ['Kelas', 'Big-O', 'Contoh f(n)', 'n = 1.000', 'n = 10.000', 'n = 100.000'],
            rows: [
              ['Konstan', 'O(1)', 'c₁ (mis. insertFirst, akses arr[i])', '< 1 s', '< 1 s', '< 1 s'],
              ['Logaritmis', 'O(log n)', 'c₁ log₂(n) (mis. binary search, BST seimbang)', '< 1 s', '< 1 s', '< 1 s'],
              ['Linear', 'O(n)', 'c₁n + c₂ (mis. findMax, traversal list)', '< 1 s', '< 1 s', '< 1 s'],
              ['Linearitmis', 'O(n log n)', 'c₁n log n (mis. merge sort)', '< 1 s', '< 1 s', '< 1 s'],
              ['Kuadratis', 'O(n²)', '½n² - ½n (mis. bubble sort, nested loop)', '< 1 s', '2 s', '3–4 min'],
              ['Kubik', 'O(n³)', 'c₁n³ (3 nested loop)', '20 s', '5 hours', '231 days'],
              ['Eksponensial', 'O(2ⁿ)', 'Fibonacci rekursif naif', 'hangs (n=50 saja 260 hari!)', 'hangs', 'hangs']
            ]
          }
        ],
        notations: [
          {
            id: 'notasi-analisis-bigo',
            title: 'Contoh Penentuan Big-O dari Potongan Notasi Algoritma',
            code: `{ (a) Loop berlipat dua: i = 1, 2, 4, 8, ... < n -> k langkah dengan 2^k = n -> O(log n) }
i ← 1
while (i < n) do
  sum ← sum + i
  i ← i * 2

{ (b) Nested loop segitiga (seperti Bubble Sort): n + (n-1) + ... + 1 = n(n+1)/2 -> O(n²) }
i traversal [0..n-1]
  j traversal [i..n-1]
    sum ← sum + arr[j]

{ (c) Dua loop terpisah: O(n) + O(100) = O(n) + O(1) -> O(n) }
i traversal [0..n-1]
  sum ← sum + arr[i]
j traversal [0..99]
  sum ← sum + j

{ (d) Multi-variabel bersyarat: O(m*n + min(m,n)*n) }
x traversal [0..n-1]
  y traversal [0..m-1]
    if (x = y) then
      i traversal [0..n-1]
        sum ← sum + i * x * y`
          }
        ],
        examTraps: [
          {
            title: 'Jebakan concat naif pada List Berkait = O(n²)!',
            detail: 'Jika concat(l1, l2) memanggil insertLast(l3, p↑.info) di dalam loop untuk setiap elemen, karena insertLast menelusuri l3 dari awal (1 + 2 + ... + n langkah), biayanya membengkak jadi O(n²)! Solusinya: catat pointer last3 sehingga tiap penyisipan di akhir jadi O(1) dan total concat turun ke O(n).'
          }
        ]
      },
      {
        id: 'pemilihan-struktur-data',
        title: 'Perbandingan Struktur Data & Panduan Memilih',
        analogy: 'Memilih struktur data itu mirip memilih alat angkut: tidak masuk akal naik truk kontainer buat beli gorengan ke depan gang, dan tidak mungkin bawa 5 ton semen pakai sepeda.',
        paragraphs: [
          'Bandingkan dulu dua realisasi **ADT List**: pada **tabel kontigu (array)**, biaya ditentukan oleh **penggeseran elemen** (`insertFirst`/`deleteFirst` = `O(n)`, sedangkan `get(i)`, `insertLast`, `deleteLast` = `O(1)`). Sebaliknya, pada **list berkait**, biaya ditentukan oleh **traversal** (`insertFirst`/`deleteFirst` = `O(1)`, sedangkan `get(i)`, `insertLast`, `deleteLast` = `O(n)`). Bahkan jika list berkait menyimpan pointer `first` dan `last`, `insertLast` turun jadi `O(1)`, tetapi `deleteLast` tetap `O(n)` karena predesesor elemen terakhir tetap harus dicari!',
          'Untuk kebutuhan skala lebih luas, gunakan **Hash Table** ketika butuh tambah/cari/hapus `O(1)` tanpa peduli urutan elemen, dan gunakan **Balanced Search Tree** ketika butuh tambah/cari/hapus cepat `O(log n)` **sekaligus** enumerasi/rentang data yang selalu terurut berdasarkan key (seperti soal pencarian rentang harga `[x..y]`).'
        ],
        tables: [
          {
            title: 'Perbandingan Realisasi ADT List: Kontigu vs Berkait (tanpa pointer last)',
            headers: ['Operasi ADT List', 'Tabel Kontigu (Array)', 'List Berkait (Single Pointer l)'],
            rows: [
              ['insertFirst', 'O(n) — geser n elemen ke kanan', 'O(1) — 2 penugasan pointer'],
              ['insertLast', 'O(1) — isi di indeks nEff', 'O(n) — traversal cari last'],
              ['deleteFirst', 'O(n) — geser n-1 elemen ke kiri', 'O(1) — geser l ← l↑.next'],
              ['deleteLast', 'O(1) — kurangi nEff', 'O(n) — traversal cari last & prec'],
              ['search (tak terurut)', 'O(n) (terurut: O(log n) biner)', 'O(n) — tak bisa binary search'],
              ['get(l, i)', 'O(1) — akses langsung indeks i', 'O(n) — traversal i langkah']
            ]
          },
          {
            title: 'Perbandingan Struktur Data Umum (Slide Minggu 15)',
            headers: ['Struktur Data', 'Add', 'Find', 'Delete', 'Get-by-index', 'Kapan Dipakai?'],
            rows: [
              ['Array', 'O(n)', 'O(n)', 'O(n)', 'O(1)', 'Ukuran tetap & sering akses langsung pakai indeks'],
              ['Linked List', 'O(1)*', 'O(n)', 'O(n)', 'O(n)', 'Sering sisip/hapus di ujung list (dinamis)'],
              ['Stack', 'O(1)', '—', 'O(1)', '—', 'Akses LIFO (undo editor, call stack)'],
              ['Queue', 'O(1)', '—', 'O(1)', '—', 'Antrean FIFO (masuk belakang, layani depan)'],
              ['Hash Table', 'O(1)', 'O(1)', 'O(1)', '—', 'Lookup key-value / set unik sangat cepat, tak perlu urutan'],
              ['Balanced Search Tree', 'O(log n)', 'O(log n)', 'O(log n)', 'O(log n)', 'Lookup cepat + data harus tetap terurut / query rentang [x..y]']
            ],
            footnote: '*Add O(1) pada Linked List merujuk ke insertFirst (atau insertLast jika menyimpan pointer last).'
          }
        ]
      }
    ]
  }
];
