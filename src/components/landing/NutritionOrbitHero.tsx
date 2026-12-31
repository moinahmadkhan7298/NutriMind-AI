import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  Plus,
  Sparkles,
  X,
} from 'lucide-react';
import { foodDatabase, FoodItem } from '../../data/food-database';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../hooks/useLanguage';
import { ThemeToggle } from '../ThemeToggle';
import { AuthModal } from '../AuthModal';
import { NutriLogo } from '../NutriLogo';
import { LanguageSelector } from '../LanguageSelector';
import { AnimatedText } from '@/components/ui/animated-text';
import { handleFoodPhotoError } from '../../utils/foodPhotos';
import { formatInrPer100 } from '../../utils/inrPricing';
import '../../styles/nutritionHero.css';

type LayoutMode = 'orbit' | 'grid';

export type LandingCategory =
  | 'All'
  | 'High Protein'
  | 'Muscle Gain'
  | 'Fat Loss'
  | 'Senior Care'
  | 'Risk Insights';

const LANDING_CATEGORIES: LandingCategory[] = [
  'All',
  'High Protein',
  'Muscle Gain',
  'Fat Loss',
  'Senior Care',
  'Risk Insights',
];

const ORBIT_SLOT_COUNT = 15;
const AUTO_ROTATE_MS = 7000;
const BASE_TILTS = [-14, 11, -7, 13, -11, 8, -15, 10, -6, 14, -9, 12, -13, 7, -8];

interface SpringVec {
  x: number;
  y: number;
  z: number;
  rx: number;
  ry: number;
  rz: number;
  s: number;
  o: number;
}

interface CardSimState {
  p: SpringVec;
  v: SpringVec;
  tilt: number;
  seed: number;
}

interface RingPoint {
  x: number;
  y: number;
  s: number;
}

const CATEGORY_ACCENTS: Record<string, string> = {
  'Eggs & Poultry': '#C9523B',
  'Fish & Seafood': '#3B5B78',
  'Meat & Lean Cuts': '#C9523B',
  'Dairy & Paneer': '#1F6F54',
  'Dals & Legumes': '#B8731E',
  'Plant Proteins': '#1F6F54',
  'Indian Staples & Grains': '#B8731E',
  Vegetables: '#1F6F54',
  Fruits: '#C9523B',
  'Nuts & Seeds': '#B8731E',
  'Fats & Oils': '#B8731E',
  Beverages: '#3B5B78',
  'Snacks & Meals': '#3B5B78',
};

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function getCardDims(w: number) {
  const isMobile = w < 760;
  const cw = isMobile
    ? Math.min(w * 0.29, 126)
    : Math.min(198, Math.max(134, w * 0.118));
  const ch = cw * 1.24;
  return { cw, ch, isMobile };
}

