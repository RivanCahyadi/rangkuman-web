import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Plus, Search, Trash2, ListOrdered, Compass } from 'lucide-react';
import { NotationCodeBlock } from '../common/NotationCodeBlock';
import { SimulatorControls } from '../common/SimulatorControls';

interface BstNode {
  id: number;
  count: number;
  left: BstNode | null;
  right: BstNode | null;
}

interface BstStep {
  treeSnapshot: BstNode | null;
  activeId: number | null;
  visitedIds: number[];
  matchedIds: number[];
  activeLines: number[];
  codeTitle: string;
  code: string;
  narration: string;
  tone: 'default' | 'success' | 'warning';
}

const CODE_INSERT = `procedure insertBook(input/output P: BSTree, input newBook: Infotype)
ALGORITMA
  if IsTreeEmpty(P) then
    P ← newTreeNode(newBook)
  else
    depend on (newBook.id, Id(P))
      newBook.id = Id(P) : P↑.info.count ← Count(P) + 1
      newBook.id < Id(P) : insertBook(P↑.Left, newBook)
      newBook.id > Id(P) : insertBook(P↑.Right, newBook)`;

const CODE_SEARCH = `function bSearch(p: BinTree, x: KeyType) → boolean
ALGORITMA
  if isTreeEmpty(p) then → false
  else
    depend on (p↑.info.key, x)
      p↑.info.key = x : → true
      p↑.info.key < x : → bSearch(p↑.right, x)
      p↑.info.key > x : → bSearch(p↑.left, x)`;

const CODE_DELETE = `procedure delBTree(input/output p: BinTree, input x: ElType)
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
      deallocTreeNode(q)`;

const CODE_COUNT_RANGE = `function countBookPos(P: BSTree, idMin, idMax: integer) → integer
ALGORITMA
  if IsTreeEmpty(P) then → 0
  else if Id(P) < idMin then → countBookPos(Right(P), idMin, idMax)
  else if Id(P) > idMax then → countBookPos(Left(P), idMin, idMax)
  else → 1 + countBookPos(Left(P), idMin, idMax) + countBookPos(Right(P), idMin, idMax)`;

const CODE_FIND_POS = `function findBookPos(P: BSTree, bookId: integer) → integer
ALGORITMA
  if IsTreeEmpty(P) then → 0
  else if bookId = Id(P) then → nbElmt(Left(P)) + 1
  else if bookId < Id(P) then → findBookPos(Left(P), bookId)
  else
    posR ← findBookPos(Right(P), bookId)
    if (posR = 0) then → 0 else → nbElmt(Left(P)) + 1 + posR`;

function cloneBst(n: BstNode | null): BstNode | null {
  if (!n) return null;
  return { id: n.id, count: n.count, left: cloneBst(n.left), right: cloneBst(n.right) };
}

function insertSilent(root: BstNode | null, id: number): BstNode {
  if (!root) return { id, count: 1, left: null, right: null };
  const copy = cloneBst(root)!;
  let curr: BstNode = copy;
  while (true) {
    if (id === curr.id) {
      curr.count += 1;
      return copy;
    } else if (id < curr.id) {
      if (!curr.left) {
        curr.left = { id, count: 1, left: null, right: null };
        return copy;
      }
      curr = curr.left;
    } else {
      if (!curr.right) {
        curr.right = { id, count: 1, left: null, right: null };
        return copy;
      }
      curr = curr.right;
    }
  }
}

function buildFromSeq(seq: number[]): BstNode | null {
  let t: BstNode | null = null;
  for (const v of seq) {
    t = insertSilent(t, v);
  }
  return t;
}

function getHeight(n: BstNode | null): number {
  if (!n) return 0;
  return 1 + Math.max(getHeight(n.left), getHeight(n.right));
}

function getNbElmt(n: BstNode | null): number {
  if (!n) return 0;
  return 1 + getNbElmt(n.left) + getNbElmt(n.right);
}

function getInorder(n: BstNode | null): number[] {
  if (!n) return [];
  return [...getInorder(n.left), n.id, ...getInorder(n.right)];
}

interface PositionedNode {
  id: number;
  count: number;
  x: number;
  y: number;
  parentX?: number;
  parentY?: number;
}

