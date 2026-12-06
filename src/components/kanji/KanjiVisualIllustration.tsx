import React from 'react';
import { Sparkles, ArrowRight, Layers } from 'lucide-react';
import type { KanjiComponentPart, KanjiStructureType } from '../../types/index.ts';

const STRUCTURE_META: Record<
  KanjiStructureType,
  { labelVi: string; shortJp: string; badgeClass: string }
> = {
  single: { labelVi: 'Chữ đơn / Tượng hình', shortJp: '象形・単体', badgeClass: 'bg-rose-50 text-rose-700 border-rose-200' },
  left_right: { labelVi: 'Trái – Phải', shortJp: '左右 (偏・旁)', badgeClass: 'bg-sky-50 text-sky-700 border-sky-200' },
  top_bottom: { labelVi: 'Trên – Dưới', shortJp: '上下 (冠・脚)', badgeClass: 'bg-amber-50 text-amber-800 border-amber-200' },
  top_left: { labelVi: 'Góc trên trái', shortJp: '垂 (たれ)', badgeClass: 'bg-violet-50 text-violet-700 border-violet-200' },
  bottom_left: { labelVi: 'Góc dưới trái', shortJp: '繞 (にょう)', badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  full_enclose: { labelVi: 'Đóng kín 4 phía', shortJp: '国構 (囗)', badgeClass: 'bg-pink-50 text-pink-700 border-pink-200' },
  open_bottom: { labelVi: 'Bao 3 phía mở đáy', shortJp: '門構・冂', badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  open_top_right: { labelVi: 'Bao 3 phía mở trên/phải', shortJp: '匚・凵', badgeClass: 'bg-teal-50 text-teal-700 border-teal-200' },
};

/** Clean geometric mini-blueprint for the 7 structural frames ("Bổ chữ Hán") */
export const StructureFrameMiniSvg: React.FC<{
  type: KanjiStructureType;
  size?: number;
}> = ({ type, size = 44 }) => {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className="shrink-0" aria-hidden="true">
      <rect x="3" y="3" width="42" height="42" rx="7" fill="#FFFDF9" stroke="#CBD5E1" strokeWidth="1.8" />
      {type === 'single' && (
        <rect x="10" y="10" width="28" height="28" rx="6" fill="#FEE2E2" stroke="#C8102E" strokeWidth="2" />
      )}
      {type === 'left_right' && (
        <>
          <rect x="6" y="6" width="16" height="36" rx="4" fill="#FEE2E2" stroke="#C8102E" strokeWidth="1.8" />
          <rect x="25" y="6" width="17" height="36" rx="4" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.8" />
        </>
      )}
      {type === 'top_bottom' && (
        <>
          <rect x="6" y="6" width="36" height="15" rx="4" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.8" />
          <rect x="6" y="24" width="36" height="18" rx="4" fill="#DCFCE7" stroke="#16A34A" strokeWidth="1.8" />
        </>
      )}
      {type === 'top_left' && (
        <>
          <path
            d="M6 10 C6 7.8 7.8 6 10 6 H40 C41.1 6 42 6.9 42 8 V15 H16 V40 C16 41.1 15.1 42 14 42 H8 C6.9 42 6 41.1 6 40 Z"
            fill="#EDE9FE"
            stroke="#7C3AED"
            strokeWidth="1.8"
          />
          <rect x="20" y="19" width="21" height="22" rx="4" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.6" />
        </>
      )}
      {type === 'bottom_left' && (
        <>
          <path
            d="M6 8 C6 6.9 6.9 6 8 6 H15 V32 H40 C41.1 32 42 32.9 42 34 V40 C42 41.1 41.1 42 40 42 H10 C7.8 42 6 40.2 6 38 Z"
            fill="#D1FAE5"
            stroke="#059669"
            strokeWidth="1.8"
          />
          <rect x="19" y="7" width="22" height="21" rx="4" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.6" />
        </>
      )}
      {type === 'full_enclose' && (
        <>
          <rect x="6" y="6" width="36" height="36" rx="5" fill="#FCE7F3" stroke="#DB2777" strokeWidth="2" />
          <rect x="14" y="14" width="20" height="20" rx="3" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.8" />
        </>
      )}
      {type === 'open_bottom' && (
        <>
          <path
            d="M6 42 V10 C6 7.8 7.8 6 10 6 H38 C40.2 6 42 7.8 42 10 V42 H34 V15 H14 V42 Z"
            fill="#E0E7FF"
            stroke="#4F46E5"
            strokeWidth="1.8"
          />
          <rect x="17" y="19" width="14" height="21" rx="3" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.6" />
        </>
      )}
      {type === 'open_top_right' && (
        <>
          <path
            d="M6 8 C6 6.9 6.9 6 8 6 H40 V14 H14 V34 H40 V42 H8 C6.9 42 6 41.1 6 40 Z"
            fill="#CCFBF1"
            stroke="#0D9488"
            strokeWidth="1.8"
          />
          <rect x="19" y="17" width="20" height="14" rx="3" fill="#FEE2E2" stroke="#C8102E" strokeWidth="1.6" />
        </>
      )}
    </svg>
  );
};

/** Mini visual blueprint for the 7 radical positions (漢字忍者 4) */
export const RadicalPositionMiniSvg: React.FC<{ position: string; size?: number }> = ({
  position,
  size = 42,
}) => {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className="shrink-0" aria-hidden="true">
      <rect x="3" y="3" width="42" height="42" rx="7" fill="#FFFDF9" stroke="#CBD5E1" strokeWidth="1.8" />
      <line x1="24" y1="6" x2="24" y2="42" stroke="#E2E8F0" strokeDasharray="3 3" strokeWidth="1.2" />
      <line x1="6" y1="24" x2="42" y2="24" stroke="#E2E8F0" strokeDasharray="3 3" strokeWidth="1.2" />
      {position === 'left' && <rect x="5" y="5" width="14" height="38" rx="4" fill="#C8102E" opacity="0.85" />}
      {position === 'right' && <rect x="29" y="5" width="14" height="38" rx="4" fill="#0284C7" opacity="0.85" />}
      {position === 'top' && <rect x="5" y="5" width="38" height="13" rx="4" fill="#D97706" opacity="0.88" />}
      {position === 'bottom' && <rect x="5" y="30" width="38" height="13" rx="4" fill="#059669" opacity="0.88" />}
      {position === 'top_left' && (
        <path d="M5 9 C5 6.8 6.8 5 9 5 H41 V14 H14 V41 H5 Z" fill="#7C3AED" opacity="0.85" />
      )}
      {position === 'bottom_left' && (
        <path d="M5 7 H14 V34 H41 V43 H9 C6.8 43 5 41.2 5 39 Z" fill="#EA580C" opacity="0.85" />
      )}
      {position === 'enclosure' && (
        <path
          fillRule="evenodd"
          d="M5 9 C5 6.8 6.8 5 9 5 H39 C41.2 5 43 6.8 43 9 V39 C43 41.2 41.2 43 39 43 H9 C6.8 43 5 41.2 5 39 Z M14 14 V34 H34 V14 Z"
          fill="#DB2777"
          opacity="0.85"
        />
      )}
    </svg>
  );
};

