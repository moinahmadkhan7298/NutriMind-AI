import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeftRight,
  Camera,
  Check,
  Loader2,
  MessageSquare,
  Plus,
  Sparkles,
  Utensils,
  WifiOff,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import ImageUpload from './ImageUpload';
import { PromptInputBox, PromptSubmitPayload } from '@/components/ui/ai-prompt-box';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/hooks/useLanguage';
import { calculateTargets } from '@/utils/calculations';
import { foodDatabase } from '@/data/food-database';

interface GuideActionStep {
  label: string;
  actionType: 'log_food' | 'swap_slot' | 'open_planner' | 'open_library' | 'info';
  food?: {
    name: string;
    calories: number;
    protein: number;
    carbs: number;
    fats: number;
    portionLabel: string;
    slot?: 'breakfast' | 'snack' | 'lunch' | 'dinner';
  };
  slotToSwap?: 'breakfast' | 'snack' | 'lunch' | 'dinner';
}

interface StructuredAgentReply {
  directAnswer: string;
  macroImpact: string;
  nextSteps: GuideActionStep[];
  source: 'server' | 'offline-fallback';
  languageCode: string;
}

interface AgentMessage {
  id: string;
  role: 'user' | 'assistant';
  text?: string;
  structured?: StructuredAgentReply;
}

const OFFLINE_COPY: Record<
  string,
  {
    curdLabel: string;
    eggsLabel: string;
    paneerLabel: string;
    swapLabel: string;
    directPro: (goal: string, remPro: number, foodName: string) => string;
    directDone: (goal: string) => string;
    impact: (remCal: number, remPro: number, fCal: number, fPro: number) => string;
  }