function layoutTreeDynamic(root: BstNode | null): {
  nodes: PositionedNode[];
  width: number;
  height: number;
} {
  if (!root) return { nodes: [], width: 360, height: 180 };

  let inorderIdx = 0;
  let maxDepth = 0;
  const coords = new Map<number, { x: number; y: number; count: number }>();

  const assign = (n: BstNode | null, depth: number) => {
    if (!n) return;
    maxDepth = Math.max(maxDepth, depth);
    assign(n.left, depth + 1);
    const x = inorderIdx * 48 + 34;
    const y = depth * 50 + 30;
    coords.set(n.id, { x, y, count: n.count });
    inorderIdx++;
    assign(n.right, depth + 1);
  };
  assign(root, 0);

  const nodes: PositionedNode[] = [];
  const collect = (n: BstNode | null, px?: number, py?: number) => {
    if (!n) return;
    const c = coords.get(n.id)!;
    nodes.push({ id: n.id, count: c.count, x: c.x, y: c.y, parentX: px, parentY: py });
    collect(n.left, c.x, c.y);
    collect(n.right, c.x, c.y);
  };
  collect(root);

  return {
    nodes,
    width: Math.max(360, inorderIdx * 48 + 28),
    height: Math.max(180, (maxDepth + 1) * 50 + 34)
  };
}

function buildInsertSteps(root: BstNode | null, id: number): { steps: BstStep[]; nextTree: BstNode } {
  const steps: BstStep[] = [];
  const visited: number[] = [];

  if (!root) {
    const created: BstNode = { id, count: 1, left: null, right: null };
    steps.push({
      treeSnapshot: null,
      activeId: null,
      visitedIds: [],
      matchedIds: [],
      activeLines: [3],
      codeTitle: 'insertBook (UAS #2a)',
      code: CODE_INSERT,
      narration: `Pohon kosong (IsTreeEmpty(P) = true). Akan membuat akar baru <id:${id}, count:1>.`,
      tone: 'default'
    });
    steps.push({
      treeSnapshot: created,
      activeId: id,
      visitedIds: [id],
      matchedIds: [id],
      activeLines: [4],
      codeTitle: 'insertBook (UAS #2a)',
      code: CODE_INSERT,
      narration: `Simpul baru <id:${id}, count:1> berhasil dibuat sebagai akar.`,
      tone: 'success'
    });
    return { steps, nextTree: created };
  }

  let curr: BstNode | null = root;
  while (curr) {
    visited.push(curr.id);
    if (id === curr.id) {
      const nextTree = insertSilent(root, id);
      steps.push({
        treeSnapshot: cloneBst(root),
        activeId: curr.id,
        visitedIds: [...visited],
        matchedIds: [curr.id],
        activeLines: [7],
        codeTitle: 'insertBook (UAS #2a)',
        code: CODE_INSERT,
        narration: `ID ${id} cocok dengan simpul ${curr.id}! Tidak membuat node baru — Count(${curr.id}) bertambah menjadi ${curr.count + 1}.`,
        tone: 'success'
      });
      steps.push({
        treeSnapshot: nextTree,
        activeId: curr.id,
        visitedIds: [...visited],
        matchedIds: [curr.id],
        activeLines: [7],
        codeTitle: 'insertBook (UAS #2a)',
        code: CODE_INSERT,
        narration: `Selesai: count simpul ${id} kini ×${curr.count + 1}.`,
        tone: 'success'
      });
      return { steps, nextTree };
    } else if (id < curr.id) {
      steps.push({
        treeSnapshot: cloneBst(root),
        activeId: curr.id,
        visitedIds: [...visited],
        matchedIds: [],
        activeLines: [8],
        codeTitle: 'insertBook (UAS #2a)',
        code: CODE_INSERT,
        narration: `${id} < ${curr.id} → belok ke subpohon kiri Left(${curr.id}).`,
        tone: 'default'
      });
      if (!curr.left) break;
      curr = curr.left;
    } else {
      steps.push({
        treeSnapshot: cloneBst(root),
        activeId: curr.id,
        visitedIds: [...visited],
        matchedIds: [],
        activeLines: [9],
        codeTitle: 'insertBook (UAS #2a)',
        code: CODE_INSERT,
        narration: `${id} > ${curr.id} → belok ke subpohon kanan Right(${curr.id}).`,
        tone: 'default'
      });
      if (!curr.right) break;
      curr = curr.right;
    }
  }

  const nextTree = insertSilent(root, id);
  steps.push({
    treeSnapshot: nextTree,
    activeId: id,
    visitedIds: [...visited, id],
    matchedIds: [id],
    activeLines: [3, 4],
    codeTitle: 'insertBook (UAS #2a)',
    code: CODE_INSERT,
    narration: `Basis kosong tercapai! Sisipkan <id:${id}, count:1> sebagai daun baru anak ${id < curr!.id ? 'kiri' : 'kanan'} dari ${curr!.id}.`,
    tone: 'success'
  });
  return { steps, nextTree };
}

