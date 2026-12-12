import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Server,
  Target,
  Activity,
  Wallet,
  Mic,
  Settings,
  Sun,
  Moon,
  Flame,
  Snowflake,
  Plus,
  Search,
  Check,
  Sparkles,
  TrendingUp,
  ArrowLeftRight,
  Car,
  ShoppingCart,
  Palette,
  Receipt,
  Hash,
  Cpu,
  Database,
  Eye,
  Zap,
  CheckCircle2,
  Sliders,
  Trash2,
  Edit3,
  X,
  Calendar,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Play,
  Terminal,
  Layers,
  BarChart2,
  Coffee,
  PiggyBank,
  Briefcase,
  FolderPlus,
  GripVertical,
  Calculator,
  CheckSquare,
  AlertCircle,
  Volume2,
  VolumeX,
  CornerDownLeft,
  RefreshCw,
  Tag,
  Move,
  Maximize2,
  Minimize2,
  PanelLeft,
  PanelRight,
  PanelTop,
  PanelBottom,
  Download,
  Shield,
  Wind,
  Droplets,
  Star,
  Power
} from 'lucide-react';

// ============================================================================
// 1. STRICT LATIN DIGITS (0-9) & 32-DIGIT BIGINT STRING ENGINE
// ============================================================================
const PERSIAN_DIGITS = [/۰/g, /۱/g, /۲/g, /۳/g, /۴/g, /۵/g, /۶/g, /۷/g, /۸/g, /۹/g];
const ARABIC_DIGITS = [/٠/g, /١/g, /٢/g, /٣/g, /٤/g, /٥/g, /٦/g, /٧/g, /٨/g, /٩/g];

export const toLatinDigits = (input) => {
  if (input === null || input === undefined) return '';
  let str = String(input);
  for (let i = 0; i < 10; i++) {
    str = str.replace(PERSIAN_DIGITS[i], i).replace(ARABIC_DIGITS[i], i);
  }
  return str.replace(/٪/g, '%');
};

export const sanitize32DigitString = (rawInput) => {
  const latin = toLatinDigits(rawInput);
  const digitsOnly = latin.replace(/[^0-9]/g, '');
  const trimmedLeading = digitsOnly.replace(/^0+(?=\d)/, '');
  return trimmedLeading.slice(0, 32);
};

export const format32DigitCommas = (digitStr) => {
  const clean = sanitize32DigitString(digitStr);
  if (!clean) return '';
  return clean.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};

export const fmtLatinNumber = (num) => {
  if (typeof num === 'string' && num.length > 12) {
    return format32DigitCommas(num);
  }
  const n = Number(num);
  if (isNaN(n)) return toLatinDigits(num);
  return toLatinDigits(new Intl.NumberFormat('en-US').format(Math.round(n)));
};

// ============================================================================
// 2. 32-DIGIT PERSIAN & ENGLISH NUMBER-TO-WORDS ENGINE (11 Scale Tiers)
// ============================================================================
const FA_ONES = ['', 'یک', 'دو', 'سه', 'چهار', 'پنج', 'شش', 'هفت', 'هشت', 'نه'];
const FA_TEENS = [
  'ده',
  'یازده',
  'دوازده',
  'سیزده',
  'چهارده',
  'پانزده',
  'شانزده',
  'هفده',
  'هجده',
  'نوزده'
];
const FA_TENS = ['', '', 'بیست', 'سی', 'چهل', 'پنجاه', 'شصت', 'هفتاد', 'هشتاد', 'نود'];
const FA_HUNDREDS = [
  '',
  'صد',
  'دویست',
  'سیصد',
  'چهارصد',
  'پانصد',
  'ششصد',
  'هفتصد',
  'هشتصد',
  'نهصد'
];
const FA_SCALES = [
  '',
  'هزار',
  'میلیون',
  'میلیارد',
  'تریلیون',
  'کوادریلیون',
  'کوینتیلیون',
  'سکستیلیون',
  'سپتیلیون',
  'اکتیلیون',
  'نونیلیون',
  'دسیلیون'
];

const EN_ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
const EN_TEENS = [
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen'
];
const EN_TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
const EN_SCALES = [
  '',
  'Thousand',
  'Million',
  'Billion',
  'Trillion',
  'Quadrillion',
  'Quintillion',
  'Sextillion',
  'Septillion',
  'Octillion',
  'Nonillion',
  'Decillion'
];

function threeDigitToFa(num) {
  if (num === 0) return '';
  const h = Math.floor(num / 100);
  const rem = num % 100;
  const parts = [];
  if (h > 0) parts.push(FA_HUNDREDS[h]);
  if (rem >= 10 && rem <= 19) {
    parts.push(FA_TEENS[rem - 10]);
  } else {
    const t = Math.floor(rem / 10);
    const o = rem % 10;
    if (t > 0) parts.push(FA_TENS[t]);
    if (o > 0) parts.push(FA_ONES[o]);
  }
  return parts.join(' و ');
}

function threeDigitToEn(num) {
  if (num === 0) return '';
  const h = Math.floor(num / 100);
  const rem = num % 100;
  const parts = [];
  if (h > 0) parts.push(`${EN_ONES[h]} Hundred`);
  if (rem >= 10 && rem <= 19) {
    parts.push(EN_TEENS[rem - 10]);
  } else {
    const t = Math.floor(rem / 10);
    const o = rem % 10;
    if (t > 0 && o > 0) parts.push(`${EN_TENS[t]}-${EN_ONES[o]}`);
    else if (t > 0) parts.push(EN_TENS[t]);
    else if (o > 0) parts.push(EN_ONES[o]);
  }
  return parts.join(' ');
}

export function convert32DigitToWords(rawStr, unit = 'toman', lang = 'fa') {
  const clean = sanitize32DigitString(rawStr);
  const unitLabelFa = unit === 'toman' ? 'تومان' : 'ریال';
  const unitLabelEn = unit === 'toman' ? 'Tomans' : 'Rials';

  if (!clean || clean === '0') {
    return lang === 'fa' ? `صفر ${unitLabelFa}` : `Zero ${unitLabelEn}`;
  }

  const groups = [];
  for (let i = clean.length; i > 0; i -= 3) {
    const start = Math.max(0, i - 3);
    groups.unshift(parseInt(clean.slice(start, i), 10));
  }

  const totalGroups = groups.length;
  if (lang === 'fa') {
    const faParts = [];
    groups.forEach((grpVal, idx) => {
      if (grpVal === 0) return;
      const scaleIdx = totalGroups - 1 - idx;
      const words = threeDigitToFa(grpVal);
      const scaleWord = FA_SCALES[scaleIdx] || '';
      faParts.push(scaleWord ? `${words} ${scaleWord}` : words);
    });
    return `${faParts.join(' و ')} ${unitLabelFa}`;
  } else {
    const enParts = [];
    groups.forEach((grpVal, idx) => {
      if (grpVal === 0) return;
      const scaleIdx = totalGroups - 1 - idx;
      const words = threeDigitToEn(grpVal);
      const scaleWord = EN_SCALES[scaleIdx] || '';
      enParts.push(scaleWord ? `${words} ${scaleWord}` : words);
    });
    return `${enParts.join(', ')} ${unitLabelEn}`;
  }
}

export function getMagnitudeVisualMeta(rawStr, lang = 'fa') {
  const len = sanitize32DigitString(rawStr).length;
  if (len <= 3) {
    return {
      tierLabel: lang === 'fa' ? 'مقیاس پایه (یکان/صدگان)' : 'Base Tier',
      wordSizeClass: 'text-xs font-medium',
      inputSizeClass: 'text-lg sm:text-xl',
      badgeColor: 'text-slate-400 border-slate-500/30 bg-slate-500/10'
    };
  }
  if (len <= 6) {
    return {
      tierLabel: lang === 'fa' ? 'مقیاس هزار (Thousands)' : 'Thousands Tier (10³)',
      wordSizeClass: 'text-xs sm:text-sm font-semibold',
      inputSizeClass: 'text-xl sm:text-2xl',
      badgeColor: 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10'
    };
  }
  if (len <= 9) {
    return {
      tierLabel: lang === 'fa' ? 'مقیاس میلیون (Millions)' : 'Millions Tier (10⁶)',
      wordSizeClass: 'text-sm sm:text-base font-bold',
      inputSizeClass: 'text-xl sm:text-2xl',
      badgeColor: 'text-cyan-400 border-cyan-500/40 bg-cyan-500/15'
    };
  }
  if (len <= 12) {
    return {
      tierLabel: lang === 'fa' ? 'مقیاس میلیارد (Billions)' : 'Billions Tier (10⁹)',
      wordSizeClass: 'text-base sm:text-lg font-extrabold',
      inputSizeClass: 'text-lg sm:text-xl',
      badgeColor: 'text-amber-400 border-amber-500/50 bg-amber-500/15'
    };
  }
  return {
    tierLabel:
      lang === 'fa'
        ? `مقیاس کلان (${len} رقم / Macro Precision)`
        : `Macro Scale (${len} Digits / BigInt)`,
    wordSizeClass: 'text-sm sm:text-base font-extrabold tracking-wide',
    inputSizeClass: 'text-sm sm:text-lg',
    badgeColor: 'text-rose-400 border-rose-500/50 bg-rose-500/15'
  };
}

// ============================================================================
// 3. PROCEDURAL WEB AUDIO SYNTHESIS ENGINE (Zero External Audio Dependencies)
// ============================================================================
class ProceduralSoundEngine {
  constructor() {
    this.ctx = null;
  }

  initContext() {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  play(type, config = {}) {
    const {
      muted = false,
      masterVol = 0.8,
      sfxVol = 0.85,
      typingSound = true
    } = config;
    if (muted || masterVol <= 0 || sfxVol <= 0) return;
    if (type === 'typing' && !typingSound) return;

    const ctx = this.initContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const gainValue = Math.min(1, masterVol * sfxVol);

    try {
      if (type === 'click') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(48, now + 0.045);
        gain.gain.setValueAtTime(0.18 * gainValue, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.05);
      } else if (type === 'typing') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(290 + Math.random() * 55, now);
        osc.frequency.exponentialRampToValueAtTime(75, now + 0.025);
        gain.gain.setValueAtTime(0.08 * gainValue, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.028);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.03);
      } else if (type === 'save' || type === 'add_goal') {
        const freqs = type === 'add_goal' ? [523.25, 659.25, 783.99] : [587.33, 880];
        freqs.forEach((f, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          const start = now + idx * 0.055;
          osc.frequency.setValueAtTime(f, start);
          osc.frequency.exponentialRampToValueAtTime(f * 1.04, start + 0.22);
          gain.gain.setValueAtTime(0.15 * gainValue, start);
          gain.gain.exponentialRampToValueAtTime(0.001, start + 0.24);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(start);
          osc.stop(start + 0.25);
        });
      } else if (type === 'panel_move') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(190, now);
        osc.frequency.exponentialRampToValueAtTime(340, now + 0.11);
        gain.gain.setValueAtTime(0.1 * gainValue, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.13);
      } else if (type === 'bonfire') {
        const chord = [146.83, 220.0, 293.66, 369.99, 440.0];
        chord.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = i < 2 ? 'triangle' : 'sine';
          const start = now + i * 0.04;
          osc.frequency.setValueAtTime(freq, start);
          gain.gain.setValueAtTime(0.001, start);
          gain.gain.linearRampToValueAtTime(0.14 * gainValue, start + 0.15);
          gain.gain.exponentialRampToValueAtTime(0.0008, start + 1.45);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(start);
          osc.stop(start + 1.5);
        });
      } else if (type === 'frozen') {
        const notes = [1046.5, 1318.5, 1567.98, 2093.0];
        notes.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          const start = now + i * 0.08;
          osc.frequency.setValueAtTime(freq, start);
          osc.frequency.linearRampToValueAtTime(freq * 0.96, start + 0.65);
          gain.gain.setValueAtTime(0.09 * gainValue, start);
          gain.gain.exponentialRampToValueAtTime(0.001, start + 0.7);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(start);
          osc.stop(start + 0.75);
        });
      }
    } catch (e) {}
  }
}

const soundEngine = new ProceduralSoundEngine();