> = {
  ur: {
    curdLabel: '1 کٹوری دہی لاگ کریں',
    eggsLabel: '2 ابلے انڈے لاگ کریں',
    paneerLabel: '100 گرام پنیر لاگ کریں',
    swapLabel: 'اسنیک تبدیل کریں',
    directPro: (goal, remPro, foodName) =>
      `آپ کے ${goal} ہدف کے لیے آج تقریباً ${remPro}g پروٹین باقی ہے۔ ${foodName} شامل کرنا سب سے آسان اور متوازن قدم ہے۔`,
    directDone: (goal) => `آپ کا آج کا پروٹین ہدف (${goal}) مکمل ہو چکا ہے۔ اب ہلکا اور فائبر سے بھرپور انتخاب رکھیں۔`,
    impact: (remCal, remPro, fCal, fPro) =>
      `باقی ہدف: ${remCal} kcal اور ${remPro}g پروٹین۔ تجویز کردہ حصہ +${fCal} kcal اور +${fPro}g پروٹین شامل کرے گا۔`,
  },
  ks: {
    curdLabel: '1 کٹوری دَہؠ لاگ کٔرِو',
    eggsLabel: '2 ٹھوٗل لاگ کٔرِو',
    paneerLabel: '100 گرام پَنیر لاگ کٔرِو',
    swapLabel: 'اسنیک تبدیل کٔرِو',
    directPro: (goal, remPro, foodName) =>
      `تُہندِ ${goal} ہدفَس خٲطرٕ چُھ از تَقریباً ${remPro}g پروٹین بٲقی۔ ${foodName} شٲمل کرُن چُھ سہل تہٕ مُتوازن۔`,
    directDone: (goal) => `ازکُ پروٹین ہدف (${goal}) گوٚو پٔورٕ۔ ہلکہٕ تہٕ فائبر دار کھٮ۪ن تھٲوِو۔`,
    impact: (remCal, remPro, fCal, fPro) =>
      `بٲقی: ${remCal} kcal تہٕ ${remPro}g پروٹین۔ تجویز کوٚرمُت حصہٕ دِیِہ +${fCal} kcal تہٕ +${fPro}g پروٹین۔`,
  },
  kn: {
    curdLabel: '1 ಬಟ್ಟಲು ಮೊಸರು ದಾಖಲಿಸಿ',
    eggsLabel: '2 ಬೇಯಿಸಿದ ಮೊಟ್ಟೆ ದಾಖಲಿಸಿ',
    paneerLabel: '100g ಪನ್ನೀರ್ ದಾಖಲಿಸಿ',
    swapLabel: 'ಸ್ನ್ಯಾಕ್ ಬದಲಿಸಿ',
    directPro: (goal, remPro, foodName) =>
      `ನಿಮ್ಮ ${goal} ಗುರಿಗೆ ಇಂದು ಇನ್ನೂ ${remPro}g ಪ್ರೋಟೀನ್ ಬಾಕಿ ಇದೆ. ${foodName} ಸೇರಿಸುವುದು ಉತ್ತಮ ಆಯ್ಕೆ.`,
    directDone: (goal) => `ನಿಮ್ಮ ಇಂದಿನ ಪ್ರೋಟೀನ್ ಗುರಿ (${goal}) ಪೂರ್ಣಗೊಂಡಿದೆ. ಹಗುರವಾದ ಫೈಬರ್ ಆಹಾರವನ್ನು ಆಯ್ಕೆಮಾಡಿ.`,
    impact: (remCal, remPro, fCal, fPro) =>
      `ಬಾಕಿ: ${remCal} kcal ಮತ್ತು ${remPro}g ಪ್ರೋಟೀನ್. ಈ ಆಯ್ಕೆ +${fCal} kcal ಹಾಗೂ +${fPro}g ಪ್ರೋಟೀನ್ ನೀಡುತ್ತದೆ.`,
  },
  hi: {
    curdLabel: '1 कटोरी दही लॉग करें',
    eggsLabel: '2 उबले अंडे लॉग करें',
    paneerLabel: '100g पनीर लॉग करें',
    swapLabel: 'स्नैक बदलें',
    directPro: (goal, remPro, foodName) =>
      `आपके ${goal} लक्ष्य के लिए आज ${remPro}g प्रोटीन बाकी है। ${foodName} जोड़ना सबसे सरल और संतुलित विकल्प है।`,
    directDone: (goal) => `आपका आज का प्रोटीन लक्ष्य (${goal}) पूरा हो चुका है। हल्का और फाइबर युक्त भोजन चुनें।`,
    impact: (remCal, remPro, fCal, fPro) =>
      `शेष लक्ष्य: ${remCal} kcal और ${remPro}g प्रोटीन। सुझाया गया विकल्प +${fCal} kcal और +${fPro}g प्रोटीन देगा।`,
  },
  en: {
    curdLabel: 'Log 1 katori curd',
    eggsLabel: 'Log 2 boiled eggs',
    paneerLabel: 'Log 100g paneer',
    swapLabel: 'Swap snack',
    directPro: (goal, remPro, foodName) =>
      `For your ${goal} target, you still have ${remPro}g protein remaining today. Adding ${foodName} closes the gap cleanly.`,
    directDone: (goal) =>
      `Your ${goal} protein target is already met for today—keep remaining intake light and fiber-rich.`,
    impact: (remCal, remPro, fCal, fPro) =>
      `Remaining today: ${remCal} kcal and ${remPro}g protein. Suggested addition contributes +${fCal} kcal and +${fPro}g protein.`,
  },
};