function buildSearchSteps(root: BstNode | null, target: number): BstStep[] {
  const steps: BstStep[] = [];
  const visited: number[] = [];
  let curr = root;

  if (!curr) {
    steps.push({
      treeSnapshot: null,
      activeId: null,
      visitedIds: [],
      matchedIds: [],
      activeLines: [3],
      codeTitle: 'bSearch',
      code: CODE_SEARCH,
      narration: `Pohon kosong → bSearch(NIL, ${target}) langsung mengembalikan false.`,
      tone: 'warning'
    });
    return steps;
  }

  while (curr) {
    visited.push(curr.id);
    if (target === curr.id) {
      steps.push({
        treeSnapshot: cloneBst(root),
        activeId: curr.id,
        visitedIds: [...visited],
        matchedIds: [curr.id],
        activeLines: [6],
        codeTitle: 'bSearch',
        code: CODE_SEARCH,
        narration: `Ketemu! ${curr.id} = ${target} (count ×${curr.count}) dalam ${visited.length} perbandingan: [${visited.join(' → ')}].`,
        tone: 'success'
      });
      return steps;
    } else if (target < curr.id) {
      steps.push({
        treeSnapshot: cloneBst(root),
        activeId: curr.id,
        visitedIds: [...visited],
        matchedIds: [],
        activeLines: [8],
        codeTitle: 'bSearch',
        code: CODE_SEARCH,
        narration: `${target} < ${curr.id} → buang subpohon kanan, telusuri Left(${curr.id}).`,
        tone: 'default'
      });
      curr = curr.left;
    } else {
      steps.push({
        treeSnapshot: cloneBst(root),
        activeId: curr.id,
        visitedIds: [...visited],
        matchedIds: [],
        activeLines: [7],
        codeTitle: 'bSearch',
        code: CODE_SEARCH,
        narration: `${target} > ${curr.id} → buang subpohon kiri, telusuri Right(${curr.id}).`,
        tone: 'default'
      });
      curr = curr.right;
    }
  }

  steps.push({
    treeSnapshot: cloneBst(root),
    activeId: null,
    visitedIds: [...visited],
    matchedIds: [],
    activeLines: [3],
    codeTitle: 'bSearch',
    code: CODE_SEARCH,
    narration: `Menyentuh NIL setelah melewati [${visited.join(' → ')}]. Nilai ${target} tidak ada di BST (return false).`,
    tone: 'warning'
  });
  return steps;
}

