import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Bookmark, Search, X } from 'lucide-react';
import {
  FOLIO_BOOKS,
  FOLIO_CATEGORIES,
  FolioCategory,
  getBookCoverUrl,
} from '../../data/folioBooks';
import { useAuth } from '../../hooks/useAuth';
import { FolioBook3D } from './FolioBook3D';
import { MiniBook } from './MiniBook';
import '../../styles/folioRoom.css';

type LayoutMode = 'orbit' | 'grid';

interface SpringVec {
  x: number;
  y: number;
  z: number;
  rx: number;
  ry: number;
  rz: number;
  s: number;
  o: number;
  open: number;
}

interface BookSimState {
  p: SpringVec;
  v: SpringVec;
  tilt: number;
}

interface RingPoint {
  x: number;
  y: number;
  s: number;
}

const SHELF_STORAGE_KEY = 'folio_room_shelf_v1';

const THROW_TOASTS = [
  'Nice throw.',
  'It always comes back.',
  'Gravity: optional.',
];

function stripAccents(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function getBookDimensions(w: number) {
  const isMobile = w < 760;
  const bw = isMobile
    ? Math.min(w * 0.3, 140)
    : Math.min(230, Math.max(130, w * 0.128));
  const bh = bw * 1.327;
  const d = bw * 0.085;
  return { bw, bh, d, isMobile };
}

function buildRingLUT(w: number, h: number): RingPoint[] {
  const isMobile = w < 760;
  const cx = w * 0.5;
  const cy = h * 0.53;
  const rx = isMobile ? w * 0.5 : w * 0.42;
  const ry = isMobile ? h * 0.42 : h * 0.43;

  const samples = 720;
  const pts: { x: number; y: number; dist: number }[] = [];
  let total = 0;
  let prevX = 0;
  let prevY = 0;

  for (let i = 0; i <= samples; i++) {
    const theta = (i / samples) * Math.PI * 2 - Math.PI / 2;
    const c = Math.cos(theta);
    const s = Math.sin(theta);
    const x = cx + rx * Math.sign(c) * Math.pow(Math.abs(c), 0.5);
    const y = cy + ry * Math.sign(s) * Math.pow(Math.abs(s), 0.5);

    if (i > 0) {
      total += Math.hypot(x - prevX, y - prevY);
    }
    pts.push({ x, y, dist: total });
    prevX = x;
    prevY = y;
  }

  return pts.map((pt) => ({
    x: pt.x,
    y: pt.y,
    s: total > 0 ? pt.dist / total : 0,
  }));
}

function sampleRing(lut: RingPoint[], uRaw: number): { x: number; y: number } {
  if (lut.length === 0) return { x: 0, y: 0 };
  const u = ((uRaw % 1) + 1) % 1;
  let lo = 0;
  let hi = lut.length - 1;
  while (lo < hi - 1) {
    const mid = (lo + hi) >> 1;
    if (lut[mid].s <= u) lo = mid;
    else hi = mid;
  }
  const a = lut[lo];
  const b = lut[hi];
  const span = b.s - a.s;
  const t = span > 1e-6 ? (u - a.s) / span : 0;
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
  };
}

function createHighlightParts(text: string, query: string): React.ReactNode {
  const q = stripAccents(query.trim());
  if (!q) return text;
  const normChars: string[] = [];
  const normToOrig: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const stripped = stripAccents(text[i]);
    for (let j = 0; j < stripped.length; j++) {
      normChars.push(stripped[j]);
      normToOrig.push(i);
    }
  }
  const norm = normChars.join('');
  const idx = norm.indexOf(q);
  if (idx === -1) return text;

  const startOrig = normToOrig[idx];
  const endOrig = normToOrig[idx + q.length - 1] + 1;
  return (
    <>
      {text.slice(0, startOrig)}
      <mark className="folio-hl">{text.slice(startOrig, endOrig)}</mark>
      {text.slice(endOrig)}
    </>
  );
}

