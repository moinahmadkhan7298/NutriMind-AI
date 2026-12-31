import React from 'react';
import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import {
  ArrowUp,
  BrainCog,
  FolderCode,
  Globe,
  Mic,
  Paperclip,
  Square,
  StopCircle,
  X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

export interface PromptModeFlags {
  search: boolean;
  think: boolean;
  canvas: boolean;
}

export interface PromptSubmitPayload {
  message: string;
  files: File[];
  modes: PromptModeFlags;
  audioDurationSec?: number;
}

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  className?: string;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      rows={1}
      className={cn(
        'sayaar-prompt-textarea flex w-full resize-none border-none bg-transparent px-3 py-2 text-sm text-[var(--text-main)] placeholder:text-[var(--text-dim)] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 min-h-[40px]',
        className
      )}
      {...props}
    />
  )
);
Textarea.displayName = 'Textarea';

const TooltipProvider = TooltipPrimitive.Provider;
const Tooltip = TooltipPrimitive.Root;
const TooltipTrigger = TooltipPrimitive.Trigger;

const TooltipContent = React.forwardRef<
  React.ComponentRef<typeof TooltipPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>
>(({ className, sideOffset = 6, ...props }, ref) => (
  <TooltipPrimitive.Portal>
    <TooltipPrimitive.Content
      ref={ref}
      sideOffset={sideOffset}
      className={cn(
        'z-[1100] rounded-lg border border-[var(--border-subtle)] bg-[var(--cta-bg)] px-2.5 py-1 text-xs font-medium text-[var(--cta-text)] shadow-md',
        className
      )}
      {...props}
    />
  </TooltipPrimitive.Portal>
));
TooltipContent.displayName = TooltipPrimitive.Content.displayName;

const Dialog = DialogPrimitive.Root;
const DialogPortal = DialogPrimitive.Portal;

const DialogOverlay = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay
    ref={ref}
    className={cn(
      'fixed inset-0 z-[1150] bg-[var(--bg-modal-backdrop)] backdrop-blur-sm',
      className
    )}
    {...props}
  />
));
DialogOverlay.displayName = DialogPrimitive.Overlay.displayName;

const DialogContent = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>
>(({ className, children, ...props }, ref) => (
  <DialogPortal>
    <DialogOverlay />
    <DialogPrimitive.Content
      ref={ref}
      className={cn(
        'fixed left-1/2 top-1/2 z-[1200] w-full max-w-[90vw] md:max-w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card-solid)] p-2 shadow-2xl',
        className
      )}
      {...props}
    >
      {children}
      <DialogPrimitive.Close
        aria-label="Close image preview"
        className="absolute end-3 top-3 z-10 rounded-full bg-[var(--cta-bg)] p-1.5 text-[var(--cta-text)] opacity-90 transition hover:opacity-100"
      >
        <X className="h-4 w-4" />
      </DialogPrimitive.Close>
    </DialogPrimitive.Content>
  </DialogPortal>
));
DialogContent.displayName = DialogPrimitive.Content.displayName;

interface PromptInputContextValue {
  isLoading: boolean;
  value: string;
  setValue: (value: string) => void;
  maxHeight: number | string;
  onSubmit?: () => void;
  disabled?: boolean;
  dir: 'ltr' | 'rtl';
}

const PromptInputContext = React.createContext<PromptInputContextValue>({
  isLoading: false,
  value: '',
  setValue: () => {},
  maxHeight: 200,
  dir: 'ltr',
});

function usePromptInput() {
  return React.useContext(PromptInputContext);
}

interface PromptInputProps {
  isLoading?: boolean;
  value?: string;
  onValueChange?: (value: string) => void;
  maxHeight?: number | string;
  onSubmit?: () => void;
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
  dir?: 'ltr' | 'rtl';
  onDragOver?: (e: React.DragEvent) => void;
  onDragLeave?: (e: React.DragEvent) => void;
  onDrop?: (e: React.DragEvent) => void;
}