// ============================================================================
// 4. SMOOTH ANIMATED NUMBER HOOK & SEMI-CIRCLE GAUGE COMPONENT
// ============================================================================
function useAnimatedNumber(targetValue, duration = 600) {
  const [displayValue, setDisplayValue] = useState(targetValue);
  const startValueRef = useRef(targetValue);
  const startTimeRef = useRef(null);

  useEffect(() => {
    startValueRef.current = displayValue;
    startTimeRef.current = null;
    let rafId;

    const step = (timestamp) => {
      if (!startTimeRef.current) startTimeRef.current = timestamp;
      const elapsed = timestamp - startTimeRef.current;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      const current =
        startValueRef.current + (targetValue - startValueRef.current) * eased;
      setDisplayValue(current);

      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setDisplayValue(targetValue);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [targetValue, duration]);

  return displayValue;
}

function SemiCircleGauge({
  percentage = 0,
  size = 200,
  strokeWidth = 14,
  isDark = true,
  compact = false,
  pulseTrigger = false,
  title = '',
  subtitle = ''
}) {
  const animatedPct = useAnimatedNumber(percentage, 650);
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, animatedPct));
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  const cx = size / 2;
  const cy = size / 2;
  const startX = cx - radius;
  const startY = cy;
  const endX = cx + radius;
  const endY = cy;
  const arcPath = `M ${startX} ${startY} A ${radius} ${radius} 0 0 1 ${endX} ${endY}`;
  const gradId = useMemo(
    () => `gauge-grad-${Math.random().toString(36).slice(2, 9)}`,
    []
  );

  return (
    <div
      className={`flex flex-col items-center justify-center select-none transition-transform duration-300 ${
        pulseTrigger ? 'scale-105' : 'scale-100'
      }`}
    >
      <svg
        width={size}
        height={compact ? size * 0.58 : size * 0.62}
        viewBox={`0 0 ${size} ${size * 0.64}`}
        className="overflow-visible"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#10B981" />
            <stop offset="55%" stopColor="#06B6D4" />
            <stop offset="100%" stopColor="#3B82F6" />
          </linearGradient>
        </defs>

        <path
          d={arcPath}
          fill="none"
          stroke={isDark ? '#1E293B' : '#D5CEBF'}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />

        <path
          d={arcPath}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
        />

        <text
          x={cx}
          y={cy - (compact ? 4 : 10)}
          textAnchor="middle"
          fill={isDark ? '#FAF7F0' : '#1E2621'}
          fontSize={compact ? '15' : '28'}
          fontWeight="900"
          className="font-mono"
        >
          {toLatinDigits(`${Math.round(clamped)}%`)}
        </text>
      </svg>

      {!compact && (title || subtitle) && (
        <div className="text-center -mt-2">
          {title && <div className="text-xs font-extrabold">{title}</div>}
          {subtitle && (
            <div className="text-[11px] font-mono opacity-75 mt-0.5">
              {toLatinDigits(subtitle)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 5. CUSTOM CATEGORY DROPDOWN COMPONENT
// ============================================================================
function CustomCategoryDropdown({
  categories,
  selectedCategoryId,
  onSelect,
  isDark,
  lang
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    window.addEventListener('mousedown', handleOutside);
    return () => window.removeEventListener('mousedown', handleOutside);
  }, []);

  const selectedCat =
    categories.find((c) => c.id === selectedCategoryId) || categories[0];
  const SelectedIcon = CATEGORY_ICON_MAP[selectedCat?.iconName] || Tag;

  return (
    <div ref={containerRef} className="relative min-w-[185px]">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`w-full px-3 py-2.5 rounded-xl border flex items-center justify-between gap-2 text-xs font-extrabold cursor-pointer transition ${
          isDark
            ? 'bg-[#11192B] border-white/15 text-[#EAE6DF] hover:border-cyan-400/60'
            : 'bg-[#FAF7F0] border-[#C8C0B0] text-[#1E2621] hover:border-[#2D6A4F]'
        }`}
      >
        <div className="flex items-center gap-2 truncate">
          <span
            className="w-5 h-5 rounded-md flex items-center justify-center shrink-0"
            style={{
              backgroundColor: `${selectedCat?.color || '#10B981'}25`,
              color: selectedCat?.color || '#10B981'
            }}
          >
            <SelectedIcon className="w-3.5 h-3.5" />
          </span>
          <span className="truncate">
            {selectedCat?.name[lang] || selectedCat?.name.fa}
          </span>
        </div>
        <ChevronDown
          className={`w-4 h-4 opacity-70 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          className={`absolute z-50 mt-1.5 w-full max-h-60 overflow-y-auto rounded-2xl border p-1.5 shadow-2xl ${
            isDark
              ? 'bg-[#0F172A] border-white/20 text-[#EAE6DF]'
              : 'bg-[#FAF7F0] border-[#C8C0B0] text-[#1E2621]'
          }`}
        >
          {categories.map((cat) => {
            const IconC = CATEGORY_ICON_MAP[cat.iconName] || Tag;
            const isSel = cat.id === selectedCategoryId;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  onSelect(cat.id);
                  setOpen(false);
                }}
                className={`w-full px-2.5 py-2 rounded-xl flex items-center justify-between text-xs font-bold cursor-pointer transition ${
                  isSel
                    ? isDark
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-[#D8ECE2] text-[#1B4332]'
                    : 'hover:bg-slate-500/15'
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  <span
                    className="w-5 h-5 rounded-md flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: `${cat.color}25`,
                      color: cat.color
                    }}
                  >
                    <IconC className="w-3.5 h-3.5" />
                  </span>
                  <span className="truncate">{cat.name[lang] || cat.name.fa}</span>
                </div>
                {isSel && <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 6. AMBIENT ANIMATION CANVAS ENGINE (5 Modes + Bonfire/Frozen + Water Shockwave)
// ============================================================================
function AmbientBackgroundCanvas({
  mode = 'aurora',
  intensity = 70,
  speed = 65,
  opacity = 75,
  ecoMode = false,
  reduceMotion = false,
  envState = 'normal',
  shockwaveEvent = null,
  isDark = true
}) {
  const canvasRef = useRef(null);
  const ripplesRef = useRef([]);
  const burstParticlesRef = useRef([]);

  useEffect(() => {
    if (!shockwaveEvent) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const rx = shockwaveEvent.x || w / 2;
    const ry = shockwaveEvent.y || h / 2;

    ripplesRef.current.push({
      x: rx,
      y: ry,
      radius: 8,
      maxRadius: Math.max(w, h) * 0.75,
      alpha: 0.85,
      color:
        shockwaveEvent.type === 'bonfire'
          ? '251, 146, 60'
          : envState === 'frozen'
          ? '125, 211, 252'
          : '52, 211, 153'
    });

    if (shockwaveEvent.type === 'bonfire') {
      const count = ecoMode ? 18 : 48;
      for (let i = 0; i < count; i++) {
        burstParticlesRef.current.push({
          x: rx + (Math.random() - 0.5) * 260,
          y: h - Math.random() * 80,
          vx: (Math.random() - 0.5) * 1.8,
          vy: -(2.2 + Math.random() * 3.8),
          size: 2 + Math.random() * 4.5,
          alpha: 0.95,
          hue: 18 + Math.random() * 28
        });
      }
    }
  }, [shockwaveEvent, ecoMode, envState]);

  useEffect(() => {
    if (mode === 'off' || reduceMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let lastFrameTime = 0;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const effectiveMode =
      envState === 'bonfire'
        ? 'campfire'
        : envState === 'frozen'
        ? 'snow'
        : mode;

    const countMultiplier = ecoMode ? 0.35 : intensity / 100;
    const baseSpeed =
      (speed / 100) *
      (envState === 'frozen' ? 0.45 : envState === 'bonfire' ? 1.35 : 1);

    const particleCount = Math.max(12, Math.floor(68 * countMultiplier));
    const particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 1.2 + Math.random() * 2.8,
      vx: (Math.random() - 0.5) * 0.7,
      vy: 0.4 + Math.random() * 1.3,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.25 + Math.random() * 0.65
    }));

    const render = (timestamp) => {
      const minDelta = ecoMode ? 42 : 16;
      if (timestamp - lastFrameTime < minDelta) {
        animId = requestAnimationFrame(render);
        return;
      }
      lastFrameTime = timestamp;

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const t = timestamp * 0.001 * baseSpeed;

      if (effectiveMode === 'stars') {
        particles.forEach((p) => {
          p.x += p.vx * baseSpeed * 0.4;
          p.y -= p.vy * baseSpeed * 0.25;
          if (p.x < 0) p.x = w;
          if (p.x > w) p.x = 0;
          if (p.y < 0) p.y = h;

          const twinkle = 0.35 + 0.65 * Math.sin(t * 2.2 + p.phase);
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = isDark
            ? `rgba(186, 230, 253, ${p.alpha * twinkle})`
            : `rgba(45, 106, 79, ${p.alpha * twinkle * 0.7})`;
          ctx.fill();
        });
      } else if (effectiveMode === 'snow') {
        particles.forEach((p) => {
          p.y += p.vy * baseSpeed * 0.9;
          p.x += Math.sin(t + p.phase) * 0.55;
          if (p.y > h) {
            p.y = -5;
            p.x = Math.random() * w;
          }
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 1.15, 0, Math.PI * 2);
          ctx.fillStyle = isDark
            ? `rgba(224, 242, 254, ${p.alpha * 0.85})`
            : `rgba(56, 189, 248, ${p.alpha * 0.55})`;
          ctx.fill();
        });
      } else if (effectiveMode === 'campfire') {
        const hearthGrad = ctx.createRadialGradient(
          w * 0.5,
          h * 1.02,
          10,
          w * 0.5,
          h * 0.95,
          h * 0.55
        );
        hearthGrad.addColorStop(0, 'rgba(249, 115, 22, 0.26)');
        hearthGrad.addColorStop(0.5, 'rgba(234, 88, 12, 0.09)');
        hearthGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = hearthGrad;
        ctx.fillRect(0, 0, w, h);

        particles.forEach((p) => {
          p.y -= p.vy * baseSpeed * 1.45;
          p.x += Math.sin(t * 2 + p.phase) * 0.75;
          if (p.y < 0) {
            p.y = h + 5;
            p.x = w * 0.15 + Math.random() * (w * 0.7);
          }
          const heightRatio = Math.max(0, p.y / h);
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 1.1, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(251, 146, 60, ${p.alpha * heightRatio})`;
          ctx.fill();
        });
      } else if (effectiveMode === 'aurora') {
        for (let band = 0; band < 3; band++) {
          ctx.beginPath();
          const baseY = h * (0.22 + band * 0.16);
          ctx.moveTo(0, baseY);
          for (let x = 0; x <= w; x += 40) {
            const waveY =
              baseY +
              Math.sin(x * 0.0035 + t + band * 1.4) * 48 +
              Math.cos(x * 0.007 - t * 0.7) * 24;
            ctx.lineTo(x, waveY);
          }
          ctx.lineTo(w, h);
          ctx.lineTo(0, h);
          ctx.closePath();

          const grad = ctx.createLinearGradient(0, baseY - 60, 0, baseY + 180);
          if (band === 0) {
            grad.addColorStop(0, 'rgba(16, 185, 129, 0.18)');
            grad.addColorStop(1, 'rgba(16, 185, 129, 0)');
          } else if (band === 1) {
            grad.addColorStop(0, 'rgba(6, 182, 212, 0.14)');
            grad.addColorStop(1, 'rgba(6, 182, 212, 0)');
          } else {
            grad.addColorStop(0, 'rgba(59, 130, 246, 0.11)');
            grad.addColorStop(1, 'rgba(59, 130, 246, 0)');
          }
          ctx.fillStyle = grad;
          ctx.fill();
        }
      } else if (effectiveMode === 'water') {
        for (let wave = 0; wave < 4; wave++) {
          ctx.beginPath();
          const yOffset = h * (0.35 + wave * 0.15);
          for (let x = 0; x <= w; x += 30) {
            const y =
              yOffset +
              Math.sin(x * 0.006 + t * 1.2 + wave) * 18 +
              Math.cos(x * 0.012 - t) * 9;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = isDark
            ? `rgba(56, 189, 248, ${0.16 - wave * 0.025})`
            : `rgba(45, 106, 79, ${0.15 - wave * 0.025})`;
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }

      for (let i = ripplesRef.current.length - 1; i >= 0; i--) {
        const rp = ripplesRef.current[i];
        rp.radius += 14 * (ecoMode ? 1.4 : 1);
        rp.alpha *= 0.94;

        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${rp.color}, ${rp.alpha})`;
        ctx.lineWidth = 2.5;
        ctx.stroke();

        if (rp.radius > 36) {
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, rp.radius * 0.72, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${rp.color}, ${rp.alpha * 0.5})`;
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }

        if (rp.alpha < 0.02 || rp.radius > rp.maxRadius) {
          ripplesRef.current.splice(i, 1);
        }
      }

      for (let i = burstParticlesRef.current.length - 1; i >= 0; i--) {
        const bp = burstParticlesRef.current[i];
        bp.x += bp.vx + Math.sin(t * 4 + i) * 0.6;
        bp.y += bp.vy;
        bp.alpha *= 0.975;

        ctx.beginPath();
        ctx.arc(bp.x, bp.y, bp.size, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${bp.hue}, 95%, 60%, ${bp.alpha})`;
        ctx.fill();

        if (bp.alpha < 0.03 || bp.y < -20) {
          burstParticlesRef.current.splice(i, 1);
        }
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [mode, intensity, speed, ecoMode, reduceMotion, envState, isDark]);

  if (mode === 'off' || reduceMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      style={{ opacity: Math.min(1, Math.max(0.05, opacity / 100)) }}
      className="fixed inset-0 pointer-events-none z-0 transition-opacity duration-700"
    />
  );
}

// ============================================================================
// 7. INITIAL DATA: GOALS, DUOLINGO CALENDAR, 10 CUSTOMIZABLE CATEGORIES
// ============================================================================
const INITIAL_GOALS = [];

const INITIAL_CATEGORIES = [
  {
    id: 'cat-cafe',
    name: { fa: 'کافه و رستوران', en: 'Cafe & Restaurant' },
    type: 'expense',
    amount: 0,
    color: '#F59E0B',
    iconName: 'coffee',
    subcategories: ['کافه و اسپرسو', 'رستوران و فست‌فود', 'سفارش آنلاین غذا'],
    keywords: ['کافه', 'رستوران', 'اسپرسو', 'لاته', 'شام', 'ناهار', 'پیتزا', 'برگر']
  },
  {
    id: 'cat-daily',
    name: { fa: 'خرید روزانه', en: 'Daily Groceries' },
    type: 'expense',
    amount: 0,
    color: '#EC4899',
    iconName: 'cart',
    subcategories: ['سوپرمارکت', 'میوه و پروتئین', 'نانوایی', 'قهوه فوری'],
    keywords: ['خرید روزانه', 'سوپرمارکت', 'میوه', 'نان', 'قهوه', 'شیر', 'خواربار']
  },
  {
    id: 'cat-transit',
    name: { fa: 'رفت‌وآمد', en: 'Transportation' },
    type: 'expense',
    amount: 0,
    color: '#10B981',
    iconName: 'car',
    subcategories: ['اسنپ و تپسی', 'بنزین و سرویس خودرو', 'مترو و اتوبوس'],
    keywords: ['رفت و آمد', 'رفت‌وآمد', 'اسنپ', 'تپسی', 'بنزین', 'تاکسی', 'آژانس']
  },
  {
    id: 'cat-transfer',
    name: { fa: 'انتقال وجه', en: 'Money Transfer' },
    type: 'expense',
    amount: 0,
    color: '#3B82F6',
    iconName: 'transfer',
    subcategories: ['کارت به کارت', 'قسط وام و خودرو', 'پایا / ساتنا'],
    keywords: ['انتقال وجه', 'کارت به کارت', 'قسط', 'واریز']
  },
  {
    id: 'cat-culture',
    name: { fa: 'فرهنگ و هنر', en: 'Culture & Art' },
    type: 'expense',
    amount: 0,
    color: '#8B5CF6',
    iconName: 'palette',
    subcategories: ['کتاب و دوره آموزشی', 'سینما و تئاتر', 'اشتراک پلتفرم‌ها'],
    keywords: ['فرهنگ', 'هنر', 'کتاب', 'سینما', 'کنسرت', 'فیلم']
  },
  {
    id: 'cat-bills',
    name: { fa: 'شارژ و قبض', en: 'Bills & Top-up' },
    type: 'expense',
    amount: 0,
    color: '#06B6D4',
    iconName: 'receipt',
    subcategories: ['بسته اینترنت', 'قبض موبایل و برق', 'شارژ سیم‌کارت'],
    keywords: ['شارژ', 'قبض', 'اینترنت', 'موبایل', 'برق', 'گاز']
  },
  {
    id: 'cat-saving',
    name: { fa: 'پس‌انداز', en: 'Savings & Gold' },
    type: 'saving',
    amount: 0,
    color: '#EAB308',
    iconName: 'piggy',
    subcategories: ['طلا و سکه', 'صندوق درآمد ثابت', 'پس‌انداز مخفی'],
    keywords: ['پس‌انداز', 'پس انداز', 'طلا', 'سکه', 'سرمایه']
  },
  {
    id: 'cat-income',
    name: { fa: 'درآمد', en: 'Income & Salary' },
    type: 'income',
    amount: 0,
    color: '#22C55E',
    iconName: 'briefcase',
    subcategories: ['حقوق ماهانه', 'پروژه فریلنسری', 'سود سرمایه‌گذاری'],
    keywords: ['درآمد', 'حقوق', 'پروژه', 'پاداش', 'واریزی حقوق']
  },
  {
    id: 'cat-general',
    name: { fa: 'مخارج', en: 'General Expenses' },
    type: 'expense',
    amount: 0,
    color: '#F43F5E',
    iconName: 'wallet',
    subcategories: ['هزینه‌های عمومی', 'تعمیرات و خدمات'],
    keywords: ['مخارج', 'خرج', 'هزینه', 'پرداخت']
  },
  {
    id: 'cat-other',
    name: { fa: 'سایر موارد', en: 'Other / Misc' },
    type: 'expense',
    amount: 0,
    color: '#64748B',
    iconName: 'tag',
    subcategories: ['هدیه', 'متفرقه'],
    keywords: ['سایر', 'متفرقه', 'هدیه']
  }
];

const CATEGORY_ICON_MAP = {
  coffee: Coffee,
  cart: ShoppingCart,
  car: Car,
  transfer: ArrowLeftRight,
  palette: Palette,
  receipt: Receipt,
  piggy: PiggyBank,
  briefcase: Briefcase,
  wallet: Wallet,
  tag: Tag
};

const INITIAL_CANDLE_SETS = { '1D': [], '1W': [], '1M': [] };

const INITIAL_MONTHLY_DAYS = Array.from({ length: 30 }, (_, i) => ({
  day: i + 1, status: 'future', score: 0, tasksDone: [], spent: 0,
  voiceNote: '', dailyReport: ''
}));

// ============================================================================
// 8. MAIN APPLICATION COMPONENT (LifeOS Vault)
// ============================================================================
const DOCK_STORAGE_KEY = 'lifeos_vault_panel_dock_v10';
const FLOAT_POS_STORAGE_KEY = 'lifeos_vault_panel_float_xy_v10';
const SETTINGS_STORAGE_KEY = 'lifeos_vault_settings_v10';
const GOALS_STORAGE_KEY = 'lifeos_vault_goals_v11';
const CATEGORIES_STORAGE_KEY = 'lifeos_vault_categories_v11';
const VOICE_TAGS_STORAGE_KEY = 'lifeos_vault_voice_tags_v11';
const MONTHLY_DAYS_STORAGE_KEY = 'lifeos_vault_monthly_days_v12';
const FINANCE_BUDGET_STORAGE_KEY = 'lifeos_vault_finance_budget_v12';

const INITIAL_VOICE_TAGS = [];

export default function App() {
  const [lang, setLang] = useState('fa');
  const [themeGrade, setThemeGrade] = useState('dark');
  const [activeTab, setActiveTab] = useState('goals');
  const [dopamineToast, setDopamineToast] = useState(null);
  const [gaugePulse, setGaugePulse] = useState(false);

  const [appSettings, setAppSettings] = useState(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return {
      ambientMode: 'aurora',
      ambientIntensity: 75,
      ambientSpeed: 65,
      ambientOpacity: 80,
      dynamicEnvEnabled: true,
      interactiveMotionEnabled: true,
      performanceMode: 'performance',
      reduceMotion: false,
      masterVolume: 85,
      sfxVolume: 90,
      ambientVolume: 50,
      muted: false,
      typingSoundEnabled: true
    };
  });

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(appSettings));
    } catch (e) {}
  }, [appSettings]);

  const updateSetting = (key, val) => {
    setAppSettings((prev) => ({ ...prev, [key]: val }));
  };

  const [envState, setEnvState] = useState('normal');
  const [bonfireBannerVisible, setBonfireBannerVisible] = useState(false);
  const [shockwaveEvent, setShockwaveEvent] = useState(null);
  const [lastUpdatedEntityId, setLastUpdatedEntityId] = useState(null);

  const [minimizedToTray, setMinimizedToTray] = useState(false);
  const [trayMenuOpen, setTrayMenuOpen] = useState(false);

  const playSfx = useCallback(
    (type) => {
      soundEngine.play(type, {
        muted: appSettings.muted,
        masterVol: appSettings.masterVolume / 100,
        sfxVol: appSettings.sfxVolume / 100,
        typingSound: appSettings.typingSoundEnabled
      });
    },
    [
      appSettings.muted,
      appSettings.masterVolume,
      appSettings.sfxVolume,
      appSettings.typingSoundEnabled
    ]
  );

  const triggerShockwaveAndSpring = useCallback(
    (entityId, e = null, type = 'water') => {
      if (!appSettings.interactiveMotionEnabled || appSettings.reduceMotion) return;
      const x = e?.clientX || window.innerWidth / 2;
      const y = e?.clientY || window.innerHeight / 2;
      setShockwaveEvent({ id: Date.now(), x, y, type });
      if (entityId) {
        setLastUpdatedEntityId(entityId);
        setTimeout(() => setLastUpdatedEntityId(null), 1100);
      }
    },
    [appSettings.interactiveMotionEnabled, appSettings.reduceMotion]
  );

  const triggerBonfireState = useCallback(
    (e = null) => {
      playSfx('bonfire');
      if (!appSettings.dynamicEnvEnabled) return;
      setEnvState('bonfire');
      setBonfireBannerVisible(true);
      triggerShockwaveAndSpring(null, e, 'bonfire');
      setTimeout(() => {
        setBonfireBannerVisible(false);
      }, 3600);
    },
    [appSettings.dynamicEnvEnabled, playSfx, triggerShockwaveAndSpring]
  );

  const triggerFrozenState = useCallback(() => {
    playSfx('frozen');
    if (!appSettings.dynamicEnvEnabled) return;
    setEnvState('frozen');
    setBonfireBannerVisible(false);
  }, [appSettings.dynamicEnvEnabled, playSfx]);

  const [panelDock, setPanelDock] = useState(() => {
    try {
      const saved = localStorage.getItem(DOCK_STORAGE_KEY);
      if (saved && ['right', 'left', 'top', 'bottom', 'floating'].includes(saved)) {
        return saved;
      }
    } catch (e) {}
    return 'right';
  });

  const [floatingCoords, setFloatingCoords] = useState(() => {
    try {
      const saved = localStorage.getItem(FLOAT_POS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.x === 'number' && typeof parsed.y === 'number') {
          return parsed;
        }
      }
    } catch (e) {}
    return { x: 40, y: 84 };
  });

  const [isDraggingPanel, setIsDraggingPanel] = useState(false);
  const [dragHoverDockZone, setDragHoverDockZone] = useState(null);
  const dragOffsetRef = useRef({ dx: 0, dy: 0 });

  useEffect(() => {
    try {
      localStorage.setItem(DOCK_STORAGE_KEY, panelDock);
    } catch (e) {}
  }, [panelDock]);

  useEffect(() => {
    try {
      localStorage.setItem(FLOAT_POS_STORAGE_KEY, JSON.stringify(floatingCoords));
    } catch (e) {}
  }, [floatingCoords]);

  const [goals, setGoals] = useState(() => {
    try {
      const saved = localStorage.getItem(GOALS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {}
    return INITIAL_GOALS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(GOALS_STORAGE_KEY, JSON.stringify(goals));
    } catch (e) {}

    const syncTrayTasks = () => {
      try {
        if (window.lifeosHost && typeof window.lifeosHost.updateTrayTasks === 'function') {
          const items = (Array.isArray(goals) ? goals : [])
            .map((g, gIdx) => {
              const goalTitle = (g?.title?.[lang] || g?.title?.fa || g?.title?.en || '').trim();
              const goalId = g?.id ?? gIdx;
              const blocks = Array.isArray(g?.blocks) ? g.blocks : [];
              const subTasks = blocks
                .map((b, bIdx) => {
                  const label = (b?.label?.[lang] || b?.label?.fa || b?.label?.en || '').trim();
                  return label
                    ? {
                        goalId: String(goalId),
                        blockId: String(b?.id ?? bIdx),
                        blockIndex: bIdx,
                        title: label,
                        done: Boolean(b?.done),
                      }
                    : null;
                })
                .filter(Boolean);
              return goalTitle ? { id: String(goalId), title: goalTitle, tasks: subTasks } : null;
            })
            .filter(Boolean);
          window.lifeosHost.updateTrayTasks(JSON.stringify(items));
        }
      } catch (e) {}
    };

    syncTrayTasks();
    const timer = setTimeout(syncTrayTasks, 600);
    return () => clearTimeout(timer);
  }, [goals, lang]);

  useEffect(() => {
    const handleTrayToggle = (e) => {
      const detail = e?.detail || {};
      const targetGoalId = String(detail.goalId ?? '');
      const targetBlockId = String(detail.blockId ?? '');
      const targetBlockIndex = Number(detail.blockIndex);
      const targetTitle = String(detail.title ?? '').trim();

      setGoals((prev) =>
        (Array.isArray(prev) ? prev : []).map((g, gIdx) => {
          const gId = String(g?.id ?? gIdx);
          if (targetGoalId && gId !== targetGoalId) return g;
          const blocks = Array.isArray(g?.blocks) ? g.blocks : [];
          let matched = false;
          const nextBlocks = blocks.map((b, bIdx) => {
            if (matched) return b;
            const bId = String(b?.id ?? bIdx);
            const bLabel = (b?.label?.[lang] || b?.label?.fa || b?.label?.en || '').trim();
            const isMatch =
              (targetBlockId && bId === targetBlockId) ||
              (!Number.isNaN(targetBlockIndex) && targetBlockIndex === bIdx && (!targetTitle || bLabel === targetTitle)) ||
              (targetTitle && bLabel === targetTitle);
            if (isMatch) {
              matched = true;
              return { ...b, done: !b?.done };
            }
            return b;
          });
          return matched ? { ...g, blocks: nextBlocks } : g;
        })
      );
    };

    window.addEventListener('lifeos-toggle-tray-task', handleTrayToggle);
    return () => window.removeEventListener('lifeos-toggle-tray-task', handleTrayToggle);
  }, [lang]);

  useEffect(() => {
    const onActivateTrayTheme = () => {
      try {
        setThemeGrade((prev) => (prev === 'twilight' ? 'dark' : 'twilight'));
      } catch (e) {}
    };
    window.addEventListener('lifeos-activate-tray-theme', onActivateTrayTheme);
    return () => window.removeEventListener('lifeos-activate-tray-theme', onActivateTrayTheme);
  }, []);

  const [searchQuery, setSearchQuery] = useState('');
  const [showAddGoalModal, setShowAddGoalModal] = useState(false);
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalTag, setNewGoalTag] = useState('');
  const [newGoalNodeIp, setNewGoalNodeIp] = useState('');
  const [draftBlockInput, setDraftBlockInput] = useState('');
  const [draftBlocksList, setDraftBlocksList] = useState(['فاز 1', 'فاز 2']);
  const [editingGoalId, setEditingGoalId] = useState(null);
  const [editingGoalTitleText, setEditingGoalTitleText] = useState('');
  const [editingGoalTagText, setEditingGoalTagText] = useState('');
  const [newPartitionInputs, setNewPartitionInputs] = useState({});
  const [editingPartitionInfo, setEditingPartitionInfo] = useState(null);

  const [monthlyDays, setMonthlyDays] = useState(() => {
    try {
      const saved = localStorage.getItem(MONTHLY_DAYS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length === 30) return parsed;
      }
    } catch (e) {}
    return INITIAL_MONTHLY_DAYS;
  });
  const [selectedDayNum, setSelectedDayNum] = useState(1);
  const [dailyReportDraft, setDailyReportDraft] = useState('');
  const [hoveredHeatmapCell, setHoveredHeatmapCell] = useState(null);

  const [showFinanceChart, setShowFinanceChart] = useState(false);
  const [budgetAmountInput, setBudgetAmountInput] = useState('');
  const [budgetUnit, setBudgetUnit] = useState('toman');
  const [timeframe, setTimeframe] = useState('1M');
  const [candleSets, setCandleSets] = useState(INITIAL_CANDLE_SETS);
  const [showCenterLine, setShowCenterLine] = useState(true);
  const [showColumnBars, setShowColumnBars] = useState(true);
  const [hoveredCandle, setHoveredCandle] = useState(null);

  const [financeBudget, setFinanceBudget] = useState(() => {
    try {
      const saved = localStorage.getItem(FINANCE_BUDGET_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Number.isFinite(parsed.initialRials) && Number.isFinite(parsed.baselineExpenseRials)) return parsed;
      }
    } catch (e) {}
    return null;
  });
  const [calcRawDigits, setCalcRawDigits] = useState('');
  const [currencyUnit, setCurrencyUnit] = useState('toman');
  const [selectedTxCatId, setSelectedTxCatId] = useState('cat-transit');

  const [categories, setCategories] = useState(() => {
    try {
      const saved = localStorage.getItem(CATEGORIES_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {}
    return INITIAL_CATEGORIES;
  });

  useEffect(() => {
    try {
      localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(categories));
    } catch (e) {}
  }, [categories]);

  useEffect(() => {
    try {
      localStorage.setItem(MONTHLY_DAYS_STORAGE_KEY, JSON.stringify(monthlyDays));
    } catch (e) {}
  }, [monthlyDays]);

  useEffect(() => {
    try {
      if (financeBudget) localStorage.setItem(FINANCE_BUDGET_STORAGE_KEY, JSON.stringify(financeBudget));
      else localStorage.removeItem(FINANCE_BUDGET_STORAGE_KEY);
    } catch (e) {}
  }, [financeBudget]);

  const [showCategoryManager, setShowCategoryManager] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryColor, setNewCategoryColor] = useState('#14B8A6');
  const [newCategoryIcon, setNewCategoryIcon] = useState('coffee');
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [editingCategoryName, setEditingCategoryName] = useState('');
  const [activeSubcatInputs, setActiveSubcatInputs] = useState({});
  const [activeKeywordInputs, setActiveKeywordInputs] = useState({});
  const [editingSubcatInfo, setEditingSubcatInfo] = useState(null);

  const [voiceTags, setVoiceTags] = useState(() => {
    try {
      const saved = localStorage.getItem(VOICE_TAGS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {}
    return INITIAL_VOICE_TAGS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(VOICE_TAGS_STORAGE_KEY, JSON.stringify(voiceTags));
    } catch (e) {}
  }, [voiceTags]);

  const [newTagKeyword, setNewTagKeyword] = useState('');
  const [newTagSynonyms, setNewTagSynonyms] = useState('');
  const [newTagCatId, setNewTagCatId] = useState('cat-cafe');
  const [editingTagId, setEditingTagId] = useState(null);
  const [editingTagDraft, setEditingTagDraft] = useState({ keyword: '', synonyms: '', catId: 'cat-cafe' });
  const [synonymInputs, setSynonymInputs] = useState({});

  const [voiceInput, setVoiceInput] = useState('');
  const [pendingVoiceProposal, setPendingVoiceProposal] = useState(null);
  const [draggingToken, setDraggingToken] = useState(null);
  const [dragOverCatId, setDragOverCatId] = useState(null);
  const [learnedMappings, setLearnedMappings] = useState([]);
  const [committedVoiceLogs, setCommittedVoiceLogs] = useState([]);

  const isRTL = lang === 'fa';
  const isDark = themeGrade === 'dark' || themeGrade === 'twilight';
  const isEco = appSettings.performanceMode === 'eco';

  const isAnyEditActive = Boolean(
    editingGoalId ||
      editingCategoryId ||
      showAddGoalModal ||
      (pendingVoiceProposal && pendingVoiceProposal.isEditing)
  );

  const triggerDopamine = (msgFa, msgEn) => {
    setDopamineToast(toLatinDigits(lang === 'fa' ? msgFa : msgEn));
    setGaugePulse(true);
    setTimeout(() => setGaugePulse(false), 550);
    setTimeout(() => setDopamineToast(null), 3200);
  };

  const startPanelDrag = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    dragOffsetRef.current = {
      dx: clientX - floatingCoords.x,
      dy: clientY - floatingCoords.y
    };
    setIsDraggingPanel(true);
    setDragHoverDockZone(panelDock);
  };

  useEffect(() => {
    if (!isDraggingPanel) return;

    const handleMove = (e) => {
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      const edgeThreshold = 95;
      let detectedZone = 'floating';

      if (clientY < edgeThreshold + 44) {
        detectedZone = 'top';
      } else if (clientY > vh - edgeThreshold) {
        detectedZone = 'bottom';
      } else if (clientX < edgeThreshold) {
        detectedZone = 'left';
      } else if (clientX > vw - edgeThreshold) {
        detectedZone = 'right';
      } else {
        detectedZone = 'floating';
      }

      setDragHoverDockZone(detectedZone);
      const nextX = Math.max(12, Math.min(vw - 290, clientX - dragOffsetRef.current.dx));
      const nextY = Math.max(58, Math.min(vh - 180, clientY - dragOffsetRef.current.dy));
      setFloatingCoords({ x: nextX, y: nextY });
    };

    const handleUp = (e) => {
      if (dragHoverDockZone) {
        setPanelDock(dragHoverDockZone);
        playSfx('panel_move');
        triggerShockwaveAndSpring('nav-panel', e, 'water');
        const zoneLabels = {
          right: lang === 'fa' ? 'سمت راست (Right Dock)' : 'Right Dock',
          left: lang === 'fa' ? 'سمت چپ (Left Dock)' : 'Left Dock',
          top: lang === 'fa' ? 'بالای صفحه (Top Dock)' : 'Top Bar Dock',
          bottom: lang === 'fa' ? 'پایین صفحه (Bottom Dock)' : 'Bottom Dock',
          floating: lang === 'fa' ? 'حالت شناور (Floating)' : 'Floating Mode'
        };
        triggerDopamine(
          `📌 موقعیت پنل در «${zoneLabels[dragHoverDockZone]}» تثبیت و ذخیره شد.`,
          `📌 Panel docked to "${zoneLabels[dragHoverDockZone]}" & persisted.`
        );
      }
      setIsDraggingPanel(false);
      setDragHoverDockZone(null);
    };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    window.addEventListener('touchmove', handleMove);
    window.addEventListener('touchend', handleUp);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('touchend', handleUp);
    };
  }, [isDraggingPanel, dragHoverDockZone, lang, playSfx, triggerShockwaveAndSpring]);

  const themeClasses = useMemo(() => {
    const base = {
      light: {
        appBg: 'bg-[#F3EFE6] text-[#1E2621]',
        sidebarBg: 'bg-[#EAE4D8]/95 border-[#C4BCAE]',
        cardBg: 'bg-[#FAF7F0]/95 border-[#BEB5A4] hover:border-[#2D6A4F]',
        elevatedBg: 'bg-[#EFECE3] border-[#C8C0B0]',
        headerBg: 'bg-[#EAE4D8]/95 border-[#C8C0B0]',
        inputBg: 'bg-[#F4F1EA] border-[#B8B0A0] text-[#1E2621]',
        mutedText: 'text-[#525E56]',
        valuePill: 'bg-[#E3DEC3]/85 text-[#1B4332] border border-[#9E977B]',
        accentBadge: 'bg-[#D8ECE2] text-[#1B4332] border-[#6FA68D]'
      },
      twilight: {
        appBg: 'bg-[#151E21] text-[#EAE6DF]',
        sidebarBg: 'bg-[#11191B]/90 border-white/15',
        cardBg: 'bg-[#1D282B]/90 border-white/20 hover:border-emerald-400/70',
        elevatedBg: 'bg-[#151F22]/90 border-white/15',
        headerBg: 'bg-[#11191B]/95 border-white/15',
        inputBg: 'bg-[#131C1E] border-white/20 text-[#EAE6DF]',
        mutedText: 'text-[#A5B8B4]',
        valuePill: 'bg-[#141E20] text-emerald-300 border border-emerald-400/40',
        accentBadge: 'bg-emerald-950/80 text-emerald-300 border-emerald-500/50'
      },
      dark: {
        appBg: 'bg-[#0B1120] text-[#EAE6DF]',
        sidebarBg: 'bg-[#090F1D]/90 border-white/15',
        cardBg: 'bg-[#141E33]/90 border-white/20 hover:border-cyan-400/75',
        elevatedBg: 'bg-[#0F172A]/90 border-white/15',
        headerBg: 'bg-[#090F1D]/95 border-white/15',
        inputBg: 'bg-[#0E1628] border-white/20 text-[#EAE6DF]',
        mutedText: 'text-[#9FB0C7]',
        valuePill: 'bg-[#1B2A44] text-cyan-300 border border-cyan-400/45',
        accentBadge: 'bg-cyan-950/80 text-cyan-300 border-cyan-500/50'
      }
    }[themeGrade];

    if (envState === 'frozen' && appSettings.dynamicEnvEnabled) {
      return {
        ...base,
        appBg: isDark ? 'bg-[#081626] text-[#E0F2FE]' : 'bg-[#E6F0F5] text-[#0F172A]',
        cardBg: isDark
          ? 'bg-[#0D2136]/90 border-sky-300/35 hover:border-sky-300/80'
          : 'bg-[#F0F7FA]/95 border-sky-400/50',
        valuePill: 'bg-sky-950/80 text-sky-200 border border-sky-400/50'
      };
    }

    if (envState === 'bonfire' && appSettings.dynamicEnvEnabled) {
      return {
        ...base,
        appBg: isDark ? 'bg-[#1A0F0A] text-[#FEF3C7]' : 'bg-[#F7EFE6] text-[#291509]',
        cardBg: isDark
          ? 'bg-[#261610]/90 border-amber-400/40 hover:border-orange-400/85'
          : 'bg-[#FDF8F2]/95 border-amber-500/50',
        valuePill: 'bg-amber-950/80 text-amber-200 border border-amber-400/50'
      };
    }

    return base;
  }, [themeGrade, envState, appSettings.dynamicEnvEnabled, isDark]);

  const handleCalcInputChange = (e) => {
    playSfx('typing');
    const clean32 = sanitize32DigitString(e.target.value);
    setCalcRawDigits(clean32);
  };

  const handleSwitchCurrencyUnit = (targetUnit, convertValue = true) => {
    playSfx('click');
    if (targetUnit === currencyUnit) return;
    if (convertValue && calcRawDigits && calcRawDigits !== '0') {
      if (targetUnit === 'rial') {
        setCalcRawDigits((prev) => sanitize32DigitString(prev + '0'));
      } else {
        setCalcRawDigits((prev) =>
          prev.length > 1 ? prev.slice(0, -1) : '0'
        );
      }
    }
    setCurrencyUnit(targetUnit);
  };

  const commitTransactionToFinanceAndCandles = (
    digitsStr,
    unit,
    catId,
    sourceLabel = 'Calculator',
    e = null
  ) => {
    const clean = sanitize32DigitString(digitsStr);
    if (!clean || clean === '0') return;

    const rialString = unit === 'toman' ? clean + '0' : clean;
    const numericRials = Number(rialString.slice(0, 15));

    setCategories((prev) =>
      prev.map((c) =>
        c.id === catId ? { ...c, amount: c.amount + numericRials } : c
      )
    );

    const deltaMillions = Math.min(
      85,
      Math.max(1.2, +(numericRials / 1000000).toFixed(2))
    );

    setCandleSets((prev) => {
      const list = [...(prev[timeframe] || [])];
      if (list.length === 0) {
        const now = new Date();
        list.push({
          id: `tx-${Date.now()}`,
          label: lang === 'fa' ? 'امروز' : 'Today',
          subLabel: now.toLocaleDateString(lang === 'fa' ? 'fa-IR' : 'en-GB'),
          date: now.toISOString().slice(0, 10),
          open: 0,
          high: deltaMillions,
          low: 0,
          close: deltaMillions,
          exactCallout: format32DigitCommas(clean)
        });
      } else {
        const lastIdx = list.length - 1;
        const lastC = { ...list[lastIdx] };
        const nextClose = +(lastC.close + deltaMillions).toFixed(1);
        lastC.close = nextClose;
        lastC.high = Math.max(lastC.high, +(nextClose + 2.1).toFixed(1));
        list[lastIdx] = lastC;
      }
      return { ...prev, [timeframe]: list };
    });

    playSfx('save');
    triggerShockwaveAndSpring(catId, e, 'water');

    const formattedDisplay = `${format32DigitCommas(clean)} ${
      unit === 'toman'
        ? lang === 'fa'
          ? 'تومان'
          : 'Tomans'
        : lang === 'fa'
        ? 'ریال'
        : 'Rials'
    }`;

    triggerDopamine(
      `💹 ثبت قطعی (${sourceLabel}): ${formattedDisplay} به نمودار کندل اضافه شد!`,
      `💹 Committed (${sourceLabel}): ${formattedDisplay} added to Candlestick!`
    );
  };

  const handleCalculatorSubmit = (e) => {
    e.preventDefault();
    if (!calcRawDigits || calcRawDigits === '0') return;
    commitTransactionToFinanceAndCandles(
      calcRawDigits,
      currencyUnit,
      selectedTxCatId,
      lang === 'fa' ? 'ماشین‌حساب مالی' : 'Financial Terminal',
      e
    );
  };

  const handleAddNewCategory = (e) => {
    e.preventDefault();
    const clean = toLatinDigits(newCategoryName.trim());
    if (!clean) return;
    const newId = `cat-${Date.now()}`;
    const newCat = {
      id: newId,
      name: { fa: clean, en: clean },
      type: 'expense',
      amount: 0,
      color: newCategoryColor,
      iconName: newCategoryIcon,
      subcategories: ['عمومی'],
      keywords: [clean]
    };
    setCategories((prev) => [newCat, ...prev]);
    setNewCategoryName('');
    playSfx('add_goal');
    triggerShockwaveAndSpring(newId, e, 'water');
    triggerDopamine(
      `📁 دسته‌بندی جدید «${clean}» با موج فیزیکی ایجاد شد!`,
      `📁 New category "${clean}" created!`
    );
  };

  const handleDeleteCategory = (catId, catTitle) => {
    if (categories.length <= 1) return;
    playSfx('click');
    setCategories((prev) => prev.filter((c) => c.id !== catId));
    if (selectedTxCatId === catId) {
      const remaining = categories.filter((c) => c.id !== catId);
      if (remaining[0]) setSelectedTxCatId(remaining[0].id);
    }
    triggerDopamine(
      `🗑️ دسته‌بندی «${catTitle}» حذف شد.`,
      `🗑️ Category "${catTitle}" deleted.`
    );
  };

  const handleSaveCategoryRename = (catId, e = null) => {
    const clean = toLatinDigits(editingCategoryName.trim());
    if (clean) {
      setCategories((prev) =>
        prev.map((c) =>
          c.id === catId ? { ...c, name: { fa: clean, en: clean } } : c
        )
      );
    }
    setEditingCategoryId(null);
    setEditingCategoryName('');
    playSfx('save');
    triggerShockwaveAndSpring(catId, e, 'water');
  };

  const handleAddSubcategory = (catId, e = null) => {
    const raw = activeSubcatInputs[catId] || '';
    const clean = toLatinDigits(raw.trim());
    if (!clean) return;
    setCategories((prev) =>
      prev.map((c) =>
        c.id === catId
          ? { ...c, subcategories: [...(c.subcategories || []), clean] }
          : c
      )
    );
    setActiveSubcatInputs((prev) => ({ ...prev, [catId]: '' }));
    playSfx('save');
    triggerShockwaveAndSpring(catId, e, 'water');
  };

  const handleDeleteSubcategory = (catId, subIdx) => {
    playSfx('click');
    setCategories((prev) =>
      prev.map((c) =>
        c.id === catId
          ? { ...c, subcategories: (c.subcategories || []).filter((_, i) => i !== subIdx) }
          : c
      )
    );
  };

  const handleMoveSubcategory = (catId, subIdx, dir) => {
    playSfx('click');
    setCategories((prev) =>
      prev.map((c) => {
        if (c.id !== catId) return c;
        const list = [...(c.subcategories || [])];
        const targetIdx = subIdx + dir;
        if (targetIdx < 0 || targetIdx >= list.length) return c;
        const temp = list[subIdx];
        list[subIdx] = list[targetIdx];
        list[targetIdx] = temp;
        return { ...c, subcategories: list };
      })
    );
  };

  const handleSaveSubcategoryEdit = () => {
    if (!editingSubcatInfo) return;
    const { catId, idx, text } = editingSubcatInfo;
    const clean = toLatinDigits(text.trim());
    if (clean) {
      setCategories((prev) =>
        prev.map((c) => {
          if (c.id !== catId) return c;
          const next = [...(c.subcategories || [])];
          next[idx] = clean;
          return { ...c, subcategories: next };
        })
      );
    }
    setEditingSubcatInfo(null);
    playSfx('save');
  };

  const handleAddVoiceTag = (e) => {
    e.preventDefault();
    const cleanKw = toLatinDigits(newTagKeyword.trim());
    if (!cleanKw) return;
    const synList = newTagSynonyms
      .split(/[,،]+/)
      .map((s) => toLatinDigits(s.trim()))
      .filter(Boolean);
    const newTag = {
      id: `vt-${Date.now()}`,
      keyword: cleanKw,
      synonyms: synList,
      catId: newTagCatId || categories[0]?.id || 'cat-cafe',
      enabled: true
    };
    setVoiceTags((prev) => [newTag, ...prev]);
    setNewTagKeyword('');
    setNewTagSynonyms('');
    playSfx('add_goal');
    triggerShockwaveAndSpring(newTag.id, e, 'water');
    triggerDopamine(
      `🏷️ تگ صوتی «${cleanKw}» به موتور تشخیص اضافه و ذخیره شد!`,
      `🏷️ Voice tag "${cleanKw}" added to recognition engine!`
    );
  };

  const handleToggleVoiceTag = (tagId) => {
    playSfx('click');
    setVoiceTags((prev) =>
      prev.map((t) => (t.id === tagId ? { ...t, enabled: !t.enabled } : t))
    );
  };

  const handleDeleteVoiceTag = (tagId) => {
    playSfx('click');
    setVoiceTags((prev) => prev.filter((t) => t.id !== tagId));
  };

  const handleSaveVoiceTagEdit = (tagId, e = null) => {
    const cleanKw = toLatinDigits(editingTagDraft.keyword.trim());
    if (!cleanKw) return;
    const synList = String(editingTagDraft.synonyms || '')
      .split(/[,،]+/)
      .map((s) => toLatinDigits(s.trim()))
      .filter(Boolean);
    setVoiceTags((prev) =>
      prev.map((t) =>
        t.id === tagId
          ? { ...t, keyword: cleanKw, synonyms: synList, catId: editingTagDraft.catId }
          : t
      )
    );
    setEditingTagId(null);
    playSfx('save');
    triggerShockwaveAndSpring(tagId, e, 'water');
  };

  const handleAddTagSynonym = (tagId) => {
    const raw = synonymInputs[tagId] || '';
    const clean = toLatinDigits(raw.trim());
    if (!clean) return;
    setVoiceTags((prev) =>
      prev.map((t) =>
        t.id === tagId && !t.synonyms.includes(clean)
          ? { ...t, synonyms: [...t.synonyms, clean] }
          : t
      )
    );
    setSynonymInputs((prev) => ({ ...prev, [tagId]: '' }));
    playSfx('save');
  };

  const handleRemoveTagSynonym = (tagId, synToRemove) => {
    playSfx('click');
    setVoiceTags((prev) =>
      prev.map((t) =>
        t.id === tagId
          ? { ...t, synonyms: t.synonyms.filter((s) => s !== synToRemove) }
          : t
      )
    );
  };

  const parseVoiceCommandToProposal = (spokenString) => {
    playSfx('click');
    const cleanText = toLatinDigits(spokenString.trim());
    if (!cleanText) return;

    const isRial =
      cleanText.includes('ریال') || cleanText.toLowerCase().includes('rial');
    const unit = isRial ? 'rial' : 'toman';

    const numMatch = cleanText.match(/(\d[\d,]*)/);
    let rawNumStr = numMatch ? numMatch[1].replace(/,/g, '') : '250';
    let cleanDigits = sanitize32DigitString(rawNumStr) || '250';

    if (cleanText.includes('میلیارد')) cleanDigits += '000000000';
    else if (cleanText.includes('میلیون')) cleanDigits += '000000';
    else if (cleanText.includes('هزار')) cleanDigits += '000';

    const amountDigits = sanitize32DigitString(cleanDigits);

    let account = 'کارت بانکی (پیش‌فرض)';
    if (cleanText.includes('بلو') || cleanText.toLowerCase().includes('blu')) {
      account = 'کارت بلو (Blu Card)';
    } else if (cleanText.includes('ملت')) {
      account = 'کارت ملت (Mellat)';
    } else if (cleanText.includes('سامان')) {
      account = 'کارت سامان (Saman)';
    } else if (cleanText.includes('نقد')) {
      account = 'پرداخت نقدی (Cash)';
    }

    let matchedCat = categories.find((c) => c.id === 'cat-general') || categories[0];
    let detectedToken = 'خرید';
    let matchedRuleLabel = 'پیش‌فرض (Default)';
    let matchedFromVoiceTags = false;

    for (const tag of voiceTags) {
      if (!tag.enabled) continue;
      const allTerms = [tag.keyword, ...(tag.synonyms || [])];
      const hit = allTerms.find((term) => term && cleanText.includes(term));
      if (hit) {
        const targetCat = categories.find((c) => c.id === tag.catId);
        if (targetCat) {
          matchedCat = targetCat;
          detectedToken = hit;
          matchedRuleLabel = `${hit} (Tag: ${tag.keyword})`;
          matchedFromVoiceTags = true;
          break;
        }
      }
    }

    if (!matchedFromVoiceTags) {
      for (const cat of categories) {
        const foundKw = (cat.keywords || []).find((kw) => cleanText.includes(kw));
        if (foundKw) {
          matchedCat = cat;
          detectedToken = foundKw;
          matchedRuleLabel = `${foundKw} (Category Keyword)`;
          break;
        }
      }
    }

    setPendingVoiceProposal({
      id: `prop-${Date.now()}`,
      rawText: cleanText,
      amountDigits,
      unit,
      suggestedCatId: matchedCat.id,
      account,
      txType:
        matchedCat.type === 'income'
          ? 'درآمد (Income)'
          : matchedCat.type === 'saving'
          ? 'پس‌انداز (Saving)'
          : 'هزینه (Expense)',
      description: `استخراج صوتی (${detectedToken})`,
      detectedToken,
      matchedRuleLabel,
      isEditing: false
    });

    triggerDopamine(
      `🎙️ پیشنهاد استخراج صوتی آماده شد (${matchedRuleLabel}) — لطفاً بررسی و Agree کنید.`,
      `🎙️ Voice Diff Proposal staged (${matchedRuleLabel}) — Please review and click Agree.`
    );
  };

  const handleConfirmVoiceProposal = (e) => {
    if (!pendingVoiceProposal) return;
    const targetCat =
      categories.find((c) => c.id === pendingVoiceProposal.suggestedCatId) ||
      categories[0];

    commitTransactionToFinanceAndCandles(
      pendingVoiceProposal.amountDigits,
      pendingVoiceProposal.unit,
      targetCat.id,
      'Voice Confirmed',
      e
    );

    const formattedAmt = `${format32DigitCommas(
      pendingVoiceProposal.amountDigits
    )} ${pendingVoiceProposal.unit === 'toman' ? 'Toman' : 'Rial'}`;

    setCommittedVoiceLogs((prev) => [
      {
        id: `vlog-${Date.now()}`,
        time: 'Just Now (Confirmed)',
        raw: pendingVoiceProposal.rawText,
        amountDisplay: formattedAmt,
        card: pendingVoiceProposal.account,
        categoryName: targetCat.name[lang] || targetCat.name.fa,
        status: 'Confirmed & Committed by User'
      },
      ...prev
    ]);

    setPendingVoiceProposal(null);
    triggerBonfireState(e);
  };

  const handleReassignTokenToCategory = (tokenStr, targetCatId, e = null) => {
    const cleanToken = toLatinDigits((tokenStr || '').trim());
    const targetCat = categories.find((c) => c.id === targetCatId);
    if (!targetCat) return;

    if (cleanToken) {
      setCategories((prev) =>
        prev.map((c) => {
          const withoutToken = (c.keywords || []).filter((k) => k !== cleanToken);
          if (c.id === targetCatId) {
            return { ...c, keywords: [...withoutToken, cleanToken] };
          }
          return { ...c, keywords: withoutToken };
        })
      );

      setVoiceTags((prev) => {
        const existingIdx = prev.findIndex(
          (t) => t.keyword === cleanToken || (t.synonyms || []).includes(cleanToken)
        );
        if (existingIdx > -1) {
          return prev.map((t, i) =>
            i === existingIdx ? { ...t, catId: targetCatId, enabled: true } : t
          );
        }
        return [
          {
            id: `vt-${Date.now()}`,
            keyword: cleanToken,
            synonyms: [],
            catId: targetCatId,
            enabled: true
          },
          ...prev
        ];
      });

      setLearnedMappings((prev) => [
        {
          token: cleanToken,
          categoryName: targetCat.name.fa,
          time: 'Saved to Keyword Engine'
        },
        ...prev.filter((m) => m.token !== cleanToken)
      ]);
    }

    if (pendingVoiceProposal) {
      setPendingVoiceProposal((prev) => ({
        ...prev,
        suggestedCatId: targetCatId
      }));
    }

    setDraggingToken(null);
    setDragOverCatId(null);
    playSfx('save');
    triggerShockwaveAndSpring(targetCatId, e, 'water');

    triggerDopamine(
      `🧠 یادگیری هوشمند: واژه «${cleanToken}» به دسته «${targetCat.name.fa}» متصل شد!`,
      `🧠 Learned Rule Saved: "${cleanToken}" mapped to "${targetCat.name.en}"!`
    );
  };

  const toggleGoalBlock = (goalId, blockId, e) => {
    let completedNow = false;
    setGoals((prev) =>
      prev.map((g) => {
        if (g.id !== goalId) return g;
        const updatedBlocks = g.blocks.map((b) => {
          if (b.id !== blockId) return b;
          const nextDone = !b.done;
          if (nextDone) {
            completedNow = true;
            triggerDopamine(
              `🔥 BONFIRE LIT | «${b.label[lang] || b.label.fa}» در «${
                g.title[lang] || g.title.fa
              }» تکمیل شد!`,
              `🔥 BONFIRE KINDLED | "${b.label.en || b.label.fa}" completed!`
            );
          }
          return { ...b, done: nextDone };
        });
        return { ...g, blocks: updatedBlocks };
      })
    );

    if (completedNow) {
      triggerBonfireState(e);
    } else {
      playSfx('click');
    }
  };

  const openCreateGoalModal = () => {
    playSfx('click');
    const nextIdx = goals.length + 1;
    const padded = nextIdx < 10 ? `0${nextIdx}` : `${nextIdx}`;
    setNewGoalTitle('');
    setNewGoalTag(lang === 'fa' ? 'هدف شخصی' : 'Personal Node');
    setNewGoalNodeIp(`node://10.0.1.${padded}`);
    setDraftBlockInput('');
    setDraftBlocksList(lang === 'fa' ? ['مرحله 1', 'مرحله 2'] : ['Phase 1', 'Phase 2']);
    setShowAddGoalModal(true);
  };

  const handleCreateGoalSubmit = (e) => {
    e.preventDefault();
    const cleanTitle = toLatinDigits(newGoalTitle.trim());
    if (!cleanTitle) return;
    const finalBlocks = [...draftBlocksList];
    if (draftBlockInput.trim()) {
      finalBlocks.push(toLatinDigits(draftBlockInput.trim()));
    }
    const effective = finalBlocks.length > 0 ? finalBlocks : ['Step 1'];
    const ts = Date.now();
    const newId = `goal-${ts}`;
    const newGoalObj = {
      id: newId,
      nodeIp: toLatinDigits(newGoalNodeIp.trim() || `node://10.0.1.${goals.length + 1}`),
      title: { fa: cleanTitle, en: cleanTitle },
      tag: {
        fa: toLatinDigits(newGoalTag.trim() || 'هدف جدید'),
        en: toLatinDigits(newGoalTag.trim() || 'Custom Goal')
      },
      blocks: effective.map((b, idx) => ({
        id: `b-${ts}-${idx}`,
        label: { fa: toLatinDigits(b), en: toLatinDigits(b) },
        done: false
      }))
    };
    setGoals((prev) => [newGoalObj, ...prev]);
    setShowAddGoalModal(false);
    playSfx('add_goal');
    triggerShockwaveAndSpring(newId, e, 'water');
    triggerDopamine(
      `🚀 نود هدف «${cleanTitle}» با موج فیزیکی ساخته شد!`,
      `🚀 Goal Node "${cleanTitle}" deployed with water-drop ripple!`
    );
  };

  const handleSaveGoalRename = (goalId, e) => {
    const clean = toLatinDigits(editingGoalTitleText.trim());
    const cleanTag = toLatinDigits(editingGoalTagText.trim());
    if (clean) {
      setGoals((prev) =>
        prev.map((g) =>
          g.id === goalId
            ? {
                ...g,
                title: { fa: clean, en: clean },
                tag: cleanTag ? { fa: cleanTag, en: cleanTag } : g.tag
              }
            : g
        )
      );
    }
    setEditingGoalId(null);
    setEditingGoalTitleText('');
    setEditingGoalTagText('');
    playSfx('save');
    triggerShockwaveAndSpring(goalId, e, 'water');
  };

  const handleMoveGoalCard = (goalId, dir) => {
    playSfx('click');
    setGoals((prev) => {
      const idx = prev.findIndex((g) => g.id === goalId);
      if (idx === -1) return prev;
      const targetIdx = idx + dir;
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      const copy = [...prev];
      const temp = copy[idx];
      copy[idx] = copy[targetIdx];
      copy[targetIdx] = temp;
      return copy;
    });
  };

  const handleAddPartitionBlock = (goalId, e = null) => {
    const raw = newPartitionInputs[goalId] || '';
    const clean = toLatinDigits(raw.trim());
    if (!clean) return;
    const newBlock = {
      id: `b-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      label: { fa: clean, en: clean },
      done: false
    };
    setGoals((prev) =>
      prev.map((g) =>
        g.id === goalId ? { ...g, blocks: [...g.blocks, newBlock] } : g
      )
    );
    setNewPartitionInputs((prev) => ({ ...prev, [goalId]: '' }));
    playSfx('save');
    triggerShockwaveAndSpring(goalId, e, 'water');
  };

  const handleDeletePartitionBlock = (goalId, blockId) => {
    playSfx('click');
    setGoals((prev) =>
      prev.map((g) =>
        g.id === goalId
          ? { ...g, blocks: g.blocks.filter((b) => b.id !== blockId) }
          : g
      )
    );
  };

  const handleMovePartitionBlock = (goalId, blockIdx, dir) => {
    playSfx('click');
    setGoals((prev) =>
      prev.map((g) => {
        if (g.id !== goalId) return g;
        const list = [...g.blocks];
        const targetIdx = blockIdx + dir;
        if (targetIdx < 0 || targetIdx >= list.length) return g;
        const temp = list[blockIdx];
        list[blockIdx] = list[targetIdx];
        list[targetIdx] = temp;
        return { ...g, blocks: list };
      })
    );
  };

  const handleSavePartitionRename = (e = null) => {
    if (!editingPartitionInfo) return;
    const { goalId, blockId, text } = editingPartitionInfo;
    const clean = toLatinDigits(text.trim());
    if (clean) {
      setGoals((prev) =>
        prev.map((g) =>
          g.id === goalId
            ? {
                ...g,
                blocks: g.blocks.map((b) =>
                  b.id === blockId ? { ...b, label: { fa: clean, en: clean } } : b
                )
              }
            : g
        )
      );
    }
    setEditingPartitionInfo(null);
    playSfx('save');
    if (goalId) triggerShockwaveAndSpring(goalId, e, 'water');
  };

  const handleDeleteGoal = (goalId, titleStr) => {
    playSfx('click');
    setGoals((prev) => prev.filter((g) => g.id !== goalId));
    triggerDopamine(
      `🗑️ هدف «${titleStr}» حذف شد.`,
      `🗑️ Goal "${titleStr}" removed.`
    );
  };

  const masterStats = useMemo(() => {
    let totalBlocks = 0;
    let completedBlocks = 0;
    let fullyCompletedGoals = 0;
    goals.forEach((g) => {
      totalBlocks += g.blocks.length;
      const doneCount = g.blocks.filter((b) => b.done).length;
      completedBlocks += doneCount;
      if (doneCount === g.blocks.length && g.blocks.length > 0) {
        fullyCompletedGoals += 1;
      }
    });
    const percentage = totalBlocks > 0 ? (completedBlocks / totalBlocks) * 100 : 0;
    return { totalBlocks, completedBlocks, fullyCompletedGoals, percentage };
  }, [goals]);

  const filteredGoals = useMemo(() => {
    if (!searchQuery.trim()) return goals;
    const q = searchQuery.toLowerCase();
    return goals.filter(
      (g) =>
        g.title.fa.toLowerCase().includes(q) ||
        g.title.en.toLowerCase().includes(q) ||
        g.nodeIp.toLowerCase().includes(q)
    );
  }, [goals, searchQuery]);

  const selectedDayObj = useMemo(
    () => monthlyDays.find((d) => d.day === selectedDayNum) || monthlyDays[23],
    [monthlyDays, selectedDayNum]
  );

  useEffect(() => {
    setDailyReportDraft(selectedDayObj?.dailyReport || '');
  }, [selectedDayNum]);

  const handleSaveDailyReport = () => {
    const clean = dailyReportDraft.trim();
    setMonthlyDays((prev) => prev.map((day) => {
      if (day.day !== selectedDayNum) return day;
      const hasReport = Boolean(clean);
      return {
        ...day,
        dailyReport: clean,
        status: hasReport && (day.status === 'future' || day.status === 'missed') ? 'active' : day.status,
        score: hasReport ? Math.max(1, day.score || 0) : day.score,
        tasksDone: hasReport && !(day.tasksDone || []).includes('گزارش روزانه')
          ? [...(day.tasksDone || []), 'گزارش روزانه']
          : (day.tasksDone || []).filter((task) => task !== 'گزارش روزانه' || hasReport)
      };
    }));
    playSfx('save');
    triggerDopamine('گزارش روزانه ذخیره شد.', 'Daily journal entry saved.');
  };

  const handleSelectCalendarDay = (dObj, e) => {
    setSelectedDayNum(dObj.day);
    if (dObj.status === 'missed' || (dObj.score === 0 && dObj.status !== 'future')) {
      triggerFrozenState();
      triggerDopamine(
        `❄️ روز ${dObj.day} بدون فعالیت ثبت‌شده است — محیط وارد وضعیت یخ‌زده (Frozen State) شد.`,
        `❄️ Day ${dObj.day} has 0 activity — Environment shifted to Frozen State.`
      );
    } else if (dObj.score >= 85) {
      triggerBonfireState(e);
    } else {
      playSfx('click');
      setEnvState('normal');
    }
  };

  const calendarStats = useMemo(() => {
    const elapsedDays = monthlyDays.filter((d) => d.status !== 'future');
    const activeDays = elapsedDays.filter(
      (d) => d.status === 'active' || d.status === 'today'
    );
    const activeRate =
      elapsedDays.length > 0
        ? Math.round((activeDays.length / elapsedDays.length) * 100)
        : 0;
    return { activeCount: activeDays.length, elapsedCount: elapsedDays.length, activeRate };
  }, [monthlyDays]);

  const yearlyHeatmapWeeks = useMemo(() => {
    const cells = monthlyDays.map((day) => {
      const hasActivity = day.status === 'active' || day.status === 'today' || Boolean(day.dailyReport);
      const level = !hasActivity ? 0 : day.score >= 85 ? 4 : day.score >= 65 ? 3 : day.score >= 35 ? 2 : 1;
      return {
        id: `day-${day.day}`,
        day: day.day,
        level,
        count: (day.tasksDone || []).length + (day.dailyReport ? 1 : 0),
        dateStr: `روز ${day.day}`
      };
    });
    return Array.from({ length: 5 }, (_, weekIndex) => cells.slice(weekIndex * 7, weekIndex * 7 + 7));
  }, [monthlyDays]);

  const currentCandles = candleSets[timeframe] || [];
  const totalExpenseSpend = useMemo(
    () =>
      categories
        .filter((c) => c.type === 'expense')
        .reduce((acc, c) => acc + c.amount, 0),
    [categories]
  );

  const financeBudgetSpentRials = financeBudget
    ? Math.max(0, totalExpenseSpend - financeBudget.baselineExpenseRials)
    : 0;
  const financeBudgetRemainingRials = financeBudget
    ? financeBudget.initialRials - financeBudgetSpentRials
    : null;
  const financeBudgetProgress = financeBudget && financeBudget.initialRials > 0
    ? Math.min(100, Math.round((financeBudgetSpentRials / financeBudget.initialRials) * 100))
    : 0;

  const handleSaveFinanceBudget = (e) => {
    e.preventDefault();
    const clean = sanitize32DigitString(budgetAmountInput);
    if (!clean || clean === '0') return;
    const rialText = budgetUnit === 'toman' ? clean + '0' : clean;
    const amountRials = Number(rialText.slice(0, 15));
    if (!Number.isFinite(amountRials) || amountRials <= 0) return;
    setFinanceBudget({
      initialRials: amountRials,
      baselineExpenseRials: totalExpenseSpend,
      unit: budgetUnit,
      startedAt: new Date().toISOString()
    });
    setBudgetAmountInput('');
    playSfx('save');
    triggerDopamine(
      'بودجه اولیه ثبت شد؛ هزینه‌های جدید از این مبلغ کم می‌شوند.',
      'Budget saved. New expenses will be deducted from it.'
    );
  };

  const formatBudgetRials = (rialValue, unit = 'toman') => {
    const value = unit === 'toman' ? Math.floor(rialValue / 10) : Math.round(rialValue);
    return format32DigitCommas(String(Math.max(0, value)));
  };

  const calcFormattedCommas = format32DigitCommas(calcRawDigits);
  const calcSpelledWords = convert32DigitToWords(calcRawDigits, currencyUnit, lang);
  const calcVisualMeta = getMagnitudeVisualMeta(calcRawDigits, lang);
  const isHorizontalDock = panelDock === 'top' || panelDock === 'bottom';

  const workspaceFlexClass =
    panelDock === 'top'
      ? 'flex-col'
      : panelDock === 'bottom'
      ? 'flex-col-reverse'
      : panelDock === 'left'
      ? isRTL
        ? 'flex-col md:flex-row-reverse'
        : 'flex-col md:flex-row'
      : panelDock === 'right'
      ? isRTL
        ? 'flex-col md:flex-row'
        : 'flex-col md:flex-row-reverse'
      : 'flex-col';

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      style={{
        fontFamily:
          "'Inter', 'Vazirmatn', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
        fontVariantNumeric: 'tabular-nums'
      }}
      className={`min-h-screen w-full flex flex-col relative overflow-x-hidden transition-colors duration-700 ${themeClasses.appBg}`}
    >
      <style>{`
        @keyframes tabSlideFade {
          0% { opacity: 0; transform: translateY(12px) scale(0.992); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        .animate-tab-enter {
          animation: tabSlideFade 0.36s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @keyframes iosSiblingJiggle {
          0% { transform: rotate(-0.45deg) translateY(0px); }
          25% { transform: rotate(0.45deg) translateY(-1px); }
          50% { transform: rotate(-0.35deg) translateY(0.5px); }
          75% { transform: rotate(0.4deg) translateY(-0.5px); }
          100% { transform: rotate(-0.45deg) translateY(0px); }
        }
        .ios-jiggle-sibling {
          animation: iosSiblingJiggle 0.34s infinite ease-in-out;
        }
        @keyframes springDropSettle {
          0% { transform: scale(0.86) translateY(-18px); opacity: 0.4; }
          45% { transform: scale(1.045) translateY(4px); opacity: 1; }
          72% { transform: scale(0.985) translateY(-2px); }
          100% { transform: scale(1) translateY(0); }
        }
        .spring-settle-active {
          animation: springDropSettle 0.68s cubic-bezier(0.22, 1.35, 0.36, 1) forwards;
          box-shadow: 0 0 0 3px rgba(52, 211, 153, 0.55), 0 22px 44px -10px rgba(16, 185, 129, 0.35) !important;
        }
        .depth-card-3d {
          box-shadow:
            0 14px 32px -10px rgba(0, 0, 0, 0.46),
            0 4px 12px -2px rgba(0, 0, 0, 0.25),
            inset 0 1px 0 0 rgba(255, 255, 255, 0.28),
            inset 0 0 0 1px rgba(255, 255, 255, 0.09);
          transition: transform 0.26s cubic-bezier(0.16, 1, 0.3, 1),
                      box-shadow 0.26s cubic-bezier(0.16, 1, 0.3, 1),
                      border-color 0.25s ease;
        }
        .depth-card-3d:hover {
          transform: translateY(-3px) scale(1.004);
          box-shadow:
            0 20px 40px -12px rgba(0, 0, 0, 0.58),
            0 8px 18px -4px rgba(0, 0, 0, 0.32),
            inset 0 1.5px 0 0 rgba(255, 255, 255, 0.42),
            inset 0 0 0 1px rgba(255, 255, 255, 0.16);
        }
        .tactile-btn {
          box-shadow:
            0 6px 14px -3px rgba(0, 0, 0, 0.38),
            inset 0 1px 0 0 rgba(255, 255, 255, 0.35);
          border: 1px solid rgba(255, 255, 255, 0.22);
          transition: transform 0.18s cubic-bezier(0.16, 1, 0.3, 1),
                      box-shadow 0.18s ease,
                      background-color 0.2s ease,
                      border-color 0.2s ease;
        }
        .tactile-btn:hover {
          transform: translateY(-2px);
          box-shadow:
            0 10px 20px -4px rgba(0, 0, 0, 0.48),
            inset 0 1.5px 0 0 rgba(255, 255, 255, 0.5);
          border-color: rgba(255, 255, 255, 0.38);
        }
        .tactile-btn:active {
          transform: translateY(1px) scale(0.96);
        }
      `}</style>

      <AmbientBackgroundCanvas
        mode={appSettings.ambientMode}
        intensity={appSettings.ambientIntensity}
        speed={appSettings.ambientSpeed}
        opacity={appSettings.ambientOpacity}
        ecoMode={isEco}
        reduceMotion={appSettings.reduceMotion}
        envState={appSettings.dynamicEnvEnabled ? envState : 'normal'}
        shockwaveEvent={shockwaveEvent}
        isDark={isDark}
      />

      {envState === 'frozen' && appSettings.dynamicEnvEnabled && (
        <div
          className="fixed inset-0 pointer-events-none z-30 transition-opacity duration-1000"
          style={{
            boxShadow:
              'inset 0 0 110px 28px rgba(56, 189, 248, 0.28), inset 0 0 35px 8px rgba(186, 230, 253, 0.35)'
          }}
        />
      )}

      {envState === 'bonfire' && appSettings.dynamicEnvEnabled && (
        <div
          className="fixed inset-0 pointer-events-none z-30 transition-opacity duration-1000"
          style={{
            boxShadow:
              'inset 0 -90px 130px -20px rgba(249, 115, 22, 0.32), inset 0 0 60px 8px rgba(245, 158, 11, 0.16)'
          }}
        />
      )}

      {bonfireBannerVisible && (
        <div className="fixed inset-x-0 top-1/3 z-50 pointer-events-none flex items-center justify-center animate-tab-enter">
          <div className="w-full py-5 bg-gradient-to-r from-transparent via-black/80 to-transparent border-y border-amber-400/50 flex flex-col items-center justify-center shadow-2xl">
            <div className="text-2xl sm:text-4xl font-serif tracking-[0.28em] font-bold text-amber-400 drop-shadow-[0_0_20px_rgba(251,146,60,0.9)]">
              BONFIRE LIT
            </div>
            <div className="text-xs font-mono text-amber-200/90 tracking-widest mt-1">
              {lang === 'fa'
                ? '🔥 فعالیت تکمیل شد — گرمای آتش جایگزین سرمای محیط گردید'
                : '🔥 ACHIEVEMENT KINDLED — WARMTH RESTORED TO THE VAULT'}
            </div>
          </div>
        </div>
      )}

      {minimizedToTray && (
        <div className="fixed inset-0 z-50 bg-[#070B14]/90 backdrop-blur-xl flex flex-col items-center justify-center p-6 text-center">
          <div className="max-w-md w-full p-6 rounded-3xl border border-white/20 bg-[#11192B] depth-card-3d space-y-4">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-emerald-500 via-teal-600 to-cyan-600 flex items-center justify-center shadow-xl border border-white/30">
              <Flame className="w-9 h-9 text-amber-300" />
            </div>
            <h2 className="text-lg font-extrabold text-[#FAF7F0]">
              {lang === 'fa'
                ? 'برنامه در System Tray ویندوز ۱۱ در حال اجراست'
                : 'LifeOS Vault is Running in Windows 11 System Tray'}
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              {lang === 'fa'
                ? 'با بستن پنجره، برنامه بسته نشد بلکه به بخش Hidden Icons (کنار ساعت ویندوز) منتقل شد. برای بازگشت، روی آیکون LifeOS در نوار وظیفه پایین دابل‌کلیک کنید یا از منوی راست‌کلیک گزینه Open را بزنید.'
                : 'Closing the window minimized LifeOS Vault to the Windows System Tray. Double-click the tray icon at the bottom-right corner or right-click and select Open.'}
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <button
                onClick={() => {
                  playSfx('click');
                  setMinimizedToTray(false);
                }}
                className="tactile-btn px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-[#FAF7F0] text-xs font-extrabold cursor-pointer"
              >
                {lang === 'fa'
                  ? 'بازگشایی پنجره (Double-Click Tray)'
                  : 'Restore Window (Open)'}
              </button>
            </div>
          </div>
        </div>
      )}

      {isDraggingPanel && (
        <div className="fixed inset-0 z-50 pointer-events-none">
          <div
            className={`absolute top-12 left-24 right-24 h-16 rounded-2xl border-2 border-dashed flex items-center justify-center font-mono text-xs font-extrabold transition-all ${
              dragHoverDockZone === 'top'
                ? 'border-cyan-400 bg-cyan-500/25 text-cyan-200 scale-[1.01] shadow-lg'
                : 'border-slate-400/40 bg-slate-800/30 text-slate-300'
            }`}
          >
            {lang === 'fa' ? '⬆ داک در بالای صفحه (Top Dock)' : '⬆ Dock Top Bar'}
          </div>
          <div
            className={`absolute bottom-12 left-24 right-24 h-16 rounded-2xl border-2 border-dashed flex items-center justify-center font-mono text-xs font-extrabold transition-all ${
              dragHoverDockZone === 'bottom'
                ? 'border-cyan-400 bg-cyan-500/25 text-cyan-200 scale-[1.01] shadow-lg'
                : 'border-slate-400/40 bg-slate-800/30 text-slate-300'
            }`}
          >
            {lang === 'fa' ? '⬇ داک در پایین صفحه (Bottom Dock)' : '⬇ Dock Bottom Bar'}
          </div>
          <div
            className={`absolute top-28 bottom-24 left-3 w-20 rounded-2xl border-2 border-dashed flex items-center justify-center font-mono text-xs font-extrabold transition-all ${
              dragHoverDockZone === 'left'
                ? 'border-cyan-400 bg-cyan-500/25 text-cyan-200 scale-[1.02] shadow-lg'
                : 'border-slate-400/40 bg-slate-800/30 text-slate-300'
            }`}
          >
            <span className="-rotate-90 whitespace-nowrap">
              {lang === 'fa' ? '⬅ داک سمت چپ (Left)' : '⬅ Dock Left'}
            </span>
          </div>
          <div
            className={`absolute top-28 bottom-24 right-3 w-20 rounded-2xl border-2 border-dashed flex items-center justify-center font-mono text-xs font-extrabold transition-all ${
              dragHoverDockZone === 'right'
                ? 'border-cyan-400 bg-cyan-500/25 text-cyan-200 scale-[1.02] shadow-lg'
                : 'border-slate-400/40 bg-slate-800/30 text-slate-300'
            }`}
          >
            <span className="rotate-90 whitespace-nowrap">
              {lang === 'fa' ? '➡ داک سمت راست (Right)' : '➡ Dock Right'}
            </span>
          </div>
          <div
            className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 px-6 py-3 rounded-2xl border-2 border-dashed font-mono text-xs font-extrabold transition-all ${
              dragHoverDockZone === 'floating'
                ? 'border-amber-400 bg-amber-500/25 text-amber-200 scale-105 shadow-2xl'
                : 'border-slate-400/30 bg-slate-900/40 text-slate-300'
            }`}
          >
            {lang === 'fa'
              ? '✥ رهاسازی در وسط صفحه = حالت شناور آزاد (Floating Panel)'
              : '✥ Drop in Center = Free Floating Panel'}
          </div>
        </div>
      )}

      {/* ====================================================================
          TOP DESKTOP BAR (Main Application Title Changed to "LifeOS Vault")
         ==================================================================== */}
      <header
        onMouseDown={(e) => {
          if (e.button === 0 && !e.target.closest('button, input, select, textarea, a')) {
            const now = Date.now();
            const prev = Number(e.currentTarget.dataset.lastClickTs || 0);
            e.currentTarget.dataset.lastClickTs = String(now);
            if (prev > 0 && (now - prev) < 380) {
              e.currentTarget.dataset.lastClickTs = '0';
              e.currentTarget.dataset.skipNextDbl = String(Date.now() + 500);
              try {
                if (window.lifeosHost && typeof window.lifeosHost.toggleHeaderFullscreen === 'function') {
                  window.lifeosHost.toggleHeaderFullscreen();
                  return;
                }
              } catch (err) {}
            }
            try { window.lifeosHost?.startDragWindow?.(); } catch (err) {}
          }
        }}
        onDoubleClick={(e) => {
          if (!e.target.closest('button, a, input, select, textarea')) {
            const skipUntil = Number(e.currentTarget.dataset.skipNextDbl || 0);
            if (Date.now() < skipUntil) {
              e.currentTarget.dataset.skipNextDbl = '0';
              return;
            }
            try {
              if (window.lifeosHost && typeof window.lifeosHost.toggleHeaderFullscreen === 'function') {
                window.lifeosHost.toggleHeaderFullscreen();
                return;
              }
            } catch (err) {}
            try {
              if (document.fullscreenElement) {
                document.exitFullscreen?.();
              } else {
                document.documentElement?.requestFullscreen?.();
              }
            } catch (err) {}
          }
        }}
        className={`h-13 px-4 border-b flex items-center justify-between select-none sticky top-0 z-40 backdrop-blur-md transition-colors duration-500 ${themeClasses.headerBg}`}
      >
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                playSfx('click');
                (() => { try { if (window.lifeosHost && typeof window.lifeosHost.hideWindowToTray === 'function') { window.lifeosHost.hideWindowToTray(); return; } } catch (e) {} try { if (window.lifeosHost && typeof window.lifeosHost.quitApplication === 'function') { window.lifeosHost.quitApplication(); return; } } catch (e) {} try { window.close(); } catch (e) {} })();
              }}
              title={
                lang === 'fa'
                  ? 'بستن پنجره و انتقال به System Tray ویندوز ۱۱'
                  : 'Close Window -> Minimize to Windows 11 System Tray'
              }
              className="w-3.5 h-3.5 rounded-full bg-rose-500 hover:bg-rose-400 inline-flex items-center justify-center text-[8px] text-white font-bold cursor-pointer"
            >
              ×
            </button>
            <button
              type="button"
              onClick={() => {
                playSfx('click');
                (() => { try { if (window.lifeosHost && typeof window.lifeosHost.toggleMaximizeWindow === 'function') { window.lifeosHost.toggleMaximizeWindow(); return; } } catch (e) {} try { if (document.fullscreenElement) { document.exitFullscreen(); } else { document.documentElement.requestFullscreen?.(); } } catch (e) {} })();
              }}
              title={
                lang === 'fa'
                  ? 'تغییر حالت تمام‌صفحه / پنجره‌ای'
                  : 'Toggle Fullscreen / Windowed'
              }
              className="w-3.5 h-3.5 rounded-full bg-amber-500 hover:bg-amber-400 inline-flex items-center justify-center text-[8px] text-slate-950 font-bold cursor-pointer"
            >
              □
            </button>
            <button
              type="button"
              onClick={() => {
                playSfx('click');
                (() => { try { if (window.lifeosHost && typeof window.lifeosHost.minimizeWindow === 'function') { window.lifeosHost.minimizeWindow(); return; } } catch (e) {} try { if (window.lifeosHost && typeof window.lifeosHost.hideWindowToTray === 'function') { window.lifeosHost.hideWindowToTray(); } } catch (e) {} })();
              }}
              title={
                lang === 'fa'
                  ? 'کوچک کردن پنجره (Minimize)'
                  : 'Minimize Window'
              }
              className="w-3.5 h-3.5 rounded-full bg-emerald-500 hover:bg-emerald-400 inline-flex items-center justify-center text-[8px] text-slate-950 font-bold cursor-pointer"
            >
              −
            </button>
          </div>
          <div className="h-4 w-[1px] bg-slate-500/30 mx-1" />

          {/* Main Application Title: LifeOS Vault */}
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-emerald-500 via-teal-600 to-cyan-600 flex items-center justify-center border border-white/30 shadow-sm">
              <Flame className="w-3.5 h-3.5 text-amber-300" />
            </div>
            <span className="font-mono text-xs font-extrabold tracking-wider">
              LifeOS Vault
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => updateSetting('muted', !appSettings.muted)}
            title={appSettings.muted ? 'Unmute Audio' : 'Mute Audio'}
            className={`tactile-btn p-2 rounded-xl cursor-pointer ${
              appSettings.muted
                ? 'bg-rose-500/20 text-rose-400 border-rose-500/40'
                : themeClasses.elevatedBg
            }`}
          >
            {appSettings.muted ? (
              <VolumeX className="w-4 h-4" />
            ) : (
              <Volume2 className="w-4 h-4 text-emerald-400" />
            )}
          </button>

          <div
            className={`flex items-center p-0.5 rounded-xl border text-xs ${
              isDark
                ? 'bg-[#0C1322] border-white/15'
                : 'bg-[#DFD9CE] border-[#C8C0B0]'
            }`}
          >
            <button
              onClick={() => {
                playSfx('click');
                setThemeGrade('light');
              }}
              className={`flex items-center gap-1 px-2 py-1 rounded-lg transition cursor-pointer ${
                themeGrade === 'light'
                  ? 'bg-[#FAF7F0] text-[#1B4332] shadow-sm font-bold'
                  : 'opacity-70 hover:opacity-100'
              }`}
            >
              <Sun className="w-3.5 h-3.5 text-amber-500" />
            </button>
            <button
              onClick={() => {
                playSfx('click');
                setThemeGrade('twilight');
              }}
              className={`flex items-center gap-1 px-2 py-1 rounded-lg transition cursor-pointer ${
                themeGrade === 'twilight'
                  ? 'bg-[#243235] text-emerald-200 shadow-sm font-bold'
                  : 'opacity-70 hover:opacity-100'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            </button>
            <button
              onClick={() => {
                playSfx('click');
                setThemeGrade('dark');
              }}
              className={`flex items-center gap-1 px-2 py-1 rounded-lg transition cursor-pointer ${
                themeGrade === 'dark'
                  ? 'bg-[#1E2D47] text-cyan-300 shadow-sm font-bold'
                  : 'opacity-70 hover:opacity-100'
              }`}
            >
              <Moon className="w-3.5 h-3.5 text-cyan-400" />
            </button>
          </div>

          <button
            onClick={() => {
              playSfx('click');
              setLang(lang === 'fa' ? 'en' : 'fa');
            }}
            className={`tactile-btn px-3 py-1.5 rounded-xl text-xs font-mono font-bold cursor-pointer ${
              isDark
                ? 'bg-[#162033] text-emerald-300'
                : 'bg-[#FAF7F0] text-[#1B4332]'
            }`}
          >
            {lang === 'fa' ? 'EN / LTR' : 'فارسی / RTL'}
          </button>
        </div>
      </header>

      {dopamineToast && (
        <div className="fixed bottom-14 left-1/2 -translate-x-1/2 z-50 pointer-events-none animate-tab-enter">
          <div className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 text-[#FAF7F0] text-xs sm:text-sm font-bold shadow-2xl border border-white/35 flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-300 shrink-0 animate-pulse" />
            <span>{dopamineToast}</span>
          </div>
        </div>
      )}

      <div className={`flex-1 flex ${workspaceFlexClass} overflow-hidden relative z-10 pb-10`}>
        <aside
          style={
            panelDock === 'floating'
              ? {
                  position: 'fixed',
                  left: `${floatingCoords.x}px`,
                  top: `${floatingCoords.y}px`,
                  zIndex: 45,
                  width: '285px'
                }
              : undefined
          }
          className={`select-none shrink-0 backdrop-blur-xl transition-all duration-300 ${
            themeClasses.sidebarBg
          } ${lastUpdatedEntityId === 'nav-panel' ? 'spring-settle-active' : ''} ${
            panelDock === 'floating'
              ? 'rounded-2xl border-2 border-white/30 depth-card-3d p-3'
              : isHorizontalDock
              ? 'w-full border-y px-4 py-2.5 flex flex-wrap items-center justify-between gap-3'
              : 'w-full md:w-72 border-b md:border-b-0 md:border-x flex flex-col justify-between p-3.5'
          }`}
        >
          <div
            className={`${
              isHorizontalDock
                ? 'flex flex-wrap items-center gap-3 w-full justify-between'
                : 'space-y-3'
            }`}
          >
            <div
              onMouseDown={startPanelDrag}
              onTouchStart={startPanelDrag}
              className={`depth-card-3d p-2.5 rounded-xl border flex items-center justify-between gap-2 cursor-grab active:cursor-grabbing ${
                isDraggingPanel
                  ? 'border-cyan-400 bg-cyan-500/15'
                  : themeClasses.cardBg
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-emerald-500 to-cyan-600 flex items-center justify-center text-[#FAF7F0] shadow shrink-0 border border-white/30">
                  <GripVertical className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-extrabold truncate">
                    {lang === 'fa' ? 'جابه‌جایی پنل' : 'Move navigation panel'}
                  </div>

                </div>
              </div>

              <div
                onMouseDown={(e) => e.stopPropagation()}
                className="flex items-center gap-0.5 bg-slate-500/15 p-1 rounded-lg border border-white/15"
              >
                {[
                  { id: 'right', icon: PanelRight },
                  { id: 'left', icon: PanelLeft },
                  { id: 'top', icon: PanelTop },
                  { id: 'bottom', icon: PanelBottom },
                  { id: 'floating', icon: Move }
                ].map((pos) => {
                  const IconC = pos.icon;
                  const active = panelDock === pos.id;
                  return (
                    <button
                      key={pos.id}
                      type="button"
                      onClick={(e) => {
                        setPanelDock(pos.id);
                        playSfx('panel_move');
                        triggerShockwaveAndSpring('nav-panel', e, 'water');
                      }}
                      className={`p-1 rounded transition cursor-pointer ${
                        active
                          ? 'bg-emerald-600 text-[#FAF7F0]'
                          : 'opacity-65 hover:opacity-100'
                      }`}
                    >
                      <IconC className="w-3 h-3" />
                    </button>
                  );
                })}
              </div>
            </div>

            <nav
              className={`flex ${
                isHorizontalDock
                  ? 'flex-row flex-wrap items-center gap-2'
                  : 'md:flex-col gap-2 overflow-x-auto md:overflow-visible pb-1 md:pb-0'
              }`}
            >
              {[
                {
                  id: 'goals',
                  icon: Target,
                  label: {
                    fa: 'اهداف',
                    en: 'Goals'
                  },
                  badge: `${masterStats.completedBlocks}/${masterStats.totalBlocks}`
                },
                {
                  id: 'finance',
                  icon: BarChart2,
                  label: {
                    fa: 'مالی و بودجه',
                    en: 'Finance & Budget'
                  },
                  badge: ''
                },
                {
                  id: 'voice',
                  icon: Mic,
                  label: {
                    fa: 'گزارش صوتی',
                    en: 'Voice Logs'
                  },
                  badge: pendingVoiceProposal ? (lang === 'fa' ? 'در انتظار' : 'Pending') : ''
                },
                {
                  id: 'calendar',
                  icon: Calendar,
                  label: {
                    fa: 'تقویم و گزارش روزانه',
                    en: 'Calendar & Journal'
                  },
                  badge: `${calendarStats.activeRate}%`
                },
                {
                  id: 'settings',
                  icon: Settings,
                  label: {
                    fa: 'تنظیمات',
                    en: 'Settings'
                  },
                  badge: ''
                }
              ].map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      playSfx('click');
                      setActiveTab(item.id);
                    }}
                    className={`tactile-btn flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer shrink-0 ${
                      active
                        ? isDark
                          ? 'bg-gradient-to-r from-emerald-500/30 to-cyan-500/25 text-emerald-200 border-white/40'
                          : 'bg-[#2D6A4F] text-[#FAF7F0]'
                        : `${themeClasses.elevatedBg} opacity-90 hover:opacity-100`
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label[lang]}</span>
                    </div>
                    {item.badge ? (
                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${active ? 'bg-black/25 text-white border border-white/20' : themeClasses.valuePill}`}>
                        {toLatinDigits(item.badge)}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </nav>
          </div>

          {!isHorizontalDock && (
            <div
              className={`hidden md:block p-3.5 rounded-2xl border mt-3 depth-card-3d ${themeClasses.elevatedBg}`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-extrabold flex items-center gap-1.5">
                  {envState === 'frozen' ? (
                    <Snowflake className="w-4 h-4 text-sky-400 animate-spin" />
                  ) : (
                    <Flame className="w-4 h-4 text-amber-400 fill-amber-400" />
                  )}
                  {envState === 'frozen'
                    ? lang === 'fa'
                      ? 'وضعیت محیط: یخ‌زده'
                      : 'State: Frozen Cryo'
                    : envState === 'bonfire'
                    ? lang === 'fa'
                      ? 'وضعیت: Bonfire روشن'
                      : 'State: Bonfire Lit'
                    : lang === 'fa'
                    ? 'زنجیره پیوستگی'
                    : 'Activity Streak'}
                </span>
                <span
                  className={`font-mono text-xs font-bold px-2 py-0.5 rounded ${themeClasses.valuePill}`}
                >
                  14 Days 🔥
                </span>
              </div>

            </div>
          )}
        </aside>

        <main
          key={activeTab}
          className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 animate-tab-enter"
        >
          {activeTab === 'goals' && (
            <div className="space-y-6 max-w-7xl mx-auto">
              <div
                className={`depth-card-3d p-5 rounded-3xl border grid grid-cols-1 lg:grid-cols-12 gap-6 items-center ${themeClasses.cardBg}`}
              >
                <div className="lg:col-span-7 space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono border border-emerald-400/40 bg-emerald-500/15 text-emerald-300 font-bold">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>LifeOS Vault</span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => triggerBonfireState(e)}
                      className="tactile-btn px-3 py-1 rounded-full bg-gradient-to-r from-amber-600 to-orange-600 text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Flame className="w-3.5 h-3.5" />
                      <span>
                        {lang === 'fa' ? 'تست روشن شدن Bonfire' : 'Test Bonfire Lit'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={triggerFrozenState}
                      className="tactile-btn px-3 py-1 rounded-full bg-sky-700 text-sky-100 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Snowflake className="w-3.5 h-3.5" />
                      <span>
                        {lang === 'fa' ? 'تست انجماد (Frozen)' : 'Test Frozen State'}
                      </span>
                    </button>
                  </div>

                  <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                    LifeOS Vault
                  </h1>

                  <div className="grid grid-cols-3 gap-3 pt-2 font-mono">
                    <div className={`p-3 rounded-2xl border depth-card-3d ${themeClasses.elevatedBg}`}>
                      <div className={`text-[11px] font-sans ${themeClasses.mutedText}`}>
                        {lang === 'fa' ? 'بخش‌های تکمیل‌شده' : 'Completed Blocks'}
                      </div>
                      <div className="text-lg font-extrabold text-emerald-400 mt-0.5">
                        {`${masterStats.completedBlocks} / ${masterStats.totalBlocks}`}
                      </div>
                    </div>
                    <div className={`p-3 rounded-2xl border depth-card-3d ${themeClasses.elevatedBg}`}>
                      <div className={`text-[11px] font-sans ${themeClasses.mutedText}`}>
                        {lang === 'fa' ? 'نودهای 100% کامل' : '100% Nodes'}
                      </div>
                      <div className="text-lg font-extrabold text-cyan-400 mt-0.5">
                        {`${masterStats.fullyCompletedGoals} / ${goals.length}`}
                      </div>
                    </div>
                    <div className={`p-3 rounded-2xl border depth-card-3d ${themeClasses.elevatedBg}`}>
                      <div className={`text-[11px] font-sans ${themeClasses.mutedText}`}>
                        {lang === 'fa' ? 'انیمیشن پس‌زمینه' : 'Ambient Engine'}
                      </div>
                      <div className="text-lg font-extrabold text-amber-400 mt-0.5 uppercase">
                        {appSettings.ambientMode}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5 flex flex-col items-center justify-center p-4 rounded-2xl border border-white/20 bg-black/15">
                  <SemiCircleGauge
                    percentage={masterStats.percentage}
                    size={230}
                    strokeWidth={15}
                    isDark={isDark}
                    pulseTrigger={gaugePulse}
                    title={lang === 'fa' ? 'پیشرفت کل اهداف' : 'Master Progress'}
                    subtitle={`${masterStats.completedBlocks} / ${masterStats.totalBlocks} Blocks`}
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div className="relative flex-1">
                  <Search
                    className={`w-4 h-4 absolute top-1/2 -translate-y-1/2 ${
                      isRTL ? 'right-3.5' : 'left-3.5'
                    } opacity-50`}
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      playSfx('typing');
                      setSearchQuery(e.target.value);
                    }}
                    placeholder={
                      lang === 'fa'
                        ? 'جستجوی نام هدف یا node://10.0.1.xx ...'
                        : 'Search goal node...'
                    }
                    className={`w-full py-2.5 ${
                      isRTL ? 'pr-10 pl-4' : 'pl-10 pr-4'
                    } rounded-xl border text-xs sm:text-sm outline-none ${
                      themeClasses.inputBg
                    }`}
                  />
                </div>
                <button
                  onClick={openCreateGoalModal}
                  className="tactile-btn px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-[#FAF7F0] text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>
                    {lang === 'fa'
                      ? '+ افزودن هدف جدید (همراه با موج آب)'
                      : '+ Add New Goal Node (Spring + Ripple)'}
                  </span>
                </button>
              </div>

              {showAddGoalModal && (
                <form
                  onSubmit={handleCreateGoalSubmit}
                  className={`depth-card-3d p-5 rounded-2xl border-2 border-emerald-400 space-y-4 animate-tab-enter ${themeClasses.cardBg}`}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-extrabold flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-emerald-400" />
                      <span>
                        {lang === 'fa'
                          ? 'ایجاد نود هدف جدید (سایر کارت‌ها در حالت لرزش ویرایش iOS قرار گرفتند)'
                          : 'Deploy Custom Goal Node (Notice sibling cards jiggling in Edit Mode)'}
                      </span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowAddGoalModal(false)}
                      className="p-1 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      required
                      value={newGoalTitle}
                      onChange={(e) => {
                        playSfx('typing');
                        setNewGoalTitle(e.target.value);
                      }}
                      placeholder={lang === 'fa' ? 'نام اختصاصی هدف *' : 'Goal Name *'}
                      className={`px-3 py-2 rounded-xl border text-xs ${themeClasses.inputBg}`}
                    />
                    <input
                      type="text"
                      value={newGoalTag}
                      onChange={(e) => {
                        playSfx('typing');
                        setNewGoalTag(e.target.value);
                      }}
                      placeholder={lang === 'fa' ? 'برچسب دسته' : 'Category Tag'}
                      className={`px-3 py-2 rounded-xl border text-xs ${themeClasses.inputBg}`}
                    />
                    <input
                      type="text"
                      value={newGoalNodeIp}
                      onChange={(e) =>
                        setNewGoalNodeIp(toLatinDigits(e.target.value))
                      }
                      className={`px-3 py-2 rounded-xl border text-xs font-mono ${themeClasses.inputBg}`}
                    />
                  </div>

                  {/* Unlimited Initial Partitions / Sub-blocks Builder */}
                  <div className={`p-3.5 rounded-xl border space-y-2.5 ${themeClasses.elevatedBg}`}>
                    <div className="text-xs font-extrabold flex items-center justify-between">
                      <span>
                        {lang === 'fa'
                          ? 'پارتیشن‌ها و زیرمجموعه‌های این بخش (تعداد نامحدود):'
                          : 'Unlimited Partitions / Sub-items for this Section:'}
                      </span>
                      <span className="font-mono text-[11px] opacity-75">
                        {`${draftBlocksList.length} Items`}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {draftBlocksList.map((blk, bIdx) => (
                        <span
                          key={bIdx}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 ${themeClasses.valuePill}`}
                        >
                          <span>{toLatinDigits(blk)}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setDraftBlocksList((prev) =>
                                prev.filter((_, idx) => idx !== bIdx)
                              )
                            }
                            className="hover:text-rose-400 cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={draftBlockInput}
                        onChange={(e) => setDraftBlockInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            const clean = toLatinDigits(draftBlockInput.trim());
                            if (clean) {
                              setDraftBlocksList((prev) => [...prev, clean]);
                              setDraftBlockInput('');
                            }
                          }
                        }}
                        placeholder={
                          lang === 'fa'
                            ? 'نام زیرمجموعه جدید را بنویسید و + بزنید...'
                            : 'Type partition name and click + Add...'
                        }
                        className={`flex-1 px-3 py-1.5 rounded-xl border text-xs ${themeClasses.inputBg}`}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const clean = toLatinDigits(draftBlockInput.trim());
                          if (clean) {
                            setDraftBlocksList((prev) => [...prev, clean]);
                            setDraftBlockInput('');
                          }
                        }}
                        className="tactile-btn px-3 py-1.5 rounded-xl bg-cyan-600 text-white text-xs font-bold cursor-pointer"
                      >
                        {lang === 'fa' ? '+ افزودن پارتیشن' : '+ Add Partition'}
                      </button>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="submit"
                      className="tactile-btn px-5 py-2 rounded-xl bg-emerald-600 text-[#FAF7F0] text-xs font-extrabold cursor-pointer"
                    >
                      {lang === 'fa'
                        ? 'ثبت هدف با Spring Animation و موج آب'
                        : 'Create Goal with Spring & Ripple'}
                    </button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {filteredGoals.map((goal, goalIdx) => {
                  const doneCount = goal.blocks.filter((b) => b.done).length;
                  const totalCount = goal.blocks.length;
                  const pct = totalCount > 0 ? (doneCount / totalCount) * 100 : 0;
                  const isComplete = doneCount === totalCount && totalCount > 0;
                  const isEditingThisGoal = editingGoalId === goal.id;
                  const shouldJiggle =
                    appSettings.interactiveMotionEnabled &&
                    !appSettings.reduceMotion &&
                    isAnyEditActive &&
                    !isEditingThisGoal;
                  const isNewlySettled = lastUpdatedEntityId === goal.id;

                  return (
                    <div
                      key={goal.id}
                      className={`depth-card-3d p-5 rounded-3xl border flex flex-col justify-between ${
                        themeClasses.cardBg
                      } ${
                        isEditingThisGoal
                          ? 'ring-2 ring-amber-400 scale-[1.02] z-20'
                          : shouldJiggle
                          ? 'ios-jiggle-sibling opacity-90'
                          : ''
                      } ${isNewlySettled ? 'spring-settle-active' : ''}`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-4">
                          <div className="flex items-start gap-3 min-w-0">
                            <div
                              className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border border-white/25 shadow-md ${
                                isComplete
                                  ? 'bg-emerald-600 text-[#FAF7F0]'
                                  : themeClasses.valuePill
                              }`}
                            >
                              {isComplete ? (
                                <CheckCircle2 className="w-5 h-5" />
                              ) : (
                                <Server className="w-5 h-5" />
                              )}
                            </div>
                            <div className="min-w-0">
                              {isEditingThisGoal ? (
                                <div className="space-y-1.5">
                                  <div className="flex items-center gap-1.5">
                                    <input
                                      type="text"
                                      autoFocus
                                      value={editingGoalTitleText}
                                      onChange={(e) => {
                                        playSfx('typing');
                                        setEditingGoalTitleText(e.target.value);
                                      }}
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter')
                                          handleSaveGoalRename(goal.id, e);
                                        if (e.key === 'Escape')
                                          setEditingGoalId(null);
                                      }}
                                      placeholder={lang === 'fa' ? 'نام هدف' : 'Goal Title'}
                                      className={`px-2.5 py-1 rounded-lg border text-xs font-extrabold w-36 ${themeClasses.inputBg}`}
                                    />
                                    <button
                                      type="button"
                                      onClick={(e) => handleSaveGoalRename(goal.id, e)}
                                      className="tactile-btn p-1.5 rounded-lg bg-emerald-600 text-white cursor-pointer"
                                    >
                                      <Check className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setEditingGoalId(null)}
                                      className="tactile-btn p-1.5 rounded-lg bg-slate-600 text-white cursor-pointer"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                  <input
                                    type="text"
                                    value={editingGoalTagText}
                                    onChange={(e) => setEditingGoalTagText(e.target.value)}
                                    placeholder={lang === 'fa' ? 'برچسب بخش' : 'Section Tag'}
                                    className={`px-2 py-0.5 rounded border text-[11px] w-36 ${themeClasses.inputBg}`}
                                  />
                                </div>
                              ) : (
                                <div className="flex items-center gap-1 flex-wrap">
                                  <h3 className="font-extrabold text-sm sm:text-base truncate">
                                    {toLatinDigits(goal.title[lang] || goal.title.fa)}
                                  </h3>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      playSfx('click');
                                      setEditingGoalId(goal.id);
                                      setEditingGoalTitleText(
                                        goal.title[lang] || goal.title.fa
                                      );
                                      setEditingGoalTagText(
                                        goal.tag?.[lang] || goal.tag?.fa || ''
                                      );
                                    }}
                                    title="Edit Section"
                                    className="opacity-60 hover:opacity-100 hover:text-amber-400 cursor-pointer p-0.5"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleMoveGoalCard(goal.id, -1)}
                                    disabled={goalIdx === 0}
                                    title="Move Section Earlier"
                                    className="opacity-55 hover:opacity-100 disabled:opacity-20 cursor-pointer p-0.5"
                                  >
                                    <ChevronRight className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleMoveGoalCard(goal.id, 1)}
                                    disabled={goalIdx === filteredGoals.length - 1}
                                    title="Move Section Later"
                                    className="opacity-55 hover:opacity-100 disabled:opacity-20 cursor-pointer p-0.5"
                                  >
                                    <ChevronLeft className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleDeleteGoal(
                                        goal.id,
                                        goal.title[lang] || goal.title.fa
                                      )
                                    }
                                    title="Delete Section"
                                    className="opacity-60 hover:opacity-100 hover:text-rose-400 cursor-pointer p-0.5"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              )}
                              <div className="flex items-center gap-1.5 mt-0.5">
                                {goal.tag && (
                                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-500/15 text-emerald-400 font-bold">
                                    {toLatinDigits(goal.tag[lang] || goal.tag.fa)}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          <SemiCircleGauge
                            percentage={pct}
                            size={84}
                            strokeWidth={7}
                            isDark={isDark}
                            compact={true}
                          />
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                          {goal.blocks.map((block, bIdx) => {
                            const isEditingThisBlock =
                              editingPartitionInfo &&
                              editingPartitionInfo.goalId === goal.id &&
                              editingPartitionInfo.blockId === block.id;

                            if (isEditingThisBlock) {
                              return (
                                <div
                                  key={block.id}
                                  className={`p-2 rounded-xl border-2 border-amber-400 flex flex-col gap-1.5 ${themeClasses.elevatedBg}`}
                                >
                                  <input
                                    type="text"
                                    autoFocus
                                    value={editingPartitionInfo.text}
                                    onChange={(e) =>
                                      setEditingPartitionInfo((prev) => ({
                                        ...prev,
                                        text: e.target.value
                                      }))
                                    }
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') handleSavePartitionRename(e);
                                      if (e.key === 'Escape') setEditingPartitionInfo(null);
                                    }}
                                    className={`w-full px-2 py-1 rounded border text-xs font-bold ${themeClasses.inputBg}`}
                                  />
                                  <div className="flex justify-end gap-1">
                                    <button
                                      type="button"
                                      onClick={(e) => handleSavePartitionRename(e)}
                                      className="px-2 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-bold cursor-pointer"
                                    >
                                      {lang === 'fa' ? 'ذخیره' : 'Save'}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setEditingPartitionInfo(null)}
                                      className="px-2 py-0.5 rounded bg-slate-600 text-white text-[10px] cursor-pointer"
                                    >
                                      ×
                                    </button>
                                  </div>
                                </div>
                              );
                            }

                            return (
                              <div
                                key={block.id}
                                onClick={(e) => toggleGoalBlock(goal.id, block.id, e)}
                                className={`tactile-btn group relative p-2.5 rounded-xl text-start flex flex-col justify-between cursor-pointer ${
                                  block.done
                                    ? isDark
                                      ? 'bg-emerald-950/75 border-emerald-400/80 text-emerald-200'
                                      : 'bg-[#D8ECE2] border-[#2D6A4F] text-[#1B4332]'
                                    : themeClasses.elevatedBg
                                }`}
                              >
                                <div className="flex items-center justify-between gap-1 mb-1.5">
                                  <span
                                    className={`w-5 h-5 rounded-md flex items-center justify-center border shrink-0 ${
                                      block.done
                                        ? 'bg-emerald-500 border-white/50 text-[#FAF7F0]'
                                        : 'border-white/30'
                                    }`}
                                  >
                                    {block.done && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                                  </span>

                                  {/* Partition Edit / Reorder / Delete Micro-Controls */}
                                  <div
                                    onClick={(e) => e.stopPropagation()}
                                    className="flex items-center gap-0.5 opacity-60 group-hover:opacity-100 transition-opacity"
                                  >
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleMovePartitionBlock(goal.id, bIdx, -1)
                                      }
                                      disabled={bIdx === 0}
                                      title="Move Left/Up"
                                      className="p-0.5 hover:text-cyan-400 disabled:opacity-20 cursor-pointer"
                                    >
                                      <ChevronRight className="w-3 h-3" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleMovePartitionBlock(goal.id, bIdx, 1)
                                      }
                                      disabled={bIdx === goal.blocks.length - 1}
                                      title="Move Right/Down"
                                      className="p-0.5 hover:text-cyan-400 disabled:opacity-20 cursor-pointer"
                                    >
                                      <ChevronLeft className="w-3 h-3" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setEditingPartitionInfo({
                                          goalId: goal.id,
                                          blockId: block.id,
                                          text: block.label[lang] || block.label.fa
                                        })
                                      }
                                      title="Rename Partition"
                                      className="p-0.5 hover:text-amber-400 cursor-pointer"
                                    >
                                      <Edit3 className="w-3 h-3" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleDeletePartitionBlock(goal.id, block.id)
                                      }
                                      title="Delete Partition"
                                      className="p-0.5 hover:text-rose-400 cursor-pointer"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  </div>
                                </div>

                                <span className="text-xs font-bold truncate w-full">
                                  {toLatinDigits(block.label[lang] || block.label.fa)}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Add Unlimited New Partition / Sub-item directly to this Goal Card */}
                      <div className="mt-3 pt-2.5 border-t border-slate-500/20 flex items-center gap-1.5">
                        <input
                          type="text"
                          value={newPartitionInputs[goal.id] || ''}
                          onChange={(e) =>
                            setNewPartitionInputs((prev) => ({
                              ...prev,
                              [goal.id]: e.target.value
                            }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddPartitionBlock(goal.id, e);
                            }
                          }}
                          placeholder={
                            lang === 'fa'
                              ? '+ زیرمجموعه یا پارتیشن جدید...'
                              : '+ Add new partition / item...'
                          }
                          className={`flex-1 px-2.5 py-1.5 rounded-xl border text-xs outline-none ${themeClasses.inputBg}`}
                        />
                        <button
                          type="button"
                          onClick={(e) => handleAddPartitionBlock(goal.id, e)}
                          className="tactile-btn px-2.5 py-1.5 rounded-xl bg-emerald-600/90 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>{lang === 'fa' ? 'افزودن' : 'Add'}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'finance' && (
            <div className="w-full max-w-[1500px] mx-auto space-y-5">
              <section className={`depth-card-3d p-4 sm:p-5 rounded-2xl border space-y-4 ${themeClasses.cardBg}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-extrabold">{lang === 'fa' ? 'بودجه این دوره' : 'Current Budget'}</h2>
                    <p className={`text-xs mt-1 ${themeClasses.mutedText}`}>
                      {lang === 'fa' ? 'بودجه اولیه را وارد کن؛ از این لحظه هر هزینه ثبت‌شده از مانده کم می‌شود.' : 'Set your starting budget. New expenses will be deducted automatically.'}
                    </p>
                  </div>
                  {financeBudget && (
                    <span className={`px-3 py-1.5 rounded-xl text-xs font-bold ${financeBudgetRemainingRials >= 0 ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'}`}>
                      {financeBudgetRemainingRials >= 0 ? (lang === 'fa' ? 'در محدوده بودجه' : 'Within budget') : (lang === 'fa' ? 'بیش از بودجه' : 'Over budget')}
                    </span>
                  )}
                </div>

                <form onSubmit={handleSaveFinanceBudget} className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_auto_auto] gap-2.5">
                  <input
                    type="text"
                    inputMode="numeric"
                    dir="ltr"
                    value={format32DigitCommas(budgetAmountInput)}
                    onChange={(e) => setBudgetAmountInput(sanitize32DigitString(e.target.value))}
                    placeholder={lang === 'fa' ? 'مثلاً ۵۰٬۰۰۰٬۰۰۰' : 'e.g. 50,000,000'}
                    className={`w-full min-w-0 px-3.5 py-3 rounded-xl border text-base font-mono font-bold ${themeClasses.inputBg}`}
                    aria-label={lang === 'fa' ? 'مبلغ بودجه اولیه' : 'Initial budget amount'}
                  />
                  <div className={`flex items-center rounded-xl border p-1 ${themeClasses.elevatedBg}`}>
                    <button type="button" onClick={() => setBudgetUnit('toman')} className={`px-3 py-2 rounded-lg text-xs font-bold ${budgetUnit === 'toman' ? 'bg-emerald-600 text-white' : 'opacity-70'}`}>{lang === 'fa' ? 'تومان' : 'Toman'}</button>
                    <button type="button" onClick={() => setBudgetUnit('rial')} className={`px-3 py-2 rounded-lg text-xs font-bold ${budgetUnit === 'rial' ? 'bg-emerald-600 text-white' : 'opacity-70'}`}>{lang === 'fa' ? 'ریال' : 'Rial'}</button>
                  </div>
                  <button type="submit" className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-extrabold">
                    {financeBudget ? (lang === 'fa' ? 'شروع دوره بودجه جدید' : 'Start New Budget Period') : (lang === 'fa' ? 'ثبت بودجه اولیه' : 'Set Starting Budget')}
                  </button>
                </form>

                {financeBudget ? (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className={`p-3.5 rounded-xl border ${themeClasses.elevatedBg}`}><div className={`text-xs ${themeClasses.mutedText}`}>{lang === 'fa' ? 'بودجه اولیه' : 'Starting Budget'}</div><div className="mt-1 text-lg font-extrabold font-mono">{formatBudgetRials(financeBudget.initialRials, financeBudget.unit)} <span className="text-xs">{financeBudget.unit === 'toman' ? (lang === 'fa' ? 'تومان' : 'Toman') : (lang === 'fa' ? 'ریال' : 'Rial')}</span></div></div>
                      <div className={`p-3.5 rounded-xl border ${themeClasses.elevatedBg}`}><div className={`text-xs ${themeClasses.mutedText}`}>{lang === 'fa' ? 'هزینه‌های ثبت‌شده' : 'Spent Since Budget Start'}</div><div className="mt-1 text-lg font-extrabold font-mono text-amber-400">{formatBudgetRials(financeBudgetSpentRials, financeBudget.unit)}</div></div>
                      <div className={`p-3.5 rounded-xl border ${themeClasses.elevatedBg}`}><div className={`text-xs ${themeClasses.mutedText}`}>{financeBudgetRemainingRials >= 0 ? (lang === 'fa' ? 'مانده بودجه' : 'Remaining Budget') : (lang === 'fa' ? 'مبلغ مازاد' : 'Over Budget')}</div><div className={`mt-1 text-lg font-extrabold font-mono ${financeBudgetRemainingRials >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>{formatBudgetRials(Math.abs(financeBudgetRemainingRials), financeBudget.unit)}</div></div>
                    </div>
                    <div className={`h-2.5 rounded-full overflow-hidden ${isDark ? 'bg-slate-800' : 'bg-stone-200'}`}><div className={`h-full rounded-full transition-all duration-500 ${financeBudgetProgress >= 100 ? 'bg-rose-500' : 'bg-emerald-500'}`} style={{ width: `${financeBudgetProgress}%` }} /></div>
                  </>
                ) : (
                  <p className={`text-sm ${themeClasses.mutedText}`}>{lang === 'fa' ? 'هنوز بودجه‌ای ثبت نشده است.' : 'No starting budget has been set yet.'}</p>
                )}
              </section>

              <div
                className={`depth-card-3d p-5 sm:p-6 rounded-3xl border space-y-5 transition-colors duration-500 ${
                  isDark
                    ? 'bg-[#121B2E]/95 border-white/20 text-[#EAE6DF]'
                    : 'bg-[#FAF7F0]/95 border-[#BEB5A4] text-[#1E2621]'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-bold text-sm">{lang === 'fa' ? 'تحلیل نمودار مخارج' : 'Spending Chart'}</h3>
                  <button type="button" onClick={() => setShowFinanceChart((value) => !value)} className={`px-3 py-2 rounded-lg text-xs font-bold ${themeClasses.valuePill}`}>
                    {showFinanceChart ? (lang === 'fa' ? 'بستن نمودار' : 'Hide chart') : (lang === 'fa' ? 'نمایش نمودار' : 'Show chart')}
                  </button>
                </div>
                {showFinanceChart && (<>
                {(() => {
                  if (!currentCandles.length) {
                    return (
                      <div className={`p-8 rounded-2xl border text-center ${themeClasses.elevatedBg}`}>
                        <div className="text-base font-bold">{lang === 'fa' ? 'هنوز داده مالی ثبت نشده است' : 'No financial data yet'}</div>
                        <p className={`mt-2 text-sm ${themeClasses.mutedText}`}>{lang === 'fa' ? 'پس از ثبت اولین هزینه یا درآمد، نمودار در این قسمت ساخته می‌شود.' : 'The chart will appear after your first expense or income is recorded.'}</p>
                      </div>
                    );
                  }
                  const firstCandle = currentCandles[0];
                  const lastCandle = currentCandles[currentCandles.length - 1];
                  const periodGrowthPct =
                    firstCandle && firstCandle.open > 0
                      ? Math.round(
                          ((lastCandle.close - firstCandle.open) /
                            firstCandle.open) *
                            100
                        )
                      : 155;
                  const activeC = hoveredCandle || lastCandle;
                  const activeChangePct =
                    activeC.open > 0
                      ? (
                          ((activeC.close - activeC.open) / activeC.open) *
                          100
                        ).toFixed(1)
                      : '0.0';
                  const isBullish = activeC.close >= activeC.open;

                  return (
                    <>
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-4 border-b border-slate-500/20">
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2.5">
                            <span className="w-3.5 h-3.5 rounded-sm bg-blue-600 inline-block shrink-0" />
                            <h2 className="text-lg sm:text-2xl font-extrabold tracking-tight">
                              {lang === 'fa' ? 'گزارش مالی و روند هزینه‌ها' : 'Financial Overview'}
                            </h2>
                          </div>
                          <p
                            className={`text-xs sm:text-sm font-medium ${themeClasses.mutedText}`}
                          >
{lang === 'fa' ? 'روند هزینه‌ها در بازه زمانی انتخاب‌شده' : 'Expense trend for the selected period'}
                          </p>

                          <div className="flex flex-wrap items-center gap-2 pt-2">
                            <div
                              className={`flex items-center p-1 rounded-xl border font-mono text-xs ${themeClasses.elevatedBg}`}
                            >
                              {[
                                { id: '1D', label: lang === 'fa' ? 'روزانه (1D)' : '1D' },
                                { id: '1W', label: lang === 'fa' ? 'هفتگی (1W)' : '1W' },
                                { id: '1M', label: lang === 'fa' ? 'سالانه طلا (1M)' : '1M (13 Months)' }
                              ].map((tf) => (
                                <button
                                  key={tf.id}
                                  type="button"
                                  onClick={() => {
                                    playSfx('click');
                                    setTimeframe(tf.id);
                                    setHoveredCandle(null);
                                  }}
                                  className={`px-3 py-1 rounded-lg font-bold transition cursor-pointer ${
                                    timeframe === tf.id
                                      ? 'bg-blue-600 text-[#FAF7F0] shadow'
                                      : 'opacity-70 hover:opacity-100'
                                  }`}
                                >
                                  {toLatinDigits(tf.label)}
                                </button>
                              ))}
                            </div>


                          </div>
                        </div>

                        <div className="flex items-center gap-6 self-start lg:self-center">
                          <div className="text-center px-4 py-2 rounded-2xl border border-blue-400/35 bg-blue-500/10 depth-card-3d">
                            <div
                              className={`font-mono text-3xl sm:text-5xl font-black tracking-tight ${
                                isDark ? 'text-blue-400' : 'text-[#1E40AF]'
                              }`}
                            >
                              {toLatinDigits(
                                `${periodGrowthPct >= 0 ? '+' : ''}${periodGrowthPct}%`
                              )}
                            </div>
                            <div
                              className={`text-xs font-extrabold mt-1 ${themeClasses.mutedText}`}
                            >
                              {lang === 'fa'
                                ? 'تغییرات دوره انتخابی'
                                : 'Period Growth Rate'}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div
                        className={`p-3.5 rounded-2xl border flex flex-wrap items-center justify-between gap-3 font-mono text-xs ${
                          isDark
                            ? 'bg-[#0C1322] border-white/15'
                            : 'bg-[#EFECE3] border-[#CFC7B9]'
                        }`}
                      >
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span
                            className={`px-2.5 py-1 rounded-lg font-extrabold ${
                              isBullish
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                            }`}
                          >
                            {toLatinDigits(`${activeC.label} ${activeC.subLabel || ''}`)}
                          </span>
                          <span className="opacity-75 font-bold">
                            {toLatinDigits(`(${activeC.date})`)}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded font-bold ${
                              Number(activeChangePct) >= 0
                                ? 'text-emerald-400 bg-emerald-500/10'
                                : 'text-rose-400 bg-rose-500/10'
                            }`}
                          >
                            {toLatinDigits(
                              `${Number(activeChangePct) >= 0 ? '+' : ''}${activeChangePct}%`
                            )}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 sm:gap-4">
                          <div className="flex items-center gap-1">
                            <span className="opacity-65">Open:</span>
                            <b className="text-sm">{toLatinDigits(`${activeC.open.toFixed(2)}M`)}</b>
                          </div>
                          <div className="flex items-center gap-1">
                            <span className="opacity-65">High:</span>
                            <b className="text-sm text-emerald-400">
                              {toLatinDigits(`${activeC.high.toFixed(2)}M`)}
                            </b>
                          </div>
                          <div className="flex items-center gap-1">
                            <span className="opacity-65">Low:</span>
                            <b className="text-sm text-rose-400">
                              {toLatinDigits(`${activeC.low.toFixed(2)}M`)}
                            </b>
                          </div>
                          <div className="flex items-center gap-1">
                            <span className="opacity-65">Close:</span>
                            <b className="text-sm text-cyan-400">
                              {toLatinDigits(`${activeC.close.toFixed(2)}M`)}
                            </b>
                          </div>
                          <div className="px-2.5 py-1 rounded-lg bg-blue-500/15 text-blue-300 border border-blue-500/30 font-extrabold">
                            {toLatinDigits(
                              `Mid: ${((activeC.open + activeC.close) / 2).toFixed(2)}M`
                            )}
                          </div>
                        </div>
                      </div>
                    </>
                  );
                })()}

                <div className="relative w-full overflow-x-auto pt-1">
                  {(() => {
                    if (!currentCandles.length) {
                      return <div className="h-24 flex items-center justify-center text-sm opacity-60">{lang === 'fa' ? 'با ثبت اولین تراکنش، نمودار ساخته می‌شود.' : 'The chart will be created after the first transaction.'}</div>;
                    }
                    const allHighs = currentCandles.map((c) => c.high);
                    const rawMax = Math.max(...allHighs);
                    const niceMax =
                      rawMax <= 22
                        ? 20
                        : Math.ceil((rawMax * 1.12) / 10) * 10;
                    const niceMin = 0;
                    const valRange = Math.max(10, niceMax - niceMin);

                    const svgWidth = 920;
                    const svgHeight = 400;
                    const chartTop = 36;
                    const chartBottom = 330;
                    const chartHeight = chartBottom - chartTop;
                    const chartLeft = 105;
                    const chartRight = 890;
                    const chartWidth = chartRight - chartLeft;

                    const valToY = (v) =>
                      chartBottom - ((v - niceMin) / valRange) * chartHeight;

                    const tickCount = 10;
                    const yTicks = Array.from(
                      { length: tickCount + 1 },
                      (_, i) => Math.round(niceMin + (valRange / tickCount) * i)
                    );

                    const stepX = chartWidth / currentCandles.length;

                    const candleGeometry = currentCandles.map((c, idx) => {
                      const centerX = chartLeft + stepX * idx + stepX / 2;
                      const highY = valToY(c.high);
                      const lowY = valToY(c.low);
                      const openY = valToY(c.open);
                      const closeY = valToY(c.close);
                      const bodyTop = Math.min(openY, closeY);
                      const bodyBottom = Math.max(openY, closeY);
                      const bodyHeight = Math.max(7, bodyBottom - bodyTop);
                      const bodyCenterY = bodyTop + bodyHeight / 2;
                      const midValue = (c.open + c.close) / 2;
                      return {
                        ...c,
                        idx,
                        centerX,
                        highY,
                        lowY,
                        openY,
                        closeY,
                        bodyTop,
                        bodyBottom,
                        bodyHeight,
                        bodyCenterY,
                        midValue
                      };
                    });

                    const centerPolylinePoints = candleGeometry
                      .map((g) => `${g.centerX},${g.bodyCenterY}`)
                      .join(' ');

                    return (
                      <svg
                        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                        className="w-full min-w-[740px] h-[370px] select-none overflow-visible"
                      >
                        <defs>
                          <linearGradient
                            id="goldRefPillarGradDark"
                            x1="0%"
                            y1="0%"
                            x2="0%"
                            y2="100%"
                          >
                            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.06" />
                            <stop offset="65%" stopColor="#3B82F6" stopOpacity="0.16" />
                            <stop offset="100%" stopColor="#2563EB" stopOpacity="0.42" />
                          </linearGradient>

                          <linearGradient
                            id="goldRefPillarGradLight"
                            x1="0%"
                            y1="0%"
                            x2="0%"
                            y2="100%"
                          >
                            <stop offset="0%" stopColor="#93C5FD" stopOpacity="0.12" />
                            <stop offset="65%" stopColor="#60A5FA" stopOpacity="0.28" />
                            <stop offset="100%" stopColor="#2563EB" stopOpacity="0.62" />
                          </linearGradient>
                        </defs>

                        <text
                          x={chartLeft - 14}
                          y={16}
                          textAnchor="end"
                          fill={isDark ? '#94A3B8' : '#475569'}
                          fontSize="11"
                          fontWeight="700"
                        >
                          {lang === 'fa' ? 'مقیاس مبلغ (تومان)' : 'Amount (Million)'}
                        </text>

                        {yTicks.map((tVal, i) => {
                          const y = valToY(tVal);
                          const labelText =
                            tVal === 0
                              ? lang === 'fa'
                                ? '0 (صفر)'
                                : '0'
                              : `${tVal}M`;
                          return (
                            <g key={`y-tick-${i}`}>
                              <line
                                x1={chartLeft}
                                y1={y}
                                x2={chartRight}
                                y2={y}
                                stroke={
                                  tVal === 0
                                    ? isDark
                                      ? '#64748B'
                                      : '#475569'
                                    : isDark
                                    ? '#1E293B'
                                    : '#E2DDD2'
                                }
                                strokeDasharray={tVal === 0 ? 'none' : '4 4'}
                                strokeWidth={tVal === 0 ? '1.8' : '1'}
                              />
                              <text
                                x={chartLeft - 14}
                                y={y + 4}
                                textAnchor="end"
                                fill={isDark ? '#CBD5E1' : '#334155'}
                                fontSize="11"
                                fontWeight="700"
                                className="font-mono"
                              >
                                {toLatinDigits(labelText)}
                              </text>
                            </g>
                          );
                        })}

                        <line
                          x1={chartLeft}
                          y1={chartTop - 6}
                          x2={chartLeft}
                          y2={chartBottom}
                          stroke={isDark ? '#64748B' : '#475569'}
                          strokeWidth="1.8"
                        />

                        {showColumnBars &&
                          candleGeometry.map((g) => {
                            const pillarWidth = Math.min(28, Math.max(14, stepX * 0.36));
                            const pillarHeight = Math.max(
                              2,
                              chartBottom - g.bodyCenterY
                            );
                            return (
                              <g key={`pillar-${g.id}`}>
                                <rect
                                  x={g.centerX - pillarWidth / 2}
                                  y={g.bodyCenterY}
                                  width={pillarWidth}
                                  height={pillarHeight}
                                  rx="2"
                                  fill={
                                    isDark
                                      ? 'url(#goldRefPillarGradDark)'
                                      : 'url(#goldRefPillarGradLight)'
                                  }
                                />
                                {g.exactCallout && pillarHeight > 65 && (
                                  <text
                                    x={g.centerX + 4}
                                    y={chartBottom - 10}
                                    transform={`rotate(-90, ${g.centerX + 4}, ${
                                      chartBottom - 10
                                    })`}
                                    textAnchor="start"
                                    fill={isDark ? '#E2E8F0' : '#1E293B'}
                                    fontSize="10.5"
                                    fontWeight="800"
                                    className="font-mono pointer-events-none"
                                  >
                                    {toLatinDigits(g.exactCallout)}
                                  </text>
                                )}
                              </g>
                            );
                          })}

                        {candleGeometry.map((g) => {
                          const candleWidth = Math.min(24, Math.max(12, stepX * 0.34));
                          const isBullish = g.close >= g.open;
                          const fillColor = isBullish ? '#10B981' : '#F43F5E';
                          const strokeColor = isBullish ? '#059669' : '#E11D48';
                          const isHovered =
                            hoveredCandle && hoveredCandle.id === g.id;

                          return (
                            <g
                              key={g.id}
                              onMouseEnter={() => setHoveredCandle(g)}
                              onMouseLeave={() => setHoveredCandle(null)}
                              className="cursor-pointer"
                            >
                              {isHovered && (
                                <>
                                  <line
                                    x1={g.centerX}
                                    y1={chartTop}
                                    x2={g.centerX}
                                    y2={chartBottom}
                                    stroke={isDark ? '#38BDF8' : '#2563EB'}
                                    strokeDasharray="3 3"
                                    strokeWidth="1.5"
                                  />
                                  <line
                                    x1={chartLeft}
                                    y1={g.bodyCenterY}
                                    x2={chartRight}
                                    y2={g.bodyCenterY}
                                    stroke={isDark ? '#38BDF8' : '#2563EB'}
                                    strokeDasharray="3 3"
                                    strokeWidth="1.5"
                                  />
                                </>
                              )}

                              <line
                                x1={g.centerX}
                                y1={g.highY}
                                x2={g.centerX}
                                y2={g.lowY}
                                stroke={strokeColor}
                                strokeWidth={isHovered ? '2.6' : '1.9'}
                                strokeLinecap="round"
                              />

                              <rect
                                x={g.centerX - candleWidth / 2}
                                y={g.bodyTop}
                                width={candleWidth}
                                height={g.bodyHeight}
                                rx="3.5"
                                fill={fillColor}
                                stroke={
                                  isHovered
                                    ? isDark
                                      ? '#FAF7F0'
                                      : '#0F172A'
                                    : strokeColor
                                }
                                strokeWidth={isHovered ? '2.2' : '1.2'}
                              />

                              <text
                                x={g.centerX}
                                y={chartBottom + 20}
                                textAnchor="middle"
                                fill={
                                  isHovered
                                    ? isDark
                                      ? '#38BDF8'
                                      : '#1D4ED8'
                                    : isDark
                                    ? '#E2E8F0'
                                    : '#1E293B'
                                }
                                fontSize="11"
                                fontWeight={isHovered ? '800' : '700'}
                                className="font-mono"
                              >
                                {toLatinDigits(g.label)}
                              </text>
                              {g.subLabel && (
                                <text
                                  x={g.centerX}
                                  y={chartBottom + 35}
                                  textAnchor="middle"
                                  fill={isDark ? '#94A3B8' : '#64748B'}
                                  fontSize="10"
                                  fontWeight="600"
                                  className="font-mono"
                                >
                                  {toLatinDigits(g.subLabel)}
                                </text>
                              )}

                              <rect
                                x={g.centerX - stepX / 2}
                                y={chartTop}
                                width={stepX}
                                height={chartHeight}
                                fill="transparent"
                              />
                            </g>
                          );
                        })}

                        {showCenterLine && (
                          <g className="pointer-events-none">
                            <polyline
                              fill="none"
                              stroke={isDark ? '#60A5FA' : '#1E40AF'}
                              strokeWidth="2.4"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              points={centerPolylinePoints}
                            />
                            {candleGeometry.map((g) => {
                              const isHovered =
                                hoveredCandle && hoveredCandle.id === g.id;
                              return (
                                <circle
                                  key={`trend-dot-${g.id}`}
                                  cx={g.centerX}
                                  cy={g.bodyCenterY}
                                  r={isHovered ? 5.5 : 4}
                                  fill={isDark ? '#3B82F6' : '#1D4ED8'}
                                  stroke={isDark ? '#0F172A' : '#FAF7F0'}
                                  strokeWidth="2"
                                />
                              );
                            })}
                          </g>
                        )}

                        {hoveredCandle &&
                          (() => {
                            const tooltipW = 190;
                            const tooltipH = 92;
                            const tx = Math.min(
                              chartRight - tooltipW - 8,
                              Math.max(chartLeft + 10, hoveredCandle.centerX - tooltipW / 2)
                            );
                            const ty = Math.max(
                              chartTop + 4,
                              hoveredCandle.highY - tooltipH - 14
                            );
                            return (
                              <g className="pointer-events-none font-mono">
                                <rect
                                  x={tx}
                                  y={ty}
                                  width={tooltipW}
                                  height={tooltipH}
                                  rx="10"
                                  fill={isDark ? '#0F172A' : '#1E293B'}
                                  stroke="#38BDF8"
                                  strokeWidth="1.5"
                                  opacity="0.96"
                                />
                                <text
                                  x={tx + 12}
                                  y={ty + 20}
                                  fill="#38BDF8"
                                  fontSize="11"
                                  fontWeight="800"
                                >
                                  {toLatinDigits(
                                    `${hoveredCandle.label} ${
                                      hoveredCandle.subLabel || ''
                                    } (${hoveredCandle.date})`
                                  )}
                                </text>
                                <text
                                  x={tx + 12}
                                  y={ty + 39}
                                  fill="#EAE6DF"
                                  fontSize="10.5"
                                  fontWeight="700"
                                >
                                  {toLatinDigits(
                                    `O: ${hoveredCandle.open.toFixed(
                                      2
                                    )}M   H: ${hoveredCandle.high.toFixed(2)}M`
                                  )}
                                </text>
                                <text
                                  x={tx + 12}
                                  y={ty + 56}
                                  fill="#EAE6DF"
                                  fontSize="10.5"
                                  fontWeight="700"
                                >
                                  {toLatinDigits(
                                    `L: ${hoveredCandle.low.toFixed(
                                      2
                                    )}M   C: ${hoveredCandle.close.toFixed(2)}M`
                                  )}
                                </text>
                                <text
                                  x={tx + 12}
                                  y={ty + 75}
                                  fill="#34D399"
                                  fontSize="10.5"
                                  fontWeight="800"
                                >
                                  {toLatinDigits(
                                    `Center Mid: ${hoveredCandle.midValue.toFixed(2)}M`
                                  )}
                                </text>
                              </g>
                            );
                          })()}
                      </svg>
                    );
                  })()}
                </div>
                </>)}

                <form
                  onSubmit={handleCalculatorSubmit}
                  className={`depth-card-3d p-4 rounded-2xl border space-y-3 ${themeClasses.elevatedBg}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Calculator className="w-4 h-4 text-emerald-400" />
                      <span className="text-xs sm:text-sm font-extrabold">
                        {lang === 'fa' ? 'ثبت هزینه یا درآمد' : 'Add Expense or Income'}
                      </span>
                    </div>

                    <span className={`text-xs ${themeClasses.mutedText}`}>{lang === 'fa' ? 'مبلغ و دسته‌بندی را انتخاب کن.' : 'Choose an amount and category.'}</span>
                  </div>

                  <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
                    <div
                      className={`flex-1 flex items-center justify-between px-3.5 py-2 rounded-xl border-2 focus-within:border-emerald-500 transition ${themeClasses.inputBg}`}
                    >
                      <input
                        type="text"
                        inputMode="numeric"
                        dir="ltr"
                        value={calcFormattedCommas}
                        onChange={handleCalcInputChange}
                        placeholder="0"
                        className={`w-full bg-transparent outline-none font-mono font-extrabold tracking-wider text-left ${calcVisualMeta.inputSizeClass}`}
                      />
                      {calcRawDigits && (
                        <button
                          type="button"
                          onClick={() => {
                            playSfx('click');
                            setCalcRawDigits('');
                          }}
                          className="p-1 opacity-60 hover:opacity-100 hover:text-rose-400 cursor-pointer ml-2"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <div
                      className={`flex items-center p-1 rounded-xl border shrink-0 ${
                        isDark
                          ? 'bg-[#0C1322] border-white/15'
                          : 'bg-[#E4DEC9] border-[#C8C0B0]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleSwitchCurrencyUnit('toman', true)}
                        className={`px-3 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                          currencyUnit === 'toman'
                            ? 'bg-emerald-600 text-[#FAF7F0] shadow'
                            : 'opacity-75 hover:opacity-100'
                        }`}
                      >
                        {lang === 'fa' ? 'تومان (Toman)' : 'Toman (÷10)'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSwitchCurrencyUnit('rial', true)}
                        className={`px-3 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                          currencyUnit === 'rial'
                            ? 'bg-cyan-600 text-[#FAF7F0] shadow'
                            : 'opacity-75 hover:opacity-100'
                        }`}
                      >
                        {lang === 'fa' ? 'ریال (Rial ×10)' : 'Rial (×10)'}
                      </button>
                    </div>

                    <CustomCategoryDropdown
                      categories={categories}
                      selectedCategoryId={selectedTxCatId}
                      onSelect={(id) => {
                        playSfx('click');
                        setSelectedTxCatId(id);
                      }}
                      isDark={isDark}
                      lang={lang}
                    />

                    <button
                      type="submit"
                      className="tactile-btn px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-[#FAF7F0] text-xs sm:text-sm font-extrabold cursor-pointer shrink-0"
                    >
                      {lang === 'fa'
                        ? (categories.find((c) => c.id === selectedTxCatId)?.type === 'income' ? '+ ثبت درآمد' : '+ ثبت هزینه')
                        : (categories.find((c) => c.id === selectedTxCatId)?.type === 'income' ? '+ Add Income' : '+ Add Expense')}
                    </button>
                  </div>

                  <div
                    className={`p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                      isDark
                        ? 'bg-[#0C1322]/90 border-white/15'
                        : 'bg-[#FAF7F0] border-[#D3CBBF]'
                    }`}
                  >
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="text-[11px] font-mono opacity-70 flex items-center gap-2">
                        <span>
                          {lang === 'fa'
                            ? 'مبلغ به حروف (مطابق با واحد انتخابی):'
                            : 'Amount in Words:'}
                        </span>
                        <span className="text-emerald-400 font-bold">
                          {currencyUnit === 'toman'
                            ? `= ${format32DigitCommas(
                                calcRawDigits ? calcRawDigits + '0' : '0'
                              )} Rials`
                            : `= ${format32DigitCommas(
                                calcRawDigits.length > 1
                                  ? calcRawDigits.slice(0, -1)
                                  : '0'
                              )} Tomans`}
                        </span>
                      </div>
                      <div
                        className={`leading-relaxed break-words ${
                          calcVisualMeta.wordSizeClass
                        } ${isDark ? 'text-emerald-300' : 'text-[#1B4332]'}`}
                      >
                        {calcSpelledWords}
                      </div>
                    </div>


                  </div>
                </form>
              </div>

              <div className={`depth-card-3d p-5 rounded-3xl border space-y-5 ${themeClasses.cardBg}`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-extrabold text-base sm:text-lg flex items-center gap-2">
                      <FolderPlus className="w-5 h-5 text-emerald-400" />
                      <span>
                        {lang === 'fa'
                          ? 'دسته‌بندی‌های مالی شخصی‌سازی‌شده (با افکت لرزش iOS در حالت ویرایش)'
                          : 'Customizable Categories (With iOS Edit Jiggle & Water Shockwave)'}
                      </span>
                    </h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`font-mono text-xs font-bold px-3 py-1.5 rounded-xl ${themeClasses.valuePill}`}>
                      {lang === 'fa' ? `مجموع هزینه‌ها: ${fmtLatinNumber(totalExpenseSpend)} ریال` : `Total expenses: ${fmtLatinNumber(totalExpenseSpend)} Rials`}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        playSfx('click');
                        setShowCategoryManager(!showCategoryManager);
                      }}
                      className="tactile-btn px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-[#FAF7F0] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>
                        {showCategoryManager
                          ? lang === 'fa'
                            ? 'بستن مدیریت دسته‌ها'
                            : 'Close Manager'
                          : lang === 'fa'
                          ? 'افزودن / مدیریت دسته‌ها'
                          : 'Manage Categories'}
                      </span>
                    </button>
                  </div>
                </div>

                {showCategoryManager && (
                  <form
                    onSubmit={handleAddNewCategory}
                    className={`p-4 rounded-2xl border space-y-3 animate-tab-enter ${themeClasses.elevatedBg}`}
                  >
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                      <input
                        type="text"
                        required
                        value={newCategoryName}
                        onChange={(e) => {
                          playSfx('typing');
                          setNewCategoryName(e.target.value);
                        }}
                        placeholder={
                          lang === 'fa'
                            ? 'نام دسته‌بندی جدید...'
                            : 'New Category Name...'
                        }
                        className={`flex-1 px-3 py-2 rounded-xl border text-xs sm:text-sm ${themeClasses.inputBg}`}
                      />
                      <button
                        type="submit"
                        className="tactile-btn px-4 py-2 rounded-xl bg-emerald-600 text-[#FAF7F0] text-xs font-bold cursor-pointer"
                      >
                        {lang === 'fa' ? '+ افزودن دسته' : '+ Create Category'}
                      </button>
                    </div>
                  </form>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {categories.map((cat) => {
                    const IconComp = CATEGORY_ICON_MAP[cat.iconName] || Tag;
                    const pct =
                      cat.type === 'income'
                        ? 100
                        : totalExpenseSpend > 0
                        ? Math.round((cat.amount / totalExpenseSpend) * 100)
                        : 0;
                    const isEditingName = editingCategoryId === cat.id;
                    const shouldJiggle =
                      appSettings.interactiveMotionEnabled &&
                      !appSettings.reduceMotion &&
                      isAnyEditActive &&
                      !isEditingName;
                    const isNewlySettled = lastUpdatedEntityId === cat.id;

                    return (
                      <div
                        key={cat.id}
                        className={`depth-card-3d p-4 rounded-2xl border space-y-3 ${
                          themeClasses.elevatedBg
                        } ${
                          isEditingName
                            ? 'ring-2 ring-amber-400 scale-[1.02] z-20'
                            : shouldJiggle
                            ? 'ios-jiggle-sibling'
                            : ''
                        } ${isNewlySettled ? 'spring-settle-active' : ''}`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div
                              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border border-white/20"
                              style={{
                                backgroundColor: `${cat.color}25`,
                                color: cat.color
                              }}
                            >
                              <IconComp className="w-5 h-5" />
                            </div>

                            <div className="min-w-0">
                              {isEditingName ? (
                                <div className="flex items-center gap-1">
                                  <input
                                    type="text"
                                    autoFocus
                                    value={editingCategoryName}
                                    onChange={(e) => {
                                      playSfx('typing');
                                      setEditingCategoryName(e.target.value);
                                    }}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter')
                                        handleSaveCategoryRename(cat.id, e);
                                      if (e.key === 'Escape')
                                        setEditingCategoryId(null);
                                    }}
                                    className={`px-2 py-1 rounded border text-xs font-bold ${themeClasses.inputBg}`}
                                  />
                                  <button
                                    type="button"
                                    onClick={(e) =>
                                      handleSaveCategoryRename(cat.id, e)
                                    }
                                    className="tactile-btn p-1 rounded bg-emerald-600 text-[#FAF7F0] text-xs cursor-pointer"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ) : (
                                <div className="flex items-center gap-1.5">
                                  <span className="font-extrabold text-sm truncate">
                                    {cat.name[lang] || cat.name.fa}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      playSfx('click');
                                      setEditingCategoryId(cat.id);
                                      setEditingCategoryName(
                                        cat.name[lang] || cat.name.fa
                                      );
                                    }}
                                    className="opacity-55 hover:opacity-100 hover:text-cyan-400 cursor-pointer p-0.5"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleDeleteCategory(
                                        cat.id,
                                        cat.name[lang] || cat.name.fa
                                      )
                                    }
                                    className="opacity-55 hover:opacity-100 hover:text-rose-400 cursor-pointer p-0.5"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="text-right font-mono shrink-0">
                            <div
                              className={`text-xs font-extrabold px-2.5 py-1 rounded-lg ${themeClasses.valuePill}`}
                            >
                              {`${fmtLatinNumber(cat.amount)} Rials`}
                            </div>
                            <div className="text-[11px] font-bold mt-1 opacity-90">
                              {cat.type === 'income' ? 'Income Stream' : `${pct}% of Spend`}
                            </div>
                          </div>
                        </div>

                        <div
                          className={`w-full h-2.5 rounded-full overflow-hidden ${
                            isDark ? 'bg-[#0C1322]' : 'bg-[#D5CEBF]'
                          }`}
                        >
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${Math.min(100, Math.max(4, pct))}%`,
                              backgroundColor: cat.color
                            }}
                          />
                        </div>

                        {/* Unlimited Subcategories / Partitions inside each Financial Category */}
                        <div className="pt-2 border-t border-slate-500/20 space-y-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {(cat.subcategories || []).map((sub, sIdx) => {
                              const isEditingSub =
                                editingSubcatInfo &&
                                editingSubcatInfo.catId === cat.id &&
                                editingSubcatInfo.idx === sIdx;

                              if (isEditingSub) {
                                return (
                                  <div
                                    key={sIdx}
                                    className="flex items-center gap-1 px-2 py-0.5 rounded-lg border border-amber-400 bg-black/20"
                                  >
                                    <input
                                      type="text"
                                      autoFocus
                                      value={editingSubcatInfo.text}
                                      onChange={(e) =>
                                        setEditingSubcatInfo((prev) => ({
                                          ...prev,
                                          text: e.target.value
                                        }))
                                      }
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter') handleSaveSubcategoryEdit();
                                        if (e.key === 'Escape') setEditingSubcatInfo(null);
                                      }}
                                      className="w-24 bg-transparent text-[11px] font-bold outline-none"
                                    />
                                    <button
                                      type="button"
                                      onClick={handleSaveSubcategoryEdit}
                                      className="text-emerald-400 cursor-pointer"
                                    >
                                      <Check className="w-3 h-3" />
                                    </button>
                                  </div>
                                );
                              }

                              return (
                                <span
                                  key={sIdx}
                                  className={`px-2 py-0.5 rounded-lg text-[11px] font-bold flex items-center gap-1 ${themeClasses.cardBg}`}
                                >
                                  <span>{toLatinDigits(sub)}</span>
                                  <button
                                    type="button"
                                    onClick={() => handleMoveSubcategory(cat.id, sIdx, -1)}
                                    disabled={sIdx === 0}
                                    className="opacity-50 hover:opacity-100 disabled:opacity-20 cursor-pointer"
                                  >
                                    ‹
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleMoveSubcategory(cat.id, sIdx, 1)}
                                    disabled={sIdx === (cat.subcategories || []).length - 1}
                                    className="opacity-50 hover:opacity-100 disabled:opacity-20 cursor-pointer"
                                  >
                                    ›
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setEditingSubcatInfo({
                                        catId: cat.id,
                                        idx: sIdx,
                                        text: sub
                                      })
                                    }
                                    className="opacity-60 hover:opacity-100 hover:text-amber-400 cursor-pointer"
                                  >
                                    <Edit3 className="w-2.5 h-2.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteSubcategory(cat.id, sIdx)}
                                    className="opacity-60 hover:opacity-100 hover:text-rose-400 cursor-pointer"
                                  >
                                    <X className="w-2.5 h-2.5" />
                                  </button>
                                </span>
                              );
                            })}
                          </div>

                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              value={activeSubcatInputs[cat.id] || ''}
                              onChange={(e) =>
                                setActiveSubcatInputs((prev) => ({
                                  ...prev,
                                  [cat.id]: e.target.value
                                }))
                              }
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  handleAddSubcategory(cat.id, e);
                                }
                              }}
                              placeholder={
                                lang === 'fa'
                                  ? '+ افزودن زیرمجموعه به این دسته...'
                                  : '+ Add subcategory...'
                              }
                              className={`flex-1 px-2.5 py-1 rounded-lg border text-[11px] outline-none ${themeClasses.inputBg}`}
                            />
                            <button
                              type="button"
                              onClick={(e) => handleAddSubcategory(cat.id, e)}
                              className="px-2.5 py-1 rounded-lg bg-emerald-600/80 hover:bg-emerald-500 text-white text-[11px] font-bold cursor-pointer"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'voice' && (
            <div className="space-y-6 max-w-5xl mx-auto">
              <div className={`depth-card-3d p-5 rounded-3xl border space-y-4 ${themeClasses.cardBg}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-lg sm:text-xl font-extrabold flex items-center gap-2">
                      <Mic className="w-5 h-5 text-emerald-400" />
                      <span>
                        {lang === 'fa'
                          ? 'موتور تشخیص صوتی با پنجره تأیید (سبک Cursor IDE) و یادگیری Drag & Drop'
                          : 'Cursor-Style Voice-to-Action Confirmation & Drag-and-Drop Learning'}
                      </span>
                    </h2>
                  </div>
                  <span className={`font-mono text-xs font-bold px-3 py-1 rounded-xl ${themeClasses.valuePill}`}>
                    Confirmation Gate: MANDATORY
                  </span>
                </div>

                <div className={`p-4 rounded-2xl border space-y-3 ${themeClasses.elevatedBg}`}>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={voiceInput}
                      onChange={(e) => {
                        playSfx('typing');
                        setVoiceInput(toLatinDigits(e.target.value));
                      }}
                      className={`flex-1 px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-medium ${themeClasses.inputBg}`}
                    />
                    <button
                      type="button"
                      onClick={() => parseVoiceCommandToProposal(voiceInput)}
                      className="tactile-btn px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-600 text-[#FAF7F0] text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer shrink-0"
                    >
                      <Volume2 className="w-4 h-4" />
                      <span>
                        {lang === 'fa'
                          ? 'آنالیز صوت و نمایش پیش‌نویس تأیید'
                          : 'Analyze Voice & Stage Proposal'}
                      </span>
                    </button>
                  </div>
                </div>

                {pendingVoiceProposal && (
                  <div
                    className={`depth-card-3d p-5 rounded-2xl border-2 border-emerald-500/70 space-y-4 animate-tab-enter ${
                      isDark ? 'bg-[#111C2D]' : 'bg-[#EFECE2]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-500/20">
                      <div className="flex items-center gap-2">
                        <AlertCircle className="w-5 h-5 text-amber-400" />
                        <h3 className="text-sm sm:text-base font-extrabold">
                          {lang === 'fa'
                            ? 'آیا منظورت این بود؟ (تأیید تراکنش باعث روشن شدن Bonfire می‌شود)'
                            : 'Did you mean this? (Confirming kindles the Bonfire)'}
                        </h3>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
                      <div className={`p-3.5 rounded-xl border ${themeClasses.cardBg}`}>
                        <div className="text-[11px] opacity-65 mb-1">
                          {lang === 'fa' ? 'مبلغ تشخیص‌داده‌شده:' : 'Extracted Amount:'}
                        </div>
                        <div className="font-mono text-base font-extrabold text-emerald-400">
                          {`${format32DigitCommas(
                            pendingVoiceProposal.amountDigits
                          )} ${
                            pendingVoiceProposal.unit === 'toman'
                              ? lang === 'fa'
                                ? 'تومان'
                                : 'Tomans'
                              : lang === 'fa'
                              ? 'ریال'
                              : 'Rials'
                          }`}
                        </div>
                      </div>

                      <div className={`p-3.5 rounded-xl border ${themeClasses.cardBg}`}>
                        <div className="text-[11px] opacity-65 mb-1">
                          {lang === 'fa' ? 'دسته‌بندی پیشنهادی:' : 'Suggested Category:'}
                        </div>
                        <CustomCategoryDropdown
                          categories={categories}
                          selectedCategoryId={pendingVoiceProposal.suggestedCatId}
                          onSelect={(newCatId) =>
                            handleReassignTokenToCategory(
                              pendingVoiceProposal.detectedToken,
                              newCatId
                            )
                          }
                          isDark={isDark}
                          lang={lang}
                        />
                      </div>
                    </div>

                    <div
                      className={`p-3.5 rounded-xl border border-dashed border-cyan-500/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${themeClasses.cardBg}`}
                    >
                      <div className="space-y-1">
                        <span className="text-xs font-bold block">
                          {lang === 'fa'
                            ? 'کلیدواژه شناسایی‌شده توسط موتور صوتی (قابل Drag & Drop روی دسته‌ها):'
                            : 'Detected Voice Token (Drag & drop onto any category below):'}
                        </span>
                        {pendingVoiceProposal.matchedRuleLabel && (
                          <span className="text-[11px] font-mono text-emerald-400 block">
                            {`Matched Rule: ${pendingVoiceProposal.matchedRuleLabel}`}
                          </span>
                        )}
                      </div>
                      <div
                        draggable
                        onDragStart={(e) => {
                          setDraggingToken(pendingVoiceProposal.detectedToken);
                          e.dataTransfer.setData(
                            'text/plain',
                            pendingVoiceProposal.detectedToken
                          );
                        }}
                        className="tactile-btn px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-[#0F172A] font-mono text-xs font-extrabold flex items-center gap-2 cursor-grab"
                      >
                        <GripVertical className="w-3.5 h-3.5" />
                        <span>{`Token: "${pendingVoiceProposal.detectedToken}"`}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          playSfx('click');
                          setPendingVoiceProposal(null);
                        }}
                        className="tactile-btn px-4 py-2 rounded-xl bg-rose-500/15 text-rose-300 text-xs font-bold cursor-pointer"
                      >
                        {lang === 'fa' ? 'لغو (Reject)' : 'Cancel'}
                      </button>

                      <button
                        type="button"
                        onClick={(e) => handleConfirmVoiceProposal(e)}
                        className="tactile-btn px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-[#FAF7F0] text-xs sm:text-sm font-extrabold flex items-center gap-2 cursor-pointer"
                      >
                        <Check className="w-4 h-4 stroke-[3]" />
                        <span>
                          {lang === 'fa'
                            ? 'Agree / تأیید و ثبت نهایی'
                            : 'Agree & Commit'}
                        </span>
                      </button>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-2">
                  {categories.map((cat) => {
                    const IconComp = CATEGORY_ICON_MAP[cat.iconName] || Tag;
                    const isSuggested =
                      pendingVoiceProposal &&
                      pendingVoiceProposal.suggestedCatId === cat.id;
                    return (
                      <div
                        key={cat.id}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setDragOverCatId(cat.id);
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          const droppedToken =
                            e.dataTransfer.getData('text/plain') ||
                            draggingToken ||
                            pendingVoiceProposal?.detectedToken;
                          handleReassignTokenToCategory(droppedToken, cat.id, e);
                        }}
                        onClick={(e) => {
                          if (pendingVoiceProposal) {
                            handleReassignTokenToCategory(
                              pendingVoiceProposal.detectedToken,
                              cat.id,
                              e
                            );
                          }
                        }}
                        className={`tactile-btn p-3 rounded-xl border flex flex-col justify-between cursor-pointer ${
                          isSuggested
                            ? 'border-emerald-400 bg-emerald-500/20'
                            : themeClasses.elevatedBg
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <IconComp className="w-4 h-4" style={{ color: cat.color }} />
                          {isSuggested && (
                            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500 text-black font-extrabold">
                              MATCH
                            </span>
                          )}
                        </div>
                        <div className="text-xs font-extrabold truncate">
                          {cat.name[lang] || cat.name.fa}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* ==============================================================
                    VOICE TAGS & SYNONYMS MANAGEMENT ENGINE
                   ============================================================== */}
                <div className={`p-5 rounded-2xl border space-y-4 mt-4 ${themeClasses.elevatedBg}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm sm:text-base font-extrabold flex items-center gap-2">
                        <Tag className="w-4 h-4 text-emerald-400" />
                        <span>
                          {lang === 'fa'
                            ? 'مدیریت تگ‌ها، کلمات کلیدی و مترادف‌های موتور تشخیص صوت'
                            : 'Voice Recognition Keywords, Tags & Synonyms Manager'}
                        </span>
                      </h3>
                      <p className={`text-xs mt-0.5 ${themeClasses.mutedText}`}>
                        {lang === 'fa'
                          ? 'تمام کلمات کلیدی و مترادف‌های زیر مستقیماً در تشخیص صوتی استفاده می‌شوند. می‌توانید تگ جدید بسازید، مترادف اضافه کنید یا هر تگ را فعال/غیرفعال نمایید.'
                          : 'All active tags and synonyms below are live-parsed by the voice recognition engine.'}
                      </p>
                    </div>
                    <span className={`font-mono text-xs px-2.5 py-1 rounded-lg font-bold ${themeClasses.valuePill}`}>
                      {`${voiceTags.filter((t) => t.enabled).length} / ${voiceTags.length} Active Tags`}
                    </span>
                  </div>

                  {/* Add New Voice Tag Form */}
                  <form
                    onSubmit={handleAddVoiceTag}
                    className={`p-3.5 rounded-xl border grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center ${themeClasses.cardBg}`}
                  >
                    <input
                      type="text"
                      required
                      value={newTagKeyword}
                      onChange={(e) => setNewTagKeyword(e.target.value)}
                      placeholder={
                        lang === 'fa'
                          ? 'تگ / کلیدواژه اصلی (مثلاً: قهوه) *'
                          : 'Primary Keyword (e.g. Coffee) *'
                      }
                      className={`md:col-span-3 px-3 py-2 rounded-xl border text-xs font-bold ${themeClasses.inputBg}`}
                    />
                    <input
                      type="text"
                      value={newTagSynonyms}
                      onChange={(e) => setNewTagSynonyms(e.target.value)}
                      placeholder={
                        lang === 'fa'
                          ? 'مترادف‌ها با ویرگول (مثلاً: اسپرسو، لاته، ماکیاتو)'
                          : 'Synonyms comma-separated (e.g. latte, espresso)'
                      }
                      className={`md:col-span-4 px-3 py-2 rounded-xl border text-xs ${themeClasses.inputBg}`}
                    />
                    <div className="md:col-span-3">
                      <CustomCategoryDropdown
                        categories={categories}
                        selectedCategoryId={newTagCatId}
                        onSelect={(id) => setNewTagCatId(id)}
                        isDark={isDark}
                        lang={lang}
                      />
                    </div>
                    <button
                      type="submit"
                      className="tactile-btn md:col-span-2 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold cursor-pointer"
                    >
                      {lang === 'fa' ? '+ افزودن تگ' : '+ Add Tag'}
                    </button>
                  </form>

                  {/* Voice Tags List */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {voiceTags.map((vTag) => {
                      const linkedCat =
                        categories.find((c) => c.id === vTag.catId) || categories[0];
                      const isEditingThisTag = editingTagId === vTag.id;

                      return (
                        <div
                          key={vTag.id}
                          className={`p-3.5 rounded-2xl border space-y-2.5 transition ${
                            themeClasses.cardBg
                          } ${!vTag.enabled ? 'opacity-55' : ''}`}
                        >
                          {isEditingThisTag ? (
                            <div className="space-y-2">
                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  value={editingTagDraft.keyword}
                                  onChange={(e) =>
                                    setEditingTagDraft((prev) => ({
                                      ...prev,
                                      keyword: e.target.value
                                    }))
                                  }
                                  placeholder={lang === 'fa' ? 'کلیدواژه اصلی' : 'Keyword'}
                                  className={`flex-1 px-2.5 py-1.5 rounded-lg border text-xs font-bold ${themeClasses.inputBg}`}
                                />
                                <CustomCategoryDropdown
                                  categories={categories}
                                  selectedCategoryId={editingTagDraft.catId}
                                  onSelect={(id) =>
                                    setEditingTagDraft((prev) => ({ ...prev, catId: id }))
                                  }
                                  isDark={isDark}
                                  lang={lang}
                                />
                              </div>
                              <input
                                type="text"
                                value={editingTagDraft.synonyms}
                                onChange={(e) =>
                                  setEditingTagDraft((prev) => ({
                                    ...prev,
                                    synonyms: e.target.value
                                  }))
                                }
                                placeholder={
                                  lang === 'fa'
                                    ? 'مترادف‌ها (با کاما جدا کنید)'
                                    : 'Synonyms (comma-separated)'
                                }
                                className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${themeClasses.inputBg}`}
                              />
                              <div className="flex justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={(e) => handleSaveVoiceTagEdit(vTag.id, e)}
                                  className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                                >
                                  {lang === 'fa' ? 'ذخیره تغییرات' : 'Save'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingTagId(null)}
                                  className="px-3 py-1 rounded-lg bg-slate-600 text-white text-xs cursor-pointer"
                                >
                                  {lang === 'fa' ? 'لغو' : 'Cancel'}
                                </button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2 min-w-0">
                                  <button
                                    type="button"
                                    onClick={() => handleToggleVoiceTag(vTag.id)}
                                    className={`px-2 py-0.5 rounded-md font-mono text-[10px] font-extrabold cursor-pointer border ${
                                      vTag.enabled
                                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                                        : 'bg-slate-500/20 border-slate-500 text-slate-400'
                                    }`}
                                  >
                                    {vTag.enabled
                                      ? lang === 'fa'
                                        ? 'فعال (ON)'
                                        : 'ACTIVE'
                                      : lang === 'fa'
                                      ? 'غیرفعال (OFF)'
                                      : 'MUTED'}
                                  </button>
                                  <span className="font-extrabold text-sm truncate">
                                    {toLatinDigits(vTag.keyword)}
                                  </span>
                                  {linkedCat && (
                                    <span
                                      className="text-[10px] px-2 py-0.5 rounded-lg font-bold shrink-0"
                                      style={{
                                        backgroundColor: `${linkedCat.color}25`,
                                        color: linkedCat.color
                                      }}
                                    >
                                      {linkedCat.name[lang] || linkedCat.name.fa}
                                    </span>
                                  )}
                                </div>

                                <div className="flex items-center gap-1 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingTagId(vTag.id);
                                      setEditingTagDraft({
                                        keyword: vTag.keyword,
                                        synonyms: (vTag.synonyms || []).join('، '),
                                        catId: vTag.catId
                                      });
                                    }}
                                    title="Edit Tag & Category"
                                    className="p-1 opacity-65 hover:opacity-100 hover:text-amber-400 cursor-pointer"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteVoiceTag(vTag.id)}
                                    title="Delete Tag"
                                    className="p-1 opacity-65 hover:opacity-100 hover:text-rose-400 cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>

                              {/* Synonyms Chips */}
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-[10px] opacity-65">
                                  {lang === 'fa' ? 'مترادف‌ها:' : 'Synonyms:'}
                                </span>
                                {(vTag.synonyms || []).map((syn, sIdx) => (
                                  <span
                                    key={sIdx}
                                    className={`px-2 py-0.5 rounded-md text-[11px] font-medium flex items-center gap-1 ${themeClasses.elevatedBg}`}
                                  >
                                    <span>{toLatinDigits(syn)}</span>
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveTagSynonym(vTag.id, syn)}
                                      className="hover:text-rose-400 cursor-pointer"
                                    >
                                      ×
                                    </button>
                                  </span>
                                ))}
                              </div>

                              {/* Quick Add Synonym Input */}
                              <div className="flex items-center gap-1.5 pt-1">
                                <input
                                  type="text"
                                  value={synonymInputs[vTag.id] || ''}
                                  onChange={(e) =>
                                    setSynonymInputs((prev) => ({
                                      ...prev,
                                      [vTag.id]: e.target.value
                                    }))
                                  }
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      e.preventDefault();
                                      handleAddTagSynonym(vTag.id);
                                    }
                                  }}
                                  placeholder={
                                    lang === 'fa'
                                      ? '+ افزودن کلمه مترادف یا جایگزین...'
                                      : '+ Add synonym word...'
                                  }
                                  className={`flex-1 px-2.5 py-1 rounded-lg border text-[11px] outline-none ${themeClasses.inputBg}`}
                                />
                                <button
                                  type="button"
                                  onClick={() => handleAddTagSynonym(vTag.id)}
                                  className="px-2.5 py-1 rounded-lg bg-cyan-600/80 hover:bg-cyan-500 text-white text-[11px] font-bold cursor-pointer"
                                >
                                  +
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'calendar' && (
            <div className="space-y-6 max-w-7xl mx-auto">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div
                  className={`depth-card-3d lg:col-span-7 p-5 rounded-3xl border space-y-4 ${themeClasses.cardBg}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-base sm:text-lg font-extrabold flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-emerald-400" />
                      <span>
                        {lang === 'fa' ? 'تقویم فعالیت ماهانه' : 'Monthly Activity Calendar'}
                      </span>
                    </h2>
                  </div>

                  <div className="grid grid-cols-7 gap-2.5">
                    {monthlyDays.map((dObj) => {
                      const isSelected = selectedDayNum === dObj.day;
                      const isToday = dObj.status === 'today';
                      const isFreeze = dObj.status === 'freeze';
                      const isMissed = dObj.status === 'missed';
                      const isActive = dObj.status === 'active' || isToday;

                      let cellStyle = themeClasses.elevatedBg;
                      if (isFreeze) {
                        cellStyle = 'bg-cyan-900/75 border-cyan-400 text-cyan-100';
                      } else if (isMissed) {
                        cellStyle = 'bg-sky-950/80 border-sky-400/60 text-sky-200';
                      } else if (isActive) {
                        cellStyle = 'bg-emerald-600 border-emerald-300 text-[#FAF7F0]';
                      }

                      return (
                        <button
                          key={dObj.day}
                          onClick={(e) => handleSelectCalendarDay(dObj, e)}
                          className={`tactile-btn h-14 rounded-2xl border-2 flex flex-col items-center justify-center font-mono cursor-pointer ${cellStyle} ${
                            isSelected ? 'ring-2 ring-amber-400 scale-105' : ''
                          }`}
                        >
                          <span className="text-sm font-extrabold">{dObj.day}</span>
                          <span className="text-[9px] opacity-90">
                            {isFreeze
                              ? 'ICE'
                              : isMissed
                              ? '0% ❄️'
                              : isActive
                              ? `${dObj.score}%`
                              : '--'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div
                  className={`depth-card-3d lg:col-span-5 p-5 rounded-3xl border flex flex-col justify-between space-y-4 ${themeClasses.cardBg}`}
                >
                  <div className="space-y-3">
                    <h3 className="text-lg font-extrabold font-mono">
                      {lang === 'fa' ? `گزارش روزانه — روز ${selectedDayObj.day}` : `Daily Journal — Day ${selectedDayObj.day}`}
                    </h3>
                    {selectedDayObj.tasksDone.length === 0 ? (
                      <div
                        className={`p-4 rounded-2xl border flex items-center gap-2 text-xs font-bold ${
                          isDark
                            ? 'border-sky-400/40 bg-sky-500/10 text-sky-200'
                            : 'border-sky-600/50 bg-sky-100 text-sky-950'
                        }`}
                      >
                        <Snowflake className="w-5 h-5 shrink-0" />
                        <span>
                          {lang === 'fa'
                            ? 'برای این روز هنوز فعالیتی ثبت نشده است.'
                            : 'No activity has been recorded for this day yet.'}
                        </span>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {selectedDayObj.tasksDone.map((t, i) => (
                          <div
                            key={i}
                            className={`p-3 rounded-xl border flex items-center gap-2 text-xs font-bold ${themeClasses.elevatedBg}`}
                          >
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                            <span>{toLatinDigits(t)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="space-y-2">
                    <label className={`block text-sm font-bold ${themeClasses.mutedText}`}>{lang === 'fa' ? 'یادداشت و گزارش این روز' : 'Daily note'}</label>
                    <textarea
                      rows={4}
                      value={dailyReportDraft}
                      onChange={(e) => setDailyReportDraft(e.target.value)}
                      placeholder={lang === 'fa' ? 'امروز چه کارهایی انجام دادی؟ چه چیزی باید ثبت شود؟' : 'What did you do today? Add a note or summary...'}
                      className={`w-full resize-y min-h-[96px] px-3 py-2.5 rounded-xl border text-sm leading-6 outline-none focus:ring-2 focus:ring-emerald-500 ${themeClasses.inputBg}`}
                    />
                    <div className="flex justify-end">
                      <button type="button" onClick={handleSaveDailyReport} className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold">
                        {lang === 'fa' ? 'ذخیره گزارش روز' : 'Save daily note'}
                      </button>
                    </div>
                  </div>
                  <div className={`p-3.5 rounded-xl border font-mono text-xs ${themeClasses.elevatedBg}`}>
                    <div className="flex justify-between">
                      <span>Day Spend:</span>
                      <span className="font-extrabold text-cyan-400">
                        {`${fmtLatinNumber(selectedDayObj.spent)} Rials`}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className={`depth-card-3d p-5 rounded-3xl border space-y-3 ${themeClasses.cardBg}`}>
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold">
                    {lang === 'fa' ? 'نقشه حرارتی فعالیت ماهانه' : 'Monthly Activity Heatmap'}
                  </h3>
                  <span className={`text-xs font-mono px-2.5 py-1 rounded ${themeClasses.valuePill}`}>
                    {hoveredHeatmapCell
                      ? `${hoveredHeatmapCell.dateStr} : ${hoveredHeatmapCell.count} actions`
                      : (lang === 'fa' ? 'برای باز کردن گزارش، روی یک روز بزن' : 'Select a day to open its journal')} 
                  </span>
                </div>
                <div className="overflow-x-auto pb-1">
                  <div className="min-w-[700px] flex gap-1">
                    {yearlyHeatmapWeeks.map((week, wIdx) => (
                      <div key={wIdx} className="flex flex-col gap-1 flex-1">
                        {week.map((cell) => (
                          <button
                            type="button"
                            key={cell.id}
                            onMouseEnter={() => setHoveredHeatmapCell(cell)}
                            onMouseLeave={() => setHoveredHeatmapCell(null)}
                            onClick={() => setSelectedDayNum(cell.day)}
                            title={lang === 'fa' ? `باز کردن گزارش روز ${cell.day}` : `Open day ${cell.day} journal`}
                            aria-label={lang === 'fa' ? `گزارش روز ${cell.day}` : `Journal for day ${cell.day}`}
                            className={`h-3 w-full rounded-[3px] cursor-pointer border-0 p-0 ${
                              cell.level === 0
                                ? isDark
                                  ? 'bg-[#1E293B]'
                                  : 'bg-[#DFD9CE]'
                                : cell.level <= 2
                                ? 'bg-emerald-700'
                                : 'bg-emerald-400'
                            }`}
                          />
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-6 max-w-6xl mx-auto">
              <div className={`depth-card-3d p-5 sm:p-6 rounded-3xl border space-y-5 ${themeClasses.cardBg}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-lg sm:text-xl font-extrabold flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-emerald-400" />
                      <span>
                        {lang === 'fa'
                          ? 'موتور انیمیشن پس‌زمینه زنده (Ambient Animation Engine)'
                          : 'Ambient Background Animation Engine (5 Modes)'}
                      </span>
                    </h2>
                    <p className={`text-xs mt-1 ${themeClasses.mutedText}`}>
                      {lang === 'fa'
                        ? 'یکی از ۵ حالت الهام‌گرفته از طبیعت و تصاویر مرجع را انتخاب کنید و شدت، سرعت و شفافیت آن را تنظیم نمایید.'
                        : 'Select from 5 procedural nature ambient scenes and customize intensity, speed, and opacity.'}
                    </p>
                  </div>
                  <span className={`font-mono text-xs font-bold px-3 py-1 rounded-xl ${themeClasses.valuePill}`}>
                    {`Active: ${appSettings.ambientMode.toUpperCase()}`}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                  {[
                    {
                      id: 'stars',
                      icon: Star,
                      title: { fa: '1. Star Drift', en: '1. Star Drift' },
                      desc: { fa: 'ستاره‌های نورانی شب', en: 'Drifting Night Stars' }
                    },
                    {
                      id: 'snow',
                      icon: Snowflake,
                      title: { fa: '2. Snowfall', en: '2. Snowfall' },
                      desc: { fa: 'بارش آرام برف', en: 'Calm Winter Snow' }
                    },
                    {
                      id: 'campfire',
                      icon: Flame,
                      title: { fa: '3. Campfire', en: '3. Campfire' },
                      desc: { fa: 'شعله و ذرات Bonfire', en: 'Warm Rising Embers' }
                    },
                    {
                      id: 'aurora',
                      icon: Wind,
                      title: { fa: '4. Aurora', en: '4. Aurora' },
                      desc: { fa: 'شفق قطبی سبز و آبی', en: 'Northern Lights' }
                    },
                    {
                      id: 'water',
                      icon: Droplets,
                      title: { fa: '5. Water Flow', en: '5. Water Flow' },
                      desc: { fa: 'جریان آرام امواج آب', en: 'Gentle Water Waves' }
                    },
                    {
                      id: 'off',
                      icon: Power,
                      title: { fa: 'خاموش (Off)', en: 'Disabled (Off)' },
                      desc: { fa: 'توقف کامل پس‌زمینه', en: 'Zero GPU/CPU Loop' }
                    }
                  ].map((m) => {
                    const IconM = m.icon;
                    const active = appSettings.ambientMode === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          playSfx('click');
                          updateSetting('ambientMode', m.id);
                        }}
                        className={`tactile-btn p-3.5 rounded-2xl border text-start flex flex-col justify-between cursor-pointer ${
                          active
                            ? 'bg-emerald-600/25 border-emerald-400 text-emerald-200 ring-2 ring-emerald-400/50'
                            : themeClasses.elevatedBg
                        }`}
                      >
                        <IconM className="w-5 h-5 mb-2 text-emerald-400" />
                        <div>
                          <div className="text-xs font-extrabold">{m.title[lang]}</div>
                          <div className="text-[10px] opacity-70 mt-0.5">{m.desc[lang]}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 font-mono text-xs">
                  <div className={`p-3.5 rounded-2xl border ${themeClasses.elevatedBg}`}>
                    <div className="flex justify-between mb-2">
                      <span>{lang === 'fa' ? 'شدت و تراکم ذرات:' : 'Intensity:'}</span>
                      <b className="text-emerald-400">{`${appSettings.ambientIntensity}%`}</b>
                    </div>
                    <input
                      type="range"
                      min="15"
                      max="100"
                      value={appSettings.ambientIntensity}
                      onChange={(e) =>
                        updateSetting('ambientIntensity', Number(e.target.value))
                      }
                      className="w-full accent-emerald-500 cursor-pointer"
                    />
                  </div>

                  <div className={`p-3.5 rounded-2xl border ${themeClasses.elevatedBg}`}>
                    <div className="flex justify-between mb-2">
                      <span>{lang === 'fa' ? 'سرعت حرکت:' : 'Animation Speed:'}</span>
                      <b className="text-cyan-400">{`${appSettings.ambientSpeed}%`}</b>
                    </div>
                    <input
                      type="range"
                      min="15"
                      max="100"
                      value={appSettings.ambientSpeed}
                      onChange={(e) =>
                        updateSetting('ambientSpeed', Number(e.target.value))
                      }
                      className="w-full accent-cyan-500 cursor-pointer"
                    />
                  </div>

                  <div className={`p-3.5 rounded-2xl border ${themeClasses.elevatedBg}`}>
                    <div className="flex justify-between mb-2">
                      <span>{lang === 'fa' ? 'شفافیت (Opacity):' : 'Opacity:'}</span>
                      <b className="text-amber-400">{`${appSettings.ambientOpacity}%`}</b>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="100"
                      value={appSettings.ambientOpacity}
                      onChange={(e) =>
                        updateSetting('ambientOpacity', Number(e.target.value))
                      }
                      className="w-full accent-amber-500 cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className={`depth-card-3d p-5 rounded-3xl border space-y-4 ${themeClasses.cardBg}`}>
                  <h3 className="text-base font-extrabold flex items-center gap-2">
                    <Volume2 className="w-5 h-5 text-cyan-400" />
                    <span>
                      {lang === 'fa'
                        ? 'موتور صدای تعاملی (Audio Feedback Mixer)'
                        : 'Interactive Audio Feedback Engine'}
                    </span>
                  </h3>

                  <div className="space-y-3 font-mono text-xs">
                    <div className={`p-3 rounded-xl border ${themeClasses.elevatedBg}`}>
                      <div className="flex justify-between mb-1.5">
                        <span>{lang === 'fa' ? 'صدای کلی (Master Volume):' : 'Master Volume:'}</span>
                        <b>{`${appSettings.masterVolume}%`}</b>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={appSettings.masterVolume}
                        onChange={(e) =>
                          updateSetting('masterVolume', Number(e.target.value))
                        }
                        className="w-full accent-emerald-500 cursor-pointer"
                      />
                    </div>

                    <div className={`p-3 rounded-xl border ${themeClasses.elevatedBg}`}>
                      <div className="flex justify-between mb-1.5">
                        <span>{lang === 'fa' ? 'صدای افکت‌ها (SFX Volume):' : 'SFX Volume:'}</span>
                        <b>{`${appSettings.sfxVolume}%`}</b>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={appSettings.sfxVolume}
                        onChange={(e) =>
                          updateSetting('sfxVolume', Number(e.target.value))
                        }
                        className="w-full accent-cyan-500 cursor-pointer"
                      />
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => updateSetting('muted', !appSettings.muted)}
                        className={`tactile-btn px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                          appSettings.muted
                            ? 'bg-rose-600 text-white'
                            : themeClasses.elevatedBg
                        }`}
                      >
                        {appSettings.muted
                          ? lang === 'fa'
                            ? '🔇 صدا قطع است (Muted)'
                            : '🔇 Muted'
                          : lang === 'fa'
                          ? '🔊 صدا فعال است'
                          : '🔊 Audio Active'}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          updateSetting(
                            'typingSoundEnabled',
                            !appSettings.typingSoundEnabled
                          )
                        }
                        className={`tactile-btn px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                          appSettings.typingSoundEnabled
                            ? 'bg-emerald-600/25 border-emerald-400 text-emerald-300'
                            : themeClasses.elevatedBg
                        }`}
                      >
                        {lang === 'fa'
                          ? `صدای تایپ کیبورد: ${
                              appSettings.typingSoundEnabled ? 'فعال' : 'خاموش'
                            }`
                          : `Typing SFX: ${
                              appSettings.typingSoundEnabled ? 'ON' : 'OFF'
                            }`}
                      </button>
                    </div>

                    <div className="pt-2 border-t border-white/10">
                      <div className="text-[11px] opacity-75 mb-2">
                        {lang === 'fa'
                          ? 'تست زنده افکت‌های صوتی تولیدشده:'
                          : 'Test Synthesized Audio Cues:'}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {[
                          { id: 'click', label: 'Click' },
                          { id: 'typing', label: 'Key Typing' },
                          { id: 'add_goal', label: 'Add Goal' },
                          { id: 'save', label: 'Save' },
                          { id: 'panel_move', label: 'Panel Dock' },
                          { id: 'bonfire', label: '🔥 Bonfire' },
                          { id: 'frozen', label: '❄️ Frozen' }
                        ].map((s) => (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => playSfx(s.id)}
                            className={`tactile-btn px-2.5 py-1 rounded-lg text-[11px] cursor-pointer ${themeClasses.valuePill}`}
                          >
                            {s.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className={`depth-card-3d p-5 rounded-3xl border space-y-4 ${themeClasses.cardBg}`}>
                  <h3 className="text-base font-extrabold flex items-center gap-2">
                    <Cpu className="w-5 h-5 text-emerald-400" />
                    <span>
                      {lang === 'fa'
                        ? 'مدیریت منابع سخت‌افزاری (Eco / Performance) و فیزیک تعاملی'
                        : 'Performance Governor & Interactive Physics'}
                    </span>
                  </h3>

                  <div className="space-y-3 text-xs">
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          playSfx('click');
                          updateSetting('performanceMode', 'performance');
                        }}
                        className={`tactile-btn p-3 rounded-2xl border text-start cursor-pointer ${
                          appSettings.performanceMode === 'performance'
                            ? 'bg-emerald-600/25 border-emerald-400 text-emerald-200'
                            : themeClasses.elevatedBg
                        }`}
                      >
                        <div className="font-extrabold">🚀 High Performance (60 FPS)</div>
                        <div className="text-[10px] opacity-75 mt-1">
                          {lang === 'fa'
                            ? 'حداکثر ذرات، موج آب کامل و رندر نرم'
                            : 'Full particles & shockwave ripples'}
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          playSfx('click');
                          updateSetting('performanceMode', 'eco');
                        }}
                        className={`tactile-btn p-3 rounded-2xl border text-start cursor-pointer ${
                          appSettings.performanceMode === 'eco'
                            ? 'bg-cyan-600/25 border-cyan-400 text-cyan-200'
                            : themeClasses.elevatedBg
                        }`}
                      >
                        <div className="font-extrabold">🍃 Eco Mode (Low RAM/CPU)</div>
                        <div className="text-[10px] opacity-75 mt-1">
                          {lang === 'fa'
                            ? 'کاهش ۶۵٪ ذرات و محدودسازی نرخ فریم پس‌زمینه'
                            : 'Throttles background loop & particle count'}
                        </div>
                      </button>
                    </div>

                    <div className="space-y-2 pt-1">
                      {[
                        {
                          key: 'dynamicEnvEnabled',
                          label:
                            lang === 'fa'
                              ? 'فعال‌سازی وضعیت‌های محیطی Bonfire و Frozen'
                              : 'Enable Dynamic Bonfire & Frozen Environment States'
                        },
                        {
                          key: 'interactiveMotionEnabled',
                          label:
                            lang === 'fa'
                              ? 'فعال‌سازی لرزش iOS در حالت Edit و موج آب (Water Shockwave)'
                              : 'Enable iOS Edit Jiggle & Water-Drop Shockwave Physics'
                        },
                        {
                          key: 'reduceMotion',
                          label:
                            lang === 'fa'
                              ? 'حالت کاهش حرکت (Reduce Motion - توقف کامل انیمیشن‌ها)'
                              : 'Reduce Motion (Disable all non-essential animations)'
                        }
                      ].map((item) => (
                        <label
                          key={item.key}
                          className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer ${themeClasses.elevatedBg}`}
                        >
                          <span className="font-bold">{item.label}</span>
                          <input
                            type="checkbox"
                            checked={Boolean(appSettings[item.key])}
                            onChange={(e) => {
                              playSfx('click');
                              updateSetting(item.key, e.target.checked);
                            }}
                            className="w-4 h-4 accent-emerald-500 cursor-pointer"
                          />
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

            </div>
          )}
        </main>
      </div>

      <footer
        dir="ltr"
        className="fixed bottom-0 inset-x-0 h-7 bg-[#090D16]/90 border-t border-white/10 px-4 flex items-center justify-end z-50 text-[11px] text-slate-300 select-none"
      >
        <span>{new Date().toLocaleDateString(lang === 'fa' ? 'fa-IR' : 'en-GB')} · {new Date().toLocaleTimeString(lang === 'fa' ? 'fa-IR' : 'en-GB', { hour: '2-digit', minute: '2-digit' })}</span>
      </footer>
    </div>
  );
}