import React from 'react';
import type { PitchInfo } from '../../api/v2Api.ts';

function computeClientPitch(reading: string): PitchInfo {
  const clean = reading
    .replace(/[\u30A1-\u30F6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/[^\u3041-\u3096ー]/g, '');
  const small = new Set(['ゃ', 'ゅ', 'ょ', 'ぁ', 'ぃ', 'ぅ', 'ぇ', 'ぉ']);
  const moras: string[] = [];
  for (const ch of clean) {
    if (small.has(ch) && moras.length > 0) moras[moras.length - 1] += ch;
    else moras.push(ch);
  }
  const n = moras.length;
  const knownDownsteps: Record<string, { d: number; note?: string }> = {
    はし: { d: 1, note: 'は↓し (Đũa) ≠ はし↑ (Cầu)' },
    あめ: { d: 1, note: 'あ↓め (Mưa) ≠ あめ (Kẹo)' },
    にほん: { d: 2 },
    せんせい: { d: 3 },
    でんしゃ: { d: 1 },
    ありがとう: { d: 2 },
  };
  const hit = knownDownsteps[clean];
  const downstep = hit
    ? hit.d
    : clean.endsWith('ます') || clean.endsWith('ました') || clean.endsWith('ません')
      ? Math.max(1, n - 1)
      : clean.endsWith('です')
        ? Math.max(1, n - 2)
        : 0;
  const pattern: Array<'L' | 'H'> = moras.map((_, i) => {
    if (downstep === 1) return i === 0 ? 'H' : 'L';
    if (downstep === 0) return i === 0 ? 'L' : 'H';
    if (i === 0) return 'L';
    return i < downstep ? 'H' : 'L';
  });
  return {
    reading: clean,
    moras,
    pattern,
    downstep,
    typeLabelVi: downstep === 0 ? 'Heiban (平板)' : downstep === 1 ? 'Atamadaka (頭高)' : `Nakadaka (↓${downstep})`,
    minimalPairNote: hit?.note,
  };
}

export const PitchAccentBadge: React.FC<{ reading?: string; pitch?: PitchInfo; compact?: boolean }> = ({
  reading,
  pitch,
  compact = false,
}) => {
  const info = pitch || (reading ? computeClientPitch(reading) : null);
  if (!info || info.moras.length === 0) return null;
  const shown = info.moras.slice(0, compact ? 10 : 18);

  return (
    <div className="inline-flex flex-col gap-1">
      <div className="inline-flex items-end gap-0.5 flex-wrap" title={`Trọng âm Pitch Accent: ${info.typeLabelVi}`}>
        {shown.map((m, idx) => {
          const isH = info.pattern[idx] === 'H';
          const isDrop = info.downstep > 0 && idx + 1 === info.downstep;
          return (
            <span
              key={idx}
              className={`inline-flex flex-col items-center px-1 text-[11px] font-bold leading-none ${
                isH
                  ? 'border-t-2 border-hust-primary text-hust-primary pt-0.5'
                  : 'border-b-2 border-gray-300 text-hust-text-secondary pb-0.5'
              } ${isDrop ? 'border-r-2 border-r-hust-primary pr-1' : ''}`}
            >
              {m}
            </span>
          );
        })}
        <span className="ml-1.5 px-1.5 py-0.5 rounded bg-hust-bg-secondary text-[10px] font-bold text-hust-text-secondary">
          {info.typeLabelVi}
        </span>
      </div>
      {!compact && info.minimalPairNote && (
        <span className="text-[10px] font-semibold text-amber-800">{info.minimalPairNote}</span>
      )}
    </div>
  );
};