const PromptInput = React.forwardRef<HTMLDivElement, PromptInputProps>(
  (
    {
      className,
      isLoading = false,
      maxHeight = 200,
      value,
      onValueChange,
      onSubmit,
      children,
      disabled = false,
      dir = 'ltr',
      onDragOver,
      onDragLeave,
      onDrop,
    },
    ref
  ) => {
    const [internalValue, setInternalValue] = React.useState(value || '');
    const handleChange = (newValue: string) => {
      setInternalValue(newValue);
      onValueChange?.(newValue);
    };

    return (
      <TooltipProvider delayDuration={250}>
        <PromptInputContext.Provider
          value={{
            isLoading,
            value: value !== undefined ? value : internalValue,
            setValue: onValueChange ?? handleChange,
            maxHeight,
            onSubmit,
            disabled,
            dir,
          }}
        >
          <div
            ref={ref}
            dir={dir}
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
            className={cn(
              'sayaar-prompt-shell rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card-solid)] p-2 shadow-[var(--shadow-sm)] transition-all duration-200 focus-within:border-[var(--border-focus)]',
              isLoading && 'border-[var(--accent-primary)]',
              className
            )}
          >
            {children}
          </div>
        </PromptInputContext.Provider>
      </TooltipProvider>
    );
  }
);
PromptInput.displayName = 'PromptInput';

interface PromptInputTextareaProps {
  disableAutosize?: boolean;
  placeholder?: string;
}

const PromptInputTextarea: React.FC<
  PromptInputTextareaProps & React.ComponentProps<typeof Textarea>
> = ({ className, onKeyDown, disableAutosize = false, placeholder, ...props }) => {
  const { value, setValue, maxHeight, onSubmit, disabled, dir } = usePromptInput();
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  React.useEffect(() => {
    if (disableAutosize || !textareaRef.current) return;
    textareaRef.current.style.height = 'auto';
    textareaRef.current.style.height =
      typeof maxHeight === 'number'
        ? `${Math.min(textareaRef.current.scrollHeight, maxHeight)}px`
        : `min(${textareaRef.current.scrollHeight}px, ${maxHeight})`;
  }, [value, maxHeight, disableAutosize]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSubmit?.();
    }
    onKeyDown?.(e);
  };

  return (
    <Textarea
      ref={textareaRef}
      dir={dir}
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onKeyDown={handleKeyDown}
      disabled={disabled}
      placeholder={placeholder}
      className={className}
      {...props}
    />
  );
};

interface PromptInputActionProps extends React.ComponentProps<typeof Tooltip> {
  tooltip: React.ReactNode;
  children: React.ReactNode;
  side?: 'top' | 'bottom' | 'left' | 'right';
}

const PromptInputAction: React.FC<PromptInputActionProps> = ({
  tooltip,
  children,
  side = 'top',
  ...props
}) => {
  const { disabled } = usePromptInput();
  return (
    <Tooltip {...props}>
      <TooltipTrigger asChild disabled={disabled}>
        {children}
      </TooltipTrigger>
      <TooltipContent side={side}>{tooltip}</TooltipContent>
    </Tooltip>
  );
};

interface VoiceRecorderProps {
  isRecording: boolean;
  onStartRecording: () => void;
  onStopRecording: (durationSec: number) => void;
  visualizerBars?: number;
}

const VoiceRecorder: React.FC<VoiceRecorderProps> = ({
  isRecording,
  onStartRecording,
  onStopRecording,
  visualizerBars = 24,
}) => {
  const [time, setTime] = React.useState(0);
  const elapsedRef = React.useRef(0);
  const onStartRef = React.useRef(onStartRecording);
  const onStopRef = React.useRef(onStopRecording);

  React.useEffect(() => {
    onStartRef.current = onStartRecording;
    onStopRef.current = onStopRecording;
  }, [onStartRecording, onStopRecording]);

  React.useEffect(() => {
    if (!isRecording) {
      elapsedRef.current = 0;
      setTime(0);
      return;
    }

    elapsedRef.current = 0;
    setTime(0);
    onStartRef.current();

    const intervalId = window.setInterval(() => {
      elapsedRef.current += 1;
      setTime(elapsedRef.current);
    }, 1000);

    return () => {
      window.clearInterval(intervalId);
      onStopRef.current(elapsedRef.current);
    };
  }, [isRecording]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div
      className={cn(
        'flex w-full flex-col items-center justify-center transition-all duration-300',
        isRecording ? 'py-2.5 opacity-100' : 'h-0 overflow-hidden opacity-0'
      )}
    >
      <div className="mb-2 flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-[var(--accent-primary)] animate-pulse" />
        <span className="font-mono text-xs tabular-nums text-[var(--text-main)]">
          {formatTime(time)}
        </span>
      </div>
      <div className="flex h-7 w-full items-center justify-center gap-0.5 px-4">
        {Array.from({ length: visualizerBars }).map((_, i) => (
          <div
            key={i}
            className="w-0.5 rounded-full bg-[var(--accent-primary)] opacity-65 animate-pulse"
            style={{
              height: `${28 + ((i * 29) % 72)}%`,
              animationDelay: `${(i % 6) * 120}ms`,
            }}
          />
        ))}
      </div>
    </div>
  );
};