function buildDeleteSteps(root: BstNode | null, targetId: number): { steps: BstStep[]; nextTree: BstNode | null } {
  const steps: BstStep[] = [];
  const visited: number[] = [];

  if (!root) {
    steps.push({
      treeSnapshot: null,
      activeId: null,
      visitedIds: [],
      matchedIds: [],
      activeLines: [1],
      codeTitle: 'delBTree + delNode',
      code: CODE_DELETE,
      narration: `BST kosong (p = NIL). Tidak ada simpul ${targetId} yang dapat dihapus.`,
      tone: 'warning'
    });
    return { steps, nextTree: null };
  }

  let curr: BstNode | null = root;
  while (curr) {
    visited.push(curr.id);
    if (targetId < curr.id) {
      steps.push({
        treeSnapshot: cloneBst(root),
        activeId: curr.id,
        visitedIds: [...visited],
        matchedIds: [],
        activeLines: [4],
        codeTitle: 'delBTree + delNode',
        code: CODE_DELETE,
        narration: `${targetId} < ${curr.id} → turun ke delBTree(p↑.left, ${targetId}).`,
        tone: 'default'
      });
      curr = curr.left;
    } else if (targetId > curr.id) {
      steps.push({
        treeSnapshot: cloneBst(root),
        activeId: curr.id,
        visitedIds: [...visited],
        matchedIds: [],
        activeLines: [5],
        codeTitle: 'delBTree + delNode',
        code: CODE_DELETE,
        narration: `${targetId} > ${curr.id} → turun ke delBTree(p↑.right, ${targetId}).`,
        tone: 'default'
      });
      curr = curr.right;
    } else {
      break;
    }
  }

  if (!curr) {
    steps.push({
      treeSnapshot: cloneBst(root),
      activeId: null,
      visitedIds: [...visited],
      matchedIds: [],
      activeLines: [3],
      codeTitle: 'delBTree + delNode',
      code: CODE_DELETE,
      narration: `ID ${targetId} tidak ditemukan pada BST (jalur dicek: ${visited.join(' → ')}).`,
      tone: 'warning'
    });
    return { steps, nextTree: root };
  }

  let deleteCaseLine = 9;
  let caseMsg = '';
  if (!curr.left && !curr.right) {
    deleteCaseLine = 9;
    caseMsg = `Simpul ${targetId} adalah daun (isOneElmt) → set p ← NIL lalu deallocTreeNode.`;
  } else if (curr.left && !curr.right) {
    deleteCaseLine = 10;
    caseMsg = `Simpul ${targetId} punya anak kiri saja (isUnerLeft) → naikkan p ← q↑.left (${curr.left.id}).`;
  } else if (!curr.left && curr.right) {
    deleteCaseLine = 11;
    caseMsg = `Simpul ${targetId} punya anak kanan saja (isUnerRight) → naikkan p ← q↑.right (${curr.right.id}).`;
  } else {
    deleteCaseLine = 12;
    let rm: BstNode = curr.left!;
    const rmTrace: number[] = [rm.id];
    while (rm.right) {
      rm = rm.right;
      rmTrace.push(rm.id);
    }
    steps.push({
      treeSnapshot: cloneBst(root),
      activeId: curr.id,
      visitedIds: [...visited],
      matchedIds: [curr.id],
      activeLines: [6, 7, 12],
      codeTitle: 'delBTree + delNode',
      code: CODE_DELETE,
      narration: `Simpul ${targetId} beranak dua (isBiner)! Memanggil delNode(q↑.left, q) untuk mencari simpul terkanan subpohon kiri.`,
      tone: 'default'
    });
    steps.push({
      treeSnapshot: cloneBst(root),
      activeId: rm.id,
      visitedIds: [...visited, ...rmTrace],
      matchedIds: [curr.id, rm.id],
      activeLines: [12],
      codeTitle: 'delBTree + delNode',
      code: CODE_DELETE,
      narration: `delNode menemukan simpul terkanan subpohon kiri: ${rm.id} (jalur: ${rmTrace.join(' → ')}). Salin info ${rm.id} ke posisi ${targetId} lalu naikkan anak kirinya!`,
      tone: 'default'
    });
    caseMsg = `delBTree(${targetId}) selesai: ${rm.id} kini menggantikan ${targetId} dan node terkanan lama didealokasi.`;
  }

  // Perform actual deletion on cloned tree
  const delRec = (node: BstNode | null): BstNode | null => {
    if (!node) return null;
    if (targetId < node.id) {
      node.left = delRec(node.left);
      return node;
    }
    if (targetId > node.id) {
      node.right = delRec(node.right);
      return node;
    }
    if (!node.left && !node.right) return null;
    if (node.left && !node.right) return node.left;
    if (!node.left && node.right) return node.right;
    let parentOfRm: BstNode | null = null;
    let rm: BstNode = node.left!;
    while (rm.right) {
      parentOfRm = rm;
      rm = rm.right;
    }
    node.id = rm.id;
    node.count = rm.count;
    if (!parentOfRm) node.left = rm.left;
    else parentOfRm.right = rm.left;
    return node;
  };
  const nextTree = delRec(cloneBst(root));

  steps.push({
    treeSnapshot: nextTree,
    activeId: null,
    visitedIds: [],
    matchedIds: [],
    activeLines: [deleteCaseLine, 13],
    codeTitle: 'delBTree + delNode',
    code: CODE_DELETE,
    narration: caseMsg,
    tone: 'success'
  });

  return { steps, nextTree };
}