/** Hand-crafted colorful flat-vector pictogram illustrations for foundational N5 pictographs */
function renderPictogramSvg(key: string): React.ReactNode | null {
  switch (key) {
    case 'sun':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#FFF7ED" />
          <g stroke="#EA580C" strokeWidth="3.5" strokeLinecap="round">
            <line x1="48" y1="10" x2="48" y2="20" />
            <line x1="48" y1="76" x2="48" y2="86" />
            <line x1="10" y1="48" x2="20" y2="48" />
            <line x1="76" y1="48" x2="86" y2="48" />
            <line x1="21" y1="21" x2="28" y2="28" />
            <line x1="68" y1="68" x2="75" y2="75" />
            <line x1="75" y1="21" x2="68" y2="28" />
            <line x1="28" y1="68" x2="21" y2="75" />
          </g>
          <circle cx="48" cy="48" r="22" fill="#EF4444" stroke="#991B1B" strokeWidth="3" />
          <line x1="33" y1="48" x2="63" y2="48" stroke="#FEF08A" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'moon':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#EEF2FF" />
          <circle cx="48" cy="48" r="34" fill="#312E81" />
          <path d="M56 22 A25 25 0 1 0 56 74 A19 19 0 1 1 56 22 Z" fill="#FDE047" stroke="#CA8A04" strokeWidth="2.5" />
          <circle cx="64" cy="36" r="2.5" fill="#FEF9C3" />
          <circle cx="71" cy="52" r="2" fill="#FEF9C3" />
        </svg>
      );
    case 'fire':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#FEF2F2" />
          <path d="M48 16 C60 32 70 42 66 58 C64 68 57 74 48 74 C39 74 32 68 30 58 C26 42 36 32 48 16 Z" fill="#EF4444" stroke="#991B1B" strokeWidth="2.5" />
          <path d="M48 36 C55 46 58 54 55 62 C53 67 51 69 48 69 C45 69 43 67 41 62 C38 54 41 46 48 36 Z" fill="#FACC15" />
          <circle cx="24" cy="44" r="4" fill="#F97316" />
          <circle cx="72" cy="40" r="4" fill="#F97316" />
          <line x1="32" y1="78" x2="64" y2="78" stroke="#78350F" strokeWidth="6" strokeLinecap="round" />
        </svg>
      );
    case 'water':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#F0F9FF" />
          <path d="M48 16 V74 C48 80 43 82 38 78" fill="none" stroke="#0284C7" strokeWidth="6" strokeLinecap="round" />
          <path d="M18 40 Q30 44 36 34 M18 62 Q32 54 38 46" fill="none" stroke="#38BDF8" strokeWidth="5" strokeLinecap="round" />
          <path d="M78 36 Q66 44 58 46 M78 62 Q64 56 58 48" fill="none" stroke="#0EA5E9" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );
    case 'tree':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#F0FDF4" />
          <circle cx="48" cy="34" r="22" fill="#4ADE80" stroke="#15803D" strokeWidth="2.5" />
          <circle cx="32" cy="40" r="14" fill="#22C55E" />
          <circle cx="64" cy="40" r="14" fill="#22C55E" />
          <line x1="48" y1="24" x2="48" y2="82" stroke="#78350F" strokeWidth="6" strokeLinecap="round" />
          <line x1="24" y1="44" x2="72" y2="44" stroke="#78350F" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M48 56 L26 80 M48 56 L70 80" stroke="#78350F" strokeWidth="4.5" strokeLinecap="round" />
        </svg>
      );
    case 'book_root':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#F0FDF4" />
          <circle cx="48" cy="28" r="18" fill="#4ADE80" stroke="#15803D" strokeWidth="2.5" />
          <line x1="48" y1="22" x2="48" y2="80" stroke="#78350F" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M48 46 L26 70 M48 46 L70 70" stroke="#78350F" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="28" y1="68" x2="68" y2="68" stroke="#C8102E" strokeWidth="6" strokeLinecap="round" />
        </svg>
      );
    case 'gold':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#FEFCE8" />
          <path d="M14 48 L48 18 L82 48 Z" fill="#A7F3D0" stroke="#047857" strokeWidth="3" strokeLinejoin="round" />
          <rect x="16" y="48" width="64" height="32" rx="8" fill="#D97706" opacity="0.25" stroke="#B45309" strokeWidth="2.5" />
          <polygon points="32,68 40,56 50,68" fill="#FACC15" stroke="#A16207" strokeWidth="2" />
          <polygon points="52,70 62,56 70,70" fill="#FDE047" stroke="#A16207" strokeWidth="2" />
        </svg>
      );
    case 'soil':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#FFFBEB" />
          <ellipse cx="48" cy="72" rx="34" ry="12" fill="#B45309" stroke="#78350F" strokeWidth="2.5" />
          <line x1="48" y1="24" x2="48" y2="70" stroke="#15803D" strokeWidth="5" strokeLinecap="round" />
          <path d="M48 42 C34 38 28 28 32 22 C40 24 46 32 48 42 Z" fill="#4ADE80" stroke="#15803D" strokeWidth="2" />
          <path d="M48 42 C62 38 68 28 64 22 C56 24 50 32 48 42 Z" fill="#22C55E" stroke="#15803D" strokeWidth="2" />
        </svg>
      );
    case 'mountain':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#ECFDF5" />
          <polygon points="10,76 26,44 42,76" fill="#34D399" stroke="#065F46" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="54,76 70,44 86,76" fill="#34D399" stroke="#065F46" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="24,76 48,20 72,76" fill="#10B981" stroke="#065F46" strokeWidth="3" strokeLinejoin="round" />
          <polygon points="48,20 40,38 48,34 56,38" fill="#FFFFFF" />
        </svg>
      );
    case 'river':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#EFF6FF" />
          <path d="M24 18 Q18 48 26 78" fill="none" stroke="#38BDF8" strokeWidth="7" strokeLinecap="round" />
          <path d="M48 16 Q44 48 48 80" fill="none" stroke="#0284C7" strokeWidth="8" strokeLinecap="round" />
          <path d="M72 18 Q68 48 72 80" fill="none" stroke="#0369A1" strokeWidth="7" strokeLinecap="round" />
        </svg>
      );
    case 'rice_field':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#F0FDF4" />
          <rect x="16" y="16" width="64" height="64" rx="8" fill="#86EFAC" stroke="#166534" strokeWidth="4" />
          <line x1="48" y1="16" x2="48" y2="80" stroke="#166534" strokeWidth="4" />
          <line x1="16" y1="48" x2="80" y2="48" stroke="#166534" strokeWidth="4" />
          <path d="M24 30 h14 M58 30 h14 M24 64 h14 M58 64 h14" stroke="#15803D" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'person':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#FEF2F2" />
          <circle cx="48" cy="22" r="10" fill="#FCA5A5" stroke="#991B1B" strokeWidth="2.5" />
          <path d="M48 34 L24 80 M46 46 L72 80" stroke="#C8102E" strokeWidth="7" strokeLinecap="round" />
        </svg>
      );
    case 'big':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#FEF2F2" />
          <circle cx="48" cy="20" r="9" fill="#FCA5A5" stroke="#991B1B" strokeWidth="2.5" />
          <line x1="16" y1="40" x2="80" y2="40" stroke="#C8102E" strokeWidth="7" strokeLinecap="round" />
          <path d="M48 32 V52 L24 80 M48 52 L72 80" fill="none" stroke="#C8102E" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'small':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#FFF7ED" />
          <circle cx="48" cy="48" r="10" fill="#F97316" />
          <circle cx="24" cy="54" r="6" fill="#FDBA74" stroke="#EA580C" strokeWidth="2" />
          <circle cx="72" cy="54" r="6" fill="#FDBA74" stroke="#EA580C" strokeWidth="2" />
          <line x1="48" y1="20" x2="48" y2="74" stroke="#C2410C" strokeWidth="4" strokeDasharray="4 4" />
        </svg>
      );
    case 'up':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#EFF6FF" />
          <line x1="14" y1="74" x2="82" y2="74" stroke="#1E3A8A" strokeWidth="6" strokeLinecap="round" />
          <path d="M48 70 V24 M32 38 L48 20 L64 38" fill="none" stroke="#C8102E" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'down':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#EFF6FF" />
          <line x1="14" y1="22" x2="82" y2="22" stroke="#1E3A8A" strokeWidth="6" strokeLinecap="round" />
          <path d="M48 26 V72 M32 58 L48 76 L64 58" fill="none" stroke="#0284C7" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'middle':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#FEF2F2" />
          <rect x="18" y="30" width="60" height="36" rx="6" fill="#FFFFFF" stroke="#1E293B" strokeWidth="4" />
          <line x1="48" y1="12" x2="48" y2="84" stroke="#C8102E" strokeWidth="6" strokeLinecap="round" />
          <circle cx="48" cy="48" r="6" fill="#C8102E" />
        </svg>
      );
    case 'mouth':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#FFF1F2" />
          <path d="M18 46 Q48 24 78 46 Q48 76 18 46 Z" fill="#FB7185" stroke="#9F1239" strokeWidth="3.5" />
          <path d="M28 46 Q48 38 68 46 Z" fill="#FFFFFF" />
        </svg>
      );
    case 'eye':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#FEFCE8" />
          <path d="M12 48 Q48 20 84 48 Q48 76 12 48 Z" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3.5" />
          <circle cx="48" cy="48" r="14" fill="#2563EB" />
          <circle cx="48" cy="48" r="6" fill="#0F172A" />
          <circle cx="53" cy="43" r="3" fill="#FFFFFF" />
        </svg>
      );
    case 'see_eye':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#EFF6FF" />
          <path d="M18 34 Q48 14 78 34 Q48 54 18 34 Z" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3" />
          <circle cx="48" cy="34" r="9" fill="#0284C7" />
          <path d="M40 54 L26 80 M56 54 L70 80" stroke="#C8102E" strokeWidth="5.5" strokeLinecap="round" />
        </svg>
      );
    case 'hand':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#FFF7ED" />
          <path d="M32 52 V24 C32 20 38 20 38 24 V44 V18 C38 14 44 14 44 18 V44 V20 C44 16 50 16 50 20 V44 V26 C50 22 56 22 56 26 V52 L66 42 C70 39 74 43 70 48 L56 72 C53 78 36 78 32 68 Z" fill="#FED7AA" stroke="#C2410C" strokeWidth="3" strokeLinejoin="round" />
        </svg>
      );
    case 'foot':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#ECFDF5" />
          <circle cx="48" cy="28" r="11" fill="#FED7AA" stroke="#9A3412" strokeWidth="2.5" />
          <path d="M48 40 V64 L24 72 H72" fill="none" stroke="#047857" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'child':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#FDF2F8" />
          <circle cx="48" cy="28" r="14" fill="#FDE68A" stroke="#92400E" strokeWidth="2.5" />
          <circle cx="43" cy="27" r="2" fill="#1E293B" />
          <circle cx="53" cy="27" r="2" fill="#1E293B" />
          <path d="M44 33 Q48 37 52 33" fill="none" stroke="#92400E" strokeWidth="2" strokeLinecap="round" />
          <rect x="34" y="44" width="28" height="34" rx="12" fill="#FBCFE8" stroke="#BE185D" strokeWidth="2.5" />
          <line x1="20" y1="52" x2="76" y2="52" stroke="#BE185D" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );
    case 'woman':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#FFF1F2" />
          <circle cx="48" cy="22" r="11" fill="#FECDD3" stroke="#9F1239" strokeWidth="2.5" />
          <path d="M48 34 L28 76 H68 Z" fill="#FB7185" stroke="#9F1239" strokeWidth="2.5" strokeLinejoin="round" />
          <line x1="26" y1="48" x2="70" y2="48" stroke="#9F1239" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'dog':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#FFFBEB" />
          <ellipse cx="48" cy="54" rx="22" ry="18" fill="#FDE68A" stroke="#92400E" strokeWidth="2.5" />
          <path d="M26 44 L18 24 L36 36 Z" fill="#F59E0B" stroke="#92400E" strokeWidth="2.5" />
          <path d="M70 44 L78 24 L60 36 Z" fill="#F59E0B" stroke="#92400E" strokeWidth="2.5" />
          <circle cx="40" cy="50" r="3" fill="#1E293B" />
          <circle cx="56" cy="50" r="3" fill="#1E293B" />
          <ellipse cx="48" cy="58" rx="5" ry="3.5" fill="#1E293B" />
        </svg>
      );
    case 'fish':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#ECFEFF" />
          <polygon points="74,48 88,32 88,64" fill="#06B6D4" stroke="#0E7490" strokeWidth="2.5" />
          <ellipse cx="44" cy="48" rx="30" ry="18" fill="#22D3EE" stroke="#0E7490" strokeWidth="3" />
          <circle cx="28" cy="44" r="3.5" fill="#0F172A" />
          <path d="M40 36 V60 M52 34 V62" stroke="#0E7490" strokeWidth="2" />
        </svg>
      );
    case 'rain':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#EFF6FF" />
          <path d="M24 44 C16 44 14 32 24 30 C28 18 46 16 54 24 C66 20 78 30 74 44 Z" fill="#93C5FD" stroke="#1D4ED8" strokeWidth="2.5" />
          <g stroke="#2563EB" strokeWidth="4" strokeLinecap="round">
            <line x1="30" y1="54" x2="26" y2="68" />
            <line x1="44" y1="56" x2="40" y2="74" />
            <line x1="58" y1="54" x2="54" y2="68" />
            <line x1="70" y1="56" x2="66" y2="72" />
          </g>
        </svg>
      );
    case 'lightning':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#FEFCE8" />
          <path d="M22 36 C16 36 16 24 26 24 C30 14 48 12 56 20 C68 18 76 26 72 36 Z" fill="#94A3B8" stroke="#334155" strokeWidth="2.5" />
          <polygon points="50,38 34,60 48,60 40,84 66,54 52,54" fill="#FACC15" stroke="#B45309" strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      );
    case 'car':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#FEF2F2" />
          <rect x="16" y="42" width="64" height="24" rx="8" fill="#EF4444" stroke="#991B1B" strokeWidth="2.5" />
          <path d="M28 42 L36 24 H60 L68 42 Z" fill="#FCA5A5" stroke="#991B1B" strokeWidth="2.5" />
          <circle cx="30" cy="68" r="9" fill="#1E293B" />
          <circle cx="66" cy="68" r="9" fill="#1E293B" />
          <circle cx="30" cy="68" r="4" fill="#E2E8F0" />
          <circle cx="66" cy="68" r="4" fill="#E2E8F0" />
        </svg>
      );
    case 'flower':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#FDF2F8" />
          <line x1="48" y1="48" x2="48" y2="84" stroke="#16A34A" strokeWidth="5" strokeLinecap="round" />
          <circle cx="48" cy="24" r="11" fill="#F472B6" />
          <circle cx="66" cy="36" r="11" fill="#F472B6" />
          <circle cx="60" cy="54" r="11" fill="#F472B6" />
          <circle cx="36" cy="54" r="11" fill="#F472B6" />
          <circle cx="30" cy="36" r="11" fill="#F472B6" />
          <circle cx="48" cy="40" r="10" fill="#FACC15" stroke="#CA8A04" strokeWidth="2" />
        </svg>
      );
    case 'rest':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#F0FDF4" />
          <circle cx="62" cy="32" r="18" fill="#4ADE80" stroke="#15803D" strokeWidth="2.5" />
          <line x1="62" y1="36" x2="62" y2="80" stroke="#78350F" strokeWidth="6" strokeLinecap="round" />
          <circle cx="32" cy="44" r="8" fill="#FCA5A5" stroke="#991B1B" strokeWidth="2" />
          <path d="M32 54 L46 66 L26 78" fill="none" stroke="#C8102E" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'bright':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#FEFCE8" />
          <circle cx="32" cy="48" r="16" fill="#EF4444" stroke="#991B1B" strokeWidth="2.5" />
          <path d="M68 28 A18 18 0 1 0 68 68 A13 13 0 1 1 68 28 Z" fill="#FACC15" stroke="#A16207" strokeWidth="2.5" />
        </svg>
      );
    case 'safe_cheap':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#FFF7ED" />
          <path d="M14 42 L48 16 L82 42" fill="none" stroke="#C8102E" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="48" cy="46" r="9" fill="#FECDD3" stroke="#9F1239" strokeWidth="2" />
          <path d="M48 56 L32 80 H64 Z" fill="#FB7185" stroke="#9F1239" strokeWidth="2" />
        </svg>
      );
    case 'like_love':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#FFF1F2" />
          <path d="M48 76 C22 58 16 38 28 26 C36 18 46 24 48 32 C50 24 60 18 68 26 C80 38 74 58 48 76 Z" fill="#F43F5E" stroke="#9F1239" strokeWidth="3" />
          <circle cx="38" cy="42" r="5" fill="#FFF1F2" />
          <circle cx="58" cy="46" r="4" fill="#FFF1F2" />
        </svg>
      );
    case 'man_field':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#ECFDF5" />
          <rect x="24" y="14" width="48" height="34" rx="5" fill="#86EFAC" stroke="#166534" strokeWidth="3" />
          <line x1="48" y1="14" x2="48" y2="48" stroke="#166534" strokeWidth="3" />
          <line x1="24" y1="31" x2="72" y2="31" stroke="#166534" strokeWidth="3" />
          <path d="M26 62 H66 L58 82 M46 54 L36 82" fill="none" stroke="#0284C7" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'between_gate':
    case 'listen_gate':
    case 'open_gate':
    case 'close_gate':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#EEF2FF" />
          <rect x="16" y="18" width="22" height="62" rx="3" fill="#C7D2FE" stroke="#3730A3" strokeWidth="3" />
          <rect x="58" y="18" width="22" height="62" rx="3" fill="#C7D2FE" stroke="#3730A3" strokeWidth="3" />
          {key === 'between_gate' && <circle cx="48" cy="48" r="10" fill="#FACC15" stroke="#B45309" strokeWidth="2.5" />}
          {key === 'listen_gate' && (
            <path d="M44 40 C54 34 58 50 48 56 C44 58 42 54 44 50" fill="none" stroke="#C8102E" strokeWidth="4" strokeLinecap="round" />
          )}
          {key === 'open_gate' && (
            <path d="M38 48 L28 48 M58 48 L68 48" stroke="#059669" strokeWidth="5" strokeLinecap="round" />
          )}
          {key === 'close_gate' && (
            <line x1="28" y1="48" x2="68" y2="48" stroke="#C8102E" strokeWidth="6" strokeLinecap="round" />
          )}
        </svg>
      );
    case 'east_sun':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#FFF7ED" />
          <circle cx="48" cy="42" r="20" fill="#FACC15" stroke="#EA580C" strokeWidth="3" />
          <line x1="48" y1="18" x2="48" y2="82" stroke="#15803D" strokeWidth="5" strokeLinecap="round" />
          <path d="M22 42 H74 M48 56 L26 78 M48 56 L70 78" stroke="#15803D" strokeWidth="4.5" strokeLinecap="round" />
        </svg>
      );
    case 'think_heart':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#FDF2F8" />
          <rect x="26" y="14" width="44" height="30" rx="8" fill="#E0F2FE" stroke="#0284C7" strokeWidth="3" />
          <line x1="48" y1="14" x2="48" y2="44" stroke="#0284C7" strokeWidth="2.5" />
          <line x1="26" y1="29" x2="70" y2="29" stroke="#0284C7" strokeWidth="2.5" />
          <path d="M48 82 C32 70 28 58 36 52 C42 48 47 52 48 56 C49 52 54 48 60 52 C68 58 64 70 48 82 Z" fill="#F43F5E" stroke="#9F1239" strokeWidth="2.5" />
        </svg>
      );
    case 'spring':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#FDF2F8" />
          <circle cx="48" cy="64" r="16" fill="#FACC15" stroke="#D97706" strokeWidth="2.5" />
          <circle cx="32" cy="30" r="10" fill="#F9A8D4" />
          <circle cx="52" cy="24" r="11" fill="#F472B6" />
          <circle cx="68" cy="34" r="10" fill="#FBCFE8" />
        </svg>
      );
    case 'summer':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#ECFEFF" />
          <circle cx="48" cy="34" r="16" fill="#F97316" stroke="#C2410C" strokeWidth="2.5" />
          <path d="M12 68 Q30 56 48 68 T84 68" fill="none" stroke="#0284C7" strokeWidth="6" strokeLinecap="round" />
          <path d="M12 80 Q30 68 48 80 T84 80" fill="none" stroke="#38BDF8" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );
    case 'autumn':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#FFF7ED" />
          <path d="M48 16 L56 36 L76 32 L62 48 L72 68 L52 58 L48 80 L44 58 L24 68 L34 48 L20 32 L40 36 Z" fill="#EA580C" stroke="#9A3412" strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      );
    case 'winter':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#EFF6FF" />
          <g stroke="#2563EB" strokeWidth="4" strokeLinecap="round">
            <line x1="48" y1="16" x2="48" y2="80" />
            <line x1="16" y1="48" x2="80" y2="48" />
            <line x1="25" y1="25" x2="71" y2="71" />
            <line x1="71" y1="25" x2="25" y2="71" />
          </g>
          <circle cx="48" cy="48" r="7" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="2.5" />
        </svg>
      );
    case 'house_family':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#FFF7ED" />
          <polygon points="14,48 48,18 82,48" fill="#EF4444" stroke="#991B1B" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="24" y="48" width="48" height="32" rx="4" fill="#FEF3C7" stroke="#92400E" strokeWidth="2.5" />
          <rect x="40" y="58" width="16" height="22" rx="2" fill="#B45309" />
        </svg>
      );
    case 'tall_tower':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#FEF2F2" />
          <polygon points="24,36 48,14 72,36" fill="#C8102E" />
          <rect x="30" y="36" width="36" height="18" fill="#FEE2E2" stroke="#991B1B" strokeWidth="2.5" />
          <rect x="22" y="54" width="52" height="26" fill="#FFFFFF" stroke="#991B1B" strokeWidth="2.5" />
          <rect x="40" y="62" width="16" height="18" fill="#FCA5A5" />
        </svg>
      );
    case 'sky_heaven':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#EFF6FF" />
          <line x1="16" y1="22" x2="80" y2="22" stroke="#0284C7" strokeWidth="6" strokeLinecap="round" />
          <circle cx="48" cy="40" r="8" fill="#FDE68A" stroke="#92400E" strokeWidth="2" />
          <path d="M22 54 H74 M48 48 V60 L28 80 M48 60 L68 80" stroke="#C8102E" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );
    case 'enter':
    case 'exit':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill={key === 'enter' ? '#ECFDF5' : '#FFF7ED'} />
          <rect x="26" y="18" width="44" height="60" rx="6" fill="#FFFFFF" stroke="#334155" strokeWidth="3.5" />
          {key === 'enter' ? (
            <path d="M12 48 H56 M44 36 L58 48 L44 60" fill="none" stroke="#059669" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          ) : (
            <path d="M40 48 H84 M70 36 L84 48 L70 60" fill="none" stroke="#EA580C" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          )}
        </svg>
      );
    case 'stand':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#EEF2FF" />
          <circle cx="48" cy="22" r="9" fill="#93C5FD" stroke="#1E40AF" strokeWidth="2.5" />
          <path d="M28 40 H68 M38 40 L34 74 M58 40 L62 74" stroke="#1D4ED8" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="16" y1="78" x2="80" y2="78" stroke="#334155" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );
    case 'one':
    case 'two':
    case 'three':
    case 'four':
    case 'five':
    case 'six':
    case 'seven':
    case 'eight':
    case 'nine':
    case 'ten': {
      const countMap: Record<string, number> = {
        one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
      };
      const n = countMap[key] || 1;
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full">
          <rect width="96" height="96" rx="16" fill="#FEF2F2" />
          <circle cx="48" cy="42" r="24" fill="#FEE2E2" stroke="#C8102E" strokeWidth="3" />
          <text x="48" y="51" textAnchor="middle" fill="#C8102E" fontSize="28" fontWeight="900">
            {n}
          </text>
          <g fill="#EA580C">
            {Array.from({ length: Math.min(n, 10) }).map((_, i) => (
              <circle key={i} cx={16 + i * 7} cy="78" r="2.8" />
            ))}
          </g>
        </svg>
      );
    }
    default:
      return null;
  }
}

