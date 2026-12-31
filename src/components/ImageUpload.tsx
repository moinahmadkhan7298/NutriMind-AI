import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  Check,
  Image as ImageIcon,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/hooks/useLanguage';

export type ScanPortionUnit = 'katori' | 'roti' | 'glass' | 'plate' | 'g';

export interface EditableScannedItem {
  localId: string;
  name: string;
  estimatedGrams: number;
  portionUnit: ScanPortionUnit;
  portionQuantity: number;
  confidence: number;
  ambiguous: boolean;
  ambiguityReason: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  grounded: boolean;
  matchedFoodName?: string;
}

interface ImageUploadProps {
  mode?: 'avatar' | 'scanner';
  currentImage?: string | null;
  onImageChange?: (base64: string) => void;
  slot?: 'breakfast' | 'snack' | 'lunch' | 'dinner';
  onLogged?: (count: number) => void;
  externalFile?: { file: File; nonce: number } | null;
}

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);

const ImageUpload: React.FC<ImageUploadProps> = ({
  mode = 'avatar',
  currentImage = null,
  onImageChange,
  slot = 'lunch',
  onLogged,
  externalFile = null,
}) => {
  const { t } = useLanguage();
  const { logMealEntry } = useAuth();
  const [preview, setPreview] = useState<string | null>(currentImage);
  const [mimeType, setMimeType] = useState<string>('image/jpeg');
  const [isHovering, setIsHovering] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Scanner state
  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [scannedItems, setScannedItems] = useState<EditableScannedItem[]>([]);
  const [overallConfidence, setOverallConfidence] = useState<number>(1);
  const [needsConfirmation, setNeedsConfirmation] = useState<boolean>(false);
  const [scanNotes, setScanNotes] = useState<string>('');
  const [loggedDone, setLoggedDone] = useState(false);

  const runFoodScan = async (dataUrl: string, mime: string) => {
    setScanning(true);
    setScanError(null);
    setLoggedDone(false);

    try {
      const response = await fetch('/api/scan-food', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: dataUrl,
          mimeType: mime,
        }),
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        setScannedItems([]);
        setScanError(
          typeof payload?.error === 'string'
            ? payload.error
            : `Meal scan failed (HTTP ${response.status}). Please retry.`
        );
        return;
      }

      const items: EditableScannedItem[] = Array.isArray(payload?.items)
        ? payload.items.map((it: any, idx: number) => ({
            localId: `scan-${Date.now()}-${idx}`,
            name: String(it.name || 'Detected Item'),
            estimatedGrams: Number(it.estimatedGrams || 100),
            portionUnit: (['katori', 'roti', 'glass', 'plate', 'g'].includes(it.portionUnit)
              ? it.portionUnit
              : 'g') as ScanPortionUnit,
            portionQuantity: Number(it.portionQuantity || 1),
            confidence: Number(it.confidence ?? 0.5),
            ambiguous: Boolean(it.ambiguous),
            ambiguityReason: String(it.ambiguityReason || ''),
            calories: Number(it.calories || 0),
            protein: Number(it.protein || 0),
            carbs: Number(it.carbs || 0),
            fats: Number(it.fats || 0),
            grounded: Boolean(it.grounded),
            matchedFoodName: it.matchedFoodName ? String(it.matchedFoodName) : undefined,
          }))
        : [];

      setScannedItems(items);
      setOverallConfidence(Number(payload?.overallConfidence ?? 0.5));
      setNeedsConfirmation(Boolean(payload?.needsConfirmation));
      setScanNotes(String(payload?.notes || ''));

      if (items.length === 0) {
        setScanError(
          payload?.notes || 'No distinct food items were detected. Try a clearer top-down photo.'
        );
      }
    } catch {
      setScannedItems([]);
      setScanError('Unable to reach /api/scan-food. Check connection and retry.');
    } finally {
      setScanning(false);
    }
  };

  const processSelectedFile = React.useCallback(
    (file: File) => {
      if (mode === 'scanner') {
        if (!ALLOWED_MIME.has(file.type)) {
          setScanError('Unsupported image format. Upload JPEG, PNG, or WebP.');
          return;
        }
        if (file.size > MAX_FILE_BYTES) {
          setScanError('Image exceeds the 5 MB upload limit. Choose a smaller photo.');
          return;
        }
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = String(reader.result || '');
        const resolvedMime = file.type || 'image/jpeg';
        setPreview(base64);
        setMimeType(resolvedMime);
        onImageChange?.(base64);
        if (mode === 'scanner') {
          void runFoodScan(base64, resolvedMime);
        }
      };
      reader.readAsDataURL(file);
    },
    [mode, onImageChange]
  );

  useEffect(() => {
    if (mode === 'scanner' && externalFile?.file) {
      processSelectedFile(externalFile.file);
    }
  }, [externalFile?.nonce, externalFile?.file, mode, processSelectedFile]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    processSelectedFile(file);
  };

  const removeImage = () => {
    setPreview(null);
    setScannedItems([]);
    setScanError(null);
    setScanNotes('');
    setLoggedDone(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
    onImageChange?.('');
  };

  const updateScannedItem = (
    localId: string,
    patch: Partial<EditableScannedItem>
  ) => {
    setScannedItems((prev) =>
      prev.map((item) => (item.localId === localId ? { ...item, ...patch } : item))
    );
  };

  const handleConfirmAndLog = () => {
    if (scannedItems.length === 0) return;
    scannedItems.forEach((item) => {
      logMealEntry({
        label: `${item.name} (${item.portionQuantity} ${item.portionUnit})`,
        calories: Math.max(0, Math.round(item.calories)),
        protein: Math.max(0, Math.round(item.protein)),
        carbs: Math.max(0, Math.round(item.carbs)),
        fats: Math.max(0, Math.round(item.fats)),
        slot,
        portionLabel: `${item.portionQuantity} ${item.portionUnit} (~${item.estimatedGrams}g)`,
      });
    });
    setLoggedDone(true);
    onLogged?.(scannedItems.length);
  };

  if (mode === 'scanner') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="image/jpeg,image/png,image/webp"
          style={{ display: 'none' }}
        />

        {!preview ? (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            style={{
              padding: '1.35rem 1rem',
              borderRadius: 'var(--radius-md)',
              border: '1.5px dashed var(--border-focus)',
              background: 'var(--bg-main)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.45rem',
              color: 'var(--text-main)',
            }}
          >
            <Camera size={22} color="var(--accent-primary)" />
            <span style={{ fontSize: '0.84rem', fontWeight: 700 }}>
              {t('scannerUploadPrompt')}
            </span>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
              {t('scannerUploadHint')}
            </span>
          </button>
        ) : (
          <div
            style={{
              position: 'relative',
              borderRadius: 'var(--radius-md)',
              overflow: 'hidden',
              border: '1px solid var(--border-subtle)',
              background: 'var(--bg-main)',
            }}
          >
            <img
              src={preview}
              alt="Scanned meal preview"
              style={{ width: '100%', height: '145px', objectFit: 'cover', display: 'block' }}
            />
            <div style={{ position: 'absolute', top: '0.5rem', right: '0.5rem', display: 'flex', gap: '0.35rem' }}>
              <button
                type="button"
                onClick={() => void runFoodScan(preview, mimeType)}
                disabled={scanning}
                style={overlayBtnStyle}
                title="Re-scan photo"
              >
                <RefreshCw size={13} />
              </button>
              <button
                type="button"
                onClick={removeImage}
                style={overlayBtnStyle}
                title="Clear photo"
              >
                <X size={13} />
              </button>
            </div>
          </div>
        )}

        {scanning && (
          <div
            style={{
              padding: '0.9rem',
              borderRadius: 'var(--radius-md)',
              background: 'var(--bg-tint)',
              border: '1px solid var(--border-subtle)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.55rem',
              fontSize: '0.82rem',
              fontWeight: 600,
            }}
          >
            <Loader2 size={15} className="animate-spin" color="var(--accent-primary)" />
            Inspecting meal portions &amp; grounding macros...
          </div>
        )}

        {scanError && (
          <div
            style={{
              padding: '0.85rem',
              borderRadius: 'var(--radius-md)',
              background: 'var(--bg-main)',
              border: '1px solid var(--error)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.55rem',
              fontSize: '0.8rem',
              color: 'var(--error)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.45rem', fontWeight: 600 }}>
              <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>{scanError}</span>
            </div>
            {preview && (
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => void runFoodScan(preview, mimeType)}
                  className="btn-secondary"
                  style={{ padding: '0.35rem 0.72rem', fontSize: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
                >
                  <RefreshCw size={12} /> {t('scannerRetry')}
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="btn-secondary"
                  style={{ padding: '0.35rem 0.72rem', fontSize: '0.75rem' }}
                >
                  Choose Another Photo
                </button>
              </div>
            )}
          </div>
        )}

        {scannedItems.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.4rem' }}>
              <span
                className={
                  overallConfidence >= 0.75
                    ? 'sayaar-review-badge sayaar-review-badge--high'
                    : 'sayaar-review-badge'
                }
              >
                {overallConfidence >= 0.75 ? (
                  <ShieldCheck size={12} />
                ) : (
                  <Sparkles size={12} />
                )}
                <span>
                  {t('scannerNeedsConfirm')} · {Math.round(overallConfidence * 100)}%
                </span>
              </span>
            </div>

            {scanNotes && (
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{scanNotes}</p>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '220px', overflowY: 'auto' }}>
              {scannedItems.map((item) => (
                <div
                  key={item.localId}
                  className="tabular-nums"
                  style={{
                    padding: '0.65rem',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-main)',
                    border: '1px solid var(--border-subtle)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.45rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <input
                      type="text"
                      value={item.name}
                      onChange={(e) => updateScannedItem(item.localId, { name: e.target.value })}
                      style={{ ...scanInputStyle, flex: 1, fontWeight: 700 }}
                    />
                    {item.grounded && (
                      <span title={`Matched to ${item.matchedFoodName}`} style={{ color: 'var(--accent-primary)', display: 'inline-flex', alignItems: 'center' }}>
                        <ShieldCheck size={14} />
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        setScannedItems((prev) => prev.filter((x) => x.localId !== item.localId))
                      }
                      aria-label={`Remove ${item.name}`}
                      style={{ color: 'var(--text-dim)', padding: '0.2rem' }}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '0.35rem' }}>
                    <label style={miniLabelStyle}>
                      Qty
                      <input
                        type="number"
                        min={0.25}
                        step={0.25}
                        value={item.portionQuantity}
                        onChange={(e) =>
                          updateScannedItem(item.localId, { portionQuantity: Number(e.target.value) || 1 })
                        }
                        style={scanInputStyle}
                      />
                    </label>
                    <label style={miniLabelStyle}>
                      Unit
                      <select
                        value={item.portionUnit}
                        onChange={(e) =>
                          updateScannedItem(item.localId, { portionUnit: e.target.value as ScanPortionUnit })
                        }
                        style={scanInputStyle}
                      >
                        <option value="katori">katori</option>
                        <option value="roti">roti</option>
                        <option value="glass">glass</option>
                        <option value="plate">plate</option>
                        <option value="g">grams</option>
                      </select>
                    </label>
                    <label style={miniLabelStyle}>
                      kcal
                      <input
                        type="number"
                        min={0}
                        value={item.calories}
                        onChange={(e) =>
                          updateScannedItem(item.localId, { calories: Number(e.target.value) || 0 })
                        }
                        style={scanInputStyle}
                      />
                    </label>
                    <label style={miniLabelStyle}>
                      Protein g
                      <input
                        type="number"
                        min={0}
                        value={item.protein}
                        onChange={(e) =>
                          updateScannedItem(item.localId, { protein: Number(e.target.value) || 0 })
                        }
                        style={scanInputStyle}
                      />
                    </label>
                  </div>

                  {(item.ambiguous || item.confidence < 0.75) && item.ambiguityReason && (
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                      {item.ambiguityReason}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={handleConfirmAndLog}
              className="btn-primary"
              style={{
                width: '100%',
                padding: '0.68rem',
                fontSize: '0.82rem',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.4rem',
                background: loggedDone ? 'var(--accent-primary)' : 'var(--cta-bg)',
                color: loggedDone ? '#ffffff' : 'var(--cta-text)',
              }}
            >
              <Check size={15} />
              {loggedDone
                ? `Logged ${scannedItems.length} item${scannedItems.length === 1 ? '' : 's'} to Today ✓`
                : `${t('scannerConfirmLog')} (${scannedItems.length})`}
            </button>
          </div>
        )}
      </div>
    );
  }

  // Default Profile Avatar Upload Mode
  return (
    <div
      style={{ position: 'relative', width: '140px', height: '140px', margin: '0 auto 2rem' }}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          borderRadius: '50%',
          overflow: 'hidden',
          border: '4px solid var(--bg-surface-elevated)',
          background: 'var(--bg-surface)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
        }}
      >
        {preview ? (
          <img src={preview} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <ImageIcon size={48} color="var(--text-dim)" />
        )}

        <AnimatePresence>
          {isHovering && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                position: 'absolute',
                inset: 0,
                background: 'rgba(0,0,0,0.6)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                gap: '0.5rem',
              }}
              onClick={() => fileInputRef.current?.click()}
            >
              <Camera size={24} color="white" />
              <span style={{ fontSize: '0.7rem', color: 'white', fontWeight: 600 }}>Change Photo</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {preview && (
        <button
          type="button"
          onClick={removeImage}
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            background: 'var(--error)',
            color: 'white',
            padding: '0.4rem',
            borderRadius: '50%',
            border: '2px solid var(--bg-main)',
            boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
          }}
        >
          <X size={14} />
        </button>
      )}

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/jpeg,image/png,image/webp"
        style={{ display: 'none' }}
      />
    </div>
  );
};

const overlayBtnStyle: React.CSSProperties = {
  width: '28px',
  height: '28px',
  borderRadius: '999px',
  background: 'rgba(20, 20, 19, 0.78)',
  color: '#ffffff',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const scanInputStyle: React.CSSProperties = {
  width: '100%',
  padding: '0.36rem 0.5rem',
  background: 'var(--bg-card-solid)',
  border: '1px solid var(--border-subtle)',
  borderRadius: '6px',
  fontSize: '0.76rem',
  outline: 'none',
};

const miniLabelStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '0.18rem',
  fontSize: '0.64rem',
  fontWeight: 700,
  color: 'var(--text-dim)',
  textTransform: 'uppercase',
};

export default ImageUpload;