function buildFindPosSteps(root: BstNode | null, bookId: number): BstStep[] {
  const steps: BstStep[] = [];
  const visited: number[] = [];
  const inorder = getInorder(root);

  const traceFind = (n: BstNode | null): number => {
    if (!n) {
      steps.push({
        treeSnapshot: cloneBst(root),
        activeId: null,
        visitedIds: [...visited],
        matchedIds: [],
        activeLines: [3],
        codeTitle: 'findBookPos (UAS #2c)',
        code: CODE_FIND_POS,
        narration: `Menyentuh pohon kosong (NIL) → kembalikan 0.`,
        tone: 'warning'
      });
      return 0;
    }
    visited.push(n.id);
    if (bookId === n.id) {
      const leftCount = getNbElmt(n.left);
      steps.push({
        treeSnapshot: cloneBst(root),
        activeId: n.id,
        visitedIds: [...visited],
        matchedIds: [n.id],
        activeLines: [4],
        codeTitle: 'findBookPos (UAS #2c)',
        code: CODE_FIND_POS,
        narration: `Ketemu ${bookId}! nbElmt(Left(${n.id})) = ${leftCount}, jadi posisi relatifnya = ${leftCount} + 1 = ${leftCount + 1}.`,
        tone: 'success'
      });
      return leftCount + 1;
    }
    if (bookId < n.id) {
      steps.push({
        treeSnapshot: cloneBst(root),
        activeId: n.id,
        visitedIds: [...visited],
        matchedIds: [],
        activeLines: [5],
        codeTitle: 'findBookPos (UAS #2c)',
        code: CODE_FIND_POS,
        narration: `${bookId} < ${n.id} → posisi ada di subpohon kiri, panggil findBookPos(Left(${n.id}), ${bookId}).`,
        tone: 'default'
      });
      return traceFind(n.left);
    }
    steps.push({
      treeSnapshot: cloneBst(root),
      activeId: n.id,
      visitedIds: [...visited],
      matchedIds: [],
      activeLines: [6, 7],
      codeTitle: 'findBookPos (UAS #2c)',
      code: CODE_FIND_POS,
      narration: `${bookId} > ${n.id} → cari di Right(${n.id}), lalu cek apakah posR = 0 sebelum ditambah nbElmt(Left)+1.`,
      tone: 'default'
    });
    const posR = traceFind(n.right);
    if (posR === 0) {
      steps.push({
        treeSnapshot: cloneBst(root),
        activeId: n.id,
        visitedIds: [...visited],
        matchedIds: [],
        activeLines: [8],
        codeTitle: 'findBookPos (UAS #2c)',
        code: CODE_FIND_POS,
        narration: `JEBAKAN TERHINDARI! Karena posR = 0 di Right(${n.id}), findBookPos mengembalikan 0 (bukan ${getNbElmt(n.left) + 1})!`,
        tone: 'warning'
      });
      return 0;
    }
    const combined = getNbElmt(n.left) + 1 + posR;
    steps.push({
      treeSnapshot: cloneBst(root),
      activeId: n.id,
      visitedIds: [...visited],
      matchedIds: [n.id],
      activeLines: [8],
      codeTitle: 'findBookPos (UAS #2c)',
      code: CODE_FIND_POS,
      narration: `Gabungkan di ${n.id}: nbElmt(Left) + 1 + posR = ${getNbElmt(n.left)} + 1 + ${posR} = ${combined}.`,
      tone: 'success'
    });
    return combined;
  };

  const finalPos = traceFind(root);
  if (finalPos > 0) {
    steps.push({
      treeSnapshot: cloneBst(root),
      activeId: bookId,
      visitedIds: [...visited],
      matchedIds: [bookId],
      activeLines: [1],
      codeTitle: 'findBookPos (UAS #2c)',
      code: CODE_FIND_POS,
      narration: `findBookPos(P, ${bookId}) = ${finalPos} (urutan inorder ke-${finalPos} dari [${inorder.join(', ')}]).`,
      tone: 'success'
    });
  }
  return steps;
}

function buildCountRangeSteps(root: BstNode | null, idMin: number, idMax: number): BstStep[] {
  const steps: BstStep[] = [];
  const visited: number[] = [];
  const matched: number[] = [];

  const walk = (n: BstNode | null): number => {
    if (!n) return 0;
    visited.push(n.id);
    if (n.id < idMin) {
      steps.push({
        treeSnapshot: cloneBst(root),
        activeId: n.id,
        visitedIds: [...visited],
        matchedIds: [...matched],
        activeLines: [4],
        codeTitle: 'countBookPos (UAS #2b)',
        code: CODE_COUNT_RANGE,
        narration: `${n.id} < ${idMin} → pangkas seluruh subpohon kiri ${n.id}, hanya cek Right(${n.id}).`,
        tone: 'default'
      });
      return walk(n.right);
    }
    if (n.id > idMax) {
      steps.push({
        treeSnapshot: cloneBst(root),
        activeId: n.id,
        visitedIds: [...visited],
        matchedIds: [...matched],
        activeLines: [5],
        codeTitle: 'countBookPos (UAS #2b)',
        code: CODE_COUNT_RANGE,
        narration: `${n.id} > ${idMax} → pangkas seluruh subpohon kanan ${n.id}, hanya cek Left(${n.id}).`,
        tone: 'default'
      });
      return walk(n.left);
    }
    matched.push(n.id);
    steps.push({
      treeSnapshot: cloneBst(root),
      activeId: n.id,
      visitedIds: [...visited],
      matchedIds: [...matched],
      activeLines: [6],
      codeTitle: 'countBookPos (UAS #2b)',
      code: CODE_COUNT_RANGE,
      narration: `${idMin} ≤ ${n.id} ≤ ${idMax} (COCOK! total = ${matched.length}) → hitung 1 + kiri + kanan.`,
      tone: 'success'
    });
    return 1 + walk(n.left) + walk(n.right);
  };

  const total = walk(root);
  steps.push({
    treeSnapshot: cloneBst(root),
    activeId: null,
    visitedIds: [...visited],
    matchedIds: [...matched],
    activeLines: [1],
    codeTitle: 'countBookPos (UAS #2b)',
    code: CODE_COUNT_RANGE,
    narration: `countBookPos(P, ${idMin}, ${idMax}) = ${total} buku (${matched.sort((a, b) => a - b).join(', ') || 'tidak ada'}).`,
    tone: total > 0 ? 'success' : 'warning'
  });
  return steps;
}

