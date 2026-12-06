import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';

interface AudioSpeakerButtonProps {
  text: string;
  rate?: number;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}

export const AudioSpeakerButton: React.FC<AudioSpeakerButtonProps> = ({
  text,
  rate = 0.9,
  className = '',
  size = 'md',
  label,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);

  const speak = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!('speechSynthesis' in window) || !text.trim()) {
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ja-JP';
    utterance.rate = rate;
    utterance.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const jaVoice = voices.find((v) => v.lang.toLowerCase().includes('ja'));
    if (jaVoice) utterance.voice = jaVoice;

    utterance.onstart = () => setIsPlaying(true);
    utterance.onend = () => setIsPlaying(false);
    utterance.onerror = () => setIsPlaying(false);

    window.speechSynthesis.speak(utterance);
  };

  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-2.5 py-2 text-sm',
    lg: 'px-3.5 py-2.5 text-base',
  }[size];

  const iconSizes = {
    sm: 'w-3.5 h-3.5',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  }[size];

  return (
    <button
      type="button"
      onClick={speak}
      className={`rounded-full transition-all active:scale-95 inline-flex items-center justify-center gap-1.5 font-semibold ${
        isPlaying
          ? 'bg-hust-primary text-white animate-pulse'
          : 'bg-hust-soft-red text-hust-primary hover:bg-red-100'
      } ${sizeClasses} ${className}`}
      title="Nghe phát âm tiếng Nhật"
      aria-label="Nghe phát âm tiếng Nhật"
    >
      <Volume2 className={iconSizes} />
      {label ? <span>{label}</span> : null}
    </button>
  );
};