interface CustomDividerProps {
  className?: string;
}

const CustomDivider: React.FC<CustomDividerProps> = ({ className }) => (
  <div
    className={cn(
      'mx-1 h-4 w-[1px] rounded-full bg-[var(--border-subtle)]',
      className
    )}
  />
);

export interface PromptInputBoxProps {
  onSend?: (message: string, payload: PromptSubmitPayload) => void;
  onImageAttach?: (file: File) => void;
  isLoading?: boolean;
  placeholder?: string;
  className?: string;
  dir?: 'ltr' | 'rtl';
  searchLabel?: string;
  thinkLabel?: string;
  canvasLabel?: string;
  attachTooltip?: string;
  voiceTooltip?: string;
  sendTooltip?: string;
}

export const PromptInputBox = React.forwardRef<HTMLDivElement, PromptInputBoxProps>(
  (
    {
      onSend,
      onImageAttach,
      isLoading = false,
      placeholder = 'Ask SAYAAR about meals, macros, or scan food...',
      className,
      dir = 'ltr',
      searchLabel = 'Search',
      thinkLabel = 'Think',
      canvasLabel = 'Canvas',
      attachTooltip = 'Attach meal photo',
      voiceTooltip = 'Voice note',
      sendTooltip = 'Send',
    },
    ref
  ) => {
    const [input, setInput] = React.useState('');
    const [files, setFiles] = React.useState<File[]>([]);
    const [filePreviews, setFilePreviews] = React.useState<Record<string, string>>({});
    const [selectedImage, setSelectedImage] = React.useState<string | null>(null);
    const [isRecording, setIsRecording] = React.useState(false);
    const [showSearch, setShowSearch] = React.useState(false);
    const [showThink, setShowThink] = React.useState(false);
    const [showCanvas, setShowCanvas] = React.useState(false);
    const uploadInputRef = React.useRef<HTMLInputElement>(null);

    const handleToggleMode = (mode: 'search' | 'think' | 'canvas') => {
      if (mode === 'search') {
        setShowSearch((prev) => !prev);
        setShowThink(false);
      } else if (mode === 'think') {
        setShowThink((prev) => !prev);
        setShowSearch(false);
      } else {
        setShowCanvas((prev) => !prev);
      }
    };

    const isImageFile = (file: File) => file.type.startsWith('image/');

    const processFile = React.useCallback(
      (file: File) => {
        if (!isImageFile(file)) return;
        if (file.size > 5 * 1024 * 1024) return;
        setFiles([file]);
        const reader = new FileReader();
        reader.onload = (e) => {
          setFilePreviews({ [file.name]: String(e.target?.result || '') });
        };
        reader.readAsDataURL(file);
        onImageAttach?.(file);
      },
      [onImageAttach]
    );

    const handleDragOver = (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
    };

    const handleDrop = (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const dropped = Array.from(e.dataTransfer.files || []).filter(isImageFile);
      if (dropped.length > 0) processFile(dropped[0]);
    };

    const handlePaste = (e: React.ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i += 1) {
        if (items[i].type.startsWith('image/')) {
          const pasted = items[i].getAsFile();
          if (pasted) {
            e.preventDefault();
            processFile(pasted);
            break;
          }
        }
      }
    };

    const removeFile = (index: number) => {
      const target = files[index];
      setFiles([]);
      if (target) {
        setFilePreviews((prev) => {
          const next = { ...prev };
          delete next[target.name];
          return next;
        });
      }
    };

    const handleSubmit = () => {
      const trimmed = input.trim();
      if (!trimmed && files.length === 0) return;

      const payload: PromptSubmitPayload = {
        message: trimmed,
        files: [...files],
        modes: {
          search: showSearch,
          think: showThink,
          canvas: showCanvas,
        },
      };

      onSend?.(trimmed, payload);
      setInput('');
      setFiles([]);
      setFilePreviews({});
    };

    const handleStopVoice = React.useCallback(
      (durationSec: number) => {
        if (durationSec <= 0) return;
        const label = `Voice nutrition check (${durationSec}s)`;
        onSend?.(label, {
          message: label,
          files: [],
          modes: { search: showSearch, think: showThink, canvas: showCanvas },
          audioDurationSec: durationSec,
        });
      },
      [onSend, showSearch, showThink, showCanvas]
    );

    const hasContent = input.trim() !== '' || files.length > 0;
    const activePlaceholder = showSearch
      ? `${searchLabel}: ${placeholder}`
      : showThink
        ? `${thinkLabel}: ${placeholder}`
        : showCanvas
          ? `${canvasLabel}: ${placeholder}`
          : placeholder;

    return (
      <>
        <PromptInput
          ref={ref}
          dir={dir}
          value={input}
          onValueChange={setInput}
          isLoading={isLoading}
          onSubmit={handleSubmit}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          disabled={isLoading || isRecording}
          className={cn('w-full', className)}
        >
          {files.length > 0 && !isRecording && (
            <div className="flex flex-wrap gap-2 px-1 pb-2">
              {files.map((file, idx) => (
                <div key={file.name} className="group relative">
                  {filePreviews[file.name] && (
                    <button
                      type="button"
                      onClick={() => setSelectedImage(filePreviews[file.name])}
                      className="h-14 w-14 overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)]"
                    >
                      <img
                        src={filePreviews[file.name]}
                        alt={file.name}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => removeFile(idx)}
                    aria-label={`Remove ${file.name}`}
                    className="absolute -end-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--cta-bg)] text-[var(--cta-text)] shadow"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div
            className={cn(
              'transition-all duration-200',
              isRecording ? 'h-0 overflow-hidden opacity-0' : 'opacity-100'
            )}
          >
            <PromptInputTextarea
              placeholder={activePlaceholder}
              onPaste={handlePaste}
            />
          </div>

          {isRecording && (
            <VoiceRecorder
              isRecording={isRecording}
              onStartRecording={() => {}}
              onStopRecording={handleStopVoice}
            />
          )}

          <div className="flex items-center justify-between gap-2 pt-1.5">
            <div
              className={cn(
                'flex flex-wrap items-center gap-1 transition-opacity duration-200',
                isRecording ? 'pointer-events-none opacity-0' : 'opacity-100'
              )}
            >
              <PromptInputAction tooltip={attachTooltip}>
                <button
                  type="button"
                  onClick={() => uploadInputRef.current?.click()}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-muted)] transition hover:bg-[var(--bg-tint)] hover:text-[var(--text-main)]"
                  aria-label={attachTooltip}
                >
                  <Paperclip className="h-4 w-4" />
                  <input
                    ref={uploadInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const chosen = e.target.files?.[0];
                      if (chosen) processFile(chosen);
                      e.target.value = '';
                    }}
                  />
                </button>
              </PromptInputAction>

              <CustomDivider />

              <button
                type="button"
                onClick={() => handleToggleMode('search')}
                className={cn(
                  'flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition',
                  showSearch
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-glow)] text-[var(--accent-primary)]'
                    : 'border-transparent text-[var(--text-muted)] hover:bg-[var(--bg-tint)] hover:text-[var(--text-main)]'
                )}
              >
                <Globe className="h-3.5 w-3.5" />
                <AnimatePresence initial={false}>
                  {showSearch && (
                    <motion.span
                      initial={{ width: 0, opacity: 0 }}
                      animate={{ width: 'auto', opacity: 1 }}
                      exit={{ width: 0, opacity: 0 }}
                      transition={{ duration: 0.16 }}
                      className="overflow-hidden whitespace-nowrap"
                    >
                      {searchLabel}
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>

              <button
                type="button"
                onClick={() => handleToggleMode('think')}
                className={cn(
                  'flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition',
                  showThink
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-glow)] text-[var(--accent-primary)]'
                    : 'border-transparent text-[var(--text-muted)] hover:bg-[var(--bg-tint)] hover:text-[var(--text-main)]'
                )}
              >
                <BrainCog className="h-3.5 w-3.5" />
                <AnimatePresence initial={false}>
                  {showThink && (
                    <motion.span
                      initial={{ width: 0, opacity: 0 }}
                      animate={{ width: 'auto', opacity: 1 }}
                      exit={{ width: 0, opacity: 0 }}
                      transition={{ duration: 0.16 }}
                      className="overflow-hidden whitespace-nowrap"
                    >
                      {thinkLabel}
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>

              <button
                type="button"
                onClick={() => handleToggleMode('canvas')}
                className={cn(
                  'flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition',
                  showCanvas
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-glow)] text-[var(--accent-primary)]'
                    : 'border-transparent text-[var(--text-muted)] hover:bg-[var(--bg-tint)] hover:text-[var(--text-main)]'
                )}
              >
                <FolderCode className="h-3.5 w-3.5" />
                <AnimatePresence initial={false}>
                  {showCanvas && (
                    <motion.span
                      initial={{ width: 0, opacity: 0 }}
                      animate={{ width: 'auto', opacity: 1 }}
                      exit={{ width: 0, opacity: 0 }}
                      transition={{ duration: 0.16 }}
                      className="overflow-hidden whitespace-nowrap"
                    >
                      {canvasLabel}
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            </div>

            <PromptInputAction
              tooltip={
                isLoading
                  ? 'Analyzing...'
                  : isRecording
                    ? 'Stop voice input'
                    : hasContent
                      ? sendTooltip
                      : voiceTooltip
              }
            >
              <button
                type="button"
                disabled={isLoading}
                onClick={() => {
                  if (isRecording) {
                    setIsRecording(false);
                  } else if (hasContent) {
                    handleSubmit();
                  } else {
                    setIsRecording(true);
                  }
                }}
                aria-label={
                  isLoading
                    ? 'Processing'
                    : isRecording
                      ? 'Stop voice input'
                      : hasContent
                        ? sendTooltip
                        : voiceTooltip
                }
                className={cn(
                  'flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition',
                  isLoading
                    ? 'bg-[var(--bg-tint-strong)] text-[var(--accent-primary)]'
                    : isRecording
                      ? 'bg-[var(--accent-glow)] text-[var(--accent-primary)] border border-[var(--accent-primary)]'
                      : hasContent
                        ? 'bg-[var(--cta-bg)] text-[var(--cta-text)] hover:opacity-90'
                        : 'bg-[var(--bg-tint)] text-[var(--text-muted)] hover:bg-[var(--bg-tint-strong)] hover:text-[var(--text-main)]'
                )}
              >
                {isLoading ? (
                  <Square className="h-3.5 w-3.5 animate-pulse" />
                ) : isRecording ? (
                  <StopCircle className="h-4 w-4" />
                ) : hasContent ? (
                  <ArrowUp className="h-4 w-4" />
                ) : (
                  <Mic className="h-4 w-4" />
                )}
              </button>
            </PromptInputAction>
          </div>
        </PromptInput>

        <Dialog open={Boolean(selectedImage)} onOpenChange={() => setSelectedImage(null)}>
          <DialogContent>
            {selectedImage && (
              <div className="flex flex-col items-center justify-center overflow-hidden rounded-xl">
                <img
                  src={selectedImage}
                  alt="Meal attachment preview"
                  className="max-h-[76vh] w-full object-contain"
                />
              </div>
            )}
          </DialogContent>
        </Dialog>
      </>
    );
  }
);
PromptInputBox.displayName = 'PromptInputBox';