function buildOfflineGroundedReply(params: {
  question: string;
  goal: string;
  dietType: string;
  allergies: string;
  caloriesRemaining: number;
  proteinRemaining: number;
  languageCode: string;
}): StructuredAgentReply {
  const { question, goal, dietType, allergies, caloriesRemaining, proteinRemaining, languageCode } = params;
  const copy = OFFLINE_COPY[languageCode] || OFFLINE_COPY.en;
  const allergyWords = allergies
    .toLowerCase()
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const isDietCompatible = (diet: string | undefined): boolean => {
    const d = (diet || '').toLowerCase();
    if (dietType === 'Vegan') return d === 'vegan';
    if (dietType === 'Vegetarian') return d === 'vegetarian' || d === 'vegan';
    if (dietType === 'Eggetarian') return d === 'eggetarian' || d === 'vegetarian' || d === 'vegan';
    return true;
  };

  const candidates = foodDatabase.filter((item) => {
    if (!isDietCompatible(item.dietType)) return false;
    const lowerName = item.name.toLowerCase();
    if (allergyWords.some((a) => lowerName.includes(a))) return false;
    return item.protein >= 8;
  });

  const asksCurdOrYogurt = /curd|dahi|yogurt|دہی|موٚسُر|ಮೊಸರು|दही/i.test(question);
  const picks = candidates.sort((a, b) => b.protein - a.protein);
  const primary =
    (asksCurdOrYogurt && picks.find((p) => /yogurt|curd/i.test(p.name))) ||
    picks[0] || {
      id: 'curd-fallback',
      name: dietType === 'Vegan' ? 'Roasted Chickpeas' : 'Greek Yogurt',
      calories: 130,
      protein: 11,
      carbs: 9,
      fats: 4,
    };

  const suggestedFood = asksCurdOrYogurt
    ? {
        name: 'Fresh Curd (Dahi)',
        calories: 98,
        protein: 5.5,
        carbs: 6.5,
        fats: 5.2,
        portionLabel: '1 katori (150g)',
        slot: 'snack' as const,
      }
    : dietType === 'Non-Vegetarian' || dietType === 'Eggetarian'
      ? {
          name: 'Boiled Eggs',
          calories: 155,
          protein: 13,
          carbs: 1,
          fats: 11,
          portionLabel: '2 eggs',
          slot: 'snack' as const,
        }
      : {
          name: primary.name.includes('Yogurt') || primary.name.includes('Curd') ? 'Curd (Dahi)' : primary.name,
          calories: Math.round(primary.calories),
          protein: Math.round(primary.protein),
          carbs: Math.round(primary.carbs),
          fats: Math.round(primary.fats),
          portionLabel: '100g / 1 katori',
          slot: 'snack' as const,
        };

  const logBtnLabel = asksCurdOrYogurt
    ? copy.curdLabel
    : suggestedFood.name === 'Boiled Eggs'
      ? copy.eggsLabel
      : dietType === 'Vegetarian' && /paneer/i.test(suggestedFood.name)
        ? copy.paneerLabel
        : `${suggestedFood.name} (+${suggestedFood.protein}g P)`;

  return {
    directAnswer:
      proteinRemaining > 5
        ? copy.directPro(goal, proteinRemaining, suggestedFood.name)
        : copy.directDone(goal),
    macroImpact: copy.impact(
      caloriesRemaining,
      proteinRemaining,
      suggestedFood.calories,
      suggestedFood.protein
    ),
    nextSteps: [
      {
        label: logBtnLabel,
        actionType: 'log_food',
        food: suggestedFood,
      },
      {
        label: copy.swapLabel,
        actionType: 'swap_slot',
        slotToSwap: 'snack',
      },
    ],
    source: 'offline-fallback',
    languageCode,
  };
}