function buildRingLUT(w: number, h: number): RingPoint[] {
  const isMobile = w < 760;
  const cx = w * 0.5;
  const cy = h * 0.53;
  const rx = isMobile ? w * 0.48 : w * 0.42;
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
    const x = cx + rx * Math.sign(c) * Math.pow(Math.abs(c), 0.52);
    const y = cy + ry * Math.sign(s) * Math.pow(Math.abs(s), 0.52);

    if (i > 0) total += Math.hypot(x - prevX, y - prevY);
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
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

function getGoalFitLabel(food: FoodItem): string {
  if (food.isHighProtein && food.calories <= 170) return 'High Protein · Fat Loss';
  if (food.isHighProtein) return 'High Protein · Muscle Gain';
  if (food.isSeniorFriendly && food.calcium >= 100) return 'Senior Care · Bone Support';
  if (food.fiber >= 5) return 'High Fiber · Glycemic Balance';
  return food.isSeniorFriendly ? 'Senior Friendly · Everyday Fuel' : 'Balanced Energy';
}

export const NutritionOrbitHero: React.FC = () => {
  const navigate = useNavigate();
  const {
    user,
    savedCardIds,
    toggleSavedCard,
    integrateFood,
    logQuickEntry,
  } = useAuth();
  const { dir, t } = useLanguage();

  const rootRef = useRef<HTMLDivElement>(null);
  const shelfWrapRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const shadowRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [layout, setLayout] = useState<LayoutMode>('orbit');
  const [activeCategory, setActiveCategory] = useState<LandingCategory>('All');
  const [batchIndex, setBatchIndex] = useState(0);
  const [isHoveringCard, setIsHoveringCard] = useState(false);
  const [focusedSlot, setFocusedSlot] = useState<number | null>(null);
  const [draggingSlot, setDraggingSlot] = useState<number | null>(null);
  const [shelfOpen, setShelfOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authRedirectTarget, setAuthRedirectTarget] = useState('/dashboard');
  const [addedToPlanIds, setAddedToPlanIds] = useState<string[]>([]);

  const [toastMsg, setToastMsg] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setToastVisible(true);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastVisible(false), 2100);
  }, []);

  // Lock page scroll only while landing hero is active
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
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.documentElement.style.height = prevHtmlHeight;
      document.body.style.overflow = prevBodyOverflow;
      document.body.style.height = prevBodyHeight;
    };
  }, []);

  // Filter directly from the main Food Library dataset
  const matchingFoods = useMemo(() => {
    if (activeCategory === 'All') {
      // Interleave categories evenly so every 15-item batch has rich variety
      const byCat = new Map<string, FoodItem[]>();
      foodDatabase.forEach((f) => {
        const list = byCat.get(f.category) || [];
        list.push(f);
        byCat.set(f.category, list);
      });
      const mixed: FoodItem[] = [];
      const queues = Array.from(byCat.values());
      let added = true;
      let round = 0;
      while (added) {
        added = false;
        for (const q of queues) {
          if (round < q.length) {
            mixed.push(q[round]);
            added = true;
          }
        }
        round++;
      }
      return mixed;
    }

    return foodDatabase.filter((food) => {
      if (activeCategory === 'High Protein') return food.isHighProtein;
      if (activeCategory === 'Muscle Gain') return food.protein >= 12 || food.calories >= 240;
      if (activeCategory === 'Fat Loss') return food.calories <= 170 && (food.isHighProtein || food.fiber >= 2.2);
      if (activeCategory === 'Senior Care') return food.isSeniorFriendly;
      if (activeCategory === 'Risk Insights') {
        return food.sodium <= 100 && (food.fiber >= 3 || food.calcium >= 100 || food.iron >= 2);
      }
      return true;
    });
  }, [activeCategory]);

  useEffect(() => {
    setBatchIndex(0);
    setFocusedSlot(null);
  }, [activeCategory]);

  const totalBatches = Math.max(1, Math.ceil(matchingFoods.length / ORBIT_SLOT_COUNT));

  // 15 distinct active items per rotation cycle (zero duplicates in same set)
  const visibleFoods = useMemo(() => {
    if (matchingFoods.length === 0) return [];
    const count = Math.min(ORBIT_SLOT_COUNT, matchingFoods.length);
    const start = (batchIndex * ORBIT_SLOT_COUNT) % matchingFoods.length;
    const batch: FoodItem[] = [];
    const seenIds = new Set<string>();
    const seenPhotos = new Set<string>();
    for (let offset = 0; offset < matchingFoods.length && batch.length < count; offset++) {
      const candidate = matchingFoods[(start + offset) % matchingFoods.length];
      if (!seenIds.has(candidate.id) && !seenPhotos.has(candidate.imageUrl)) {
        seenIds.add(candidate.id);
        seenPhotos.add(candidate.imageUrl);
        batch.push(candidate);
      }
    }
    return batch;
  }, [matchingFoods, batchIndex]);

  // Smooth automatic background rotation every 7 seconds (pauses on hover, drag, or focus)
  useEffect(() => {
    if (totalBatches <= 1 || isHoveringCard || draggingSlot !== null || focusedSlot !== null) {
      return;
    }
    const timer = window.setInterval(() => {
      setBatchIndex((prev) => (prev + 1) % totalBatches);
    }, AUTO_ROTATE_MS);
    return () => window.clearInterval(timer);
  }, [totalBatches, isHoveringCard, draggingSlot, focusedSlot]);

  const simRef = useRef<{
    w: number;
    h: number;
    cw: number;
    ch: number;
    isMobile: boolean;
    lut: RingPoint[];
    phase: number;
    phaseV: number;
    mx: number;
    my: number;
    ptrX: number;
    ptrY: number;
    ptrActive: boolean;
    hoveredSlot: number | null;
    dragSlot: number | null;
    dragOffsetX: number;
    dragOffsetY: number;
    dragLastX: number;
    dragLastY: number;
    dragVx: number;
    dragVy: number;
    dragMoved: number;
    stageDrag: boolean;
    stageLastX: number;
    startTime: number;
    layout: LayoutMode;
    focusedSlot: number | null;
    activeCount: number;
    cards: CardSimState[];
  } | null>(null);

  if (!simRef.current) {
    const w = typeof window !== 'undefined' ? window.innerWidth : 1440;
    const h = typeof window !== 'undefined' ? window.innerHeight : 900;
    const { cw, ch, isMobile } = getCardDims(w);
    simRef.current = {
      w,
      h,
      cw,
      ch,
      isMobile,
      lut: buildRingLUT(w, h),
      phase: 0,
      phaseV: 0,
      mx: 0.5,
      my: 0.5,
      ptrX: w * 0.5,
      ptrY: h * 0.5,
      ptrActive: false,
      hoveredSlot: null,
      dragSlot: null,
      dragOffsetX: 0,
      dragOffsetY: 0,
      dragLastX: 0,
      dragLastY: 0,
      dragVx: 0,
      dragVy: 0,
      dragMoved: 0,
      stageDrag: false,
      stageLastX: 0,
      startTime: performance.now(),
      layout: 'orbit',
      focusedSlot: null,
      activeCount: ORBIT_SLOT_COUNT,
      cards: Array.from({ length: ORBIT_SLOT_COUNT }, (_, i) => ({
        p: {
          x: w * 0.5,
          y: h * 0.5,
          z: -100,
          rx: 0,
          ry: 0,
          rz: BASE_TILTS[i % BASE_TILTS.length] * 0.4,
          s: 0.2,
          o: 0,
        },
        v: { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 0, o: 0 },
        tilt: BASE_TILTS[i % BASE_TILTS.length],
        seed: Math.sin(i * 91.7) * 0.5 + 0.5,
      })),
    };
  }

  useEffect(() => {
    if (!simRef.current) return;
    simRef.current.layout = layout;
    simRef.current.cards.forEach((c, i) => {
      c.v.rz += (i % 2 === 0 ? 1 : -1) * 100;
      c.v.z += 200;
    });
  }, [layout]);

  // Subtle staggered crossfade & spring impulse on automatic batch rotation
  const isFirstBatchRender = useRef(true);
  useEffect(() => {
    if (!simRef.current) return;
    simRef.current.activeCount = visibleFoods.length;
    if (isFirstBatchRender.current) {
      isFirstBatchRender.current = false;
      return;
    }
    simRef.current.cards.forEach((st, i) => {
      st.p.o = 0.08;
      st.p.s = 0.78;
      st.v.z += 110 + (i % 3) * 25;
      st.v.rz += (i % 2 === 0 ? 1 : -1) * 32;
    });
  }, [batchIndex, visibleFoods.length]);

  const openFocus = useCallback((slotIdx: number) => {
    setFocusedSlot(slotIdx);
    setShelfOpen(false);
    if (simRef.current) {
      simRef.current.focusedSlot = slotIdx;
      simRef.current.hoveredSlot = null;
    }
    if (tooltipRef.current) tooltipRef.current.style.opacity = '0';
  }, []);

  const closeFocus = useCallback(() => {
    setFocusedSlot(null);
    if (simRef.current) simRef.current.focusedSlot = null;
  }, []);

  const stepFocus = useCallback(
    (dir: -1 | 1) => {
      if (focusedSlot === null || visibleFoods.length === 0) return;
      const next = (focusedSlot + dir + visibleFoods.length) % visibleFoods.length;
      openFocus(next);
    },
    [focusedSlot, visibleFoods.length, openFocus]
  );

  const handleCardPointerDown = useCallback(
    (slotIdx: number, e: React.PointerEvent<HTMLDivElement>) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.stopPropagation();
      const sim = simRef.current;
      if (!sim || sim.focusedSlot !== null) return;

      const st = sim.cards[slotIdx];
      sim.dragSlot = slotIdx;
      sim.dragOffsetX = e.clientX - st.p.x;
      sim.dragOffsetY = e.clientY - st.p.y;
      sim.dragLastX = e.clientX;
      sim.dragLastY = e.clientY;
      sim.dragVx = 0;
      sim.dragVy = 0;
      sim.dragMoved = 0;
      setDraggingSlot(slotIdx);

      if (tooltipRef.current) tooltipRef.current.style.opacity = '0';
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
    },
    []
  );

  const visibleFoodsRef = useRef<FoodItem[]>(visibleFoods);
  visibleFoodsRef.current = visibleFoods;

  const handleCardPointerEnter = useCallback((slotIdx: number) => {
    setIsHoveringCard(true);
    const sim = simRef.current;
    if (!sim || sim.dragSlot !== null || sim.focusedSlot !== null) return;
    sim.hoveredSlot = slotIdx;
    const tip = tooltipRef.current;
    const food = visibleFoodsRef.current[slotIdx];
    if (tip && food) {
      tip.textContent = `${food.name} · ${food.calories} kcal · ${food.protein}g protein`;
      tip.style.opacity = '1';
    }
  }, []);

  const handleCardPointerLeave = useCallback(() => {
    setIsHoveringCard(false);
    if (simRef.current) simRef.current.hoveredSlot = null;
    if (tooltipRef.current) tooltipRef.current.style.opacity = '0';
  }, []);

  // Main spring physics loop
  useEffect(() => {
    const sim = simRef.current;
    if (!sim) return;

    const updateDims = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const { cw, ch, isMobile } = getCardDims(w);
      sim.w = w;
      sim.h = h;
      sim.cw = cw;
      sim.ch = ch;
      sim.isMobile = isMobile;
      sim.lut = buildRingLUT(w, h);
      if (rootRef.current) {
        rootRef.current.style.setProperty('--card-w', `${cw}px`);
        rootRef.current.style.setProperty('--card-h', `${ch}px`);
      }
    };

    updateDims();
    window.addEventListener('resize', updateDims);

    const onPointerMove = (e: PointerEvent) => {
      sim.ptrX = e.clientX;
      sim.ptrY = e.clientY;
      sim.ptrActive = true;
      sim.mx = clamp(e.clientX / Math.max(1, sim.w), 0, 1);
      sim.my = clamp(e.clientY / Math.max(1, sim.h), 0, 1);

      if (sim.dragSlot !== null) {
        const dx = e.clientX - sim.dragLastX;
        const dy = e.clientY - sim.dragLastY;
        sim.dragMoved += Math.hypot(dx, dy);
        sim.dragVx = dx;
        sim.dragVy = dy;
        sim.dragLastX = e.clientX;
        sim.dragLastY = e.clientY;
        const st = sim.cards[sim.dragSlot];
        st.p.x = e.clientX - sim.dragOffsetX;
        st.p.y = e.clientY - sim.dragOffsetY;
      } else if (sim.stageDrag) {
        const dx = e.clientX - sim.stageLastX;
        sim.stageLastX = e.clientX;
        sim.phaseV += dx * 0.0005;
      }

      if (tooltipRef.current && sim.hoveredSlot !== null && sim.dragSlot === null && sim.focusedSlot === null) {
        tooltipRef.current.style.transform = `translate3d(${e.clientX + 16}px, ${e.clientY - 12}px, 0)`;
      }
    };

    const onPointerUp = () => {
      if (sim.dragSlot !== null) {
        const slot = sim.dragSlot;
        const st = sim.cards[slot];
        const moved = sim.dragMoved;
        const vx = sim.dragVx;
        const vy = sim.dragVy;
        sim.dragSlot = null;
        setDraggingSlot(null);

        if (moved < 6) {
          openFocus(slot);
        } else {
          st.v.x = clamp(vx * 55, -2200, 2200);
          st.v.y = clamp(vy * 55, -2200, 2200);
        }
      }
      sim.stageDrag = false;
    };

    const onWheel = (e: WheelEvent) => {
      if (sim.focusedSlot !== null || sim.layout !== 'orbit') return;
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

      if (sim.focusedSlot === null && sim.layout === 'orbit') {
        const drift = sim.hoveredSlot === null ? 0.035 * dt : 0;
        sim.phase += sim.phaseV + drift;
        sim.phaseV *= Math.pow(0.93, dt * 60);
      } else {
        sim.phaseV *= Math.pow(0.85, dt * 60);
      }

      const activeCount = Math.max(1, sim.activeCount);
      const { w, h, cw, ch, isMobile } = sim;

      const cols = isMobile ? 3 : 5;
      const rows = Math.ceil(activeCount / cols);
      const gridScale = Math.min(0.76, (0.205 * h) / Math.max(1, ch));
      const cellW = cw * gridScale + (isMobile ? 12 : 24);
      const cellH = ch * gridScale + (isMobile ? 12 : 18);

      const subDt = dt / 4;
      const depthOrder: { i: number; z: number }[] = [];

      for (let i = 0; i < ORBIT_SLOT_COUNT; i++) {
        const st = sim.cards[i];
        const isActiveSlot = i < sim.activeCount;
        const released = elapsed >= 0.08 + i * 0.035;

        let tx = w * 0.5;
        let ty = h * 0.5;
        let tz = 0;
        let trx = 0;
        let try_ = 0;
        let trz = st.tilt;
        let ts = 1;
        let to = 1;

        if (!isActiveSlot || !released) {
          tx = w * 0.5;
          ty = h * 0.5;
          tz = -100;
          ts = 0.2;
          to = 0;
        } else if (sim.focusedSlot !== null) {
          if (sim.focusedSlot === i) {
            if (isMobile) {
              ts = Math.min(1.25, (0.3 * h) / Math.max(1, ch));
              tx = 0.5 * w;
              ty = 0.26 * h;
            } else {
              ts = Math.min(1.6, (0.5 * h) / Math.max(1, ch));
              tx = Math.max(cw * ts * 0.65 + 28, 0.44 * w - (cw * ts) / 2);
              ty = 0.5 * h;
            }
            tz = 120;
            trz = 0;
            trx = (sim.my - 0.5) * -6;
            try_ = (sim.mx - 0.5) * 10;
            to = 1;
          } else {
            const dx = st.p.x - w * 0.5;
            const dy = st.p.y - h * 0.5;
            const angle = Math.atan2(dy || (i - 7), dx || 1);
            tx = w * 0.5 + Math.cos(angle) * (w * 0.65 + cw);
            ty = h * 0.5 + Math.sin(angle) * (h * 0.65 + ch);
            tz = -120;
            ts = 0.7;
            to = 0;
          }
        } else if (sim.dragSlot === i) {
          tx = st.p.x;
          ty = st.p.y;
          tz = 110;
          ts = 1.08;
          trz = st.tilt + clamp(sim.dragVx * 2, -32, 32);
          try_ = clamp(sim.dragVx * 2.5, -32, 32);
          trx = clamp(-sim.dragVy * 2.5, -32, 32);
          to = 1;
        } else {
          const isHovered = sim.hoveredSlot === i;

          if (sim.layout === 'grid') {
            const col = i % cols;
            const row = Math.floor(i / cols);
            const itemsInRow = row === rows - 1 ? activeCount - row * cols : cols;
            const startX = 0.5 * w - ((itemsInRow - 1) * cellW) / 2;
            const startY = 0.68 * h - ((rows - 1) * cellH) / 2;

            tx = startX + col * cellW + (sim.mx - 0.5) * -14;
            ty = startY + row * cellH + (sim.my - 0.5) * -10;
            trx = (sim.my - 0.5) * -10;
            try_ = (sim.mx - 0.5) * 14;
            trz = isHovered ? 0 : st.tilt * 0.25;
            ts = isHovered ? gridScale * 1.12 : gridScale;
            tz = isHovered ? 70 : 0;
            to = 1;
          } else {
            const u = sim.phase / (Math.PI * 2) + i / activeCount;
            const ringPos = sampleRing(sim.lut, u);
            let bx = ringPos.x;
            let by = ringPos.y;

            let topScale = 1;
            const dxTop = Math.abs(bx - w * 0.5);
            if (by < h * 0.53 && dxTop < w * 0.22) {
              const horiz = 1 - dxTop / (w * 0.22);
              const vert = clamp(1 - by / (h * 0.53), 0, 1);
              const factor = horiz * vert;
              by -= factor * (0.16 * h + 0.3 * ch);
              topScale = 1 - 0.22 * factor;
            }

            const depth = 0.6 + st.seed * 0.8;
            tx = bx + (sim.mx - 0.5) * -30 * depth;
            ty = by + (sim.my - 0.5) * -20 * depth + Math.sin(elapsed * 0.75 + i * 1.6) * 4.5;

            if (sim.ptrActive && !isHovered) {
              const rdx = tx - sim.ptrX;
              const rdy = ty - sim.ptrY;
              const dist = Math.hypot(rdx, rdy);
              const repelR = 1.15 * cw;
              if (dist < repelR && dist > 0.001) {
                const push = (1 - dist / repelR) * 0.3 * cw;
                tx += (rdx / dist) * push;
                ty += (rdy / dist) * push;
              }
            }

            trx = (sim.my - 0.5) * -14;
            try_ = (sim.mx - 0.5) * 18;
            trz = st.tilt + Math.sin(elapsed * 0.55 + i * 1.3) * 2;

            if (isHovered) {
              tz = 70;
              ts = topScale * 1.08;
              trz *= 0.4;
            } else {
              tz = 0;
              ts = topScale;
            }
            to = 1;
          }
        }

        if (sim.dragSlot === i) {
          for (let sub = 0; sub < 4; sub++) {
            [st.p.z, st.v.z] = stepSpring(st.p.z, st.v.z, tz, 150, 20, subDt);
            [st.p.rx, st.v.rx] = stepSpring(st.p.rx, st.v.rx, trx, 160, 18, subDt);
            [st.p.ry, st.v.ry] = stepSpring(st.p.ry, st.v.ry, try_, 160, 18, subDt);
            [st.p.rz, st.v.rz] = stepSpring(st.p.rz, st.v.rz, trz, 130, 16, subDt);
            [st.p.s, st.v.s] = stepSpring(st.p.s, st.v.s, ts, 180, 21, subDt);
            [st.p.o, st.v.o] = stepSpring(st.p.o, st.v.o, to, 110, 19, subDt);
          }
        } else {
          for (let sub = 0; sub < 4; sub++) {
            [st.p.x, st.v.x] = stepSpring(st.p.x, st.v.x, tx, 135, 18, subDt);
            [st.p.y, st.v.y] = stepSpring(st.p.y, st.v.y, ty, 135, 18, subDt);
            [st.p.z, st.v.z] = stepSpring(st.p.z, st.v.z, tz, 150, 20, subDt);
            [st.p.rx, st.v.rx] = stepSpring(st.p.rx, st.v.rx, trx, 160, 18, subDt);
            [st.p.ry, st.v.ry] = stepSpring(st.p.ry, st.v.ry, try_, 160, 18, subDt);
            [st.p.rz, st.v.rz] = stepSpring(st.p.rz, st.v.rz, trz, 130, 16, subDt);
            [st.p.s, st.v.s] = stepSpring(st.p.s, st.v.s, ts, 180, 21, subDt);
            [st.p.o, st.v.o] = stepSpring(st.p.o, st.v.o, to, 110, 19, subDt);
          }
        }

        const clampedOpacity = clamp(st.p.o, 0, 1);
        if (clampedOpacity > 0.01) {
          depthOrder.push({ i, z: st.p.z + (sim.focusedSlot === i ? 500 : 0) });
        }

        const el = cardRefs.current[i];
        if (el) {
          const { x, y, z, rx, ry, rz, s } = st.p;
          el.style.transform = `translate3d(${x - cw / 2}px, ${y - ch / 2}px, ${z}px) rotateZ(${rz}deg) rotateX(${rx}deg) rotateY(${ry}deg) scale(${s})`;
          el.style.opacity = `${clampedOpacity}`;
          el.style.visibility = clampedOpacity > 0.01 ? 'visible' : 'hidden';
          el.style.pointerEvents = clampedOpacity > 0.15 ? 'auto' : 'none';
        }

        const sh = shadowRefs.current[i];
        if (sh) {
          const { x, y, z, rz, s } = st.p;
          const lift = Math.max(0, z + 20);
          sh.style.transform = `translate3d(${x - cw / 2 + 6 + lift * 0.18}px, ${y - ch / 2 + 12 + lift * 0.24}px, 0px) rotateZ(${rz}deg) scale(${s})`;
          sh.style.opacity = `${clamp(clampedOpacity * (0.65 - lift * 0.002), 0, 0.7)}`;
          sh.style.visibility = clampedOpacity > 0.01 ? 'visible' : 'hidden';
        }
      }

      depthOrder.sort((a, b) => a.z - b.z);
      for (let rank = 0; rank < depthOrder.length; rank++) {
        const idx = depthOrder[rank].i;
        const el = cardRefs.current[idx];
        const sh = shadowRefs.current[idx];
        if (el) el.style.zIndex = `${30 + rank * 2}`;
        if (sh) sh.style.zIndex = `${29 + rank * 2}`;
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', updateDims);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('wheel', onWheel);
    };
  }, [openFocus]);

  // Keyboard navigation in focus view
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (shelfOpen) setShelfOpen(false);
        else if (focusedSlot !== null) closeFocus();
      } else if (focusedSlot !== null) {
        if (e.key === 'ArrowLeft') stepFocus(-1);
        if (e.key === 'ArrowRight') stepFocus(1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [focusedSlot, shelfOpen, closeFocus, stepFocus]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (shelfWrapRef.current && !shelfWrapRef.current.contains(e.target as Node)) {
        setShelfOpen(false);
      }
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  const handleRootPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const sim = simRef.current;
    if (!sim) return;
    const target = e.target as HTMLElement;
    if (
      target.closest(
        'button, a, .nutri-orbit-card, .nutri-focus-panel, .nutri-focus-close, .nutri-focus-nav, .nutri-layout-switch, .nutri-shelf-drawer'
      )
    ) {
      return;
    }
    if (sim.focusedSlot !== null) {
      closeFocus();
      return;
    }
    if (sim.layout === 'orbit') {
      sim.stageDrag = true;
      sim.stageLastX = e.clientX;
    }
  };

  const handleOpenAuth = (targetPath: string = '/dashboard') => {
    if (user) {
      navigate(targetPath);
      return;
    }
    setAuthRedirectTarget(targetPath);
    setAuthModalOpen(true);
  };

  const handleAddFoodToPlan = (food: FoodItem) => {
    if (!user) {
      setAuthRedirectTarget('/dashboard');
      setAuthModalOpen(true);
      showToast('Sign in to add foods to your daily plan');
      return;
    }
    integrateFood(
      {
        name: food.name,
        calories: food.calories,
        protein: food.protein,
        carbs: food.carbs,
        fats: food.fats,
        fiber: food.fiber,
        servingSize: food.servingSize,
        tags: food.tags,
      },
      'lunch'
    );
    logQuickEntry({
      label: food.name,
      calories: food.calories,
      protein: food.protein,
      carbs: food.carbs,
      fats: food.fats,
    });
    setAddedToPlanIds((prev) => (prev.includes(food.id) ? prev : [...prev, food.id]));
    if (!savedCardIds.includes(food.id)) {
      toggleSavedCard(food.id);
    }
    showToast(`Added "${food.name}" to today's plan`);
  };

  const focusedFood = focusedSlot !== null ? visibleFoods[focusedSlot] || null : null;
  const savedFoods = useMemo(
    () =>
      savedCardIds
        .map((id) => foodDatabase.find((f) => f.id === id))
        .filter((x): x is FoodItem => Boolean(x)),
    [savedCardIds]
  );

  return (
    <div
      ref={rootRef}
      onPointerDown={handleRootPointerDown}
      className={`nutri-hero-root${layout === 'grid' ? ' is-grid' : ''}${
        focusedSlot !== null ? ' is-focus' : ''
      }`}
    >
      {/* Top Navigation */}
      <header className="nutri-topbar">
        <div className="nutri-brand-group">
          <button
            type="button"
            className="nutri-brand-link"
            onClick={() => {
              setActiveCategory('All');
              setBatchIndex(0);
              setLayout('orbit');
              closeFocus();
            }}
          >
            <NutriLogo size={28} withFrame />
            <span dir="ltr" style={{ direction: 'ltr', unicodeBidi: 'isolate' }}>
              NUTRI-MIND AI
            </span>
          </button>

          <nav className="nutri-top-links" aria-label="Primary sections">
            <button type="button" onClick={() => handleOpenAuth('/dashboard')}>
              {t('navDashboard')}
            </button>
            <button type="button" onClick={() => handleOpenAuth('/food-library')}>
              {t('navFoodLibrary')}
            </button>
            <button type="button" onClick={() => handleOpenAuth('/diet-planner')}>
              {t('navDietPlanner')}
            </button>
            <button type="button" onClick={() => handleOpenAuth('/senior-nutrition')}>
              {t('navSeniorCare')}
            </button>
            <button type="button" onClick={() => handleOpenAuth('/risk-analysis')}>
              {t('navRiskAnalysis')}
            </button>
          </nav>
        </div>

        <div className="nutri-top-right" ref={shelfWrapRef}>
          <button
            type="button"
            className="nutri-nav-pill"
            onClick={() => setShelfOpen((prev) => !prev)}
          >
            <Bookmark size={14} />
            <span>{t('navDailyShelf')}</span>
            <span className="nutri-shelf-count tabular-nums">{savedFoods.length}</span>
          </button>

          <LanguageSelector variant="pill" />

          <ThemeToggle />

          <button
            type="button"
            className="nutri-nav-pill"
            onClick={() => handleOpenAuth('/dashboard')}
          >
            {user ? user.firstName || 'Account' : t('navSignIn')}
          </button>

          <button
            type="button"
            onClick={() => handleOpenAuth('/dashboard')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              height: '38px',
              padding: '0 16px',
              borderRadius: '999px',
              background: 'var(--cta-bg)',
              color: 'var(--cta-text)',
              fontSize: '0.82rem',
              fontWeight: 600,
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            {user ? t('navOpenDashboard') : t('navGetStarted')} <ArrowRight size={14} />
          </button>

          {shelfOpen && (
            <div className="nutri-shelf-drawer glass">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingBottom: '10px',
                  marginBottom: '10px',
                  borderBottom: '1px solid var(--border-subtle)',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  color: 'var(--text-muted)',
                }}
              >
                <span>Saved Foods</span>
                <span className="tabular-nums">{savedFoods.length}</span>
              </div>

              {savedFoods.length === 0 ? (
                <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', padding: '12px 4px' }}>
                  Click any food card to inspect macros and save it to your daily shelf.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '260px', overflowY: 'auto' }}>
                  {savedFoods.map((food) => (
                    <div
                      key={food.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        padding: '8px',
                        borderRadius: '12px',
                        background: 'var(--bg-tint)',
                      }}
                    >
                      <img
                        src={food.imageUrl}
                        alt={food.name}
                        onError={(e) => handleFoodPhotoError(e, food.name, food.category)}
                        style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '8px' }}
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)' }}>
                          {food.name}
                        </div>
                        <div className="tabular-nums" style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                          {food.calories} kcal · {food.protein}g protein
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <button
                type="button"
                className="btn-primary"
                onClick={() => handleOpenAuth('/diet-planner')}
                style={{ width: '100%', marginTop: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px' }}
              >
                Open Diet Planner <ArrowRight size={14} />
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Center Editorial Hero */}
      <section className="nutri-hero-center" dir="ltr" aria-label="NUTRI-MIND AI Hero">
        <div className="nutri-eyebrow" dir={dir} style={{ unicodeBidi: 'plaintext' }}>
          <Sparkles size={13} /> {t('heroEyebrow')}
        </div>

        <AnimatedText
          text="NUTRI-MIND AI"
          as="h1"
          fontSize="clamp(2.4rem, 5.8vw, 5.4rem)"
          className="mb-3"
        />

        <p className="nutri-subline" dir={dir} style={{ unicodeBidi: 'plaintext' }}>
          {t('heroSubline')}
        </p>

        <div className="nutri-hero-actions">
          <button
            type="button"
            className="nutri-cta-primary"
            onClick={() => handleOpenAuth('/dashboard')}
          >
            {user ? t('navOpenDashboard') : t('heroSignInCta')} <ArrowRight size={16} />
          </button>
        </div>

        <div className="nutri-filter-pills" role="group" aria-label="Filter food orbit">
          {LANDING_CATEGORIES.map((cat) => {
            const label =
              cat === 'All'
                ? t('filterAll')
                : cat === 'High Protein'
                ? t('filterHighProtein')
                : cat === 'Muscle Gain'
                ? t('filterMuscleGain')
                : cat === 'Fat Loss'
                ? t('filterFatLoss')
                : cat === 'Senior Care'
                ? t('filterSeniorCare')
                : t('filterRiskInsights');
            return (
              <button
                key={cat}
                type="button"
                className={`nutri-pill${activeCategory === cat ? ' is-active' : ''}`}
                onClick={() => setActiveCategory(cat)}
              >
                {label}
              </button>
            );
          })}
        </div>
      </section>

      {/* 15-Item Orbit / Grid Stage */}
      <div className="nutri-stage">
        {Array.from({ length: ORBIT_SLOT_COUNT }, (_, slotIdx) => {
          const food = visibleFoods[slotIdx];
          const accent = food ? CATEGORY_ACCENTS[food.category] || '#1F6F54' : '#1F6F54';

          return (
            <React.Fragment key={slotIdx}>
              <div
                ref={(el) => {
                  shadowRefs.current[slotIdx] = el;
                }}
                className="nutri-card-shadow"
                aria-hidden="true"
              />
              <div
                ref={(el) => {
                  cardRefs.current[slotIdx] = el;
                }}
                className={`nutri-orbit-card${focusedSlot === slotIdx ? ' is-focused' : ''}${
                  draggingSlot === slotIdx ? ' is-dragging' : ''
                }`}
                onPointerDown={(e) => handleCardPointerDown(slotIdx, e)}
                onPointerEnter={() => handleCardPointerEnter(slotIdx)}
                onPointerLeave={handleCardPointerLeave}
                role="button"
                tabIndex={food ? 0 : -1}
                aria-label={food ? `${food.name} — ${food.calories} kcal, ${food.protein}g protein` : undefined}
                onKeyDown={(e) => {
                  if (food && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    openFocus(slotIdx);
                  }
                }}
              >
                {food && (
                  <>
                    <div
                      className="nutri-orbit-thumb"
                      style={{ background: 'var(--bg-surface-elevated)' }}
                    >
                      <img
                        src={food.imageUrl}
                        alt={food.name}
                        loading="eager"
                        draggable={false}
                        onError={(e) => handleFoodPhotoError(e, food.name, food.category)}
                      />
                    </div>

                    <div className="nutri-orbit-body">
                      <div>
                        <div className="nutri-orbit-eyebrow" style={{ color: accent }}>
                          {food.category}
                        </div>
                        <div className="nutri-orbit-title">{food.name}</div>
                        <div className="nutri-orbit-serving">{food.servingSize}</div>
                      </div>

                      <div className="nutri-orbit-macros">
                        <span style={{ color: 'var(--text-main)' }}>{food.calories} kcal</span>
                        <span style={{ color: accent }}>{food.protein}g pro</span>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </React.Fragment>
          );
        })}
      </div>

      {/* Focus Inspector */}
      {focusedFood && (
        <>
          <button
            type="button"
            className="nutri-focus-close"
            aria-label="Close card inspector"
            onClick={closeFocus}
          >
            <X size={18} />
          </button>

          <aside className="nutri-focus-panel">
            <div
              style={{
                fontSize: '0.72rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: CATEGORY_ACCENTS[focusedFood.category] || 'var(--accent-primary)',
                marginBottom: '6px',
              }}
            >
              {focusedFood.category} · {getGoalFitLabel(focusedFood)}
            </div>

            <h2
              style={{
                fontSize: 'clamp(1.6rem, 2.4vw, 2.2rem)',
                fontWeight: 700,
                lineHeight: 1.1,
                marginBottom: '6px',
              }}
            >
              {focusedFood.name}
            </h2>

            <p className="tabular-nums" style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
              {focusedFood.servingSize} · Est. {formatInrPer100(focusedFood.priceInrPer100g, 1, focusedFood.isLiquid)}
            </p>

            <div
              className="tabular-nums"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: '8px',
                padding: '12px 0',
                borderTop: '1px solid var(--border-subtle)',
                borderBottom: '1px solid var(--border-subtle)',
                marginBottom: '16px',
              }}
            >
              <div>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 700 }}>Calories</div>
                <div style={{ fontSize: '1.05rem', fontWeight: 700 }}>{focusedFood.calories}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 700 }}>Protein</div>
                <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--accent-primary)' }}>{focusedFood.protein}g</div>
              </div>
              <div>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 700 }}>Carbs</div>
                <div style={{ fontSize: '1.05rem', fontWeight: 700 }}>{focusedFood.carbs}g</div>
              </div>
              <div>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 700 }}>Fats</div>
                <div style={{ fontSize: '1.05rem', fontWeight: 700 }}>{focusedFood.fats}g</div>
              </div>
            </div>

            <p className="tabular-nums" style={{ fontSize: '0.9rem', lineHeight: 1.55, color: 'var(--text-muted)', marginBottom: '20px' }}>
              Fiber: <strong>{focusedFood.fiber}g</strong> · Calcium: <strong>{focusedFood.calcium}mg</strong> · Iron: <strong>{focusedFood.iron}mg</strong> · Sodium: <strong>{focusedFood.sodium}mg</strong>
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              <button
                type="button"
                className="btn-primary"
                onClick={() => handleAddFoodToPlan(focusedFood)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: addedToPlanIds.includes(focusedFood.id)
                    ? 'var(--accent-primary)'
                    : 'var(--cta-bg)',
                  color: addedToPlanIds.includes(focusedFood.id)
                    ? '#ffffff'
                    : 'var(--cta-text)',
                }}
              >
                {addedToPlanIds.includes(focusedFood.id) ? (
                  <>
                    <Check size={15} /> {t('addedToPlan')}
                  </>
                ) : (
                  <>
                    <Plus size={15} /> {t('addToPlan')}
                  </>
                )}
              </button>

              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  const saved = toggleSavedCard(focusedFood.id);
                  showToast(saved ? 'Saved to Daily Shelf' : 'Removed from Daily Shelf');
                }}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <Bookmark size={14} />
                {savedCardIds.includes(focusedFood.id) ? t('savedCard') : t('saveCard')}
              </button>
            </div>
          </aside>

          <div className="nutri-focus-nav">
            <button type="button" aria-label="Previous card" onClick={() => stepFocus(-1)}>
              <ArrowLeft size={17} />
            </button>
            <button type="button" aria-label="Next card" onClick={() => stepFocus(1)}>
              <ArrowRight size={17} />
            </button>
          </div>
        </>
      )}

      {/* Footer Hints & Layout Toggle */}
      <div className="nutri-hints">
        {t('heroHints')}
      </div>

      <div className="nutri-layout-switch" role="group" aria-label="Layout switch">
        <button
          type="button"
          className={layout === 'orbit' ? 'is-active' : ''}
          onClick={() => setLayout('orbit')}
        >
          {t('layoutOrbit')}
        </button>
        <button
          type="button"
          className={layout === 'grid' ? 'is-active' : ''}
          onClick={() => setLayout('grid')}
        >
          {t('layoutGrid')}
        </button>
      </div>

      <div ref={tooltipRef} className="nutri-tooltip" style={{ opacity: 0 }} aria-hidden="true" />
      <div className={`nutri-toast${toastVisible ? ' is-visible' : ''}`} role="status">
        {toastMsg}
      </div>

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={() => navigate(authRedirectTarget)}
      />
    </div>
  );
};