export const BstSimulator: React.FC = () => {
  const [tree, setTree] = useState<BstNode | null>(() => buildFromSeq([50, 30, 70, 20, 40, 60, 80, 35]));
  const [inputVal, setInputVal] = useState<string>('35');
  const [rangeMin, setRangeMin] = useState<string>('25');
  const [rangeMax, setRangeMax] = useState<string>('65');

  const [steps, setSteps] = useState<BstStep[]>(() => [
    {
      treeSnapshot: buildFromSeq([50, 30, 70, 20, 40, 60, 80, 35]),
      activeId: null,
      visitedIds: [],
      matchedIds: [],
      activeLines: [],
      codeTitle: 'findBookPos (UAS #2c)',
      code: CODE_FIND_POS,
      narration:
        'BST siap diuji! Klik simpul di diagram untuk memilih ID, lalu coba insertBook, bSearch, delBTree (lihat delNode), findBookPos, atau countBookPos.',
      tone: 'default'
    }
  ]);
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speedMs, setSpeedMs] = useState<number>(600);

  const safeIdx = Math.min(stepIdx, Math.max(0, steps.length - 1));
  const current = steps[safeIdx];

  useEffect(() => {
    if (!isPlaying) return;
    if (safeIdx >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const t = setTimeout(() => setStepIdx((s) => Math.min(s + 1, steps.length - 1)), speedMs);
    return () => clearTimeout(t);
  }, [isPlaying, safeIdx, steps.length, speedMs]);

  const layout = useMemo(() => layoutTreeDynamic(current.treeSnapshot), [current.treeSnapshot]);
  const height = useMemo(() => getHeight(current.treeSnapshot), [current.treeSnapshot]);
  const nbNodes = useMemo(() => getNbElmt(current.treeSnapshot), [current.treeSnapshot]);
  const inorder = useMemo(() => getInorder(current.treeSnapshot), [current.treeSnapshot]);

  const parseInputId = (): number | null => {
    const trimmed = inputVal.trim();
    if (!trimmed) return null;
    const num = Number(trimmed);
    return Number.isInteger(num) ? num : null;
  };

  const warnInvalid = () => {
    setIsPlaying(false);
    setSteps([
      {
        treeSnapshot: cloneBst(tree),
        activeId: null,
        visitedIds: [],
        matchedIds: [],
        activeLines: [],
        codeTitle: current.codeTitle,
        code: current.code,
        narration: 'Masukkan ID buku berupa bilangan bulat terlebih dulu (kolom ID tidak boleh kosong).',
        tone: 'warning'
      }
    ]);
    setStepIdx(0);
  };

  const startTrace = (newSteps: BstStep[], autoPlay = true) => {
    setSteps(newSteps);
    setStepIdx(0);
    setIsPlaying(autoPlay && newSteps.length > 1);
  };

  const handleInsert = () => {
    const num = parseInputId();
    if (num === null) return warnInvalid();
    const { steps: s, nextTree } = buildInsertSteps(tree, num);
    setTree(nextTree);
    startTrace(s);
  };

  const handleSearch = () => {
    const num = parseInputId();
    if (num === null) return warnInvalid();
    startTrace(buildSearchSteps(tree, num));
  };

  const handleDelete = () => {
    const num = parseInputId();
    if (num === null) return warnInvalid();
    const { steps: s, nextTree } = buildDeleteSteps(tree, num);
    setTree(nextTree);
    startTrace(s);
  };

  const handleFindPos = () => {
    const num = parseInputId();
    if (num === null) return warnInvalid();
    startTrace(buildFindPosSteps(tree, num));
  };

  const handleCountRange = () => {
    const minN = Number(rangeMin);
    const maxN = Number(rangeMax);
    if (rangeMin.trim() === '' || rangeMax.trim() === '' || Number.isNaN(minN) || Number.isNaN(maxN)) {
      return warnInvalid();
    }
    startTrace(buildCountRangeSteps(tree, Math.min(minN, maxN), Math.max(minN, maxN)));
  };

  const loadPreset = (seq: number[], defaultId: string, msg: string, tone: 'default' | 'warning' = 'default') => {
    const t = buildFromSeq(seq);
    setTree(t);
    setInputVal(defaultId);
    setIsPlaying(false);
    setSteps([
      {
        treeSnapshot: cloneBst(t),
        activeId: null,
        visitedIds: [],
        matchedIds: seq.length > 0 && tone === 'warning' ? seq : [],
        activeLines: [],
        codeTitle: CODE_FIND_POS.split('\n')[0],
        code: CODE_FIND_POS,
        narration: msg,
        tone
      }
    ]);
    setStepIdx(0);
  };

  return (
    <div className="space-y-3">
      {/* Presets */}
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() =>
            loadPreset(
              [50, 30, 70, 20, 40, 60, 80, 35],
              '50',
              'Preset Latihan Slide (50, 30, 70, 20, 40, 60, 80, 35). Coba klik delBTree untuk hapus akar 50!'
            )
          }
          className="cursor-pointer rounded-md border border-border-light bg-surface px-2.5 py-1 text-[11px] font-medium text-ink-muted hover:text-ink dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark-muted dark:hover:text-ink-dark"
        >
          BST Latihan Slide
        </button>
        <button
          type="button"
          onClick={() =>
            loadPreset(
              [1, 3, 6, 8, 10],
              '10',
              'JEBAKAN DATA TERURUT! Menyisipkan 1, 3, 6, 8, 10 menghasilkan BST condong kanan dengan tinggi h = n = 5 (pencarian turun jadi O(n)!).',
              'warning'
            )
          }
          className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-medium text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300 dark:hover:bg-amber-950/70"
        >
          <AlertTriangle className="h-3 w-3" />
          <span>Jebakan Condong (h = n)</span>
        </button>
        <button
          type="button"
          onClick={() => loadPreset([], '25', 'BST dikosongkan (P = NIL). Ketik ID lalu klik insertBook!')}
          className="cursor-pointer rounded-md border border-border-light bg-surface px-2.5 py-1 text-[11px] font-medium text-ink-muted hover:text-ink dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark-muted dark:hover:text-ink-dark"
        >
          Kosongkan
        </button>
      </div>

      {/* Action Controls */}
      <div className="space-y-2 rounded-xl border border-border-light bg-paper-subtle/60 p-3 dark:border-border-dark dark:bg-surface-dark-subtle/70">
        <div className="flex flex-wrap items-center gap-1.5">
          <input
            type="number"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleInsert();
            }}
            aria-label="ID Buku BST"
            placeholder="ID"
            className="w-16 rounded-lg border border-border-light bg-surface px-2 py-1.5 font-mono text-xs tabular-nums dark:border-border-dark dark:bg-surface-dark"
          />
          <button
            type="button"
            onClick={handleInsert}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-accent px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-accent-bright dark:bg-teal-500 dark:text-zinc-950"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>insertBook</span>
          </button>
          <button
            type="button"
            onClick={handleSearch}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-border-light bg-surface px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-paper-subtle dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark dark:hover:bg-surface-dark-subtle"
          >
            <Compass className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
            <span>bSearch</span>
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-300 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-800 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-950/70"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>delBTree</span>
          </button>
          <button
            type="button"
            onClick={handleFindPos}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-border-light bg-surface px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-paper-subtle dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark dark:hover:bg-surface-dark-subtle"
          >
            <ListOrdered className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
            <span>findBookPos</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 border-t border-border-light pt-2 dark:border-border-dark">
          <span className="text-[11px] font-medium text-ink-muted dark:text-ink-dark-muted">UAS #2b Rentang:</span>
          <input
            type="number"
            value={rangeMin}
            onChange={(e) => setRangeMin(e.target.value)}
            aria-label="idMin"
            className="w-14 rounded-md border border-border-light bg-surface px-1.5 py-1 font-mono text-xs tabular-nums dark:border-border-dark dark:bg-surface-dark"
          />
          <span className="text-xs text-ink-muted">s/d</span>
          <input
            type="number"
            value={rangeMax}
            onChange={(e) => setRangeMax(e.target.value)}
            aria-label="idMax"
            className="w-14 rounded-md border border-border-light bg-surface px-1.5 py-1 font-mono text-xs tabular-nums dark:border-border-dark dark:bg-surface-dark"
          />
          <button
            type="button"
            onClick={handleCountRange}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-teal-500/50 bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-900 hover:bg-teal-100 dark:border-teal-700 dark:bg-teal-950/50 dark:text-teal-200 dark:hover:bg-teal-900/60"
          >
            <Search className="h-3 w-3" />
            <span>countBookPos</span>
          </button>
        </div>
      </div>

      {/* Live SVG BST Canvas (Dynamic Inorder-X Layout) */}
      <div className="rounded-xl border border-border-light bg-surface p-3 dark:border-border-dark dark:bg-surface-dark">
        <div className="mb-1 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] tabular-nums">
          <span className="text-ink-muted dark:text-ink-dark-muted">
            n = <strong className="text-ink dark:text-ink-dark">{nbNodes}</strong> · tinggi h ={' '}
            <strong className={height >= nbNodes && nbNodes > 3 ? 'text-amber-600 dark:text-amber-400' : 'text-teal-700 dark:text-teal-300'}>
              {height}
            </strong>
          </span>
          <span className="text-ink-muted dark:text-ink-dark-muted">
            Inorder: [{inorder.join(', ')}]
          </span>
        </div>

        <div className="overflow-x-auto">
          <svg
            viewBox={`0 0 ${layout.width} ${layout.height}`}
            className="mx-auto max-h-60 w-full"
            style={{ minHeight: '185px' }}
          >
            {layout.nodes.map(
              (n) =>
                n.parentX !== undefined &&
                n.parentY !== undefined && (
                  <line
                    key={`e-${n.id}`}
                    x1={n.parentX}
                    y1={n.parentY}
                    x2={n.x}
                    y2={n.y}
                    strokeWidth={2}
                    className="stroke-zinc-300 dark:stroke-zinc-600"
                  />
                )
            )}
            {layout.nodes.map((n) => {
              const isActive = current.activeId === n.id;
              const isMatched = current.matchedIds.includes(n.id);
              const isVisited = current.visitedIds.includes(n.id);
              return (
                <g
                  key={`n-${n.id}`}
                  onClick={() => setInputVal(String(n.id))}
                  className="cursor-pointer"
                >
                  <circle
                    cx={n.x}
                    cy={n.y}
                    r={17}
                    strokeWidth={isActive || isMatched ? 3 : 1.8}
                    className={
                      isMatched
                        ? 'fill-emerald-600 stroke-emerald-900 dark:fill-emerald-400 dark:stroke-emerald-100'
                        : isActive
                          ? 'fill-teal-600 stroke-teal-900 dark:fill-teal-400 dark:stroke-teal-200'
                          : isVisited
                            ? 'fill-amber-100 stroke-amber-500 dark:fill-amber-950/60 dark:stroke-amber-400'
                            : 'fill-paper-subtle stroke-zinc-400 dark:fill-surface-dark-subtle dark:stroke-zinc-500'
                    }
                  />
                  <text
                    x={n.x}
                    y={n.y + 4}
                    textAnchor="middle"
                    className={`font-mono text-[11px] font-bold ${
                      isMatched || isActive ? 'fill-white dark:fill-zinc-950' : 'fill-ink dark:fill-ink-dark'
                    }`}
                  >
                    {n.id}
                  </text>
                  {n.count > 1 && (
                    <g>
                      <rect
                        x={n.x + 11}
                        y={n.y - 20}
                        width={18}
                        height={13}
                        rx={4}
                        className="fill-amber-500 dark:fill-amber-400"
                      />
                      <text
                        x={n.x + 20}
                        y={n.y - 10.5}
                        textAnchor="middle"
                        className="fill-white font-mono text-[9px] font-bold dark:fill-zinc-950"
                      >
                        ×{n.count}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
            {layout.nodes.length === 0 && (
              <text x={layout.width / 2} y={layout.height / 2} textAnchor="middle" className="fill-zinc-400 font-mono text-xs">
                P = NIL (BST Kosong)
              </text>
            )}
          </svg>
        </div>
        <div className="mt-1 text-center font-mono text-[10px] text-ink-muted dark:text-ink-dark-muted">
          Tip: klik simpul mana saja untuk mengisi ID ke kotak aksi
        </div>
      </div>

      <SimulatorControls
        currentStep={safeIdx}
        totalSteps={steps.length}
        isPlaying={isPlaying}
        onPrev={() => {
          setIsPlaying(false);
          setStepIdx((s) => Math.max(0, s - 1));
        }}
        onNext={() => {
          setIsPlaying(false);
          setStepIdx((s) => Math.min(steps.length - 1, s + 1));
        }}
        onTogglePlay={() => {
          if (safeIdx >= steps.length - 1) setStepIdx(0);
          setIsPlaying((p) => !p);
        }}
        onReset={() => {
          setIsPlaying(false);
          setStepIdx(0);
        }}
        onJumpStep={(idx) => {
          setIsPlaying(false);
          setStepIdx(idx);
        }}
        speedMs={speedMs}
        onChangeSpeed={setSpeedMs}
        narration={current.narration}
        narrationTone={current.tone}
      />

      <NotationCodeBlock title={current.codeTitle} code={current.code} activeLines={current.activeLines} compact />
    </div>
  );
};