export const FolioRoomHero: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const searchWrapRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const shelfWrapRef = useRef<HTMLDivElement>(null);
  const shelfBtnRef = useRef<HTMLButtonElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  const bookRefs = useRef<(HTMLDivElement | null)[]>([]);
  const shadowRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [layout, setLayout] = useState<LayoutMode>('orbit');
  const [activeCategory, setActiveCategory] = useState<FolioCategory | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchHighlightIdx, setSearchHighlightIdx] = useState(-1);

  const [focusedIdx, setFocusedIdx] = useState<number | null>(null);
  const [sampleOpen, setSampleOpen] = useState(true);
  const [draggingIdx, setDraggingIdx] = useState<number | null>(null);

  const [shelfIds, setShelfIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(SHELF_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return [];
  });
  const [shelfOpen, setShelfOpen] = useState(false);
  const [shelfBump, setShelfBump] = useState(false);

  const [toastMsg, setToastMsg] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setToastVisible(true);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastVisible(false);
    }, 2200);
  }, []);

  // Persist My Shelf in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(SHELF_STORAGE_KEY, JSON.stringify(shelfIds));
    } catch {
      // Ignore storage errors
    }
  }, [shelfIds]);

  // Temporarily lock viewport scroll only while Folio Room is mounted
  useEffect(() => {
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevHtmlHeight = document.documentElement.style.height;
    const prevBodyOverflow = document.body.style.overflow;
    const prevBodyHeight = document.body.style.height;

    document.documentElement.style.overflow = 'hidden';
    document.documentElement.style.height = '100%';
    document.body.style.overflow = 'hidden';
    document.body.style.height = '100%';

    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      if (openTimerRef.current !== null) window.clearTimeout(openTimerRef.current);
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.documentElement.style.height = prevHtmlHeight;
      document.body.style.overflow = prevBodyOverflow;
      document.body.style.height = prevBodyHeight;
    };
  }, []);

  // Active filter computation
  const activeBookIndices = useMemo(() => {
    const q = stripAccents(searchQuery.trim());
    const indices: number[] = [];
    FOLIO_BOOKS.forEach((b, i) => {
      const matchesCat = !activeCategory || b.category === activeCategory;
      const matchesQuery =
        !q ||
        stripAccents(b.title).includes(q) ||
        stripAccents(b.author).includes(q) ||
        stripAccents(b.category).includes(q);
      if (matchesCat && matchesQuery) {
        indices.push(i);
      }
    });
    return indices;
  }, [activeCategory, searchQuery]);

  const searchResults = useMemo(() => {
    const q = stripAccents(searchQuery.trim());
    if (!q) return FOLIO_BOOKS.map((b, i) => ({ book: b, index: i }));
    return FOLIO_BOOKS.map((b, i) => ({ book: b, index: i })).filter(
      ({ book }) =>
        stripAccents(book.title).includes(q) ||
        stripAccents(book.author).includes(q) ||
        stripAccents(book.category).includes(q)
    );
  }, [searchQuery]);

  // Mutable simulation state (read inside rAF without triggering React re-renders)
  const simRef = useRef<{
    w: number;
    h: number;
    bw: number;
    bh: number;
    isMobile: boolean;
    lut: RingPoint[];
    phase: number;
    phaseV: number;
    mx: number;
    my: number;
    ptrX: number;
    ptrY: number;
    ptrActive: boolean;
    hoveredIdx: number | null;
    dragIdx: number | null;
    dragOffsetX: number;
    dragOffsetY: number;
    dragDownX: number;
    dragDownY: number;
    dragLastX: number;
    dragLastY: number;
    dragVx: number;
    dragVy: number;
    dragMoved: number;
    stageDrag: boolean;
    stageLastX: number;
    startTime: number;
    layout: LayoutMode;
    focusedIdx: number | null;
    coverOpened: boolean;
    sampleOpen: boolean;
    activeSet: Set<number>;
    activeOrder: number[];
    books: BookSimState[];
  } | null>(null);

  if (!simRef.current) {
    const w = typeof window !== 'undefined' ? window.innerWidth : 1440;
    const h = typeof window !== 'undefined' ? window.innerHeight : 900;
    const { bw, bh, isMobile } = getBookDimensions(w);
    simRef.current = {
      w,
      h,
      bw,
      bh,
      isMobile,
      lut: buildRingLUT(w, h),
      phase: 0,
      phaseV: 0,
      mx: 0.5,
      my: 0.5,
      ptrX: w * 0.5,
      ptrY: h * 0.5,
      ptrActive: false,
      hoveredIdx: null,
      dragIdx: null,
      dragOffsetX: 0,
      dragOffsetY: 0,
      dragDownX: 0,
      dragDownY: 0,
      dragLastX: 0,
      dragLastY: 0,
      dragVx: 0,
      dragVy: 0,
      dragMoved: 0,
      stageDrag: false,
      stageLastX: 0,
      startTime: performance.now(),
      layout: 'orbit',
      focusedIdx: null,
      coverOpened: false,
      sampleOpen: true,
      activeSet: new Set(FOLIO_BOOKS.map((_, i) => i)),
      activeOrder: FOLIO_BOOKS.map((_, i) => i),
      books: FOLIO_BOOKS.map((book) => ({
        p: {
          x: w * 0.5,
          y: h * 0.5,
          z: -120,
          rx: 0,
          ry: 0,
          rz: book.baseTilt * 0.4,
          s: 0.15,
          o: 0,
          open: 0,
        },
        v: {
          x: 0,
          y: 0,
          z: 0,
          rx: 0,
          ry: 0,
          rz: 0,
          s: 0,
          o: 0,
          open: 0,
        },
        tilt: book.baseTilt,
      })),
    };
  }

  // Sync React controls into mutable simRef
  useEffect(() => {
    if (!simRef.current) return;
    simRef.current.layout = layout;
    // Kick velocity on layout change so morphs feel energetic
    simRef.current.books.forEach((b, i) => {
      b.v.rz += (i % 2 === 0 ? 1 : -1) * 140;
      b.v.z += 280;
    });
  }, [layout]);

  useEffect(() => {
    if (!simRef.current) return;
    simRef.current.activeOrder = activeBookIndices;
    simRef.current.activeSet = new Set(activeBookIndices);
  }, [activeBookIndices]);

  const openTimerRef = useRef<number | null>(null);

  const openFocusBook = useCallback((idx: number) => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
    }
    setFocusedIdx(idx);
    setSampleOpen(true);
    setSearchOpen(false);
    setShelfOpen(false);
    if (simRef.current) {
      simRef.current.focusedIdx = idx;
      simRef.current.coverOpened = false;
      simRef.current.sampleOpen = true;
      simRef.current.hoveredIdx = null;
    }
    if (tooltipRef.current) {
      tooltipRef.current.style.opacity = '0';
    }
    openTimerRef.current = window.setTimeout(() => {
      if (simRef.current && simRef.current.focusedIdx === idx) {
        simRef.current.coverOpened = true;
      }
    }, 650);
  }, []);

  const closeFocusBook = useCallback(() => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    setFocusedIdx(null);
    if (simRef.current) {
      simRef.current.focusedIdx = null;
      simRef.current.coverOpened = false;
    }
  }, []);

  useEffect(() => {
    if (simRef.current) {
      simRef.current.sampleOpen = sampleOpen;
    }
  }, [sampleOpen]);

  const stepFocusBook = useCallback(
    (dir: -1 | 1) => {
      if (focusedIdx === null) return;
      const list = activeBookIndices.length > 0 ? activeBookIndices : FOLIO_BOOKS.map((_, i) => i);
      const pos = list.indexOf(focusedIdx);
      const nextPos = pos === -1 ? 0 : (pos + dir + list.length) % list.length;
      openFocusBook(list[nextPos]);
    },
    [focusedIdx, activeBookIndices, openFocusBook]
  );

  // Shuffle ring on MiniBook click
  const handleShuffle = useCallback(() => {
    const sim = simRef.current;
    if (!sim) return;
    sim.phaseV += 0.08;
    sim.books.forEach((b) => {
      b.tilt = (Math.random() - 0.5) * 36;
      b.v.x += (Math.random() - 0.5) * 420;
      b.v.y += (Math.random() - 0.5) * 340;
      b.v.z += 350 + Math.random() * 250;
      b.v.rz += (Math.random() - 0.5) * 280;
    });
    showToast('Shelf shuffled');
  }, [showToast]);

  // Add / toggle My Shelf with curved fly clone animation
  const handleToggleShelf = useCallback(() => {
    if (focusedIdx === null) return;
    const book = FOLIO_BOOKS[focusedIdx];
    const alreadySaved = shelfIds.includes(book.id);

    if (alreadySaved) {
      setShelfIds((prev) => prev.filter((id) => id !== book.id));
      showToast('Removed from shelf');
      return;
    }

    const bookEl = bookRefs.current[focusedIdx];
    const frontEl = bookEl?.querySelector('.front') as HTMLElement | null;
    const targetEl = shelfBtnRef.current;

    const finalizeSave = () => {
      setShelfIds((prev) => (prev.includes(book.id) ? prev : [...prev, book.id]));
      setShelfBump(true);
      window.setTimeout(() => setShelfBump(false), 300);
    };

    if (frontEl && targetEl) {
      const startRect = frontEl.getBoundingClientRect();
      const endRect = targetEl.getBoundingClientRect();

      const clone = document.createElement('div');
      clone.className = 'folio-fly-clone';
      clone.style.backgroundColor = book.cover;
      clone.style.left = `${startRect.left}px`;
      clone.style.top = `${startRect.top}px`;
      clone.style.width = `${startRect.width}px`;
      clone.style.height = `${startRect.height}px`;
      clone.style.transformOrigin = 'center center';

      const img = document.createElement('img');
      img.src = getBookCoverUrl(book.id, 300);
      img.alt = '';
      clone.appendChild(img);
      document.body.appendChild(clone);

      const sx = startRect.left + startRect.width / 2;
      const sy = startRect.top + startRect.height / 2;
      const ex = endRect.left + endRect.width / 2;
      const ey = endRect.top + endRect.height / 2;
      const cx = (sx + ex) * 0.5;
      const cy = Math.min(sy, ey) - 140;

      const t0 = performance.now();
      const duration = 900;

      const tickFly = (now: number) => {
        const raw = Math.min(1, (now - t0) / duration);
        // Smooth easeOutCubic
        const p = 1 - Math.pow(1 - raw, 3);
        const inv = 1 - p;
        const bx = inv * inv * sx + 2 * inv * p * cx + p * p * ex;
        const by = inv * inv * sy + 2 * inv * p * cy + p * p * ey;
        const scale = 1 - p * 0.92; // scales down to 0.08
        const rot = p * 360;

        clone.style.left = `${bx - startRect.width / 2}px`;
        clone.style.top = `${by - startRect.height / 2}px`;
        clone.style.transform = `scale(${scale}) rotate(${rot}deg)`;
        clone.style.opacity = raw > 0.85 ? `${1 - (raw - 0.85) / 0.15}` : '1';

        if (raw < 1) {
          requestAnimationFrame(tickFly);
        } else {
          clone.remove();
          finalizeSave();
        }
      };

      requestAnimationFrame(tickFly);
    } else {
      finalizeSave();
    }
  }, [focusedIdx, shelfIds, showToast]);

  // Ref setters
  const setBookRef = useCallback((index: number, el: HTMLDivElement | null) => {
    bookRefs.current[index] = el;
  }, []);

  const setShadowRef = useCallback((index: number, el: HTMLDivElement | null) => {
    shadowRefs.current[index] = el;
  }, []);

  // Pointer handlers for books
  const handleBookPointerDown = useCallback(
    (index: number, e: React.PointerEvent<HTMLDivElement>) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.stopPropagation();
      const sim = simRef.current;
      if (!sim) return;

      if (sim.focusedIdx !== null) {
        if (sim.focusedIdx === index) {
          setSampleOpen((prev) => !prev);
        }
        return;
      }

      const bookState = sim.books[index];
      sim.dragIdx = index;
      sim.dragOffsetX = e.clientX - bookState.p.x;
      sim.dragOffsetY = e.clientY - bookState.p.y;
      sim.dragDownX = e.clientX;
      sim.dragDownY = e.clientY;
      sim.dragLastX = e.clientX;
      sim.dragLastY = e.clientY;
      sim.dragVx = 0;
      sim.dragVy = 0;
      sim.dragMoved = 0;
      setDraggingIdx(index);

      if (tooltipRef.current) {
        tooltipRef.current.style.opacity = '0';
      }
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if synthetic
      }
    },
    []
  );

  const handleBookPointerEnter = useCallback((index: number) => {
    const sim = simRef.current;
    if (!sim || sim.dragIdx !== null || sim.focusedIdx !== null) return;
    sim.hoveredIdx = index;
    const tip = tooltipRef.current;
    if (tip) {
      const book = FOLIO_BOOKS[index];
      tip.innerHTML = `${book.title}<span>· ${book.author}</span>`;
      tip.style.opacity = '1';
    }
  }, []);

  const handleBookPointerLeave = useCallback(() => {
    const sim = simRef.current;
    if (sim) {
      sim.hoveredIdx = null;
    }
    if (tooltipRef.current) {
      tooltipRef.current.style.opacity = '0';
    }
  }, []);

  // Main requestAnimationFrame spring physics + global listeners
  useEffect(() => {
    const sim = simRef.current;
    if (!sim) return;

    const updateDimensions = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const { bw, bh, d, isMobile } = getBookDimensions(w);
      sim.w = w;
      sim.h = h;
      sim.bw = bw;
      sim.bh = bh;
      sim.isMobile = isMobile;
      sim.lut = buildRingLUT(w, h);

      if (rootRef.current) {
        rootRef.current.style.setProperty('--w', `${bw}px`);
        rootRef.current.style.setProperty('--h', `${bh}px`);
        rootRef.current.style.setProperty('--d', `${d}px`);
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);

    const onPointerMove = (e: PointerEvent) => {
      sim.ptrX = e.clientX;
      sim.ptrY = e.clientY;
      sim.ptrActive = true;
      sim.mx = clamp(e.clientX / Math.max(1, sim.w), 0, 1);
      sim.my = clamp(e.clientY / Math.max(1, sim.h), 0, 1);

      if (sim.dragIdx !== null) {
        const dx = e.clientX - sim.dragLastX;
        const dy = e.clientY - sim.dragLastY;
        sim.dragMoved += Math.hypot(dx, dy);
        sim.dragVx = dx;
        sim.dragVy = dy;
        sim.dragLastX = e.clientX;
        sim.dragLastY = e.clientY;

        const st = sim.books[sim.dragIdx];
        st.p.x = e.clientX - sim.dragOffsetX;
        st.p.y = e.clientY - sim.dragOffsetY;
      } else if (sim.stageDrag) {
        const dx = e.clientX - sim.stageLastX;
        sim.stageLastX = e.clientX;
        sim.phaseV += dx * 0.00055;
      }

      if (tooltipRef.current && sim.hoveredIdx !== null && sim.dragIdx === null && sim.focusedIdx === null) {
        tooltipRef.current.style.transform = `translate3d(${e.clientX + 16}px, ${e.clientY - 12}px, 0)`;
      }
    };

    const onPointerUp = () => {
      if (sim.dragIdx !== null) {
        const idx = sim.dragIdx;
        const st = sim.books[idx];
        const moved = sim.dragMoved;
        const vx = sim.dragVx;
        const vy = sim.dragVy;

        sim.dragIdx = null;
        setDraggingIdx(null);

        if (moved < 6) {
          openFocusBook(idx);
        } else {
          st.v.x = clamp(vx * 60, -2400, 2400);
          st.v.y = clamp(vy * 60, -2400, 2400);
          const msg = THROW_TOASTS[Math.floor(Math.random() * THROW_TOASTS.length)];
          showToast(msg);
        }
      }
      sim.stageDrag = false;
    };

    const onWheel = (e: WheelEvent) => {
      if (sim.focusedIdx !== null || sim.layout !== 'orbit') return;
      if (searchWrapRef.current?.contains(e.target as Node)) return;
      if (shelfWrapRef.current?.contains(e.target as Node)) return;
      const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      sim.phaseV += delta * 0.00009;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    window.addEventListener('wheel', onWheel, { passive: true });

    let rafId = 0;
    let lastTime = performance.now();

    const stepSpring = (
      p: number,
      v: number,
      target: number,
      stiff: number,
      damp: number,
      subDt: number
    ): [number, number] => {
      const acc = stiff * (target - p) - damp * v;
      const nv = v + acc * subDt;
      const np = p + nv * subDt;
      return [np, nv];
    };

    const frame = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(0.033, Math.max(0.001, rawDt));
      const elapsed = (now - sim.startTime) / 1000;
      const t = elapsed;

      if (sim.focusedIdx === null && sim.layout === 'orbit') {
        sim.phase += sim.phaseV + 0.035 * dt;
        sim.phaseV *= Math.pow(0.93, dt * 60);
      } else {
        sim.phaseV *= Math.pow(0.85, dt * 60);
      }

      const activeList = sim.activeOrder;
      const activeCount = Math.max(1, activeList.length);
      const { w, h, bw, bh, isMobile } = sim;

      // Grid constants
      const cols = isMobile ? 3 : 6;
      const rows = Math.ceil(activeCount / cols);
      const gridScale = Math.min(0.78, (0.24 * h) / Math.max(1, bh));
      const cellW = bw * gridScale + (isMobile ? 16 : 30);
      const cellH = bh * gridScale + (isMobile ? 18 : 28);

      // Compute targets & integrate 4 substeps per frame
      const subDt = dt / 4;
      const depthOrder: { i: number; z: number }[] = [];

      for (let i = 0; i < FOLIO_BOOKS.length; i++) {
        const book = FOLIO_BOOKS[i];
        const st = sim.books[i];
        const released = elapsed >= 0.25 + i * 0.07;

        let tx = w * 0.5;
        let ty = h * 0.5;
        let tz = 0;
        let trx = 0;
        let try_ = 0;
        let trz = st.tilt;
        let ts = 1;
        let to = 1;
        let topen = 0;

        if (!released) {
          tx = w * 0.5;
          ty = h * 0.5;
          tz = -100;
          ts = 0.15;
          to = 0;
        } else if (sim.focusedIdx !== null) {
          if (sim.focusedIdx === i) {
            if (isMobile) {
              ts = Math.min(1.25, (0.36 * h) / Math.max(1, bh));
              tx = 0.5 * w;
              ty = 0.34 * h;
            } else {
              ts = Math.min(1.6, (0.56 * h) / Math.max(1, bh));
              tx = Math.max(bw * ts * 1.5 + 30, 0.53 * w - (bw * ts) / 2 - 24);
              ty = 0.5 * h;
            }
            tz = 120;
            trz = 0;
            trx = (sim.my - 0.5) * -6;
            try_ = -12 + (sim.mx - 0.5) * 8;
            to = 1;
            topen = sim.coverOpened ? (sim.sampleOpen ? 0.92 : 0.06) : 0;
          } else {
            const dx = st.p.x - w * 0.5;
            const dy = st.p.y - h * 0.5;
            const angle = Math.atan2(dy || (i - 5.5), dx || 1);
            tx = w * 0.5 + Math.cos(angle) * (w * 0.62 + bw * 1.5);
            ty = h * 0.5 + Math.sin(angle) * (h * 0.62 + bh * 1.5);
            tz = -120;
            ts = 0.75;
            to = 0;
            topen = 0;
          }
        } else if (sim.dragIdx === i) {
          tx = st.p.x;
          ty = st.p.y;
          tz = 110;
          ts = 1.1;
          trz = st.tilt + clamp(sim.dragVx * 2.2, -35, 35);
          try_ = clamp(sim.dragVx * 3, -38, 38);
          trx = clamp(-sim.dragVy * 3, -35, 35);
          to = 1;
          topen = 0;
        } else if (!sim.activeSet.has(i)) {
          tx = st.p.x;
          ty = h + 1.2 * bh;
          tz = -80;
          trz = st.tilt + 24;
          ts = 0.7;
          to = 0;
          topen = 0;
        } else {
          const slotIdx = activeList.indexOf(i);
          const isHovered = sim.hoveredIdx === i;

          if (sim.layout === 'grid') {
            const col = slotIdx % cols;
            const row = Math.floor(slotIdx / cols);
            const itemsInRow = row === rows - 1 ? activeCount - row * cols : cols;
            const startX = 0.5 * w - ((itemsInRow - 1) * cellW) / 2;
            const startY = 0.66 * h - ((rows - 1) * cellH) / 2;

            tx = startX + col * cellW + (sim.mx - 0.5) * -18;
            ty = startY + row * cellH + (sim.my - 0.5) * -12;
            trx = (sim.my - 0.5) * -12;
            try_ = (sim.mx - 0.5) * 16;
            trz = isHovered ? st.tilt * 0.2 : st.tilt * 0.35;
            ts = isHovered ? gridScale * 1.09 : gridScale;
            tz = isHovered ? 70 : 0;
            to = 1;
            topen = isHovered ? 0.06 : 0;
          } else {
            const u = sim.phase / (Math.PI * 2) + slotIdx / activeCount;
            const ringPos = sampleRing(sim.lut, u);
            let bx = ringPos.x;
            let by = ringPos.y;

            // Top clearance so centred wordmark and search stay unobstructed
            let topScale = 1;
            const dxTop = Math.abs(bx - w * 0.5);
            if (by < h * 0.53 && dxTop < w * 0.2) {
              const horiz = 1 - dxTop / (w * 0.2);
              const vert = clamp(1 - by / (h * 0.53), 0, 1);
              const factor = horiz * vert;
              by -= factor * (0.17 * h + 0.35 * bh);
              topScale = 1 - 0.25 * factor;
            }

            const depth = 0.6 + book.seed * 0.8;
            tx = bx + (sim.mx - 0.5) * -38 * depth;
            ty = by + (sim.my - 0.5) * -26 * depth + Math.sin(t * 0.7 + i * 1.7) * 5;

            // Cursor repel inside 1.25 * BW
            if (sim.ptrActive && !isHovered) {
              const rdx = tx - sim.ptrX;
              const rdy = ty - sim.ptrY;
              const dist = Math.hypot(rdx, rdy);
              const repelR = 1.25 * bw;
              if (dist < repelR && dist > 0.001) {
                const push = (1 - dist / repelR) * 0.35 * bw;
                tx += (rdx / dist) * push;
                ty += (rdy / dist) * push;
              }
            }

            trx = (sim.my - 0.5) * -16;
            try_ = (sim.mx - 0.5) * 22;
            const sway = Math.sin(t * 0.55 + i * 1.3) * 2.2;
            trz = st.tilt + sway;

            if (isHovered) {
              tz = 70;
              ts = topScale * 1.07;
              trz *= 0.45;
              topen = 0.06;
            } else {
              tz = 0;
              ts = topScale;
              topen = 0;
            }
            to = 1;
          }
        }

        // Integrate springs with 4 substeps
        if (sim.dragIdx === i) {
          // x, y follow pointer directly while dragging; integrate remaining axes
          for (let sub = 0; sub < 4; sub++) {
            [st.p.z, st.v.z] = stepSpring(st.p.z, st.v.z, tz, 140, 20, subDt);
            [st.p.rx, st.v.rx] = stepSpring(st.p.rx, st.v.rx, trx, 160, 18, subDt);
            [st.p.ry, st.v.ry] = stepSpring(st.p.ry, st.v.ry, try_, 160, 18, subDt);
            [st.p.rz, st.v.rz] = stepSpring(st.p.rz, st.v.rz, trz, 120, 15, subDt);
            [st.p.s, st.v.s] = stepSpring(st.p.s, st.v.s, ts, 170, 21, subDt);
            [st.p.o, st.v.o] = stepSpring(st.p.o, st.v.o, to, 90, 19, subDt);
            [st.p.open, st.v.open] = stepSpring(st.p.open, st.v.open, topen, 110, 20, subDt);
          }
        } else {
          for (let sub = 0; sub < 4; sub++) {
            [st.p.x, st.v.x] = stepSpring(st.p.x, st.v.x, tx, 120, 17, subDt);
            [st.p.y, st.v.y] = stepSpring(st.p.y, st.v.y, ty, 120, 17, subDt);
            [st.p.z, st.v.z] = stepSpring(st.p.z, st.v.z, tz, 140, 20, subDt);
            [st.p.rx, st.v.rx] = stepSpring(st.p.rx, st.v.rx, trx, 160, 18, subDt);
            [st.p.ry, st.v.ry] = stepSpring(st.p.ry, st.v.ry, try_, 160, 18, subDt);
            [st.p.rz, st.v.rz] = stepSpring(st.p.rz, st.v.rz, trz, 120, 15, subDt);
            [st.p.s, st.v.s] = stepSpring(st.p.s, st.v.s, ts, 170, 21, subDt);
            [st.p.o, st.v.o] = stepSpring(st.p.o, st.v.o, to, 90, 19, subDt);
            [st.p.open, st.v.open] = stepSpring(st.p.open, st.v.open, topen, 110, 20, subDt);
          }
        }

        depthOrder.push({ i, z: st.p.z + (sim.focusedIdx === i ? 500 : 0) });

        // Apply DOM transforms directly
        const el = bookRefs.current[i];
        if (el) {
          const { x, y, z, rx, ry, rz, s, o, open } = st.p;
          el.style.transform = `translate3d(${x - bw / 2}px, ${y - bh / 2}px, ${z}px) rotateZ(${rz}deg) rotateX(${rx}deg) rotateY(${ry}deg) scale(${s})`;
          el.style.opacity = `${clamp(o, 0, 1)}`;
          el.style.pointerEvents = o > 0.15 ? 'auto' : 'none';
          el.style.setProperty('--open', `${clamp(open, 0, 1)}`);
          el.style.setProperty('--gx', `${clamp(ry * 2.1, -60, 60)}`);
        }

        const sh = shadowRefs.current[i];
        if (sh) {
          const { x, y, z, rz, s, o } = st.p;
          const lift = Math.max(0, z + 30);
          const shOffX = 8 + lift * 0.22;
          const shOffY = 16 + lift * 0.28;
          const shOpacity = clamp(o * (0.85 - lift * 0.0028), 0, 0.9);
          sh.style.transform = `translate3d(${x - bw / 2 + shOffX}px, ${y - bh / 2 + shOffY}px, 0px) rotateZ(${rz}deg) scale(${s * (1 + lift * 0.0008)})`;
          sh.style.opacity = `${shOpacity}`;
        }
      }

      // Depth-sort z-index
      depthOrder.sort((a, b) => a.z - b.z);
      for (let rank = 0; rank < depthOrder.length; rank++) {
        const idx = depthOrder[rank].i;
        const el = bookRefs.current[idx];
        const sh = shadowRefs.current[idx];
        if (el) el.style.zIndex = `${30 + rank * 2}`;
        if (sh) sh.style.zIndex = `${29 + rank * 2}`;
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', updateDimensions);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('wheel', onWheel);
    };
  }, [openFocusBook, showToast]);

  // Global keyboard shortcuts (/, Escape, ArrowLeft, ArrowRight)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if (e.key === '/' && !isTyping && focusedIdx === null) {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSearchOpen(true);
        return;
      }

      if (e.key === 'Escape') {
        if (searchOpen) {
          setSearchOpen(false);
          searchInputRef.current?.blur();
        } else if (shelfOpen) {
          setShelfOpen(false);
        } else if (focusedIdx !== null) {
          closeFocusBook();
        }
        return;
      }

      if (focusedIdx !== null && !isTyping) {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          stepFocusBook(-1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          stepFocusBook(1);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [focusedIdx, searchOpen, shelfOpen, closeFocusBook, stepFocusBook]);

  // Close dropdowns on outside pointerdown
  useEffect(() => {
    const onDocDown = (e: MouseEvent) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
      if (shelfWrapRef.current && !shelfWrapRef.current.contains(e.target as Node)) {
        setShelfOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocDown);
    return () => document.removeEventListener('mousedown', onDocDown);
  }, []);

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const sim = simRef.current;
    if (!sim) return;
    const target = e.target as HTMLElement;
    const isInteractive = Boolean(
      target.closest(
        'button, input, a, .folio-book, .folio-mini-wrap, .folio-search-wrap, .folio-shelf-wrap, .folio-focus-panel, .folio-focus-close, .folio-focus-nav, .folio-switch'
      )
    );
    if (isInteractive) return;

    if (sim.focusedIdx !== null) {
      closeFocusBook();
      return;
    }
    if (sim.layout === 'orbit') {
      sim.stageDrag = true;
      sim.stageLastX = e.clientX;
    }
  };

  const categoryCounts = useMemo(() => {
    const map: Record<FolioCategory, number> = {
      Typography: 0,
      Branding: 0,
      Posters: 0,
      Layout: 0,
    };
    FOLIO_BOOKS.forEach((b) => {
      map[b.category] += 1;
    });
    return map;
  }, []);

  const focusedBook = focusedIdx !== null ? FOLIO_BOOKS[focusedIdx] : null;
  const isFocusedBookSaved = focusedBook ? shelfIds.includes(focusedBook.id) : false;

  const savedBooks = useMemo(
    () =>
      shelfIds
        .map((id) => {
          const index = FOLIO_BOOKS.findIndex((b) => b.id === id);
          return index >= 0 ? { book: FOLIO_BOOKS[index], index } : null;
        })
        .filter((x): x is { book: (typeof FOLIO_BOOKS)[number]; index: number } => x !== null),
    [shelfIds]
  );

  return (
    <div
      ref={rootRef}
      onPointerDown={handleStagePointerDown}
      className={`folio-room-root${layout === 'grid' ? ' is-grid' : ''}${
        focusedIdx !== null ? ' is-focus' : ''
      }`}
    >
      {/* Top Bar */}
      <header className="folio-topbar">
        <div className="folio-counter">2,400 books · 186 curators</div>

        <div className="folio-top-center">
          <div
            className="folio-wordmark"
            onClick={() => {
              setActiveCategory(null);
              setSearchQuery('');
              setLayout('orbit');
              closeFocusBook();
            }}
            role="button"
            tabIndex={0}
            aria-label="Folio Room home"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                setActiveCategory(null);
                setSearchQuery('');
                setLayout('orbit');
                closeFocusBook();
              }
            }}
          >
            <span>Folio</span>
            <span>Room</span>
          </div>

          <div className="folio-search-wrap" ref={searchWrapRef}>
            <div className="folio-search-pill">
              <Search size={15} color="#86827a" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                placeholder="Search 2,400 design books"
                aria-label="Search 2,400 design books"
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchOpen(true);
                  setSearchHighlightIdx(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setSearchOpen(true);
                    setSearchHighlightIdx((prev) =>
                      searchResults.length === 0 ? -1 : (prev + 1) % searchResults.length
                    );
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setSearchOpen(true);
                    setSearchHighlightIdx((prev) =>
                      searchResults.length === 0
                        ? -1
                        : (prev - 1 + searchResults.length) % searchResults.length
                    );
                  } else if (e.key === 'Enter') {
                    if (searchResults.length > 0) {
                      e.preventDefault();
                      const pick =
                        searchHighlightIdx >= 0 && searchHighlightIdx < searchResults.length
                          ? searchResults[searchHighlightIdx]
                          : searchResults[0];
                      openFocusBook(pick.index);
                    }
                  }
                }}
              />
              {searchQuery ? (
                <button
                  type="button"
                  className="folio-search-clear"
                  aria-label="Clear search"
                  onClick={() => {
                    setSearchQuery('');
                    setSearchHighlightIdx(-1);
                    searchInputRef.current?.focus();
                  }}
                >
                  <X size={14} />
                </button>
              ) : (
                <kbd className="folio-kbd">/</kbd>
              )}
            </div>

            {searchOpen && (
              <div className="folio-search-drop" role="listbox">
                {searchResults.length === 0 ? (
                  <div className="folio-search-empty">
                    No books match &ldquo;{searchQuery}&rdquo;
                  </div>
                ) : (
                  searchResults.map(({ book, index }, listIdx) => (
                    <button
                      key={book.id}
                      type="button"
                      role="option"
                      aria-selected={listIdx === searchHighlightIdx}
                      className={`folio-search-item${
                        listIdx === searchHighlightIdx ? ' is-active' : ''
                      }`}
                      onMouseEnter={() => setSearchHighlightIdx(listIdx)}
                      onClick={() => openFocusBook(index)}
                    >
                      <div
                        className="folio-search-thumb"
                        style={{ backgroundColor: book.cover }}
                      >
                        <img
                          src={getBookCoverUrl(book.id, 120)}
                          alt=""
                          loading="lazy"
                        />
                      </div>
                      <div className="folio-search-meta">
                        <div className="folio-search-title">
                          {createHighlightParts(book.title, searchQuery)}
                        </div>
                        <div className="folio-search-sub">
                          {createHighlightParts(book.author, searchQuery)} ·{' '}
                          {createHighlightParts(book.category, searchQuery)}
                        </div>
                      </div>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

        <div className="folio-top-right" ref={shelfWrapRef}>
          <button
            type="button"
            className="folio-app-link"
            onClick={() => navigate(user ? '/dashboard' : '/login')}
            title="Open NUTRI-MIND AI"
          >
            {user ? 'Dashboard' : 'NUTRI-MIND AI'} <ArrowRight size={13} />
          </button>

          <div className="folio-shelf-wrap">
            <button
              ref={shelfBtnRef}
              type="button"
              id="folio-shelf-btn"
              className={`folio-shelf-btn${shelfBump ? ' is-bump' : ''}`}
              onClick={() => setShelfOpen((prev) => !prev)}
            >
              <Bookmark size={14} />
              My Shelf
              <span className="folio-shelf-count">{shelfIds.length}</span>
            </button>

            {shelfOpen && (
              <div className="folio-shelf-drop">
                <div className="folio-shelf-drop-head">
                  <span>Saved Books</span>
                  <span>{savedBooks.length}</span>
                </div>
                {savedBooks.length === 0 ? (
                  <div className="folio-search-empty">
                    Open a book and click &ldquo;Add to shelf&rdquo; to save it here.
                  </div>
                ) : (
                  <div className="folio-shelf-grid">
                    {savedBooks.map(({ book, index }) => (
                      <button
                        key={book.id}
                        type="button"
                        className="folio-shelf-card"
                        onClick={() => openFocusBook(index)}
                      >
                        <div
                          className="folio-shelf-cover"
                          style={{ backgroundColor: book.cover }}
                        >
                          <img
                            src={getBookCoverUrl(book.id, 200)}
                            alt={book.title}
                            loading="lazy"
                          />
                        </div>
                        <span className="folio-shelf-name">{book.title}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Center Hero Copy */}
      <section className="folio-hero-center" aria-label="Folio Room Hero">
        <h1 className="folio-headline">
          <span className="folio-line-mask">
            <span className="folio-line-inner">One Shelf for</span>
          </span>
          <span className="folio-line-mask">
            <span className="folio-line-inner">
              Every <MiniBook onShuffle={handleShuffle} /> Curious Mind.
            </span>
          </span>
        </h1>

        <p className="folio-subline">
          A digital library of design books for curious creatives.
        </p>

        <div className="folio-actions">
          <button
            type="button"
            className="folio-cta"
            onClick={() =>
              setLayout((prev) => (prev === 'orbit' ? 'grid' : 'orbit'))
            }
          >
            {layout === 'orbit' ? 'View Collections' : 'Back to Orbit'}
            <span className="folio-cta-arrow">
              <ArrowRight size={15} />
            </span>
          </button>

          <div className="folio-chips">
            {FOLIO_CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  className={`folio-chip${isActive ? ' is-active' : ''}`}
                  onClick={() =>
                    setActiveCategory((prev) => (prev === cat ? null : cat))
                  }
                >
                  {cat}
                  <span className="folio-chip-n">{categoryCounts[cat]}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3D Book Stage */}
      <div
        ref={stageRef}
        id="stage"
        className="folio-stage"
      >
        {FOLIO_BOOKS.map((book, idx) => (
          <FolioBook3D
            key={book.id}
            book={book}
            index={idx}
            isFocused={focusedIdx === idx}
            isDragging={draggingIdx === idx}
            setBookRef={setBookRef}
            setShadowRef={setShadowRef}
            onBookPointerDown={handleBookPointerDown}
            onBookPointerEnter={handleBookPointerEnter}
            onBookPointerLeave={handleBookPointerLeave}
            onBookActivate={openFocusBook}
          />
        ))}
      </div>

      {/* Focus Mode Overlay */}
      {focusedBook && (
        <>
          <button
            type="button"
            className="folio-focus-close"
            aria-label="Close book focus view"
            onClick={closeFocusBook}
          >
            <X size={18} />
          </button>

          <aside className="folio-focus-panel" key={focusedBook.id}>
            <div className="folio-panel-kicker">
              {focusedBook.category} · {focusedBook.year}
            </div>
            <h2 className="folio-panel-title">{focusedBook.title}</h2>
            <div className="folio-panel-author">by {focusedBook.author}</div>

            <div className="folio-panel-meta">
              <div>
                <div className="folio-panel-meta-label">Pages</div>
                <div className="folio-panel-meta-val">{focusedBook.pages} pp</div>
              </div>
              <div>
                <div className="folio-panel-meta-label">Edition</div>
                <div className="folio-panel-meta-val">1st Hardcover</div>
              </div>
              <div>
                <div className="folio-panel-meta-label">Curator Score</div>
                <div className="folio-panel-meta-val">★ {focusedBook.score.toFixed(1)}</div>
              </div>
            </div>

            <p className="folio-panel-note">{focusedBook.note}</p>

            <div className="folio-panel-btns">
              <button
                type="button"
                className="folio-btn-solid"
                onClick={() => setSampleOpen((prev) => !prev)}
              >
                {sampleOpen ? 'Close sample' : 'Read sample'}
              </button>
              <button
                type="button"
                className={`folio-btn-outline${isFocusedBookSaved ? ' is-saved' : ''}`}
                onClick={handleToggleShelf}
              >
                {isFocusedBookSaved ? 'On your shelf ✓' : 'Add to shelf'}
              </button>
            </div>
          </aside>

          <div className="folio-focus-nav">
            <button
              type="button"
              aria-label="Previous book"
              onClick={() => stepFocusBook(-1)}
            >
              <ArrowLeft size={17} />
            </button>
            <button
              type="button"
              aria-label="Next book"
              onClick={() => stepFocusBook(1)}
            >
              <ArrowRight size={17} />
            </button>
          </div>
        </>
      )}

      {/* Bottom Corner Hints & Orbit/Grid Switch */}
      <div className="folio-hints">
        Drag to throw · Scroll to spin · Click to open
      </div>

      <div className="folio-switch" role="group" aria-label="Layout switch">
        <button
          type="button"
          className={layout === 'orbit' ? 'is-active' : ''}
          onClick={() => setLayout('orbit')}
        >
          Orbit
        </button>
        <button
          type="button"
          className={layout === 'grid' ? 'is-active' : ''}
          onClick={() => setLayout('grid')}
        >
          Grid
        </button>
      </div>

      {/* Cursor Hover Tooltip */}
      <div
        ref={tooltipRef}
        className="folio-tooltip"
        style={{ opacity: 0 }}
        aria-hidden="true"
      />

      {/* Toast */}
      <div
        className={`folio-toast${toastVisible ? ' is-visible' : ''}`}
        role="status"
        aria-live="polite"
      >
        {toastMsg}
      </div>
    </div>
  );
};
