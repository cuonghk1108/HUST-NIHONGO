import { Link } from 'react-router-dom';

interface BrandLogoProps {
  to?: string;
  compact?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function BrandLogo({ to, compact, size = 'md' }: BrandLogoProps) {
  const imgClass =
    size === 'lg'
      ? 'h-14 w-auto object-contain shrink-0'
      : size === 'sm'
      ? 'h-8 w-auto object-contain shrink-0'
      : 'h-9 w-auto object-contain shrink-0';

  const showWordmark = compact !== undefined ? !compact : Boolean(to);

  const content = (
    <span className="inline-flex items-center gap-2.5 shrink-0 whitespace-nowrap">
      <img
        src="/logo.png"
        alt="Logo Đại học Bách Khoa — HUST Nihongo"
        className={imgClass}
      />
      {showWordmark && (
        <span className="text-base font-extrabold tracking-tight text-[#202124]">
          HUST <span className="text-[#C8102E]">Nihongo</span>
        </span>
      )}
    </span>
  );

  if (to) {
    return (
      <Link
        to={to}
        className="inline-flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-[#C8102E] rounded-md"
        aria-label="HUST Nihongo — Trang chủ"
      >
        {content}
      </Link>
    );
  }

  return content;
}