export const AIAssistant: React.FC = () => {
  const navigate = useNavigate();
  const { user, dailyLog, currentPlan, logMealEntry, swapPlanMeal } = useAuth();
  const { language, currentMeta, dir, region, t } = useLanguage();

  const [isOpen, setIsOpen] = useState(false);
  const [tab, setTab] = useState<'chat' | 'scan'>('chat');
  const [loading, setLoading] = useState(false);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [externalScanFile, setExternalScanFile] = useState<{ file: File; nonce: number } | null>(null);

  const liveSnapshot = useMemo(() => {
    const targets = user
      ? calculateTargets(user)
      : { calories: 2000, protein: 120, carbs: 220, fats: 60, water: 2.5 };

    const caloriesTarget = Math.max(1000, Math.round(targets.calories || 2000));
    const proteinTarget = Math.max(40, Math.round(targets.protein || 120));
    const caloriesConsumed = Math.round(dailyLog.calories || 0);
    const proteinConsumed = Math.round(dailyLog.protein || 0);
    const caloriesRemaining = Math.max(0, caloriesTarget - caloriesConsumed);
    const proteinRemaining = Math.max(0, proteinTarget - proteinConsumed);

    const activeSlotsSummary: string[] = [];
    if (currentPlan) {
      const slotEntries: Array<['breakfast' | 'snack' | 'lunch' | 'dinner', string]> = [
        ['breakfast', 'Breakfast'],
        ['lunch', 'Lunch'],
        ['snack', 'Snack'],
        ['dinner', 'Dinner'],
      ];
      for (const [k, title] of slotEntries) {
        const items = currentPlan[k] || [];
        if (items.length > 0) {
          activeSlotsSummary.push(`${title}: ${items.map((m) => m.name).slice(0, 2).join(', ')}`);
        }
      }
    }

    return {
      goal: user?.goal || 'Maintenance',
      dietType: user?.dietPreference || 'Vegetarian',
      allergies: user?.allergies || '',
      caloriesTarget,
      caloriesConsumed,
      caloriesRemaining,
      proteinTarget,
      proteinConsumed,
      proteinRemaining,
      mealsLoggedCount: dailyLog.entries.filter((e) => Number(e.calories) > 0).length,
      activeSlotsSummary,
    };
  }, [user, dailyLog, currentPlan]);

  const initialGreeting = useMemo<AgentMessage>(() => {
    return {
      id: 'sayaar-init',
      role: 'assistant',
      structured: buildOfflineGroundedReply({
        question: 'daily status',
        goal: liveSnapshot.goal,
        dietType: liveSnapshot.dietType,
        allergies: liveSnapshot.allergies,
        caloriesRemaining: liveSnapshot.caloriesRemaining,
        proteinRemaining: liveSnapshot.proteinRemaining,
        languageCode: language,
      }),
    };
  }, [
    liveSnapshot.goal,
    liveSnapshot.dietType,
    liveSnapshot.allergies,
    liveSnapshot.caloriesRemaining,
    liveSnapshot.proteinRemaining,
    language,
  ]);

  const [historyMessages, setHistoryMessages] = useState<AgentMessage[]>([]);
  const renderedMessages = historyMessages.length > 0 ? historyMessages : [initialGreeting];

  const handleActionStep = (stepKey: string, step: GuideActionStep) => {
    if (step.actionType === 'log_food' && step.food) {
      logMealEntry({
        label: `${step.food.name} (${step.food.portionLabel})`,
        calories: step.food.calories,
        protein: step.food.protein,
        carbs: step.food.carbs,
        fats: step.food.fats,
        slot: step.food.slot || 'snack',
        portionLabel: step.food.portionLabel,
      });
      setCompletedSteps((prev) => ({ ...prev, [stepKey]: true }));
      return;
    }

    if (step.actionType === 'swap_slot') {
      const slot = step.slotToSwap || 'snack';
      const existing = currentPlan?.[slot]?.[0];
      if (existing && swapPlanMeal(slot, existing.id, user?.goal || undefined)) {
        setCompletedSteps((prev) => ({ ...prev, [stepKey]: true }));
      } else {
        navigate('/diet-planner');
      }
      return;
    }

    if (step.actionType === 'open_planner') {
      navigate('/diet-planner');
      return;
    }

    if (step.actionType === 'open_library') {
      navigate('/food-library');
    }
  };

  const handleComposerSend = async (rawMessage: string, submitPayload: PromptSubmitPayload) => {
    const attachedImage = submitPayload.files?.[0];
    if (attachedImage) {
      setExternalScanFile({ file: attachedImage, nonce: Date.now() });
      setTab('scan');
      if (!rawMessage.trim()) return;
    }

    const question = rawMessage.trim();
    if (!question || loading) return;

    if (tab === 'scan' && !attachedImage) {
      setTab('chat');
    }

    const userMsg: AgentMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: question,
    };

    const seed = historyMessages.length === 0 ? [initialGreeting, userMsg] : [...historyMessages, userMsg];
    setHistoryMessages(seed);
    setLoading(true);

    try {
      const response = await fetch('/api/sayaar-guide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          modes: submitPayload.modes,
          context: {
            goal: liveSnapshot.goal,
            dietType: liveSnapshot.dietType,
            caloriesTarget: liveSnapshot.caloriesTarget,
            caloriesConsumed: liveSnapshot.caloriesConsumed,
            caloriesRemaining: liveSnapshot.caloriesRemaining,
            proteinTarget: liveSnapshot.proteinTarget,
            proteinConsumed: liveSnapshot.proteinConsumed,
            proteinRemaining: liveSnapshot.proteinRemaining,
            mealsLoggedCount: liveSnapshot.mealsLoggedCount,
            activeSlotsSummary: liveSnapshot.activeSlotsSummary,
            languageCode: language,
            languageName: currentMeta.englishName,
            dir,
            region,
          },
        }),
      });

      const payload = await response.json().catch(() => null);
      if (response.ok && payload && payload.directAnswer) {
        const reply: StructuredAgentReply = {
          directAnswer: String(payload.directAnswer),
          macroImpact: String(payload.macroImpact || ''),
          nextSteps: Array.isArray(payload.nextSteps) ? payload.nextSteps : [],
          source: 'server',
          languageCode: String(payload.languageCode || language),
        };
        setHistoryMessages((prev) => [
          ...prev,
          { id: `sayaar-${Date.now()}`, role: 'assistant', structured: reply },
        ]);
      } else {
        const offline = buildOfflineGroundedReply({
          question,
          goal: liveSnapshot.goal,
          dietType: liveSnapshot.dietType,
          allergies: liveSnapshot.allergies,
          caloriesRemaining: liveSnapshot.caloriesRemaining,
          proteinRemaining: liveSnapshot.proteinRemaining,
          languageCode: language,
        });
        setHistoryMessages((prev) => [
          ...prev,
          { id: `sayaar-off-${Date.now()}`, role: 'assistant', structured: offline },
        ]);
      }
    } catch {
      const offline = buildOfflineGroundedReply({
        question,
        goal: liveSnapshot.goal,
        dietType: liveSnapshot.dietType,
        allergies: liveSnapshot.allergies,
        caloriesRemaining: liveSnapshot.caloriesRemaining,
        proteinRemaining: liveSnapshot.proteinRemaining,
        languageCode: language,
      });
      setHistoryMessages((prev) => [
        ...prev,
        { id: `sayaar-off-${Date.now()}`, role: 'assistant', structured: offline },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      dir="ltr"
      style={{
        position: 'fixed',
        bottom: '1.5rem',
        right: '1.5rem',
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
      }}
    >
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            dir="ltr"
            data-lang={language}
            className="card"
            style={{
              width: 'min(395px, calc(100vw - 24px))',
              maxHeight: '560px',
              padding: 0,
              marginBottom: '0.85rem',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: 'var(--shadow-lg)',
              overflow: 'hidden',
              background: 'var(--bg-card-solid)',
            }}
          >
            {/* Editorial SAYAAR Header + Mode Tabs */}
            <div
              style={{
                padding: '0.9rem 1.05rem',
                background: 'var(--bg-surface)',
                borderBottom: '1px solid var(--border-subtle)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.6rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                  <div
                    style={{
                      padding: '0.44rem',
                      background: 'var(--bg-tint)',
                      borderRadius: '50%',
                      color: 'var(--accent-primary)',
                      display: 'inline-flex',
                    }}
                  >
                    <Sparkles size={15} />
                  </div>
                  <div>
                    <h4
                      dir="ltr"
                      style={{
                        fontSize: '0.94rem',
                        fontWeight: 700,
                        direction: 'ltr',
                        unicodeBidi: 'isolate',
                      }}
                    >
                      SAYAAR
                    </h4>
                    <p
                      dir={dir}
                      style={{
                        fontSize: '0.7rem',
                        color: 'var(--accent-primary)',
                        fontWeight: 600,
                        unicodeBidi: 'plaintext',
                      }}
                    >
                      {t('scannerConfirmBadge')}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close SAYAAR"
                  style={{ color: 'var(--text-dim)', padding: '0.25rem' }}
                >
                  <X size={17} />
                </button>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '0.28rem',
                  padding: '0.2rem',
                  borderRadius: '999px',
                  background: 'var(--bg-tint)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <button
                  type="button"
                  onClick={() => setTab('chat')}
                  style={{
                    padding: '0.35rem 0.6rem',
                    borderRadius: '999px',
                    fontSize: '0.76rem',
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.35rem',
                    background: tab === 'chat' ? 'var(--cta-bg)' : 'transparent',
                    color: tab === 'chat' ? 'var(--cta-text)' : 'var(--text-muted)',
                  }}
                >
                  <MessageSquare size={13} /> {t('scannerTabChat')}
                </button>
                <button
                  type="button"
                  onClick={() => setTab('scan')}
                  style={{
                    padding: '0.35rem 0.6rem',
                    borderRadius: '999px',
                    fontSize: '0.76rem',
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.35rem',
                    background: tab === 'scan' ? 'var(--cta-bg)' : 'transparent',
                    color: tab === 'scan' ? 'var(--cta-text)' : 'var(--text-muted)',
                  }}
                >
                  <Camera size={13} /> {t('scannerTabScan')}
                </button>
              </div>
            </div>

            {tab === 'scan' ? (
              <div style={{ padding: '0.95rem 1.05rem', overflowY: 'auto', flex: 1, minHeight: '220px' }}>
                <ImageUpload
                  mode="scanner"
                  externalFile={externalScanFile}
                  onLogged={(count) => {
                    setTab('chat');
                    setHistoryMessages((prev) => [
                      ...(prev.length > 0 ? prev : [initialGreeting]),
                      {
                        id: `scan-log-${Date.now()}`,
                        role: 'assistant',
                        structured: {
                          directAnswer: `Logged ${count} confirmed scanned item${count === 1 ? '' : 's'} into today's nutrition snapshot.`,
                          macroImpact: `Remaining today: ${liveSnapshot.caloriesRemaining} kcal · ${liveSnapshot.proteinRemaining}g protein.`,
                          nextSteps: [
                            { label: t('navDietPlanner'), actionType: 'open_planner' },
                          ],
                          source: 'offline-fallback',
                          languageCode: language,
                        },
                      },
                    ]);
                  }}
                />
              </div>
            ) : (
              <>
                {/* Compact Privacy-Safe Live Snapshot Strip */}
                <div
                  className="tabular-nums"
                  style={{
                    padding: '0.52rem 1rem',
                    background: 'var(--bg-main)',
                    borderBottom: '1px solid var(--border-subtle)',
                    fontSize: '0.72rem',
                    color: 'var(--text-muted)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '0.35rem',
                  }}
                >
                  <span>
                    <strong style={{ color: 'var(--text-main)' }}>{liveSnapshot.goal}</strong> ·{' '}
                    {liveSnapshot.dietType}
                  </span>
                  <span style={{ color: 'var(--accent-primary)', fontWeight: 700 }}>
                    {liveSnapshot.caloriesRemaining} kcal · {liveSnapshot.proteinRemaining}g P left
                  </span>
                </div>

                {/* Structured Conversation Thread */}
                <div
                  style={{
                    flex: 1,
                    minHeight: '235px',
                    maxHeight: '320px',
                    padding: '0.95rem 1rem',
                    overflowY: 'auto',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.75rem',
                  }}
                >
                  {renderedMessages.map((msg) =>
                    msg.role === 'user' ? (
                      <div
                        key={msg.id}
                        dir={dir}
                        style={{
                          alignSelf: dir === 'rtl' ? 'flex-start' : 'flex-end',
                          maxWidth: '85%',
                          padding: '0.6rem 0.88rem',
                          borderRadius: 'var(--radius-md)',
                          background: 'var(--cta-bg)',
                          color: 'var(--cta-text)',
                          fontSize: '0.82rem',
                          unicodeBidi: 'plaintext',
                        }}
                      >
                        {msg.text}
                      </div>
                    ) : (
                      <div
                        key={msg.id}
                        dir={dir}
                        style={{
                          alignSelf: dir === 'rtl' ? 'flex-end' : 'flex-start',
                          width: '100%',
                          padding: '0.78rem 0.9rem',
                          borderRadius: 'var(--radius-md)',
                          background: 'var(--bg-main)',
                          border: '1px solid var(--border-subtle)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '0.52rem',
                          fontSize: '0.8rem',
                          textAlign: dir === 'rtl' ? 'right' : 'left',
                        }}
                      >
                        {msg.structured?.source === 'offline-fallback' && (
                          <div
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.32rem',
                              fontSize: '0.68rem',
                              fontWeight: 600,
                              color: 'var(--text-dim)',
                            }}
                          >
                            <WifiOff size={11} />
                            <span>{t('sayaarOfflineBadge')}</span>
                          </div>
                        )}

                        {msg.structured ? (
                          <>
                            <div>
                              <div
                                style={{
                                  fontSize: '0.67rem',
                                  fontWeight: 700,
                                  textTransform: 'uppercase',
                                  color: 'var(--accent-primary)',
                                  marginBottom: '0.16rem',
                                }}
                              >
                                {t('sayaarDirectAnswer')}
                              </div>
                              <p style={{ color: 'var(--text-main)', lineHeight: 1.5 }}>
                                {msg.structured.directAnswer}
                              </p>
                            </div>

                            {msg.structured.macroImpact && (
                              <div
                                className="tabular-nums"
                                style={{
                                  paddingTop: '0.38rem',
                                  borderTop: '1px solid var(--border-subtle)',
                                }}
                              >
                                <div
                                  style={{
                                    fontSize: '0.67rem',
                                    fontWeight: 700,
                                    textTransform: 'uppercase',
                                    color: 'var(--text-dim)',
                                    marginBottom: '0.15rem',
                                  }}
                                >
                                  {t('sayaarMacroImpact')}
                                </div>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.76rem', lineHeight: 1.45 }}>
                                  {msg.structured.macroImpact}
                                </p>
                              </div>
                            )}

                            {msg.structured.nextSteps.length > 0 && (
                              <div
                                style={{
                                  paddingTop: '0.38rem',
                                  borderTop: '1px solid var(--border-subtle)',
                                }}
                              >
                                <div
                                  style={{
                                    fontSize: '0.67rem',
                                    fontWeight: 700,
                                    textTransform: 'uppercase',
                                    color: 'var(--text-dim)',
                                    marginBottom: '0.32rem',
                                  }}
                                >
                                  {t('sayaarNextSteps')}
                                </div>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                                  {msg.structured.nextSteps.map((step, idx) => {
                                    const stepKey = `${msg.id}-${idx}`;
                                    const done = Boolean(completedSteps[stepKey]);
                                    return (
                                      <button
                                        key={stepKey}
                                        type="button"
                                        disabled={done || step.actionType === 'info'}
                                        onClick={() => handleActionStep(stepKey, step)}
                                        style={{
                                          display: 'inline-flex',
                                          alignItems: 'center',
                                          gap: '0.3rem',
                                          padding: '0.3rem 0.65rem',
                                          borderRadius: '999px',
                                          fontSize: '0.72rem',
                                          fontWeight: 600,
                                          background: done
                                            ? 'var(--accent-primary)'
                                            : 'var(--bg-card-solid)',
                                          color: done ? '#ffffff' : 'var(--text-main)',
                                          border: `1px solid ${done ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                                        }}
                                      >
                                        {done ? (
                                          <Check size={11} />
                                        ) : step.actionType === 'swap_slot' ? (
                                          <ArrowLeftRight size={11} />
                                        ) : step.actionType === 'open_planner' ? (
                                          <Utensils size={11} />
                                        ) : (
                                          <Plus size={11} />
                                        )}
                                        <span>{done ? 'Done ✓' : step.label}</span>
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            )}
                          </>
                        ) : (
                          <p>{msg.text}</p>
                        )}
                      </div>
                    )
                  )}

                  {loading && (
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.45rem',
                        fontSize: '0.75rem',
                        color: 'var(--text-muted)',
                      }}
                    >
                      <Loader2 size={13} className="animate-spin" color="var(--accent-primary)" />
                      <span>{t('sayaarThinking')}</span>
                    </div>
                  )}
                </div>
              </>
            )}

            <div
              style={{
                padding: '0.7rem 0.85rem',
                borderTop: '1px solid var(--border-subtle)',
                background: 'var(--bg-surface)',
              }}
            >
              <PromptInputBox
                dir={dir}
                isLoading={loading}
                placeholder={
                  tab === 'scan' ? t('scannerUploadPrompt') : t('sayaarAskPlaceholder')
                }
                onImageAttach={(file) => {
                  setExternalScanFile({ file, nonce: Date.now() });
                  setTab('scan');
                }}
                onSend={handleComposerSend}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Open SAYAAR Nutrition Agent"
        style={{
          height: '46px',
          padding: isOpen ? '0 0.9rem' : '0 1.05rem',
          borderRadius: '999px',
          background: 'var(--cta-bg)',
          color: 'var(--cta-text)',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.45rem',
          fontSize: '0.8rem',
          fontWeight: 700,
          letterSpacing: '0.02em',
          boxShadow: 'var(--shadow-lg)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        {isOpen ? (
          <X size={18} />
        ) : (
          <>
            <Sparkles size={15} />
            <span dir="ltr" style={{ direction: 'ltr', unicodeBidi: 'isolate' }}>
              SAYAAR
            </span>
          </>
        )}
      </button>
    </div>
  );
};

export { AIAssistant as SayaarAgent };
export default AIAssistant;