const PART_CHIP_COLORS = [
  'bg-rose-50 border-rose-200 text-rose-900',
  'bg-sky-50 border-sky-200 text-sky-900',
  'bg-amber-50 border-amber-200 text-amber-900',
  'bg-emerald-50 border-emerald-200 text-emerald-900',
];

export interface KanjiVisualIllustrationProps {
  kanji: string;
  hanViet: string;
  meaningVi: string;
  structureType?: KanjiStructureType | '';
  components?: KanjiComponentPart[];
  visualMnemonic?: string;
  pictogramKey?: string;
  compact?: boolean;
}

export const KanjiVisualIllustration: React.FC<KanjiVisualIllustrationProps> = ({
  kanji,
  hanViet,
  meaningVi,
  structureType,
  components = [],
  visualMnemonic,
  pictogramKey,
  compact = false,
}) => {
  const pictogramArt = pictogramKey ? renderPictogramSvg(pictogramKey) : null;
  const stKey: KanjiStructureType =
    structureType && structureType in STRUCTURE_META ? (structureType as KanjiStructureType) : 'single';
  const stMeta = STRUCTURE_META[stKey];

  return (
    <div
      className={`rounded-2xl border border-amber-200/80 bg-gradient-to-br from-amber-50/70 via-white to-rose-50/50 ${
        compact ? 'p-3.5 space-y-2.5' : 'p-4 space-y-3'
      }`}
    >
      {/* Header badge */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-amber-900 uppercase tracking-wide">
          <Sparkles className="w-3.5 h-3.5 text-amber-600" />
          {pictogramArt ? 'Minh họa Tượng hình (Hình → Chữ)' : 'Sơ đồ Bổ chữ Hán (漢字を切る)'}
        </span>
        <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${stMeta.badgeClass}`}>
          {stMeta.labelVi}
        </span>
      </div>

      {/* Main visual canvas: Pictogram Morph OR Structural Component Formula */}
      {pictogramArt ? (
        <div className="flex items-center justify-center gap-3 sm:gap-4 py-1">
          <div className={`${compact ? 'w-16 h-16' : 'w-20 h-20'} rounded-2xl overflow-hidden border border-amber-200 shadow-xs shrink-0`}>
            {pictogramArt}
          </div>
          <div className="flex flex-col items-center text-amber-600">
            <ArrowRight className="w-5 h-5" />
            <span className="text-[9px] font-extrabold uppercase">Biến hóa</span>
          </div>
          <div
            className={`${
              compact ? 'w-16 h-16 text-4xl' : 'w-20 h-20 text-5xl'
            } rounded-2xl bg-white border-2 border-hust-primary/30 flex items-center justify-center font-extrabold text-hust-primary shadow-xs shrink-0`}
          >
            {kanji}
          </div>
          {!compact && (
            <div className="hidden sm:block text-xs text-hust-text-secondary max-w-[160px]">
              <p className="font-extrabold text-hust-text-primary">{hanViet}</p>
              <p className="text-[11px] leading-snug mt-0.5">{meaningVi}</p>
            </div>
          )}
        </div>
      ) : (
        <div className="flex items-center gap-3 flex-wrap">
          <StructureFrameMiniSvg type={stKey} size={compact ? 42 : 48} />
          <div className="flex items-center gap-1.5 flex-wrap flex-1">
            {components.length > 0 ? (
              components.map((part, idx) => (
                <React.Fragment key={`${part.symbol}-${idx}`}>
                  {idx > 0 && <span className="text-xs font-black text-hust-text-secondary">+</span>}
                  <div
                    className={`px-2.5 py-1.5 rounded-xl border text-xs flex items-center gap-1.5 ${
                      PART_CHIP_COLORS[idx % PART_CHIP_COLORS.length]
                    }`}
                  >
                    <span className="text-base font-extrabold leading-none">{part.symbol}</span>
                    <span className="text-[11px] font-semibold leading-tight">{part.labelVi}</span>
                  </div>
                </React.Fragment>
              ))
            ) : (
              <div className="px-2.5 py-1.5 rounded-xl border border-rose-200 bg-rose-50 text-xs font-bold text-rose-800 inline-flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" /> {hanViet} — {meaningVi}
              </div>
            )}
            <span className="text-xs font-black text-hust-primary">=</span>
            <span className="px-2.5 py-1 rounded-xl bg-hust-primary text-white text-xs font-extrabold">
              {kanji} ({meaningVi.split(';')[0]})
            </span>
          </div>
        </div>
      )}

      {/* Component chips below pictogram if >1 component */}
      {pictogramArt && components.length > 1 && (
        <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
          {components.map((part, idx) => (
            <React.Fragment key={`${part.symbol}-${idx}`}>
              {idx > 0 && <span className="text-[11px] font-black text-hust-text-secondary">+</span>}
              <span
                className={`px-2 py-0.5 rounded-lg border text-[11px] font-semibold ${
                  PART_CHIP_COLORS[idx % PART_CHIP_COLORS.length]
                }`}
              >
                <strong>{part.symbol}</strong> {part.labelVi}
              </span>
            </React.Fragment>
          ))}
        </div>
      )}

      {/* Memorable visual story */}
      {visualMnemonic && (
        <p className="text-xs text-hust-text-primary leading-relaxed bg-white/90 rounded-xl px-3 py-2 border border-amber-100">
          <strong className="text-amber-800">Mẹo nhớ hình ảnh:</strong> {visualMnemonic}
        </p>
      )}
    </div>
  );
};
